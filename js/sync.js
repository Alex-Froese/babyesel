// Abgleich zwischen den beiden Handys über ein kleines Online-Postfach (Firebase Realtime Database, nur über REST).
// Alles wird auf dem Handy verschlüsselt, das Postfach sieht nur Umschläge. Der Tresor kommt hier nirgends vor.
// Die App wartet nie darauf: Geladen wird das erst nach dem Start, und ohne Internet geht alles wie immer.
//   r/<raum>/d/<kennung>  { s: Zeit des Postfachs, c: verschlossener Datensatz }
//   r/<raum>/b/<kennung>  verschlossenes großes Foto, wird einzeln geholt
// Jeder Datensatz merkt sich in „gesendet“, welche Fassung (updatedAt) das Postfach schon hat. Es gewinnt die neuere.
import { beiAenderung, geraeteId, melde, transaktion } from './db.js';
import { partner, uebernimm, wert } from './einstellungen.js';
import { auspacken, einpacken } from './sicherung.js';

const RAUS = ['images', 'items', 'wishes', 'categories', 'album', 'settings'], REIN = ['items', 'wishes', 'categories', 'images', 'album', 'settings'];
// Der Hof gehört ihr: Das Partner-Handy schickt aus „album“ nur Briefchen. Von den Einstellungen gehen nur die Tiernamen mit.
const gehtRaus = (store, s) => store === 'images' ? s.zweck === 'eintrag' || s.zweck === 'wunsch' : store === 'album' ? !partner() || s.id.startsWith('brief:') : store === 'settings' ? !partner() && s.id === 'namen' : true;

// ---------- Umschläge ----------
export const zuText = b => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
export const ausText = t => Uint8Array.from(atob(t), z => z.charCodeAt(0));
export const fuerAdresse = b => zuText(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const ausAdresse = t => ausText(t.replace(/-/g, '+').replace(/_/g, '/'));
const utf8 = new TextEncoder(), text8 = new TextDecoder();

async function baueSiegel(schluessel) {
  const roh = ausAdresse(schluessel), zutat = new Uint8Array([...utf8.encode('babyesel-kennung'), ...roh]);
  const aes = await crypto.subtle.importKey('raw', roh, 'AES-GCM', false, ['encrypt', 'decrypt']);
  const hmac = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', zutat), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return {
    // Auch die Kennung verrät nichts, sonst stünde dort zum Beispiel „wort:milch“
    kennung: async (store, id) => fuerAdresse(new Uint8Array(await crypto.subtle.sign('HMAC', hmac, utf8.encode(store + '/' + id))).subarray(0, 18)),
    async zu(inhalt, wo) {
      const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: utf8.encode(wo) }, aes, utf8.encode(JSON.stringify(inhalt))));
      const alles = new Uint8Array(12 + c.length);
      alles.set(iv);
      alles.set(c, 12);
      return zuText(alles);
    },
    async auf(t, wo) {
      const b = ausText(t);
      return JSON.parse(text8.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: utf8.encode(wo) }, aes, b.subarray(12))));
    },
  };
}

// ---------- Postfach ----------
export async function ruf(v, art, pfad, inhalt, extra = '') {
  const abbruch = new AbortController(), uhr = setTimeout(() => abbruch.abort(), 60000), body = inhalt === undefined ? undefined : JSON.stringify(inhalt);
  try {
    const a = await fetch(`${v.adresse}/r/${v.raum}${pfad}.json${art === 'GET' ? extra : '?print=silent'}`, { method: art, body, signal: abbruch.signal, cache: 'no-store', keepalive: document.hidden && !!body && body.length < 5e4 });
    if (!a.ok) throw Object.assign(new Error('Postfach ' + a.status), { status: a.status });
    return art === 'GET' ? await a.json() : null;
  } finally { clearTimeout(uhr); }
}

// ---------- Lesen und Schreiben auf dem Handy ----------
const lies = async store => (await transaktion([store], 'readonly', (tx, erg) => { const a = tx.objectStore(store).getAll(); a.onsuccess = () => { erg.liste = a.result; }; })).liste;
// Ändert Sätze, ohne dass sie als neu bearbeitet gelten. fn liefert den neuen Satz oder nichts
const still = (store, ids, fn) => transaktion([store], 'readwrite', tx => {
  const s = tx.objectStore(store);
  for (const id of ids) { const a = s.get(id); a.onsuccess = () => { const neu = fn(a.result, id); if (neu) s.put(neu); }; }
});

