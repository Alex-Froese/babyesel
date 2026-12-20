// Briefchen im Hof: kleine Sätze, die der Esel ab und zu bringt. Die Texte liegen nur auf den Handys, nie im Programm.
// Geschrieben werden sie auf dem Partner-Handy (seite-briefe.js), der Abgleich bringt sie hierher.
import { blatt, el } from './ui.js';
import { portrait } from './tiere.js';
import { liesBrief } from './hof.js';

const datum = z => new Date(z).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });
const papier = text => el('p', { className: 'brief', textContent: text });

// Ein neues Briefchen aufmachen oder die alten noch einmal lesen
export function oeffnePost(briefe, neu, danach) {
  if (!neu) {
    const gelesen = briefe.filter(b => b.gelesen).sort((a, b) => b.gelesen - a.gelesen);
    return blatt('Deine Briefchen', el('div', { className: 'briefe' }, gelesen.map(b => el('div', {}, papier(b.text), el('small', { textContent: datum(b.gelesen) })))));
  }
  liesBrief(neu.id).catch(() => {});
  const d = el('dialog', { className: 'belohnung', ariaLabel: 'Ein Briefchen für dich', onclose: () => { d.remove(); danach(); } },
    el('div', { className: 'bote', html: portrait('esel', 'grau') }), papier(neu.text), el('button', { className: 'knopf', textContent: 'Wie lieb', onclick: () => d.close() }));
  document.body.append(d);
  d.showModal();
}
