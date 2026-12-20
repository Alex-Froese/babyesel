// Spielstand von Hof und Album. Alles liegt im Speicher „album“:
//   hof            { heu, gold, einkaeufe }
//   foto:<id>      freigeschaltetes Tierfoto { seit, neu }
//   tier:<id>      gezeichnetes Tier { futter, stall, ort, seit }
//   deko:<id>      { x, y, steht }, außerhalb vom Hof als deko:<id>@<ort>
//   ort:<id>       freigeschaltetes Grundstück
// Heu gibt es je Eintrag und ist nur zum Füttern. Gold gibt es je fertiger Liste (und von großen Tieren) und ist nur zum Bauen.
//   brief:<id>     { text, gelesen }
// Namen, die sie selbst vergibt, stehen in der Einstellung „namen“, weil sie auch das Kopfbild braucht.
import { aendere, alle, neueId, speichereMehrere } from './db.js';
import { partner, ruhig, setze, wert } from './einstellungen.js';
import { FOTOS, GRUPPEN } from './fotos.js';
import { el } from './ui.js';

// ab: so viele fertige Einkäufe, bis das Tier einzieht
export const TIERE = [
  { id: 'rosi', standard: 'Rosi', art: 'esel', fell: 'grau', ab: 0 },
  { id: 'hufi', standard: 'Hufi', art: 'ziege', fell: 'weiss', ab: 1 },
  { id: 'zimt', standard: 'Zimt', art: 'katze', fell: 'orange', ab: 3 },
  { id: 'bruno', standard: 'Bruno', art: 'esel', fell: 'braun', ab: 5 },
  { id: 'woelkchen', standard: 'Wölkchen', art: 'katze', fell: 'nebel', ab: 8 },
  { id: 'lilli', standard: 'Lilli', art: 'ziege', fell: 'creme', ab: 12 },
  { id: 'kakao', standard: 'Kakao', art: 'esel', fell: 'schoko', ab: 17 },
  { id: 'vanille', standard: 'Vanille', art: 'katze', fell: 'creme', ab: 23 },
  { id: 'herzchen', standard: 'Herzchen', art: 'esel', fell: 'creme', ab: 30, herz: true },
];
// Grundstücke in der Reihenfolge, in der man wischt. Die Bilder stehen in hofszene.js
export const ORTE = {
  hof: { name: 'Zuhause', preis: 0 },
  obst: { name: 'Obstgarten', preis: 40, text: 'Apfelbäume, Bienen und eine Schaukel' },
  see: { name: 'Seeufer', preis: 90, text: 'Ein Steg am Wasser für Boot und Entchen' },
  wiese: { name: 'Blumenwiese', preis: 160, text: 'Ein Meer aus Blüten mit Platz für einen Pavillon' },
};
export const LOHN = 10, JE_GOLD = 3; // Gold je fertiger Liste, Heu je Goldstück bei großen Tieren
export const STUFEN = ['Neugeboren', 'Tapsig', 'Groß'], JE_STUFE = 8, HOECHSTENS = 6;
export const stufe = futter => Math.min(2, Math.floor(futter / JE_STUFE));
export const HEU = '<svg class="heu" viewBox="0 0 24 20" aria-hidden="true"><rect x="1" y="3" width="22" height="15" rx="5" fill="#F0C869"/><path d="M8 3v15M16 3v15" stroke="#C8923A" stroke-width="2.500"/></svg>';

export const GOLD = '<svg class="heu gold" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="11" fill="#B9791B"/><circle cx="12" cy="11.500" r="10.500" fill="#F7C544"/><circle cx="12" cy="11.500" r="7.500" fill="none" stroke="#D99A2B" stroke-width="1.500"/><path d="M12 16.500C7.500 13 8 9 10.500 9 11.500 9 12 10 12 10.500 12 10 12.500 9 13.500 9 16 9 16.500 13 12 16.500Z" fill="#C9801A"/></svg>';

const ANFANG = { art: 'hof', heu: 10, gold: 10, einkaeufe: 0 };
const name = t => wert('namen')[t.id] ?? t.standard;
const tag = z => new Date(z).setHours(0, 0, 0, 0);