let v = null, siegel = null, ich = null, zeiger = 0, quelle = null, bereit = false, uhr = 0, uhrBis = 0, nochmal = 0, pannen = 0, kette = Promise.resolve();
const schmutzig = new Set(RAUS), stand = { zeit: null, fehler: null };
export const syncStand = () => stand;
const meldeStand = neu => { Object.assign(stand, neu); dispatchEvent(new Event('sync-stand')); };
const reihe = fn => { kette = kette.then(fn).catch(panne); return kette; };

async function sende() {
  for (const store of RAUS) {
    if (!schmutzig.has(store)) continue;
    schmutzig.delete(store);
    try {
      const offen = (await lies(store)).filter(s => gehtRaus(store, s) && s.gesendet !== s.updatedAt);
      for (let i = 0; i < offen.length; i += 40) {
        const teil = offen.slice(i, i + 40), paket = {};
        for (const s of teil) {
          const k = await siegel.kennung(store, s.id), { gesendet, da, blob, ...rest } = s;
          if (store === 'images' && blob) await ruf(v, 'PUT', '/b/' + k, await siegel.zu(await einpacken(blob), 'b' + k));
          if (store === 'images' && s.deletedAt) await ruf(v, 'DELETE', '/b/' + k);
          paket[k] = { s: { '.sv': 'timestamp' }, c: await siegel.zu({ store, satz: await einpacken(rest) }, k) };
        }
        await ruf(v, 'PATCH', '/d', paket);
        const fassung = new Map(teil.map(s => [s.id, s.updatedAt]));
        await still(store, fassung.keys(), (alt, id) => alt?.updatedAt === fassung.get(id) && { ...alt, gesendet: alt.updatedAt });
      }
    } catch (f) { schmutzig.add(store); throw f; }
  }
}

async function empfange(paare) {
  const nach = new Map(), geaendert = new Set();
  let bis = zeiger, heu = 0, fotos = false;
  for (const [k, u] of paare) {
    if (!u?.c) continue;
    bis = Math.max(bis, u.s);
    try {
      const { store, satz } = await siegel.auf(u.c, k);
      if (!REIN.includes(store) || typeof satz?.id !== 'string' || store === 'settings' && satz.id !== 'namen') continue;
      if (!nach.has(store)) nach.set(store, new Map());
      nach.get(store).set(satz.id, auspacken(satz));
    } catch { console.warn('Ein Umschlag ließ sich nicht öffnen'); }
  }
  for (const store of REIN) {
    const neue = nach.get(store);
    if (!neue) continue;
    let heuHier = 0;
    await still(store, neue.keys(), (alt, id) => {
      const neu = neue.get(id);
      if (alt && neu.updatedAt === alt.updatedAt && neu.deviceId === alt.deviceId) return alt.gesendet !== alt.updatedAt && { ...alt, gesendet: alt.updatedAt };
      if (alt && (neu.updatedAt < alt.updatedAt || neu.updatedAt === alt.updatedAt && neu.deviceId < alt.deviceId)) {
        // Das Postfach hat die ältere Fassung. War es nur unser eigenes Echo, ist die neuere schon unterwegs
        if (neu.deviceId === alt.deviceId || !gehtRaus(store, alt)) return null;
        schmutzig.add(store);
        return { ...alt, gesendet: null };
      }
      geaendert.add(store);
      if (store === 'images') { fotos = true; return { ...neu, blob: neu.deletedAt ? null : alt?.blob ?? null, da: Date.now(), gesendet: neu.updatedAt }; }
      // Hat er etwas für sie abgehakt, bekommt trotzdem ihr Hof das Heu
      if (store === 'items' && !partner() && wert('tierfreunde') && neu.erledigt && !neu.heuErhalten && neu.deviceId !== ich) {
        heuHier++;
        schmutzig.add(store);
        return { ...neu, heuErhalten: true, updatedAt: neu.updatedAt + 1, deviceId: ich, gesendet: null };
      }
      return { ...neu, gesendet: neu.updatedAt };
    });
    heu += heuHier;
    if (store === 'settings' && geaendert.has(store)) uebernimm('namen', neue.get('namen').value ?? {});
  }
  if (heu) await (await import('./hof.js')).gibHeu(heu);
  if (bis !== zeiger) { zeiger = bis; await still('settings', ['syncStand'], () => ({ id: 'syncStand', value: zeiger, scope: 'geraet', createdAt: bis, updatedAt: bis, deletedAt: null, deviceId: ich })); }
  for (const s of geaendert) melde(s, true);
  if (geaendert.has('album') && !partner()) import('./hof.js').then(h => h.pruefePost()).catch(() => {});
  if (fotos) holeFotos().catch(() => {});
}

