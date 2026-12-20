// Hof: Tiere streicheln und füttern, bauen, Album und Briefchen. Verlässt sie den Tab, hört alles auf.
// Es gibt mehrere Grundstücke (ORTE in hof.js). Gezeichnet ist immer nur das, was gerade zu sehen ist.
import { el, hinweis, ICON } from './ui.js';
import { ruhig, wert } from './einstellungen.js';
import { herz, portrait, tier } from './tiere.js';
import { DEKO, dekoBild, gluehwuermchen, preis, regal, schneefall, szene } from './hofszene.js';
import { aendereTier, fuettere, gibZurueck, GOLD, HEU, HOECHSTENS, JE_GOLD, JE_STUFE, kaufe, kaufeOrt, ladeHof, LOHN, meldeNeues, neuerBrief, ORTE, stelleHin, stufe, STUFEN } from './hof.js';
import { herzregen } from './herzen.js';
import { tiefer } from './zurueck.js';

const NICHT_GESPEICHERT = 'Das konnte ich nicht speichern. Bitte noch einmal versuchen.';
const WIESE = { fruehling: '#54A23A', sommer: '#4A9A31', herbst: '#7E8E33', winter: '#CBDBE8', nacht: '#3C5552' };
const zwischen = (a, b, c) => Math.min(Math.max(a, b), c);

function stimmung() {
  const d = new Date(), h = d.getHours(), m = d.getMonth();
  if (!wert('hofZeiten')) return { jahr: 'sommer', nacht: false, abend: false, muetze: false };
  return { jahr: m === 11 || m < 2 ? 'winter' : m < 5 ? 'fruehling' : m < 8 ? 'sommer' : 'herbst', nacht: h >= 20 || h < 6, abend: h >= 17 && h < 20, muetze: m === 11 };
}