export async function ladeHof() {
  const saetze = await alle('album'), nach = Object.fromEntries(saetze.map(s => [s.id, s]));
  const hof = { ...ANFANG, ...nach.hof };
  const tiere = TIERE.filter(t => t.ab <= hof.einkaeufe).map(t => ({ ...t, name: name(t), futter: 0, stall: false, ort: 'hof', seit: null, ...nach['tier:' + t.id], id: t.id, art: t.art }));
  return {
    heu: hof.heu, gold: hof.gold, einkaeufe: hof.einkaeufe, tiere, naechstes: TIERE.find(t => t.ab > hof.einkaeufe),
    fotos: new Map(saetze.filter(s => s.art === 'foto').map(s => [s.id.slice(5), s])),
    orte: new Set(saetze.filter(s => s.art === 'ort').map(s => s.id.slice(4))),
    deko: new Map(saetze.filter(s => s.art === 'deko').map(s => [s.id.slice(5), s])),
    briefe: saetze.filter(s => s.art === 'brief').sort((a, b) => a.createdAt - b.createdAt),
  };
}

const tabsNeu = () => dispatchEvent(new Event('tabs-neu'));
export async function meldeNeues(an) { if (wert('hofNeu') !== an) { await setze('hofNeu', an); tabsNeu(); } }

// ---------- Einkauf: Heu und neue Tiere ----------
export const gibHeu = n => aendere('album', ['hof'], ([h]) => [{ ...ANFANG, ...h, heu: (h ?? ANFANG).heu + n }]);

// Ein fertiger Einkauf: Gold, ein neues Foto fürs Album und manchmal ein neues Tier für den Hof
export async function feiere() {
  const da = new Set((await alle('album')).map(s => s.id)), frei = FOTOS.filter(f => !da.has('foto:' + f.id) && wert(GRUPPEN[f.gruppe].schalter));
  const foto = frei[Math.floor(Math.random() * frei.length)] ?? null;
  const [h] = await aendere('album', ['hof'], ([h]) => [{ ...ANFANG, ...h, gold: (h ?? ANFANG).gold + LOHN, einkaeufe: (h ?? ANFANG).einkaeufe + 1 }]);
  if (foto) await speichereMehrere('album', [{ id: 'foto:' + foto.id, art: 'foto', seit: Date.now(), neu: true, deletedAt: null }]);
  const t = TIERE.find(t => t.ab === h.einkaeufe);
  await meldeNeues(true);
  return { foto, gold: wert('hofDeko') ? LOHN : 0, tier: t ? { ...t, name: name(t) } : null };
}

// ---------- Tiere ----------
// Liefert null, wenn kein Heu da ist. Große Tiere fressen nur weiter, wenn es Gold dafür gibt
export async function fuettere(id, mitGold) {
  let r = null;
  await aendere('album', ['hof', 'tier:' + id], ([h, t]) => {
    h = { ...ANFANG, ...h };
    const futter = t?.futter ?? 0, gross = stufe(futter) === 2;
    if (h.heu < 1 || gross && !mitGold) return null;
    const fund = gross && (futter + 1 - 2 * JE_STUFE) % JE_GOLD === 0;
    r = { heu: h.heu - 1, gold: h.gold + (fund ? 1 : 0), futter: futter + 1, fund, gewachsen: stufe(futter + 1) > stufe(futter) };
    return [{ ...h, heu: r.heu, gold: r.gold }, { art: 'tier', futter: r.futter }];
  });
  return r;
}
export const aendereTier = (id, neu) => aendere('album', ['tier:' + id], () => [{ art: 'tier', ...neu }]);
export const benenne = (id, neu, standard) => { const { [id]: weg, ...rest } = wert('namen'); return setze('namen', neu && neu !== standard ? { ...rest, [id]: neu } : rest); };
export const merkeGesehen = ids => speichereMehrere('album', ids.map(id => ({ id, neu: false })));

