// Wie sich die Tiere auf dem Hof bewegen und was sie gerade vorhaben. Gemalt werden fertige Teile aus sprites.js.
// Alle Punkte sind Einheiten der Zeichnung, Winkel im Bogenmaß. Ohne Spiegelung schaut jedes Tier nach links.
import { male } from './sprites.js';

const MASS = 112 / 232, GROESSE = [.74, .9, 1.06];
// fuss: steht auf dem Boden, weit: vom Fuß bis zur Nase, tief: so weit sinkt der Körper beim Hinlegen
const BAU = {
  esel: { fuss: [165.5, 236], hals: [128, 150], kopf: [114, 98], ohrF: [92, 42], ohrN: [120, 44], schwanz: [222, 130], b0: [108, 153], b1: [184, 145], b2: [205, 152], b3: [125, 162], tief: 45, weit: 62, hoch: 128, frisst: [-1.1, .12, 21], schritt: .118 },
  ziege: { fuss: [165.5, 236], hals: [128, 150], kopf: [112, 94], ohrF: [84, 56], ohrN: [121, 59], schwanz: [220, 130], b0: [108, 153], b1: [184, 145], b2: [205, 152], b3: [125, 162], tief: 45, weit: 58, hoch: 120, frisst: [-1.1, .12, 21], schritt: .118 },
  katze: { fuss: [131.5, 258], hals: [112, 172], kopf: [102, 146], ohrF: [70, 66], ohrN: [137, 66], schwanz: [182, 188], b0: [120, 203], b1: [172, 202], b2: [152, 209], b3: [94, 209], tief: 25, weit: 46, hoch: 124, frisst: [-.1, 0, 40], schritt: .17 },
};
const zufall = (a, b) => a + Math.random() * (b - a), eins = l => l[Math.floor(Math.random() * l.length)];
const klemme = (a, b, c) => Math.min(Math.max(a, b), c);

export function neuesTier(t, p, schlaeft) {
  return { id: t.id, art: t.art, stufe: 0, ...p, seite: Math.random() < .5 ? 1 : -1, wende: 1, teile: null, da: 0, hals: 0, nick: 0, liegt: schlaeft ? 1 : 0, kopfY: 0, schlaf: schlaeft,
    tat: schlaeft ? 'liegt' : 'steht', seit: 0, bis: schlaeft ? zufall(14, 50) : zufall(.2, 2.5), gang: 0, tempo: 0, ph: zufall(0, 6), zwinkert: zufall(1, 5), zuckt: zufall(1, 7), schaut: 0, schautBis: 0, froh: 0, huepft: 0, gr: 0 };
}
export const laenge = v => GROESSE[v.stufe];
export function trifft(v, x, y) {
  const b = BAU[v.art], k = v.gr || laenge(v), dx = (x - v.x) * v.seite, dy = y - v.y;
  return dx > -(b.weit + 4) * k && dx < 38 * k && dy > -(b.hoch - v.liegt * b.tief * MASS) * k && dy < 8;
}

