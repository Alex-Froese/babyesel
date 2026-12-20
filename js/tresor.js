// Verschlüsselung des Tresors. Ein zufälliger Hauptschlüssel verschlüsselt jede Idee und jedes Foto (AES-GCM),
// die PIN verschlüsselt nur diesen Hauptschlüssel (PBKDF2). So bleibt beim PIN-Wechsel der Inhalt unangetastet.
// Ehrlich: 4 bis 6 Ziffern sind ein Sichtschutz vor neugierigen Blicken, kein Hochsicherheits-Safe.
import { alle, hole, loesche, neueId, speichere, stelleHer, transaktion } from './db.js';
import { verkleinere } from './bilder.js';

const RUNDEN = 600000, AES = { name: 'AES-GCM', length: 256 };
const zufall = n => crypto.getRandomValues(new Uint8Array(n)), zuBytes = t => new TextEncoder().encode(t);

async function schluesselAusPin(pin, salz, runden) {
  const roh = await crypto.subtle.importKey('raw', zuBytes(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: salz, iterations: runden }, roh, AES, false, ['encrypt', 'decrypt']);
}
// wofuer bindet den Inhalt an seinen Platz: Vertauschte oder veränderte Daten lassen sich nicht öffnen.
async function verschliesse(schluessel, daten, wofuer) {
  const iv = zufall(12);
  return { iv, daten: new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: zuBytes(wofuer) }, schluessel, daten)) };
}
const schliesseAuf = (schluessel, { iv, daten }, wofuer) => crypto.subtle.decrypt({ name: 'AES-GCM', iv, additionalData: zuBytes(wofuer) }, schluessel, daten);

// ---------- PIN ----------
export const schloss = () => hole('vault', 'schluessel');
async function verpacke(haupt, pin) {
  const salz = zufall(16);
  await speichere('vault', { id: 'schluessel', art: 'schluessel', salz, runden: RUNDEN, laenge: pin.length, huelle: await verschliesse(await schluesselAusPin(pin, salz, RUNDEN), haupt, 'schluessel') });
}
export async function richteEin(pin) {
  if (await schloss()) throw new Error('Der Tresor ist schon eingerichtet');
  const haupt = zufall(32);
  await verpacke(haupt, pin);
  return baueTresor(haupt);
}

// Nach drei falschen PINs wird die Wartezeit länger: 5 s, 30 s, dann immer 1 min.
const WARTE = [0, 0, 0, 5e3, 3e4, 6e4];
export async function wartezeit() {
  const v = await hole('vault', 'versuche');
  return v ? Math.min(6e4, Math.max(0, v.bis - Date.now())) : 0;
}
// Liefert den Hauptschlüssel oder null bei falscher PIN
async function pruefe(pin) {
  if (await wartezeit()) return null;
  const s = await schloss(), anzahl = ((await hole('vault', 'versuche'))?.anzahl ?? 0) + 1;
  // Erst zählen, dann prüfen: So hilft es nicht, die App schnell zu schließen
  await speichere('vault', { id: 'versuche', art: 'versuche', anzahl, bis: Date.now() + WARTE[Math.min(anzahl, 5)] });
  try {
    const haupt = new Uint8Array(await schliesseAuf(await schluesselAusPin(pin, s.salz, s.runden), s.huelle, 'schluessel'));
    await speichere('vault', { id: 'versuche', anzahl: 0, bis: 0 });
    return haupt;
  } catch (f) { if (f.name === 'OperationError') return null; throw f; }
}
export async function entsperre(pin) { const haupt = await pruefe(pin); return haupt && baueTresor(haupt); }
export const stimmt = async pin => !!await pruefe(pin);
export async function wechslePin(alt, neu) {
  const haupt = await pruefe(alt);
  if (haupt) await verpacke(haupt, neu);
  return !!haupt;
}
export const leereTresor = () => transaktion(['vault'], 'readwrite', tx => { tx.objectStore('vault').clear(); });

// ---------- Inhalt ----------
async function baueTresor(haupt) {
  const schluessel = await crypto.subtle.importKey('raw', haupt, AES, false, ['encrypt', 'decrypt']);
  haupt.fill(0);
  return {
    async ideen() {
      const saetze = (await alle('vault')).filter(s => s.art === 'idee');
      return Promise.all(saetze.map(async s => ({ ...JSON.parse(new TextDecoder().decode(await schliesseAuf(schluessel, s.inhalt, s.id))), id: s.id, createdAt: s.createdAt, updatedAt: s.updatedAt })));
    },
    async speichereIdee({ id = neueId(), createdAt, updatedAt, ...idee }) {
      await speichere('vault', { id, art: 'idee', inhalt: await verschliesse(schluessel, zuBytes(JSON.stringify(idee)), id) });
      return id;
    },
    loesche: id => loesche('vault', id),
    stelleHer: id => stelleHer('vault', id),
    async speichereFoto(datei) {
      const id = neueId(), f = await verkleinere(datei, 264), packe = async art => verschliesse(schluessel, await f[art].arrayBuffer(), `${id}:${art}`);
      await speichere('vault', { id, art: 'foto', klein: await packe('klein'), blob: await packe('blob') });
      return id;
    },
    // art: 'klein' oder 'blob' (groß)
    async foto(id, art) {
      const s = await hole('vault', id);
      return s && new Blob([await schliesseAuf(schluessel, s[art], `${id}:${art}`)], { type: 'image/jpeg' });
    },
    // Wirft weg, was seit einem Tag gelöscht ist oder zu keiner Idee mehr gehört. Geht nur offen, weil die Zuordnung verschlüsselt ist.
    async raeumeAuf(ideen) {
      const gebraucht = new Set(ideen.map(i => i.bildId)), gestern = Date.now() - 864e5;
      const alt = (await alle('vault', true)).filter(s => s.art === 'idee' ? s.deletedAt && s.deletedAt < gestern : s.art === 'foto' && s.createdAt < gestern && !gebraucht.has(s.id));
      if (alt.length) await transaktion(['vault'], 'readwrite', tx => { for (const s of alt) tx.objectStore('vault').delete(s.id); });
    },
  };
}
