// Datenspeicher auf dem Gerät (IndexedDB). Jeder Datensatz ist schon für den späteren Sync vorbereitet:
// id, createdAt, updatedAt, deletedAt (weiches Löschen) und deviceId.

const NAME = 'babyesel';
const VERSION = 1;
export const STORES = ['items', 'categories', 'wishes', 'images', 'album', 'settings', 'vault'];
// Der Tresor wird niemals synchronisiert. Was hinausgeht, steht in sync.js.

let verbindung = null;
function oeffne() {
  verbindung ??= new Promise((ok, nein) => {
    const a = indexedDB.open(NAME, VERSION);
    a.onupgradeneeded = () => {
      for (const s of STORES) {
        if (!a.result.objectStoreNames.contains(s)) a.result.createObjectStore(s, { keyPath: 'id' }).createIndex('updatedAt', 'updatedAt');
      }
    };
    a.onsuccess = () => {
      const db = a.result;
      db.onversionchange = () => { db.close(); verbindung = null; };
      db.onclose = () => { verbindung = null; };
      ok(db);
    };
    a.onerror = () => { verbindung = null; nein(a.error); };
  });
  return verbindung;
}

// Führt fn in einer Transaktion aus. fn bekommt die Transaktion und ein Objekt, in das es Ergebnisse legt.
// iOS trennt die Datenbank manchmal im Hintergrund, deshalb ein zweiter Versuch mit neuer Verbindung.
export async function transaktion(stores, modus, fn) {
  for (let versuch = 0; ; versuch++) {
    const db = await oeffne();
    let tx;
    try { tx = db.transaction(stores, modus); } catch (fehler) {
      if (versuch || fehler.name === 'NotFoundError') throw fehler;
      verbindung = null;
      continue;
    }
    return new Promise((ok, nein) => {
      const ergebnis = {};
      tx.oncomplete = () => ok(ergebnis);
      tx.onabort = () => nein(tx.error || new Error('Speichern abgebrochen'));
      try { fn(tx, ergebnis); } catch (fehler) { tx.abort(); nein(fehler); }
    });
  }
}

export function neueId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
  const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

let geraet = null;
export async function geraeteId() {
  if (geraet) return geraet;
  const r = await transaktion(['settings'], 'readwrite', (tx, erg) => {
    const s = tx.objectStore('settings'), lesen = s.get('deviceId');
    lesen.onsuccess = () => {
      if (lesen.result) { erg.id = lesen.result.value; return; }
      const jetzt = Date.now();
      erg.id = neueId();
      s.put({ id: 'deviceId', value: erg.id, scope: 'geraet', createdAt: jetzt, updatedAt: jetzt, deletedAt: null, deviceId: erg.id });
    };
  });
  return geraet = r.id;
}

const horcher = new Set();
export const beiAenderung = fn => { horcher.add(fn); return () => horcher.delete(fn); };
// fremd: kam vom anderen Handy und nicht von einem Tipp hier
export const melde = (store, fremd = false) => horcher.forEach(fn => fn(store, fremd));

export async function alle(store, mitGeloeschten = false) {
  const r = await transaktion([store], 'readonly', (tx, erg) => {
    const a = tx.objectStore(store).getAll();
    a.onsuccess = () => { erg.liste = a.result; };
  });
  return mitGeloeschten ? r.liste : r.liste.filter(d => !d.deletedAt);
}

// Legt neu an oder ändert nur die übergebenen Felder.
export async function speichere(store, daten) {
  const deviceId = await geraeteId(), id = daten.id ?? neueId();
  const r = await transaktion([store], 'readwrite', (tx, erg) => {
    const s = tx.objectStore(store), lesen = s.get(id);
    lesen.onsuccess = () => {
      const alt = lesen.result, jetzt = Math.max(Date.now(), (alt?.updatedAt ?? 0) + 1);
      erg.satz = { createdAt: jetzt, deletedAt: null, ...alt, ...daten, id, updatedAt: jetzt, deviceId };
      s.put(erg.satz);
    };
  });
  melde(store);
  return r.satz;
}
// Mehrere Sätze in einem Schritt ändern: ganz oder gar nicht, und die Ansicht wird nur einmal neu gemalt.
export async function speichereMehrere(store, liste) {
  if (!liste.length) return;
  const deviceId = await geraeteId();
  await transaktion([store], 'readwrite', tx => {
    const s = tx.objectStore(store);
    for (const daten of liste) {
      const lesen = s.get(daten.id);
      lesen.onsuccess = () => {
        const alt = lesen.result, jetzt = Math.max(Date.now(), (alt?.updatedAt ?? 0) + 1);
        s.put({ createdAt: jetzt, deletedAt: null, ...alt, ...daten, updatedAt: jetzt, deviceId });
      };
    }
  });
  melde(store);
}
// Liest mehrere Sätze und ändert sie im selben Schritt. fn bekommt die Sätze (oder null) und liefert je Satz die neuen Felder.
// Liefert fn null, bleibt alles, wie es ist. So geht beim Heu nichts verloren, auch wenn sie sehr schnell tippt.
export async function aendere(store, ids, fn) {
  const deviceId = await geraeteId();
  const r = await transaktion([store], 'readwrite', (tx, erg) => {
    const s = tx.objectStore(store), alt = [];
    let offen = ids.length;
    ids.forEach((id, i) => {
      const lesen = s.get(id);
      lesen.onsuccess = () => {
        alt[i] = lesen.result;
        if (--offen) return;
        const neu = fn(alt.map(a => a && !a.deletedAt ? a : null));
        erg.saetze = alt;
        if (!neu) return;
        erg.saetze = ids.map((id, i) => {
          if (!neu[i]) return alt[i];
          const a = alt[i], jetzt = Math.max(Date.now(), (a?.updatedAt ?? 0) + 1);
          const satz = { createdAt: jetzt, ...(a?.deletedAt ? {} : a), deletedAt: null, ...neu[i], id, updatedAt: jetzt, deviceId };
          s.put(satz);
          return satz;
        });
      };
    });
  });
  melde(store);
  return r.saetze;
}
export async function hole(store, id) {
  const r = await transaktion([store], 'readonly', (tx, erg) => { const a = tx.objectStore(store).get(id); a.onsuccess = () => { erg.satz = a.result; }; });
  return r.satz && !r.satz.deletedAt ? r.satz : null;
}
export const loesche = (store, id) => speichere(store, { id, deletedAt: Date.now() });
export const stelleHer = (store, id) => speichere(store, { id, deletedAt: null });

export async function leereAlles() {
  await transaktion(STORES, 'readwrite', tx => STORES.forEach(s => tx.objectStore(s).clear()));
  geraet = null;
}
