// Blätter für Wünsche: bearbeiten und sparen
import { speichere } from './db.js';
import { blatt, el, herzchen, ICON } from './ui.js';
import { wert } from './einstellungen.js';
import { fotoBild, speichereFoto, zeigeFotoGross } from './bilder.js';
import { euro, feld, fotofeld, gruppenfeld, liesPreis, linkfeld, preisfeld, schiefGegangen, seiteVon, textfeld } from './felder.js';
import { herzregen } from './herzen.js';

export const nameVon = w => w.titel || seiteVon(w.link) || 'Wunsch';
const STUFEN = ['Wäre schön', 'Wünsche ich mir', 'Herzenswunsch'];

// w ohne id ist ein neuer Wunsch. Er wird erst angelegt, wenn wirklich etwas eingetragen ist.
export function bearbeiteWunsch(w, { loesche, wiederOffen }) {
  let herz = w.herz, spar = w.spar, weg = false;
  const titel = textfeld(w.titel, { placeholder: 'Was wünschst du dir?' });
  const preis = preisfeld('Preis', w.preis), link = linkfeld(w.link);
  const notiz = el('textarea', { value: w.notiz, rows: 2, maxLength: 500, placeholder: 'z. B. Größe 38, in Grün' });
  const foto = fotofeld(w.bildId, { nimm: async d => (await speichereFoto(d, 'wunsch', 264)).id, bild: id => fotoBild(id, 'klein'), zeige: id => zeigeFotoGross(id, titel.value || 'Wunsch') });

  const stufe = el('span'), herzen = el('div', { className: 'herzwahl', role: 'group', ariaLabel: 'Wie sehr?' });
  const maleHerzen = () => {
    stufe.textContent = STUFEN[herz - 1];
    herzen.replaceChildren(...STUFEN.map((s, i) => el('button', { type: 'button', ariaLabel: s, 'aria-pressed': String(herz === i + 1), html: herzchen(i < herz), onclick: () => { herz = i + 1; maleHerzen(); herzen.children[i].focus(); } })), stufe);
  };
  maleHerzen();

  async function sichern() {
    if (weg) return;
    const neu = { titel: titel.value.trim(), preis: preis.lies(), link: link.lies(), notiz: notiz.value.trim(), bildId: await foto.lies(), herz, spar };
    if (w.id ? Object.keys(neu).every(k => neu[k] === w[k]) : !neu.titel && !neu.link && !neu.bildId && !neu.notiz) return;
    try { await speichere('wishes', w.id ? { id: w.id, ...neu } : { ...w, ...neu }); w = { ...w, ...neu }; } catch { schiefGegangen(); }
  }
  // Wer kurz zu Safari wechselt, um einen Link zu holen, soll nichts verlieren
  const beiWechsel = () => { if (document.hidden && w.id) sichern(); };
  document.addEventListener('visibilitychange', beiWechsel);
  const b = blatt(w.id ? 'Wunsch' : 'Neuer Wunsch', el('div', { className: 'felder' },
    feld('Was', titel),
    wert('wunschPreise') && preis.teil,
    gruppenfeld('Wie sehr?', herzen),
    wert('wunschFotos') && foto.teil,
    wert('wunschLinks') && link.teil,
    feld('Notiz', notiz),
    wert('sparziele') && !w.gekauft && el('div', { className: 'karte' }, el('label', { className: 'zeile' }, el('span', { textContent: 'Darauf sparen' }, el('small', { textContent: 'Zeigt, wie viel du schon zusammen hast' })), el('input', { type: 'checkbox', className: 'schalter', checked: spar, onchange: e => { spar = e.target.checked; } }))),
    w.gekauft && el('button', { className: 'knopf', textContent: 'Doch noch offen', onclick: () => { b.close(); wiederOffen(w); } }),
    w.id && el('button', { className: 'knopf leicht rotschrift', textContent: 'Wunsch löschen', onclick: () => { weg = true; b.close(); loesche(w); } })), () => { document.removeEventListener('visibilitychange', beiWechsel); sichern(); });
}

// Jeder Tipp zählt sofort. „Fertig“ schließt nur noch.
export function spare(w) {
  let gespart = w.gespart, warte = Promise.resolve();
  const zahl = el('b', { role: 'status' }), balken = el('i'), eigener = textfeld('', { inputMode: 'decimal', maxLength: 12, placeholder: 'z. B. 7,50', ariaLabel: 'Eigener Betrag' });
  const male = () => {
    zahl.textContent = w.preis ? `${euro(gespart)} von ${euro(w.preis)}` : euro(gespart);
    balken.style.transform = `scaleX(${w.preis ? Math.min(1, gespart / w.preis) : 0})`;
  };
  const aendere = cent => {
    const vorher = gespart;
    gespart = Math.min(99999999, Math.max(0, gespart + cent));
    male();
    if (w.preis && vorher < w.preis && gespart >= w.preis) herzregen();
    const stand = gespart;
    warte = warte.then(() => speichere('wishes', { id: w.id, gespart: stand })).catch(schiefGegangen);
  };
  const mitEigenem = vorzeichen => () => { const n = liesPreis(eigener.value); if (n) { aendere(vorzeichen * n); eigener.value = ''; } else eigener.focus(); };
  male();
  blatt('Sparen für: ' + nameVon(w), el('div', { className: 'felder sparen' }, zahl, w.preis > 0 && el('div', { className: 'balken' }, balken),
    el('div', { className: 'betraege' }, [500, 1000, 2000, 5000].map(c => el('button', { className: 'knopf', textContent: '+ ' + euro(c), onclick: () => aendere(c) }))),
    gruppenfeld('Eigener Betrag', el('div', { className: 'stufen' }, el('button', { type: 'button', ariaLabel: 'Betrag abziehen', html: ICON.minus, onclick: mitEigenem(-1) }), eigener, el('button', { type: 'button', ariaLabel: 'Betrag dazulegen', html: ICON.plus, onclick: mitEigenem(1) })))));
}