// Große Fotos kommen hinterher, eins nach dem anderen. Bis dahin reicht die kleine Vorschau
let holt = false;
async function holeFotos() {
  if (holt) return;
  holt = true;
  try {
    for (const s of await lies('images')) {
      if (s.blob || s.deletedAt || !gehtRaus('images', s) || !quelle) continue;
      const k = await siegel.kennung('images', s.id), c = await ruf(v, 'GET', '/b/' + k);
      if (!c) continue;
      const blob = auspacken(await siegel.auf(c, 'b' + k));
      await still('images', [s.id], alt => alt && !alt.blob && !alt.deletedAt && { ...alt, blob });
    }
  } finally { holt = false; }
}

// ---------- Verbindung, solange die App offen ist ----------
function schliesse() { quelle?.close(); quelle = null; bereit = false; clearTimeout(nochmal); }
function panne(f) {
  console.warn('Abgleich unterbrochen', f);
  schliesse();
  meldeStand({ fehler: f?.status === 401 || f?.status === 403 ? 'regeln' : 'netz' });
  if (!document.hidden && navigator.onLine) nochmal = setTimeout(verbinde, Math.min(60000, 4000 * 2 ** pannen++));
}
function verbinde() {
  schliesse();
  if (!v || document.hidden || !navigator.onLine) return;
  const q = quelle = new EventSource(`${v.adresse}/r/${v.raum}/d.json?orderBy=%22s%22&startAt=${zeiger}`);
  const nimm = e => reihe(async () => {
    if (q !== quelle) return;
    const { path, data } = JSON.parse(e.data), teile = path.split('/').filter(Boolean);
    if (teile.length > 1) throw new Error('Unbekannte Nachricht'); // kommt nicht vor, neu verbinden holt dann alles Fehlende
    if (data) await empfange(teile.length ? [[teile[0], data]] : Object.entries(data));
    if (q !== quelle) return;
    if (!bereit) { bereit = true; holeFotos().catch(() => {}); }
    await sende();
    pannen = 0;
    meldeStand({ zeit: Date.now(), fehler: null });
  });
  q.addEventListener('put', nimm);
  q.addEventListener('patch', nimm);
  q.addEventListener('cancel', () => { if (q === quelle) panne({ status: 401 }); });
  q.onerror = () => { if (q === quelle) panne(new Error('Verbindung getrennt')); };
}
// Wer gerade füttert oder baut, tippt oft hintereinander: dann geht alles zusammen in einem Umschlag los
function plane(ms) {
  if (!bereit || uhr && uhrBis <= Date.now() + ms) return;
  clearTimeout(uhr);
  uhrBis = Date.now() + ms;
  uhr = setTimeout(los, ms);
}
function los() {
  clearTimeout(uhr);
  uhr = 0;
  if (bereit) reihe(async () => { await sende(); meldeStand({ zeit: Date.now(), fehler: null }); });
}

export async function starte() {
  if (v || !wert('verbindung')) return;
  v = wert('verbindung');
  ich = await geraeteId();
  siegel = await baueSiegel(v.schluessel);
  zeiger = (await lies('settings')).find(s => s.id === 'syncStand')?.value ?? 0;
  beiAenderung((store, fremd) => { if (!RAUS.includes(store) || fremd) return; schmutzig.add(store); plane(store === 'album' || store === 'settings' ? 3000 : 600); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) return verbinde(); los(); reihe(() => { if (document.hidden) schliesse(); }); });
  addEventListener('online', () => { pannen = 0; verbinde(); });
  addEventListener('offline', () => { schliesse(); meldeStand({ fehler: 'netz' }); });
  verbinde();
}
export function halte() { schliesse(); v = null; return kette; }