// ---------- Malen ----------
// Jedes Teil bekommt seine Lage als fertige Matrix [a, b, c, d, e, f]. Das sind viel weniger Aufrufe als save, rotate und restore.
const schiebe = ([a, b, c, d, e, f], x, y) => [a, b, c, d, e + a * x + c * y, f + b * x + d * y];
// Dreht um einen Punkt, streckt dort und verschiebt vorher um dx und dy
function dreh([a, b, c, d, e, f], [px, py], w, sx = 1, sy = 1, dx = 0, dy = 0) {
  const s = Math.sin(w), k = Math.cos(w), A = (a * k + c * s) * sx, B = (b * k + d * s) * sx, C = (c * k - a * s) * sy, D = (d * k - b * s) * sy, x = px + dx, y = py + dy;
  return [A, B, C, D, e + a * x + c * y - A * px - C * py, f + b * x + d * y - B * px - D * py];
}
// q: Bildpunkte je Einheit der Bühne. Danach gilt wieder deren Maßstab
export function maleTier(c, v, t, q) {
  if (!v.teile) return;
  const b = BAU[v.art], T = v.teile, k = v.gr * MASS * q, katze = v.art === 'katze', nachts = v.schlaf && v.liegt > .5;
  const geht = v.tempo > 0 ? 1 : 0, sprung = v.huepft > 0 ? Math.abs(Math.sin(v.huepft / .42 * Math.PI)) : 0, atem = Math.sin(t * (v.liegt > .5 ? 1.3 : 2.1) + v.ph);
  const sinkt = v.liegt * b.tief, hoch = geht * (Math.abs(Math.sin(v.gang)) - 1) * 4 - sprung * 26;
  const froh = v.froh > 0, blick = froh ? 'froh' : nachts || v.zwinkert < .13 ? 'zu' : 'auf';
  const lege = (s, m) => { if (s) { c.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]); male(c, s); } };
  const kx = k * (Math.abs(v.wende) < .12 ? (v.wende < 0 ? -.12 : .12) : v.wende), boden = [kx, 0, 0, k, v.x * q - kx * b.fuss[0], v.y * q - k * b.fuss[1]];
  const alpha = c.globalAlpha;
  c.globalAlpha = alpha * v.da;
  // Der Schatten bleibt am Boden und wird beim Hüpfen kleiner
  lege(T.schatten, dreh(boden, b.fuss, 0, 1 - sprung * .25 + v.liegt * .1, 1 - sprung * .25));
  const m = schiebe(boden, 0, hoch);
  const bein = (name, ph, vorn) => {
    const s = geht * Math.sin(v.gang + ph), hebt = geht * Math.max(0, Math.cos(v.gang + ph)), l = v.liegt;
    lege(T[name], dreh(m, b[name], s * .36 + (katze ? 0 : l * (vorn ? 1.28 : 1.12)) + sprung * (vorn ? .5 : -.5), 1, (1 - hebt * .13) * (1 - l * (katze ? .48 : .34)), 0, sinkt + (katze ? 0 : l * (vorn ? 8 : 14))));
  };
  const munter = froh || v.tat === 'spielt', wedel = Math.sin(t * (munter ? 13 : geht ? 6 : 2.2) + v.ph) * (munter ? .34 : nachts ? .02 : .13);
  const rumpf = dreh(m, [150, katze ? 228 : 186], 0, 1, 1 + atem * (v.liegt > .5 ? .018 : .011), 0, sinkt);
  lege(T.schwanz, dreh(m, b.schwanz, wedel - v.liegt * (katze ? 0 : .2), 1, 1, 0, sinkt));
  bein('b0', Math.PI, true); bein('b1', 0, false);
  if (!katze) bein('b2', Math.PI, false);
  lege(T.rumpf, rumpf);
  bein('b3', 0, true);
  if (katze) { bein('b2', Math.PI, false); lege(T.latz, rumpf); }

  // Kopf: der Hals dreht an der Schulter, der Kopf selbst nickt noch einmal extra
  const gross = v.stufe === 0 ? 1.13 : 1, zuck = v.zuckt < .4 ? Math.sin(v.zuckt / .4 * Math.PI * 3) * .2 : 0, lauscht = froh ? .22 : nachts ? .12 : 0;
  const hals = dreh(m, b.hals, v.hals + geht * Math.sin(v.gang * 2 + 1) * .025, gross, gross, 0, sinkt + v.kopfY - atem * 1.2 + geht * Math.sin(v.gang * 2) * 1.5), kopf = dreh(hals, b.kopf, v.nick);
  lege(T.ohrF, dreh(kopf, b.ohrF, zuck - lauscht));
  if (katze) lege(T.ohrN, dreh(kopf, b.ohrN, lauscht));
  lege(T.hals, hals);
  lege(T.haupt, kopf);
  lege(T[blick], kopf);
  lege(T.bart, dreh(kopf, [92, 112], Math.sin(t * 2.6 + v.ph) * .08 - v.hals * .6));
  lege(T.schnurr, kopf);
  if (!katze) lege(T.ohrN, dreh(kopf, b.ohrN, lauscht - zuck * .7));
  lege(T.muetze, kopf);
  c.globalAlpha = alpha;
  c.setTransform(q, 0, 0, q, 0, 0);
}
// ---------- Vorhaben ----------
// welt: { tiere, nacht, ruhe(v), weg(v), teilchen(name, x, y, mehr), steht(v) }
export function beginne(v, tat, dauer, mehr) { Object.assign(v, { tat, seit: 0, bis: dauer, dann: null, freund: null, haufen: null, tempo: 0 }, mehr); }
export function geheZu(v, x, y, schnell, dann) {
  beginne(v, 'geht', 30, { zx: x, zy: y, eile: schnell, dann });
  if (Math.abs(x - v.x) > 3) v.seite = x < v.x ? 1 : -1;
}
const beissPunkt = v => BAU[v.art].weit * .92 * laenge(v);
export const kopfPunkt = v => [v.x - v.seite * BAU[v.art].weit * .62 * v.gr, v.y - (BAU[v.art].hoch - 34 - v.liegt * 22) * v.gr * .9];

