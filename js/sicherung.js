// Sicherung: eine einzige Datei mit allen Daten und Bildern. Der Tresor bleibt darin verschlüsselt,
// weil er schon verschlüsselt im Speicher liegt.
import { STORES, transaktion, geraeteId } from './db.js';
import { wert } from './einstellungen.js';

const KENNUNG = 'babyesel-sicherung';
const FORMAT = 1;

async function zuText(blob) {
  const b = new Uint8Array(await blob.arrayBuffer());
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}
const zuBlob = ({ typ, daten }) => new Blob([Uint8Array.from(atob(daten), z => z.charCodeAt(0))], { type: typ });

export async function einpacken(w) {
  if (w instanceof Blob) return { $blob: { typ: w.type, daten: await zuText(w) } };
  if (w instanceof ArrayBuffer || ArrayBuffer.isView(w)) return { $bytes: await zuText(new Blob([w])) };
  if (Array.isArray(w)) return Promise.all(w.map(einpacken));
  if (w && typeof w === 'object') return Object.fromEntries(await Promise.all(Object.entries(w).map(async ([k, v]) => [k, await einpacken(v)])));
  return w;
}
export function auspacken(w) {
  if (Array.isArray(w)) return w.map(auspacken);
  if (w && typeof w === 'object') {
    if (w.$blob) return zuBlob(w.$blob);
    if (typeof w.$bytes === 'string') return Uint8Array.from(atob(w.$bytes), z => z.charCodeAt(0));
    return Object.fromEntries(Object.entries(w).map(([k, v]) => [k, auspacken(v)]));
  }
  return w;
}

export async function erstelleSicherung() {
  const roh = await transaktion(STORES, 'readonly', (tx, erg) => {
    for (const s of STORES) { const a = tx.objectStore(s).getAll(); a.onsuccess = () => { erg[s] = a.result; }; }
  });
  const jetzt = new Date(), p = z => String(z).padStart(2, '0');
  const inhalt = { kennung: KENNUNG, format: FORMAT, erstellt: jetzt.toISOString(), stores: await einpacken(roh) };
  const name = `Babyesel-Sicherung ${jetzt.getFullYear()}-${p(jetzt.getMonth() + 1)}-${p(jetzt.getDate())}.json`;
  return new File([JSON.stringify(inhalt)], name, { type: 'application/json' });
}

// Prüft die Datei komplett, bevor irgendetwas überschrieben wird.
export async function liesSicherung(datei) {
  let d;
  try { d = JSON.parse(await datei.text()); } catch { throw new Error('Das ist keine Sicherung von Babyesel Shopping.'); }
  if (d?.kennung !== KENNUNG || !d.stores || typeof d.stores !== 'object') throw new Error('Das ist keine Sicherung von Babyesel Shopping.');
  if (!(d.format <= FORMAT)) throw new Error('Diese Sicherung stammt aus einer neueren App-Version. Bitte zuerst die App aktualisieren.');
  const stores = {};
  try {
    for (const s of STORES) {
      const liste = d.stores[s] ?? [];
      if (!Array.isArray(liste) || liste.some(x => !x || typeof x.id !== 'string' || !x.id)) throw 0;
      stores[s] = auspacken(liste);
    }
  } catch { throw new Error('Die Sicherung ist beschädigt. Es wurde nichts geändert.'); }
  return { erstellt: new Date(d.erstellt), stores, anzahl: s => stores[s].filter(x => !x.deletedAt).length };
}

// Ersetzt alles in einem einzigen Schritt: Entweder klappt es ganz oder es bleibt alles, wie es war.
// Sind die Handys verbunden, bleibt die Verbindung bestehen. Der nächste Abgleich vergleicht dann alles noch einmal.
export async function spieleEin({ stores }) {
  const deviceId = await geraeteId(), jetzt = Date.now(), verbindung = wert('verbindung');
  await transaktion(STORES, 'readwrite', tx => {
    for (const s of STORES) {
      const ziel = tx.objectStore(s);
      ziel.clear();
      for (const { gesendet, ...satz } of stores[s]) if (!(s === 'settings' && (['deviceId', 'syncStand'].includes(satz.id) || verbindung && satz.id === 'verbindung'))) ziel.put(satz);
    }
    if (verbindung) tx.objectStore('settings').put({ id: 'verbindung', value: verbindung, scope: 'geraet', createdAt: jetzt, updatedAt: jetzt, deletedAt: null, deviceId });
    tx.objectStore('settings').put({ id: 'deviceId', value: deviceId, scope: 'geraet', createdAt: jetzt, updatedAt: jetzt, deletedAt: null, deviceId });
  });
}
