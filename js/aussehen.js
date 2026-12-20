// Aussehen: Farbwelt, Farbtemperatur und Textgröße mit einer kleinen Vorschau, die sofort mitgeht
import { el, hinweis } from './ui.js';
import { FARBEN, probiere, setze, wert } from './einstellungen.js';
import { FOTOS, kopfFoto, tierbild } from './fotos.js';

const GROESSEN = { 1: 'Normal', 1.12: 'Groß', 1.24: 'Sehr groß' };
const merke = (k, v) => setze(k, v).catch(() => hinweis('Das konnte ich nicht speichern. Bitte noch einmal versuchen.'));

function vorschau() {
  const zeile = (text, menge, fertig) => el('div', { className: 'eintrag', 'aria-pressed': String(fertig) }, el('i', { className: 'punkt', html: '<svg class="st" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>' }), el('span', {}, el('b', { textContent: text }), menge && el('em', { textContent: menge })));
  const balken = el('i');
  balken.style.transform = 'scaleX(.5)';
  return el('div', { className: 'vorschau', ariaHidden: 'true' }, el('div', { className: 'vorschaubild' }, tierbild(kopfFoto() ?? FOTOS[0], 'klein', '')),
    el('div', { className: 'stand' }, el('div', { className: 'balken' }, balken), el('span', { textContent: '1 von 2' })),
    el('div', { className: 'karte' }, zeile('Erdbeeren', '500 g', false), zeile('Hafermilch', '', true)));
}

export function baueAussehen() {
  const farben = el('div', { className: 'farben', role: 'group', ariaLabel: 'Farbwelt' });
  const maleFarben = () => farben.replaceChildren(...Object.entries(FARBEN).map(([k, f]) => {
    const probe = el('span', { className: 'probe' }, el('i'), el('i'));
    probe.style.background = f.grund;
    probe.children[0].style.background = k === 'nacht' ? '#F2A7B8' : f.punkt;
    probe.children[1].style.background = k === 'nacht' ? '#3A2C31' : '#fff';
    return el('button', { 'aria-pressed': String(wert('farbe') === k), onclick: () => { merke('farbe', k); maleFarben(); farben.querySelector('[aria-pressed=true]').focus(); } }, probe, f.name);
  }));
  maleFarben();

  const inWorten = n => n === 0 ? 'Genau wie die Farbwelt' : n < 0 ? (n < -6 ? 'Viel kühler' : 'Etwas kühler') : n > 6 ? 'Viel wärmer' : 'Etwas wärmer';
  const stand = el('small', { role: 'status' });
  const regler = el('input', {
    type: 'range', id: 'waerme', min: -12, max: 12, step: 1, ariaLabel: 'Farbtemperatur',
    oninput: () => {
      let n = +regler.value;
      if (Math.abs(n) === 1) regler.value = n = 0; // rastet in der Mitte ein
      probiere('waerme', n);
      zeige();
    },
    onchange: () => merke('waerme', +regler.value),
  });
  const zeige = () => { stand.textContent = regler.ariaValueText = inWorten(+regler.value); };
  regler.value = wert('waerme');
  zeige();

  const groessen = el('div', { className: 'wahl', role: 'group', ariaLabel: 'Textgröße' });
  const maleGroessen = () => groessen.replaceChildren(...Object.entries(GROESSEN).map(([g, n]) => el('button', { textContent: n, 'aria-pressed': String(wert('schrift') === +g), onclick: () => { merke('schrift', +g); maleGroessen(); groessen.querySelector('[aria-pressed=true]').focus(); } })));
  maleGroessen();

  return [vorschau(), farben,
    el('div', { className: 'zeile hoch' }, el('label', { htmlFor: 'waerme' }, 'Farbtemperatur', stand), el('div', { className: 'regler' }, el('span', { textContent: 'Kühl' }), regler, el('span', { textContent: 'Warm' }))),
    el('div', { className: 'zeile hoch' }, el('span', { textContent: 'Textgröße' }), groessen)];
}