export function streichle(v, welt) {
  v.froh = 1.9;
  welt.herzen(v, 5);
  if (v.liegt > .5 || v.tat === 'frisst' || v.tat === 'zumHeu') return;
  beginne(v, 'kuschelt', 1.9);
  v.huepft = .84;
}
// Das Heu liegt vor dem Tier, es läuft hin und kaut. Mehr Heu heißt länger kauen, warten muss sie nie.
export function fuettere(v, welt) {
  if (v.haufen) { v.haufen.rest = Math.min(3, v.haufen.rest + 1); v.haufen.fall = 0; return; }
  const w = beissPunkt(v), vor = v.liegt > .5 ? 0 : 34;
  let s = v.seite, x = v.x - s * (w + vor);
  if (x < 26 || x > 364) { s = -s; x = v.x - s * (w + vor); }
  x = klemme(26, x, 364);
  const h = welt.heu(x, v.y + 3);
  geheZu(v, x + s * w, v.y, true, () => { v.seite = s; beginne(v, 'frisst', 60, { haufen: h }); });
  v.tat = 'zumHeu';
  v.haufen = h;
  v.seite = s;
}

function waehleVorhaben(v, welt) {
  const unterwegs = welt.tiere.filter(x => x.tempo > 0).length;
  if (welt.nacht) {
    // Nachts schlafen sie. Ab und zu wird eins wach, schaut sich um und legt sich wieder hin
    if (v.tat === 'liegt') { if (welt.tiere.some(x => x !== v && !x.schlaf)) return beginne(v, 'liegt', zufall(10, 30)); v.schlaf = false; return beginne(v, 'steht', zufall(2, 4)); }
    if (v.tat === 'steht' && Math.random() < .6) { const p = welt.weg(v); if (p) return geheZu(v, p.x, p.y, false); }
    v.schlaf = true;
    return beginne(v, 'liegt', zufall(25, 60));
  }
  v.schlaf = false;
  if (v.tat === 'liegt' || welt.ruhe(v)) return beginne(v, 'steht', zufall(1.5, 3));
  const w = Math.random();
  if (w < (welt.tiere.length < 3 ? .56 : .44) && unterwegs < 2) { const p = welt.weg(v); if (p) return geheZu(v, p.x, p.y, Math.random() < .18); }
  if (w < .74) return beginne(v, 'grast', zufall(4, 8));
  if (w < .88 && unterwegs < 2) {
    const f = welt.tiere.find(x => x !== v && ['steht', 'grast'].includes(x.tat) && !welt.ruhe(x) && Math.hypot(x.x - v.x, x.y - v.y) < 230);
    if (f) {
      const s = v.x > f.x ? 1 : -1, weit = (BAU[v.art].weit * laenge(v) + BAU[f.art].weit * laenge(f)) * .93, x = f.x + s * weit;
      if (x > 36 && x < 354) {
        beginne(f, 'wartet', 12, { freund: v });
        f.seite = -s;
        return geheZu(v, x, f.y + 1, true, () => { v.seite = s; if (f.freund !== v || f.tat !== 'wartet') return beginne(v, 'steht', 2); beginne(v, 'spielt', 3.2, { freund: f }); beginne(f, 'spielt', 3.2, { freund: v }); });
      }
    }
  }
  if (w > .94) { v.schlaf = true; return beginne(v, 'liegt', zufall(9, 18)); }
  beginne(v, 'steht', zufall(2, 4.5));
}