export function zeigeHof(seite, fuss) {
  let weg = false, hof = null, gewaehlt = null, gestalten = false, unten = 720, brief = null, einheit = 1, hub = 0, obenWeg = 0, ort = 'hof', wisch = 0, wechselt = false, imAlbum = false;
  const zeit = stimmung(), vieh = new Map(), deko = new Map(), uhren = new Set(), bauen = wert('hofDeko');
  const spaeter = (fn, ms) => { const u = setTimeout(() => { uhren.delete(u); if (!weg) fn(); }, ms); uhren.add(u); };
  fuss.replaceChildren();

  // ---------- Aufbau ----------
  const grund = el('div'), buehne = el('div', { className: 'buehne' + (zeit.nacht ? ' nacht' : ''), onclick: e => { if (!e.target.closest('.vieh, .deko')) waehle(null); } }, grund);
  const maleGrund = () => { grund.innerHTML = szene(zeit, ort) + (zeit.nacht && zeit.jahr !== 'winter' ? gluehwuermchen() : '') + (zeit.jahr === 'winter' ? schneefall() : ''); };
  const heuZahl = el('span', { textContent: '…' }), goldZahl = el('span', { textContent: '…' }), pult = el('div', { className: 'pult', hidden: true });
  const dekoKnopf = el('button', { textContent: 'Bauen', onclick: () => gestalte(!gestalten) });
  const albumKnopf = el('button', { textContent: 'Album', onclick: oeffneAlbum });
  const briefKnopf = el('button', { ariaLabel: 'Briefchen', html: ICON.brief, hidden: true, onclick: oeffneBriefe });
  const pfeil = (r, name) => el('button', { className: r < 0 ? '' : 'rechts', ariaLabel: name, html: ICON.zurueck, onclick: () => wechsle(r) });
  const links = pfeil(-1, 'Voriges Grundstück'), rechts = pfeil(1, 'Nächstes Grundstück'), ortName = el('b', { role: 'status' });
  const wegweiser = el('div', { className: 'wegweiser' }, links, ortName, rechts);
  const hud = el('div', { className: 'hud' },
    el('div', { className: 'vorrat' }, wert('hofFuettern') && el('span', { role: 'img', ariaLabel: 'Heu', html: HEU }), wert('hofFuettern') && heuZahl, bauen && el('span', { role: 'img', ariaLabel: 'Gold', html: GOLD }), bauen && goldZahl),
    albumKnopf, briefKnopf, el('div', { className: 'zweite' }, wegweiser, bauen && dekoKnopf));

  function messe() {
    const W = seite.clientWidth, H = seite.clientHeight, e = einheit = Math.max(W / 390, H / 720), oben = zwischen(0, 720 - H / e, 70);
    unten = H / e + oben;
    obenWeg = oben;
    buehne.style.setProperty('--e', e + 'px');
    // Beim Bauen rückt der Hof hoch, damit auch die Sachen hinter dem Pult erreichbar sind
    hub = gestalten ? zwischen(0, hub, pult.offsetHeight + 8) : 0;
    buehne.style.transform = `translate(${(W - 390 * e) / 2 + wisch}px, ${-oben * e - hub}px)`;
    for (const d of deko.values()) d.setze();
  }
  const groesse = new ResizeObserver(messe);
  // Holt ein Stück Deko in die Mitte zwischen Knöpfen und Pult
  function zeigeDeko(k) { const d = deko.get(k); if (!d) return; const frei = seite.clientHeight - pult.offsetHeight; hub = (Math.min(d.p.y, tiefste()) - obenWeg) * einheit - frei * .72; messe(); }
  // Tiefster Punkt, an dem etwas stehen darf, ohne hinter dem Pult zu verschwinden
  const tiefste = () => Math.min(690, unten - 22);
  function setzeOrt(e, x, y) { e.style.setProperty('--x', x); e.style.setProperty('--y', y); e.style.zIndex = Math.round(y); }

  // Ein Finger auf dem Boden: beim Bauen hoch und runter schieben, sonst zur Seite zum nächsten Grundstück
  let griff = null, gewischt = false;
  buehne.addEventListener('pointerdown', e => {
    gewischt = false;
    if (!e.isPrimary || wechselt || gestalten && e.target.closest('.deko')) return;
    griff = { x: e.clientX, y: e.clientY, hub, id: e.pointerId };
  });
  buehne.addEventListener('pointermove', e => {
    if (!griff || e.pointerId !== griff.id) return;
    const dx = e.clientX - griff.x, dy = e.clientY - griff.y;
    if (!griff.fest) {
      if (Math.hypot(dx, dy) < 12) return;
      if (!gestalten && (Math.abs(dy) > Math.abs(dx) || sichtbar().length < 2)) { griff = null; return; }
      griff.fest = gewischt = true;
      buehne.setPointerCapture(e.pointerId);
      buehne.classList.add('geschoben');
    }
    if (gestalten) hub = griff.hub - dy; else wisch = nachbar(dx < 0 ? 1 : -1) ? dx : dx / 4;
    messe();
  });
  const los = e => {
    if (!griff) return;
    const { fest } = griff, r = wisch < 0 ? 1 : -1;
    griff = null;
    if (!fest) return;
    buehne.classList.remove('geschoben');
    if (!gestalten && e.type === 'pointerup' && Math.abs(wisch) > 56 && nachbar(r)) return wechsle(r);
    wisch = 0;
    messe();
  };
  buehne.addEventListener('pointerup', los);
  buehne.addEventListener('pointercancel', los);
  buehne.addEventListener('click', e => { if (gewischt) { gewischt = false; e.stopPropagation(); } }, true);

  // ---------- Grundstücke ----------
  const gehoertOrt = id => !ORTE[id].preis || !!hof?.orte.has(id), gesperrt = () => !gehoertOrt(ort);
  const sichtbar = () => Object.keys(ORTE).filter(id => bauen || gehoertOrt(id));
  const nachbar = r => { const s = sichtbar(); return s[s.indexOf(ort) + r]; };
  function wechsle(r, ziel = nachbar(r)) {
    if (!hof || !ziel || ziel === ort || wechselt) return;
    if (gestalten) gestalte(false);
    const neu = () => { ort = ziel; maleOrt(); };
    seite.querySelector('.schild')?.remove();
    if (ruhig()) { wisch = 0; neu(); return messe(); }
    wechselt = true;
    wisch = -r * seite.clientWidth;
    messe();
    spaeter(() => {
      neu();
      buehne.classList.add('geschoben');
      wisch = r * seite.clientWidth;
      messe();
      void buehne.offsetWidth;
      buehne.classList.remove('geschoben');
      wisch = 0;
      messe();
      wechselt = false;
    }, 240);
  }
  function maleOrt() {
    maleGrund();
    for (const v of vieh.values()) v.knopf.remove();
    vieh.clear();
    buehne.classList.toggle('gesperrt', gesperrt());
    dekoKnopf.hidden = gesperrt();
    wegweiser.hidden = sichtbar().length < 2;
    ortName.textContent = ORTE[ort].name;
    links.disabled = !nachbar(-1);
    rechts.disabled = !nachbar(1);
    maleDeko();
    maleTiere();
    waehle(null);
  }
  function maleAngebot() {
    const o = ORTE[ort], balken = el('i'), reicht = hof.gold >= o.preis;
    balken.style.transform = `scaleX(${Math.min(1, hof.gold / o.preis)})`;
    pult.hidden = false;
    pult.replaceChildren(el('header', {}, el('div', {}, el('b', { textContent: o.name }), el('br'), el('small', { textContent: o.text }), el('div', { className: 'balken' }, balken))),
      el('button', { className: reicht ? 'voll2 breit' : 'leer2 breit', html: GOLD, onclick: kaufOrt }, reicht ? `Freischalten für ${o.preis}` : `${hof.gold} von ${o.preis} Gold`));
  }
  async function kaufOrt() {
    const o = ORTE[ort], id = ort;
    if (hof.gold < o.preis) return hinweis(`Dafür fehlen noch ${o.preis - hof.gold} Gold. Jede fertige Liste bringt ${LOHN}.`);
    let wer;
    try { wer = await kaufeOrt(id); } catch { return hinweis(NICHT_GESPEICHERT); }
    await laden();
    if (weg || ort !== id) return;
    maleOrt();
    herzregen();
    zeigeSchild(`${o.name} gehört jetzt dir`, wer ? `${wer} ist gleich mitgekommen. Wer wo wohnt, bestimmst du, wenn du im Album auf ein Tier tippst.` : 'Hier ist Platz für neue Tiere und viel Schönes.');
  }
  function zeigeSchild(titel, text) {
    seite.querySelector('.schild')?.remove();
    const s = el('button', { className: 'schild', onclick: () => s.remove() }, el('b', { textContent: titel }), el('span', { textContent: text }));
    seite.append(s);
    spaeter(() => s.remove(), 9000);
  }

  // ---------- Deko: auf jedem Grundstück eigene Stücke ----------
  const schluessel = k => ort === 'hof' ? k : `${k}@${ort}`, satz = k => hof.deko.get(schluessel(k));
  const steht = k => satz(k)?.steht ?? !preis(ort, k), gehoert = k => !!satz(k) || !preis(ort, k);
  function maleDeko() {
    for (const d of deko.values()) d.knopf.remove();
    deko.clear();
    if (gesperrt()) return;
    for (const k of regal(ort)) if (gehoert(k) && steht(k)) baueDeko(k);
  }
  function baueDeko(k) {
    const d = DEKO[k], s = satz(k), p = { x: s?.x ?? d.x, y: s?.y ?? d.y };
    const knopf = el('button', { className: 'deko', tabIndex: gestalten ? 0 : -1, ariaLabel: `${d.name} verschieben`, html: dekoBild(k, zeit) });
    const eintrag = { knopf, p, r: d.r, setze: () => setzeOrt(knopf, p.x, Math.min(p.y, tiefste())) };
    const [bx, by, bw] = d.b;
    knopf.style.cssText = `--bx:${bx};--by:${by};--bw:${bw}`;
    const zieh = (x, y) => { p.x = Math.round(zwischen(16, x, 374)); p.y = Math.round(zwischen(d.min ?? 334, y, tiefste())); eintrag.setze(); };
    const id = schluessel(k), sichere = () => stelleHin(id, { x: p.x, y: p.y, steht: true }).then(([neu]) => hof.deko.set(id, neu)).catch(() => hinweis(NICHT_GESPEICHERT));
    let halt = null;
    knopf.addEventListener('pointerdown', e => { if (!gestalten || !e.isPrimary) return; halt = { dx: p.x - e.clientX / einheit, dy: Math.min(p.y, tiefste()) - e.clientY / einheit }; knopf.setPointerCapture(e.pointerId); knopf.classList.add('gehoben'); });
    knopf.addEventListener('pointermove', e => { if (halt) zieh(e.clientX / einheit + halt.dx, e.clientY / einheit + halt.dy); });
    const lass = () => { if (!halt) return; halt = null; knopf.classList.remove('gehoben'); sichere(); };
    knopf.addEventListener('pointerup', lass);
    knopf.addEventListener('pointercancel', lass);
    knopf.addEventListener('keydown', e => { const w = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (!gestalten || !w) return; e.preventDefault(); zieh(p.x + w[0], p.y + w[1]); sichere(); });
    eintrag.setze();
    deko.set(k, eintrag);
    buehne.append(knopf);
  }
  function gestalte(an) {
    gestalten = an;
    waehle(null);
    seite.classList.toggle('gestaltet', an);
    dekoKnopf.setAttribute('aria-pressed', String(an));
    maleDeko();
    if (an) maleLaden();
    hub = innerHeight;
    messe();
  }
  function maleLaden(zu) {
    const alt = pult.querySelector('.laden')?.scrollLeft ?? 0;
    const laden = el('div', { className: 'laden' }, regal(ort).map(k => {
      const d = DEKO[k], kostet = preis(ort, k), meins = gehoert(k), da = meins && steht(k);
      return el('button', { 'data-k': k, className: meins ? 'meins' : hof.gold < kostet ? 'teuer' : '', ...(meins ? { 'aria-pressed': String(da) } : {}), onclick: () => meins ? raeume(k, !da) : kauf(k) },
        el('i', { html: dekoBild(k, { jahr: zeit.jahr, nacht: false }) }), el('b', { textContent: d.name }), meins ? el('small', { textContent: da ? 'Steht hier' : 'Hinstellen' }) : el('small', { html: GOLD }, String(kostet)));
    }));
    pult.hidden = false;
    pult.replaceChildren(el('header', {}, el('div', {}, el('b', { textContent: `${ORTE[ort].name} schmücken` }), el('br'), el('small', { textContent: 'Zieh die Sachen, wohin du magst' })), el('button', { className: 'leer2', textContent: 'Fertig', onclick: () => gestalte(false) })), laden);
    laden.scrollLeft = alt;
    if (zu) laden.querySelector(`[data-k=${zu}]`)?.focus({ preventScroll: true });
  }
  // Neues steht dort, wo es hinpasst: am liebsten am vorgesehenen Platz, sonst möglichst weit weg von allem anderen
  function freierOrt(d) {
    const a = d.min ? d.min + 30 : 350, z = d.min ? 290 : tiefste();
    const luft = p => Math.min(9, ...[...deko.values()].map(x => Math.hypot(p.x - x.p.x, (p.y - x.p.y) * 1.800) / (d.r + x.r)));
    let best = { x: d.x, y: Math.min(d.y, z) };
    for (let i = 0; i < 60 && luft(best) < 1; i++) { const p = { x: Math.round(d.r + Math.random() * ((d.min ? 250 : 390) - 2 * d.r)), y: Math.round(a + Math.random() * (z - a)) }; if (luft(p) > luft(best)) best = p; }
    return best;
  }
  async function raeume(k, da) {
    const id = schluessel(k), p = { x: satz(k)?.x ?? DEKO[k].x, y: satz(k)?.y ?? DEKO[k].y };
    try { const [s] = await stelleHin(id, { ...p, steht: da }); hof.deko.set(id, s); } catch { return hinweis(NICHT_GESPEICHERT); }
    if (weg || !gestalten) return;
    maleDeko();
    maleLaden(k);
    if (da) zeigeDeko(k);
  }
  async function kauf(k) {
    const d = DEKO[k], id = schluessel(k), kostet = preis(ort, k), hier = ort;
    if (hof.gold < kostet) return hinweis(`Dafür fehlen noch ${kostet - hof.gold} Gold. Jede fertige Liste bringt ${LOHN}.`);
    try { await kaufe(id, kostet, freierOrt(d)); } catch { return hinweis(NICHT_GESPEICHERT); }
    await laden();
    if (weg || !gestalten) return;
    maleDeko();
    maleLaden(k);
    zeigeDeko(k);
    deko.get(k)?.knopf.classList.add('freut');
    hinweis(`Gekauft: ${d.name}`, { text: 'Rückgängig', tu: async () => {
      try { await gibZurueck(id, kostet); } catch { return hinweis(NICHT_GESPEICHERT); }
      await laden();
      if (weg || ort !== hier) return;
      maleDeko();
      if (gestalten) maleLaden(k);
    } }, 5000);
  }

  // ---------- Tiere ----------
  function freierPlatz(eigen) {
    let p;
    for (let i = 0; i < 30; i++) {
      p = { x: 44 + Math.random() * 300, y: 352 + Math.random() * Math.max(40, tiefste() - 110 - 352) };
      const stoesst = [...deko.values()].some(d => Math.hypot((p.x - d.p.x) / d.r, (p.y - d.p.y) / (d.r * .5)) < 1) || [...vieh].some(([id, v]) => id !== eigen && Math.hypot(p.x - v.x, (p.y - v.y) * 1.600) < 66);
      if (!stoesst) break;
    }
    return p;
  }
  function maleTiere() {
    const da = hof.tiere.filter(t => !t.stall && t.ort === ort), bleiben = new Set(da.map(t => t.id));
    for (const [id, v] of vieh) if (!bleiben.has(id)) { v.knopf.remove(); vieh.delete(id); }
    for (const t of da) {
      let v = vieh.get(t.id);
      if (!v) {
        const knopf = el('button', { className: 'vieh', onclick: () => { if (gewaehlt !== t.id) waehle(t.id); streichle(t.id); } }, el('span', { html: tier(t.art, t.fell, { schlaf: zeit.nacht, muetze: zeit.muetze, herz: t.herz }) }));
        v = { knopf, ...freierPlatz(t.id) };
        vieh.set(t.id, v);
        setzeOrt(knopf, v.x, v.y);
        buehne.append(knopf);
      }
      v.knopf.ariaLabel = `${t.name} streicheln`;
      v.knopf.dataset.stufe = stufe(t.futter);
    }
  }
  const finde = id => hof.tiere.find(t => t.id === id);
  function waehle(id) {
    if (!hof) return;
    gewaehlt = id;
    for (const [k, v] of vieh) v.knopf.classList.toggle('an', k === id);
    if (id) malePult(); else if (!gestalten) { if (gesperrt()) maleAngebot(); else pult.hidden = true; }
  }
  // Solange ein Tier wächst, zählt der Balken bis zur nächsten Stufe. Große Tiere bedanken sich mit Gold.
  function malePult() {
    const t = finde(gewaehlt), s = stufe(t.futter), gross = s === 2, satt = gross && !bauen, balken = el('i');
    const ist = gross ? (t.futter - 2 * JE_STUFE) % JE_GOLD : t.futter % JE_STUFE, soll = gross ? JE_GOLD : JE_STUFE;
    balken.style.transform = `scaleX(${satt ? 1 : ist / soll})`;
    const waechst = wert('hofFuettern');
    const fokus = pult.contains(document.activeElement) && document.activeElement.dataset.tu;
    pult.hidden = false;
    pult.replaceChildren(
      el('header', {}, el('button', { className: 'kopfb', 'data-tu': 'blatt', ariaLabel: `Mehr über ${t.name}`, html: portrait(t.art, t.fell, { herz: t.herz }), onclick: () => oeffneTier(t) }),
        el('div', {}, el('b', { textContent: t.name }), waechst && el('small', { textContent: ' ' + STUFEN[s] }), waechst && el('div', { className: 'balken' + (gross ? ' golden' : '') }, balken)),
        waechst && (satt ? el('small', { textContent: 'Ausgewachsen' }) : el('small', { className: 'ziel', html: gross ? GOLD : '' }, `${ist} von ${soll}`))),
      el('div', { className: 'zwei' }, waechst && !satt && el('button', { className: 'voll2', 'data-tu': 'futter', html: HEU, onclick: () => fuettern(t.id) }, 'Füttern'),
        el('button', { className: 'leer2', 'data-tu': 'herz', html: ICON.wuensche, onclick: () => streichle(t.id) }, 'Streicheln')));
    if (fokus) (pult.querySelector(`[data-tu=${fokus}]`) ?? pult.querySelector('[data-tu=herz]')).focus({ preventScroll: true });
  }
  function fliege(v, html, n = 1) {
    if (ruhig()) return;
    const r = v.knopf.getBoundingClientRect(), q = seite.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const h = el('div', { className: 'flug', ariaHidden: 'true', html });
      h.style.cssText = `left:${r.left - q.left + r.width * (.2 + i * .2)}px;top:${r.top - q.top + r.height * .25 + i % 2 * 14}px;animation-delay:${i * 90}ms`;
      seite.append(h);
      spaeter(() => h.remove(), 1400);
    }
  }
  function freut(v) { v.knopf.classList.remove('freut'); void v.knopf.offsetWidth; v.knopf.classList.add('freut'); }
  function streichle(id) {
    const v = vieh.get(id);
    if (!v) return;
    freut(v);
    fliege(v, `<svg viewBox="-7 -7 14 13">${herz(0, 0, 1, '#E8718B')}</svg>`, 4);
  }
  async function fuettern(id) {
    if (hof.heu < 1) return hinweis('Kein Heu mehr. Jeder abgehakte Eintrag bringt neues.');
    let r;
    try { r = await fuettere(id, bauen); } catch { return hinweis(NICHT_GESPEICHERT); }
    if (weg || !r) return;
    const t = finde(id), v = vieh.get(id);
    t.futter = r.futter;
    hof.heu = r.heu;
    hof.gold = r.gold;
    zeigeVorrat();
    if (gewaehlt === id) malePult();
    if (!v) return;
    freut(v);
    fliege(v, r.fund ? GOLD : HEU);
    if (r.gewachsen) {
      v.knopf.dataset.stufe = stufe(t.futter);
      herzregen();
      hinweis(stufe(t.futter) < 2 ? `${t.name} ist gewachsen` : bauen ? `${t.name} ist jetzt groß und findet beim Füttern Gold` : `${t.name} ist jetzt groß`, null, 4000);
    }
  }
  function laufLos() {
    if (zeit.nacht || document.hidden || ruhig() || gestalten || wechselt || !hof || document.querySelector('dialog[open]')) return;
    const frei = [...vieh].filter(([id, v]) => id !== gewaehlt && !v.laeuft);
    if (!frei.length) return;
    const [id, v] = frei[Math.floor(Math.random() * frei.length)], p = freierPlatz(id), weite = Math.hypot(p.x - v.x, p.y - v.y), dauer = zwischen(1.200, weite / 42, 6);
    v.knopf.style.setProperty('--dauer', dauer + 's');
    v.knopf.classList.toggle('rechts', p.x > v.x && finde(id).art !== 'katze');
    v.knopf.classList.remove('freut');
    v.knopf.classList.add('geht');
    v.laeuft = true;
    Object.assign(v, p);
    setzeOrt(v.knopf, p.x, p.y);
    spaeter(() => { v.laeuft = false; v.knopf.classList.remove('geht'); }, dauer * 1000);
  }

  // ---------- Album, Briefchen, Begrüßung ----------
  function oeffneAlbum() {
    if (imAlbum) return;
    imAlbum = true;
    import('./album.js').then(async a => {
      if (weg) return;
      anhalten();
      tiefer(() => { imAlbum = false; starte().catch(nichtGeladen); });
      await a.zeigeAlbum(seite, () => !weg && imAlbum);
    }).catch(f => { console.error(f); if (weg) return; imAlbum = false; starte().catch(nichtGeladen); hinweis('Das ließ sich gerade nicht öffnen.'); });
  }
  const neuLaden = async () => { await laden(); if (weg || !buehne.isConnected) return; maleTiere(); if (gewaehlt && vieh.has(gewaehlt)) malePult(); else waehle(null); };
  function oeffneTier(t) { import('./album.js').then(a => { if (!weg) a.zeigeTier(t, hof, neuLaden); }).catch(() => hinweis('Das ließ sich gerade nicht öffnen.')); }
  function oeffneBriefe() {
    import('./briefe.js').then(b => { if (!weg) b.oeffnePost(hof.briefe, brief, async () => { await laden(); if (!weg) malePost(); }); }).catch(() => hinweis('Das ließ sich gerade nicht öffnen.'));
  }
  function malePost() {
    brief = neuerBrief(hof.briefe);
    briefKnopf.hidden = !wert('hofBriefe') || !brief && !hof.briefe.some(b => b.gelesen);
    briefKnopf.classList.toggle('neu2', !!brief);
    briefKnopf.ariaLabel = brief ? 'Ein neues Briefchen öffnen' : 'Briefchen';
  }
  function zeigeVorrat() { heuZahl.textContent = hof.heu; goldZahl.textContent = hof.gold; }
  async function laden() { hof = await ladeHof(); if (!weg) { zeigeVorrat(); albumKnopf.classList.toggle('neu2', [...hof.fotos.values()].some(f => f.neu)); } }

  // Wer neu eingezogen ist, wird einmal begrüßt und bekommt einen Platz: zu Hause, sonst auf einem anderen Grundstück, sonst im Stall
  async function begruesse() {
    const neue = hof.tiere.filter(t => !t.seit);
    if (!neue.length) return;
    const t = neue.at(-1), erste = t.id === 'rosi';
    for (const n of neue) {
      const frei = Object.keys(ORTE).find(o => gehoertOrt(o) && hof.tiere.filter(x => x.seit && !x.stall && x.ort === o).length < HOECHSTENS);
      const neu = { seit: Date.now(), stall: !frei, ort: frei ?? 'hof' };
      await aendereTier(n.id, neu);
      Object.assign(n, neu);
    }
    if (weg || !buehne.isConnected) return;
    maleTiere();
    if (!pult.hidden) return;
    zeigeSchild(`${t.name} ist eingezogen`, erste ? (wert('hofFuettern') ? 'Tipp sie an. Für jeden abgehakten Eintrag bekommst du Heu, damit wächst sie.' : 'Tipp sie an, sie mag Streicheln.')
      : t.stall ? 'Auf der Wiese ist es gerade voll, deshalb wartet das Tier im Stall. Im Album holst du es heraus.' : t.ort !== ort ? `Hier war es schon voll, such mal bei: ${ORTE[t.ort].name}.` : 'Ein Geschenk für deine fleißigen Einkäufe.');
    if (vieh.has(t.id)) spaeter(() => streichle(t.id), 500);
  }

  let uhr = 0;
  function anhalten() {
    clearInterval(uhr);
    groesse.disconnect();
    uhren.forEach(clearTimeout);
    uhren.clear();
    seite.classList.remove('voll', 'gestaltet');
    seite.style.background = '';
    buehne.classList.remove('geschoben');
    for (const v of vieh.values()) v.laeuft = false;
    gestalten = wechselt = false;
    dekoKnopf.setAttribute('aria-pressed', 'false');
    griff = null;
    wisch = 0;
  }
  async function starte() {
    seite.classList.add('voll');
    seite.style.background = WIESE[zeit.nacht ? 'nacht' : zeit.jahr];
    seite.scrollTop = 0;
    if (!grund.firstChild) maleGrund();
    seite.replaceChildren(buehne, hud, pult);
    messe();
    groesse.observe(seite);
    uhr = setInterval(laufLos, 2600);
    await laden();
    if (weg || imAlbum) return;
    maleOrt();
    malePost();
    meldeNeues(false).catch(() => {});
    await begruesse();
  }
  const nichtGeladen = f => { console.error(f); hinweis('Der Hof ließ sich gerade nicht laden.'); };
  starte().catch(nichtGeladen);
  return () => { weg = true; anhalten(); };
}
