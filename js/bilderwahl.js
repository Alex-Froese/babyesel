// Blätter rund um die Bilder: Lieblingsbild, eigene Bilder, Bildnachweise
import { blatt, el, hinweis, ICON } from './ui.js';
import { wert, setze } from './einstellungen.js';
import { speichereFoto } from './bilder.js';
import { eigene, finde, FOTOS, GRUPPEN, setzeMitte, tierbild } from './fotos.js';

const NICHT_GESPEICHERT = 'Das konnte ich nicht speichern. Bitte noch einmal versuchen.';
const kachel = (f, tu, rest = {}) => el('button', { className: 'kachel', ariaLabel: f.name || 'Eigenes Bild', onclick: tu, ...rest }, tierbild(f, 'klein', ''));
const schalter = (titel, an, tu) => el('label', { className: 'zeile' }, el('span', { textContent: titel }), el('input', { type: 'checkbox', className: 'schalter', checked: an, onchange: e => tu(e.target.checked) }));

export function waehleLieblingsbild(danach) {
  const teil = (titel, fotos) => fotos.length ? el('section', { className: 'gruppe' }, el('h2', { textContent: titel }), el('div', { className: 'kacheln' }, fotos.map(f => kachel(f, () => nimm(f), { 'aria-pressed': String(wert('kopfbild') === 'fest' && wert('kopfbildFest') === f.id) })))) : null;
  async function nimm(f) {
    try { await setze('kopfbildFest', f.id); await setze('kopfbild', 'fest'); } catch { hinweis(NICHT_GESPEICHERT); }
    d.close();
  }
  const d = blatt('Lieblingsbild', el('div', {}, teil('Eigene Bilder', eigene()), Object.entries(GRUPPEN).map(([g, { name }]) => teil(name, FOTOS.filter(f => f.gruppe === g)))), danach);
}

export function zeigeEigene() {
  const raster = el('div', { className: 'kacheln' });
  const datei = el('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true, id: 'eigene-bilder', onchange: () => { const d = [...datei.files]; datei.value = ''; if (d.length) nimmAuf(d); } });
  const plus = el('button', { className: 'kachel plus', ariaLabel: 'Bilder hinzufügen', html: ICON.plus, onclick: () => datei.click() });
  const male = () => raster.replaceChildren(plus, ...eigene().map(f => kachel(f, () => bearbeite(f.id, male))));
  async function nimmAuf(dateien) {
    let gut = 0;
    plus.disabled = true;
    for (const [i, d] of dateien.entries()) {
      if (dateien.length > 1) hinweis(`Bild ${i + 1} von ${dateien.length}`, null, 0);
      try {
        const s = await speichereFoto(d, 'eigen', 300);
        await setze('eigene', [...wert('eigene'), { id: s.id, name: '', kopf: true, lohn: true, x: 50, y: 45, r: s.breite / s.hoehe }]);
        gut++;
        male();
      } catch { /* wird unten gemeldet */ }
    }
    plus.disabled = false;
    const schief = dateien.length - gut;
    hinweis(schief ? (schief === 1 ? 'Ein Bild ließ sich nicht öffnen.' : `${schief} Bilder ließen sich nicht öffnen.`) : gut === 1 ? 'Bild hinzugefügt' : `${gut} Bilder hinzugefügt`);
    if (gut === 1 && dateien.length === 1) bearbeite(wert('eigene').at(-1).id, male);
  }
  male();
  blatt('Eigene Bilder', [el('p', { textContent: 'Sie wechseln sich mit den Tierfotos ab und bleiben nur auf diesem Gerät. Tipp auf ein Bild, um es einzustellen.' }), raster, datei]);
}

function bearbeite(id, danach) {
  const f = finde(id), aendere = async neu => {
    Object.assign(f, neu);
    try { await setze('eigene', wert('eigene').map(e => e.id === id ? { ...e, ...neu } : e)); } catch { hinweis(NICHT_GESPEICHERT); }
  };
  // Ausschnitt: Sie tippt auf das Gesicht, daraus ergeben sich Banner und Belohnung von selbst
  const marke = el('i', { className: 'marke' }), probe = tierbild(f, 'gross', '');
  const setzePunkt = () => { marke.style.left = f.x + '%'; marke.style.top = f.y + '%'; setzeMitte(probe, f); };
  const ganz = el('button', { className: 'ganzbild', ariaLabel: 'Auf das Gesicht tippen', onclick: e => {
    if (!e.detail) return; // ohne Finger oder Maus gibt es keine Stelle
    const r = ganz.getBoundingClientRect(), p = (a, b, c) => Math.round(Math.min(100, Math.max(0, (a - b) / c * 100)));
    aendere({ x: p(e.clientX, r.left, r.width), y: p(e.clientY, r.top, r.height) });
    setzePunkt();
  } }, tierbild(f, 'gross', ''), marke);
  ganz.style.setProperty('--r', f.r);
  setzePunkt();
  async function entferne() {
    const vorher = wert('eigene'), war = { modus: wert('kopfbild'), fest: wert('kopfbildFest') };
    try {
      await setze('eigene', vorher.filter(e => e.id !== id));
      if (war.modus === 'fest' && war.fest === id) await setze('kopfbild', 'taeglich');
    } catch { return hinweis(NICHT_GESPEICHERT); }
    d.close();
    hinweis('Bild entfernt', { text: 'Rückgängig', tu: async () => {
      try { await setze('eigene', vorher); if (war.fest === id) await setze('kopfbild', war.modus); } catch { hinweis(NICHT_GESPEICHERT); }
      danach();
    } }, 5000);
  }
  const d = blatt('Bild einstellen', el('div', { className: 'felder' },
    el('p', { textContent: 'Tipp auf das Gesicht, dann bleibt es immer im Bild.' }), ganz,
    el('div', { className: 'feld' }, el('span', { textContent: 'So sieht es über der Liste aus' }), el('div', { className: 'probebild' }, probe)),
    el('label', { className: 'feld' }, el('span', { textContent: 'Name' }), el('input', { type: 'text', value: f.name, maxLength: 30, placeholder: 'Wenn du magst', enterKeyHint: 'done', autocomplete: 'off', onkeydown: e => { if (e.key === 'Enter') e.target.blur(); }, onchange: e => aendere({ name: e.target.value.trim() }) })),
    el('div', { className: 'karte' }, schalter('Über der Einkaufsliste', f.kopf, an => aendere({ kopf: an })), schalter('Als Belohnung', f.lohn, an => aendere({ lohn: an }))),
    el('button', { className: 'knopf leicht rotschrift', textContent: 'Bild entfernen', onclick: entferne })), danach);
}

export function zeigeNachweise() {
  blatt('Bildnachweise', [el('p', { textContent: 'Alle Tierfotos stammen von Unsplash und dürfen frei benutzt werden. Danke an alle, die sie aufgenommen haben.' }),
    el('div', { className: 'karte' }, FOTOS.map(f => el('a', { className: 'zeile', href: 'https://unsplash.com/photos/' + f.unsplash, target: '_blank', rel: 'noopener noreferrer' }, el('span', { className: 'mini' }, tierbild(f, 'klein', '')), el('span', {}, f.fotograf, el('small', { textContent: f.name })))))]);
}