// ---------- Deko ----------
export async function kaufe(k, preis, ort) {
  await aendere('album', ['hof', 'deko:' + k], ([h]) => {
    h = { ...ANFANG, ...h };
    return h.gold < preis ? null : [{ ...h, gold: h.gold - preis }, { art: 'deko', ...ort, steht: true }];
  });
}
// Ein Grundstück freischalten. Ein Tier zieht gleich mit um: am liebsten eins aus dem Stall, sonst das neueste von zu Hause.
// Liefert seinen Namen oder null
export async function kaufeOrt(id) {
  let da = false;
  await aendere('album', ['hof', 'ort:' + id], ([h, o]) => {
    h = { ...ANFANG, ...h };
    if (o || h.gold < ORTE[id].preis) return null;
    da = true;
    return [{ ...h, gold: h.gold - ORTE[id].preis }, { art: 'ort', seit: Date.now() }];
  });
  if (!da) return null;
  const { tiere } = await ladeHof(), zuHause = tiere.filter(t => !t.stall && t.ort === 'hof');
  const t = tiere.find(t => t.stall) ?? (zuHause.length > 1 ? zuHause.at(-1) : null);
  if (t) await aendereTier(t.id, { stall: false, ort: id });
  return t?.name ?? null;
}
export const stelleHin = (k, neu) => aendere('album', ['deko:' + k], () => [{ art: 'deko', ...neu }]);
export const gibZurueck = (k, preis) => aendere('album', ['hof', 'deko:' + k], ([h]) => [{ ...ANFANG, ...h, gold: (h ?? ANFANG).gold + preis }, { deletedAt: Date.now() }]);

// ---------- Briefchen ----------
// Alle drei Tage höchstens eins, und nie am selben Tag, an dem es geschrieben wurde
export function neuerBrief(briefe) {
  if (!wert('hofBriefe')) return null;
  const heute = tag(Date.now()), zuletzt = Math.max(0, ...briefe.map(b => b.gelesen ?? 0));
  if (zuletzt && heute - tag(zuletzt) < 3 * 864e5 - 36e5) return null;
  return briefe.find(b => !b.gelesen && tag(b.createdAt) < heute) ?? null;
}
export const liesBrief = id => aendere('album', [id], ([b]) => b && [{ gelesen: Date.now() }]);
export const versiegle = texte => speichereMehrere('album', texte.map((text, i) => ({ id: 'brief:' + neueId(), art: 'brief', text, gelesen: null, createdAt: Date.now() + i })));

// Läuft kurz nach dem Start: wartet ein Briefchen, bekommt der Hof-Tab einen Punkt
export async function pruefePost() {
  if (!wert('tierfreunde') || partner()) return;
  const b = neuerBrief((await ladeHof()).briefe);
  if (b && wert('gemeldet') !== b.id) { await setze('gemeldet', b.id); await meldeNeues(true); }
}

// Alles auf Anfang, nur die Briefchen bleiben
export async function setzeAlbumZurueck() {
  await speichereMehrere('album', (await alle('album')).filter(s => s.art !== 'brief').map(s => ({ id: s.id, deletedAt: Date.now() })));
  await setze('namen', {});
  await meldeNeues(false);
}

// ---------- Kleine Zeichen im Einkauf ----------
export function zeigeHeu(anker) {
  const hof = document.querySelector('#tabs [data-tab=hof]');
  if (ruhig() || !anker?.isConnected) return;
  const r = anker.getBoundingClientRect(), f = el('div', { className: 'heuplus', ariaHidden: 'true', html: '<b>+1</b>' + HEU });
  f.style.cssText = `left:${r.left + 8}px;top:${r.top}px`;
  document.body.append(f);
  setTimeout(() => f.remove(), 900);
  hof?.classList.remove('huepft');
  void hof?.offsetWidth;
  hof?.classList.add('huepft');
}
// Ab und zu lugt nach dem Hinzufügen ein Eselchen hervor, höchstens einmal am Tag
export async function vielleichtGast(fuss) {
  const heute = new Date().toDateString();
  if (!wert('gastTiere') || ruhig() || wert('gastTag') === heute || Math.random() > .34) return;
  setze('gastTag', heute).catch(() => {});
  const { portrait } = await import('./tiere.js');
  const g = el('div', { className: 'gast', ariaHidden: 'true' }, el('i', { html: portrait('esel', 'grau') }));
  fuss.append(g);
  setTimeout(() => g.remove(), 2000);
}
