// Die lebendige Bühne vom Hof: ein stehendes Bild für den Boden und darüber eine einzige Leinwand für alles, was sich bewegt.
// Gerechnet wird in Einheiten der 390 × 720 großen Bühne. Wird es dem Handy zu viel, malt sie von selbst etwas gröber.
import { ladeBaeume, ladeDeko, ladeGrund, ladeKlein, ladeTier, male, vergissAlte } from './sprites.js';
import { fuettere, kopfPunkt, laenge, lebe, maleTier, neuesTier, streichle, trifft } from './hoftiere.js';
import { el } from './ui.js';

const FEIN = [2, 1.5, 1.1]; // Bildpunkte je CSS-Punkt auf der Leinwand
let sparsam = 0, halb = false; // gemerkt, bis die App neu startet
const zufall = (a, b) => a + Math.random() * (b - a), { sin, cos, PI } = Math;
const wuerfel = i => Math.abs(sin(i * 12.9898 + 1) * 43758.5453) % 1; // verteilt gleichmäßig, aber jedes Mal gleich
const WASSER = [[60, 170], [120, 150], [196, 182], [262, 158], [336, 178], [84, 236], [160, 250], [226, 222], [300, 196], [352, 238], [40, 262], [180, 286]];

// steht(v): ein Tier ist angekommen, platz(v): ein freier Ort oder null, ruhe(id): soll gerade nicht loslaufen
export function baueBuehne(zeit, { ruhig, steht, platz, ruhe }) {
  const grund = el('div', { className: 'grund' }), leinwand = el('canvas', { className: 'leben', ariaHidden: 'true' }), c = leinwand.getContext('2d');
  const tiere = new Map(), deko = new Map(), teilchen = [], heu = [], gaeste = [], falter = [];
  let e = 1, q = 1, ort = 'hof', baeume = [], klein = {}, wolke = null, t = 0, zeiger = 0, letzt = 0, vor = 0, lauf = 0, bauend = false, gewaehlt = null, gesperrt = false, naechsterGast = zufall(4, 9);
  const winter = zeit.jahr === 'winter', tag = !zeit.nacht;

  // ---------- Bilder ----------
  let schaerfe = 0;
  const dichte = () => schaerfe;
  function miss(einheit) {
    e = einheit;
    const pixel = devicePixelRatio || 1, soll = e * Math.min(pixel, 2.5);
    if (Math.abs(soll / (schaerfe || 1e-9) - 1) > .12) { schaerfe = soll; vergissAlte([soll.toFixed(2), zeit.jahr, zeit.nacht, zeit.abend, zeit.muetze].join()); if (lauf) ladeAlles().catch(console.error); }
    q = e * Math.min(pixel, FEIN[sparsam]);
    const b = Math.round(390 * q), h = Math.round(720 * q);
    if (leinwand.width !== b || leinwand.height !== h) { leinwand.width = b; leinwand.height = h; zeichne(); }
  }
  // Malt ein anderes Grundstück schon vor, samt Tieren und Deko, damit das Wischen dorthin nicht stockt
  async function bereite(o, wesen = [], dinge = []) {
    await ladeGrund(o, zeit, dichte()); await ladeBaeume(o, zeit, dichte());
    for (const w of wesen) await ladeTier(w, zeit, dichte());
    for (const k of dinge) await ladeDeko(k, zeit, dichte());
  }
  async function ladeAlles() {
    const n = ++lauf, g = await ladeGrund(ort, zeit, dichte());
    if (n !== lauf) return;
    grund.replaceChildren(g);
    const b = await ladeBaeume(ort, zeit, dichte());
    if (n !== lauf) return;
    baeume = b;
    if (ruhig()) zeichne();
    klein = await ladeKlein(dichte());
    if (n !== lauf) return;
    for (const d of deko.values()) await holeDeko(d);
    for (const v of tiere.values()) await holeTier(v);
  }
  async function holeDeko(d) { try { d.teile = await ladeDeko(d.k, zeit, dichte()); } catch (f) { console.error(f); } if (ruhig()) zeichne(); }
  async function holeTier(v) { try { v.teile = Object.fromEntries((await ladeTier(v.wer, zeit, dichte())).map(s => [s.name, s])); } catch (f) { console.error(f); } if (ruhig()) zeichne(); }
  function zeigeOrt(o, zu) {
    ort = o; gesperrt = zu;
    for (const l of [teilchen, heu, gaeste, falter]) l.length = 0;
    tiere.clear(); deko.clear();
    baeume = [];
    naechsterGast = zufall(4, 9);
    if (tag && !winter) for (let i = 0; i < (zeit.jahr === 'herbst' ? 1 : 2); i++) falter.push({ x: zufall(40, 350), y: zufall(350, 560), w: zufall(0, 6), f: 'falter' + Math.floor(Math.random() * 3), ph: zufall(0, 6) });
    return ladeAlles();
  }

  // ---------- Was sie tut ----------
  const welt = {
    tiere: [], nacht: zeit.nacht, ruhe: v => bauend || ruhe(v.id), weg: v => platz(v), steht,
    teilchen(name, x, y, mehr) {
      if (ruhig() || teilchen.length > 60) return;
      const art = { z: { vx: 5, vy: -15, dauer: 2.6, gr: 1 }, halm: { vx: zufall(-26, 26), vy: zufall(-50, -24), g: 130, dauer: .6, gr: 1 } }[name] ?? { vx: zufall(-9, 9), vy: zufall(-46, -32), dauer: zufall(1.2, 1.7), gr: zufall(1.3, 2.1) };
      teilchen.push({ name, x, y, t: 0, ph: zufall(0, 6), ...art, ...mehr });
    },
    herzen(v, n) { const [x, y] = kopfPunkt(v); for (let i = 0; i < n; i++) welt.teilchen('herz' + i % 3, x + zufall(-20, 20) * v.gr, y + zufall(-10, 12), { t: -i * .1 }); },
    heu(x, y) { const h = { x, y, rest: 1, fall: 0 }; heu.push(h); return h; },
  };

  // ---------- Malen ----------
  function sprite(name, x, y, gr = 1, dreh = 0, gx = 1, alpha = 1) {
    const s = klein[name];
    if (!s || alpha <= 0) return;
    const m = c.globalAlpha;
    c.save(); c.globalAlpha = m * alpha; c.translate(x, y); if (dreh) c.rotate(dreh); c.scale(gr * gx, gr); male(c, s); c.restore();
  }
  function maleBaum(b, i) {
    if (b.name === 'davor') return male(c, b);
    // Der Fuß steht fest, die Krone wiegt sich
    const neigt = sin(t * .95 + b.fx * .021) * .022 + sin(t * 2.1 + i) * .006;
    c.setTransform(q * b.k, 0, -neigt * b.k * q, q * b.k, q * b.fx, q * b.fy); male(c, b); c.setTransform(q, 0, 0, q, 0, 0);
  }
  function maleDeko(d) {
    if (!d.teile) return;
    const auf = d.gehoben ? 1.06 : 1, hopp = d.hopp > 0 ? Math.abs(sin(d.hopp / .5 * PI)) * 12 : 0;
    c.save();
    c.translate(d.p.x, d.y - hopp);
    if (auf !== 1) c.scale(auf, auf);
    d.teile.forEach((s, i) => {
      if (!s.art) return male(c, s);
      c.save();
      if (s.art === 'fluegel') { c.translate(s.mx, s.my); c.rotate(t * .5); c.translate(-s.mx, -s.my); }
      else if (s.art === 'schwebt') c.translate(sin(t * .5) * 2, sin(t * 1.05) * 5 - 3);
      else if (s.art === 'schwebt2') { c.translate(sin(t * .35) * 6, sin(t * .9) * 2); c.rotate(sin(t * .9 + 1) * .02); }
      else if (s.art === 'schaukelt') { c.translate(s.mx, s.oben); c.rotate(sin(t * 1.7) * .13); c.translate(-s.mx, -s.oben); }
      else if (s.art === 'falter') { c.translate(sin(t * .9 + i * 2) * 9 + s.mx, cos(t * 1.3 + i) * 7 + s.my); c.scale(.35 + .65 * Math.abs(sin(t * 7 + i * 1.7)), 1); c.translate(-s.mx, -s.my); }
      else c.translate(sin(t * 1.6 + i * 2.1) * 13 + sin(t * 9 + i) * 1.2, cos(t * 2.1 + i * 1.3) * 8);
      male(c, s);
      c.restore();
    });
    if (d.k === 'teich') maleFall();
    c.restore();
  }
  // Wasser fällt vor dem Felsen herunter, unten schäumt es und zieht Kreise
  function maleFall() {
    c.lineCap = 'round'; c.strokeStyle = '#fff';
    if (!winter) {
      c.lineWidth = 2.6;
      for (let i = 0; i < 7; i++) { const u = (t * .95 + i * .37) % 1, x = -11 + i * 4, y = -70 + u * 42; c.globalAlpha = sin(u * PI) * .85; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (i - 3) * .35, y + 9); c.stroke(); }
      c.fillStyle = '#fff';
      for (let i = 0; i < 5; i++) { const u = (t * 1.4 + i * .23) % 1; c.globalAlpha = (1 - u) * .8; c.beginPath(); c.arc(-16 + i * 8, -25 - sin(u * PI) * 7, 2.6 - u * 1.2, 0, 7); c.fill(); }
    }
    c.lineWidth = 2;
    for (let i = 0; i < 2; i++) { const u = (t * .38 + i * .5) % 1; c.globalAlpha = (1 - u) * .5; c.beginPath(); c.ellipse(-1, -8, 16 + u * 34, 4 + u * 13, 0, 0, 7); c.stroke(); }
  }
  function stern(x, y, g, a) {
    c.globalAlpha = a; c.beginPath();
    c.moveTo(x, y - g); c.quadraticCurveTo(x, y, x + g, y); c.quadraticCurveTo(x, y, x, y + g); c.quadraticCurveTo(x, y, x - g, y); c.quadraticCurveTo(x, y, x, y - g); c.fill();
  }
  function maleSee() {
    c.save(); c.fillStyle = zeit.nacht ? '#CFE3FF' : '#fff';
    WASSER.forEach(([x, y], i) => { const a = sin(t * 1.3 + i * 2.4); if (a > 0) stern(x + i % 3 * 4, y, 3 + a * 5, a * .9); });
    c.restore();
  }
  function maleRauch() {
    c.save(); c.fillStyle = zeit.nacht ? '#B9B4D0' : '#fff';
    for (let i = 0; i < 5; i++) { const u = (t * .13 + i / 5) % 1; c.globalAlpha = sin(Math.min(1, u * 1.15) * PI) * .42; c.beginPath(); c.arc(118 + sin(u * 5 + i) * 5 + u * 20, 100 - u * 62, 4 + u * 11, 0, 7); c.fill(); }
    c.restore();
  }
  function maleWolke() {
    if (!wolke) {
      wolke = el('canvas', { width: 128, height: 64 });
      const w = wolke.getContext('2d');
      w.scale(1, .5);
      for (const [x, y, r] of [[64, 64, 62], [34, 72, 34], [96, 60, 32]]) { const g = w.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgb(24 48 40 / .5)'); g.addColorStop(1, 'rgb(24 48 40 / 0)'); w.fillStyle = g; w.fillRect(0, 0, 128, 128); }
    }
    c.save(); c.globalAlpha = winter ? .16 : .3;
    for (let i = 0; i < 2; i++) c.drawImage(wolke, (t * 8 + i * 420) % 840 - 340, 330 + i * 170, 330, 150);
    c.restore();
  }
  function maleWetter() {
    c.save();
    if (winter) {
      c.fillStyle = '#fff'; c.globalAlpha = .9; c.beginPath();
      for (let i = 0; i < 54; i++) { const r = 1.3 + i % 4 * .6, x = (wuerfel(i) * 400 + sin(t * .7 + i) * 12 + t * 4) % 400, y = (wuerfel(i + 99) * 740 + t * (17 + r * 9)) % 740 - 10; c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); }
      c.fill();
    } else if (zeit.jahr !== 'sommer' && tag) {
      for (let i = 0; i < 8; i++) { const y = (i * 151 + t * (20 + i % 3 * 5)) % 780 - 30, x = (i * 97 + sin(t * .8 + i * 2) * 26 + t * 7) % 430 - 20; sprite(zeit.jahr === 'herbst' ? i % 2 ? 'blatt' : 'blatt2' : 'bluete', x, y, 1.15, t * (.6 + i * .12) + i, .35 + .65 * Math.abs(cos(t * 1.4 + i)), .95); }
    }
    if (zeit.nacht && !winter) {
      c.fillStyle = '#FFF2A0';
      for (let i = 0; i < 10; i++) { const a = .5 + .5 * sin(t * 1.5 + i * 2.1), x = 40 + (i * 83) % 320 + sin(t * .4 + i) * 22, y = 350 + (i * 61) % 260 + cos(t * .5 + i * 1.7) * 16; c.globalAlpha = a * .28; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.globalAlpha = a; c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill(); }
    }
    c.restore();
  }
  function maleGast(g) {
    const sitzt = g.tat === 'sitzt', art = winter ? 'robin' : 'vogel', h = sitzt ? Math.abs(sin(g.hopp / .3 * PI)) * 5 : 0;
    if (sitzt) { c.save(); c.globalAlpha = .22; c.fillStyle = '#1F3310'; c.beginPath(); c.ellipse(g.x, g.y + 4, 10, 3, 0, 0, 7); c.fill(); c.restore(); }
    c.save(); c.translate(g.x, g.y - h); c.scale(g.seite, 1); if (sitzt) { if (g.pickt > 0) c.rotate(-.5 * Math.abs(sin(g.pickt * 11))); }
    else c.rotate(.12);
    sprite(art, 0, 0);
    if (!sitzt) { c.translate(0, -9); c.scale(1, sin(t * 26)); c.translate(0, 9); sprite(winter ? 'robinschwinge' : 'schwinge', 0, 0, 1.15); }
    c.restore();
  }
  function maleHeu(h) { const s = .45 + .55 * Math.min(1, h.rest); sprite('heu', h.x, h.y - (1 - Math.min(1, h.fall / .22)) * 46, s, 0, 1, h.rest > 0 ? 1 : 0); }
  function maleTeilchen() {
    for (const p of teilchen) {
      if (p.t < 0) continue;
      const u = p.t / p.dauer, a = Math.min(1, u * 8) * Math.min(1, (1 - u) * 2.2);
      if (p.name === 'z') sprite('z', p.x + sin(p.t * 2.4) * 4, p.y, .6 + u * .6, 0, 1, a);
      else if (p.name === 'halm') { c.save(); c.globalAlpha = a; c.strokeStyle = '#FFDD7C'; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + cos(p.ph + p.t * 9) * 5, p.y + sin(p.ph + p.t * 9) * 5); c.stroke(); c.restore(); }
      else sprite(p.name, p.x + sin(p.t * 4 + p.ph) * 4, p.y, p.gr * (.6 + Math.min(1, u * 6) * .4), sin(p.t * 3 + p.ph) * .16, 1, a);
    }
  }
  function zeichne() {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, leinwand.width, leinwand.height);
    c.setTransform(q, 0, 0, q, 0, 0);
    baeume.forEach(maleBaum);
    if (ort === 'hof' && baeume.length) maleRauch();
    if (ort === 'see' && baeume.length) maleSee();
    if (tag) maleWolke();
    if (!gesperrt) {
      const dinge = [...heu.map(h => [h.y - 1, maleHeu, h]), ...[...deko.values()].map(d => [d.y, maleDeko, d]), ...[...tiere.values()].map(v => [v.y, v => {
        if (v.id === gewaehlt) { c.save(); c.globalAlpha = .7 + sin(t * 4) * .25; c.strokeStyle = '#FFF3B8'; c.lineWidth = 3; c.beginPath(); c.ellipse(v.x, v.y, 44 * v.gr, 13 * v.gr, 0, 0, 7); c.stroke(); c.restore(); }
        if (bauend) c.globalAlpha = .3;
        maleTier(c, v, t, q);
        c.globalAlpha = 1;
      }, v]), ...gaeste.map(g => [g.tat === 'sitzt' ? g.y : 999, maleGast, g])].sort((a, b) => a[0] - b[0]);
      for (const [, maleDing, d] of dinge) maleDing(d);
    }
    for (const f of falter) for (const s of [-1, 1]) sprite(f.f, f.x, f.y, .72, f.w * .05, s * (.25 + .75 * Math.abs(sin(t * 8 + f.ph))));
    maleTeilchen();
    maleWetter();
  }

  // ---------- Takt ----------
  function bewegeGaeste(dt) {
    if (tag && !gesperrt && !bauend && (naechsterGast -= dt) < 0 && !gaeste.length) {
      const p = platz({ id: 'gast', x: 195, y: 420 });
      naechsterGast = zufall(14, 28);
      if (p) for (let i = 0; i < (Math.random() < .4 ? 2 : 1); i++) { const s = Math.random() < .5 ? 1 : -1; gaeste.push({ tat: 'kommt', x: s > 0 ? 420 + i * 30 : -30 - i * 30, y: p.y - 190, zx: p.x + i * 30, zy: p.y + i * 6, seite: s, bis: zufall(6, 11), hopp: 0, pickt: 0 }); }
    }
    for (const g of [...gaeste]) {
      if (g.tat === 'sitzt') {
        g.bis -= dt; g.hopp = Math.max(0, g.hopp - dt); g.pickt = Math.max(0, g.pickt - dt);
        if (g.hopp > 0) g.x -= g.seite * dt * 22;
        else if (!g.pickt && Math.random() < dt * 1.1) { if (Math.random() < .5) g.pickt = .56; else { if (Math.random() < .4) g.seite *= -1; g.hopp = .3; } }
        // Kommt ein Tier zu nah, fliegt er weg
        if (g.bis < 0 || [...tiere.values()].some(v => v.tempo > 0 && Math.hypot(v.x - g.x, v.y - g.y) < 46)) { g.tat = 'geht'; g.zx = g.seite > 0 ? -60 : 450; g.zy = g.y - 260; }
        continue;
      }
      const dx = g.zx - g.x, dy = g.zy - g.y, rest = Math.hypot(dx, dy), s = Math.min(rest, dt * (g.tat === 'kommt' ? Math.max(50, Math.min(150, rest * 1.5)) : 150));
      if (rest < 2) { if (g.tat === 'kommt') g.tat = 'sitzt'; else gaeste.splice(gaeste.indexOf(g), 1); continue; }
      g.seite = dx < 0 ? 1 : -1; g.x += dx / rest * s; g.y += dy / rest * s;
    }
  }
  function lebeWeiter(dt) {
    t += dt;
    welt.tiere = [...tiere.values()];
    for (const v of welt.tiere) lebe(v, welt, t, dt);
    for (const d of deko.values()) if (d.hopp > 0) d.hopp = Math.max(0, d.hopp - dt);
    for (const h of [...heu]) { h.fall += dt; if (h.rest <= 0 || !welt.tiere.some(v => v.haufen === h)) heu.splice(heu.indexOf(h), 1); }
    for (const p of [...teilchen]) { p.t += dt; if (p.t < 0) continue; p.vy += (p.g ?? 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > p.dauer) teilchen.splice(teilchen.indexOf(p), 1); }
    for (const f of falter) { f.w += sin(t * .7 + f.ph) * dt * 1.6 + zufall(-1, 1) * dt * 3; if (f.x < 24 || f.x > 366 || f.y < 300 || f.y > 620) f.w = Math.atan2(460 - f.y, 195 - f.x); f.x += cos(f.w) * 24 * dt; f.y += sin(f.w) * 17 * dt + sin(t * 5 + f.ph) * .3; }
    bewegeGaeste(dt);
  }
  // Schafft das Handy den Takt nicht, wird gröber gemalt. Hilft das nichts, bleibt es fein. Ist das Malen selbst zu langsam,
  // laufen gleichmäßige 30 Bilder je Sekunde, das wirkt ruhiger als ein ständiges Auf und Ab.
  let summe = 0, zahl = 0, malzeit = 4, vorherMs = 0, fertig = false;
  function pruefe(ms) {
    if (fertig || ms > 120 || t < 2) return;
    summe += ms;
    if (++zahl < 90) return;
    const mittel = summe / zahl;
    summe = zahl = 0;
    if (vorherMs && mittel > vorherMs * .88) { fertig = true; halb = malzeit > 9; sparsam = Math.max(0, sparsam - 1); miss(e); return; }
    vorherMs = 0;
    if (mittel < 21) return;
    if (sparsam < FEIN.length - 1) { vorherMs = mittel; sparsam++; miss(e); } else fertig = true;
  }
  const rege = () => teilchen.some(p => p.name !== 'z') || gaeste.length || [...tiere.values()].some(v => v.tempo > 0 || v.huepft > 0 || v.haufen || Math.abs(v.seite - v.wende) > .01) || [...deko.values()].some(d => d.gehoben || d.hopp > 0);
  function takt(z) {
    zeiger = requestAnimationFrame(takt);
    const roh = z - vor;
    vor = z;
    if (document.querySelector('dialog[open]')) { letzt = z; return; }
    // Steht gerade alles, reichen 30 Bilder je Sekunde. Das schont den Akku.
    if (z - letzt < (!halb && rege() ? 12 : 30)) return;
    const dt = Math.min(.05, (z - letzt) / 1000);
    letzt = z;
    const los = performance.now();
    lebeWeiter(dt);
    zeichne();
    malzeit += (performance.now() - los - malzeit) * .03;
    pruefe(roh);
  }
  function an() { cancelAnimationFrame(zeiger); letzt = vor = performance.now(); if (ruhig()) zeichne(); else zeiger = requestAnimationFrame(takt); }
  const aus = () => { cancelAnimationFrame(zeiger); zeiger = 0; };

  return {
    grund, leinwand, miss, zeigeOrt, bereite, an, aus, tiere, deko,
    neu: () => { if (ruhig()) zeichne(); },
    baut(b) { bauend = b; },
    waehle(id) { gewaehlt = id; const v = tiere.get(id); if (v?.tat === 'geht') Object.assign(v, { zx: v.x, zy: v.y, dann: null }); if (ruhig()) zeichne(); },
    setzeTier(wer, stufe, p) {
      let v = tiere.get(wer.id);
      if (!v) { v = neuesTier(wer, p, zeit.nacht); v.wende = v.seite; v.wer = wer; v.stufe = stufe; v.gr = laenge(v); if (ruhig()) v.da = 1; tiere.set(wer.id, v); if (lauf) holeTier(v); }
      v.stufe = stufe;
      return v;
    },
    stelle(k, d) { const s = { k, hopp: 0, ...d }; deko.set(k, s); holeDeko(s); return s; },
    streichle(id) {
      const v = tiere.get(id);
      if (!v) return;
      if (!ruhig()) return streichle(v, welt);
      v.froh = 1; zeichne(); setTimeout(() => { v.froh = 0; zeichne(); }, 1200);
    },
    fuettere(id, gold) { const v = tiere.get(id); if (!v || ruhig()) return; fuettere(v, welt); if (gold) { const [x, y] = kopfPunkt(v); welt.teilchen('gold', x, y - 8, { vx: 0, vy: -44, dauer: 1.7, gr: 1.3 }); } },
    feiere(id) { const v = tiere.get(id); if (v && !ruhig()) { v.froh = 2.4; v.huepft = 1.68; welt.herzen(v, 9); } },
    wer: (x, y) => [...tiere.values()].filter(v => trifft(v, x, y)).sort((a, b) => b.y - a.y)[0]?.id ?? null,
  };
}