export function lebe(v, welt, t, dt) {
  v.seit += dt;
  v.da = Math.min(1, v.da + dt * 4);
  v.froh = Math.max(0, v.froh - dt);
  v.huepft = Math.max(0, v.huepft - dt);
  if ((v.zwinkert -= dt) < 0) v.zwinkert = zufall(1.6, 5.5);
  if ((v.zuckt -= dt) < 0) v.zuckt = zufall(2, 8);
  const ruht = v.tat === 'liegt', b = BAU[v.art], ziel = laenge(v);
  if (!v.gr) v.gr = ziel;
  v.gr += (ziel - v.gr) * Math.min(1, dt * 3);

  // Wohin der Kopf gehört, hängt am Vorhaben
  let hals = 0, nick = v.schaut, kopfY = 0, liegt = 0, weich = 5;
  if (t > v.schautBis) { v.schautBis = t + zufall(1.2, 3.6); v.schaut = v.schlaf ? 0 : eins([0, 0, -.1, .08, .13, -.06]); }
  if (v.tat === 'grast' || v.tat === 'frisst') {
    [hals, nick, kopfY] = b.frisst;
    const hebt = v.tat === 'grast' && Math.sin(t * .9 + v.ph) > .72;
    if (hebt) { hals *= .25; kopfY *= .2; }
    nick += Math.sin(t * (v.tat === 'frisst' ? 15 : 9) + v.ph) * .06;
    weich = 4;
  } else if (v.tat === 'kuschelt') { hals = .07; nick = -.13 + Math.sin(v.seit * 7) * .07; }
  else if (v.tat === 'spielt') { const s = v.freund?.ph > v.ph ? 0 : 1.6; hals = -.12 + Math.sin(v.seit * 6 + s) * .13; nick = Math.sin(v.seit * 6 + s) * .1; weich = 12; }
  else if (ruht) { liegt = 1; hals = v.froh > 0 ? 0 : v.schlaf ? (v.art === 'katze' ? 0 : -.34) : -.05; kopfY = v.schlaf && v.froh <= 0 ? (v.art === 'katze' ? 16 : 4) : 0; nick = v.froh > 0 ? -.08 : 0; weich = 2.6; }
  const zu = (k, z, w) => { v[k] += (z - v[k]) * Math.min(1, dt * w); };
  zu('hals', hals, weich); zu('nick', nick, weich); zu('kopfY', kopfY, weich); zu('liegt', liegt, ruht ? 2.6 : 6);
  v.wende += klemme(-dt * 9, v.seite - v.wende, dt * 9);

  if (v.tat === 'geht' || v.tat === 'zumHeu') {
    const dx = v.zx - v.x, dy = v.zy - v.y, rest = Math.hypot(dx, dy);
    if (rest < 1.2) { v.tempo = 0; const dann = v.dann; welt.steht(v); if (dann) dann(); else beginne(v, welt.nacht || Math.random() < .3 ? 'steht' : 'grast', zufall(2.5, 6)); return; }
    if (v.liegt > .3) { v.tempo = 0; return; } // erst aufstehen, dann loslaufen
    const soll = (v.eile ? 78 : 36) * (.7 + v.gr * .3) * Math.min(1, .3 + rest / 26);
    v.tempo += (soll - v.tempo) * Math.min(1, dt * 7);
    const s = Math.min(rest, v.tempo * dt);
    v.x += dx / rest * s; v.y += dy / rest * s;
    v.gang += s * b.schritt / v.gr;
  } else v.tempo = 0;

  if (v.tat === 'frisst') {
    v.haufen.rest -= dt / 1.7;
    if (Math.random() < dt * 5) welt.teilchen('halm', v.haufen.x + zufall(-8, 8), v.haufen.y - 10);
    if (v.haufen.rest <= 0) { v.haufen.rest = 0; v.froh = 1.4; v.huepft = .84; beginne(v, 'kuschelt', 1.4); welt.herzen(v, 2); }
  }
  if (v.tat === 'spielt' && v.seit > 1.1 && v.seit - dt <= 1.1) { if (v.freund) v.freund.froh = 2; welt.teilchen('herz2', (v.x + (v.freund?.x ?? v.x)) / 2, v.y - 62 * v.gr); }
  if (v.tat === 'spielt' && v.seit > 2.2 && v.seit - dt <= 2.2) v.huepft = .84;
  if (ruht && v.schlaf && v.liegt > .9 && Math.random() < dt * .55) { const [x, y] = kopfPunkt(v); welt.teilchen('z', x, y); }
  // Kommt der Spielgefährte doch nicht, wartet es nicht länger
  if (v.seit > v.bis || v.tat === 'wartet' && v.freund.tat !== 'geht') waehleVorhaben(v, welt);
}
