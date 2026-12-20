// Briefe: nur auf dem Partner-Handy. Er schreibt, ihr Esel bringt sie, und hier steht, was noch versiegelt und was schon geöffnet ist.
import { alle, beiAenderung, speichere } from './db.js';
import { el, hinweis, ICON } from './ui.js';
import { portrait } from './tiere.js';
import { versiegle } from './hof.js';

const NICHT_GESPEICHERT = 'Das konnte ich nicht speichern. Bitte noch einmal versuchen.';
const datum = z => new Date(z).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });

export function zeigeBriefe(seite, fuss, kopf) {
  let lauf = 0;
  const feld = el('textarea', { rows: 4, id: 'briefchen', maxLength: 300, placeholder: 'Schön, dass es dich gibt.', oninput: () => { knopf.disabled = !feld.value.trim(); } });
  const knopf = el('button', { className: 'knopf haupt', textContent: 'Versiegeln und abschicken', disabled: true, onclick: schicke }), platz = el('div');
  fuss.replaceChildren();
  seite.replaceChildren(kopf('Briefe'),
    el('section', { className: 'karte schreiben' }, el('div', { className: 'bote', html: portrait('esel', 'grau') }), el('label', { className: 'feld' }, el('span', { textContent: 'Ein Briefchen für sie' }), feld), knopf,
      el('p', { textContent: 'Ihr Esel bringt es frühestens morgen und höchstens alle drei Tage eins. Schreib also ruhig ein paar auf Vorrat.' })), platz);

  async function schicke() {
    const text = feld.value.trim();
    if (!text) return;
    knopf.disabled = true;
    try { await versiegle([text]); } catch { knopf.disabled = false; return hinweis(NICHT_GESPEICHERT); }
    feld.value = '';
    hinweis('Briefchen versiegelt');
  }
  const entferne = b => async () => {
    try { await speichere('album', { id: b.id, deletedAt: Date.now() }); } catch { return hinweis(NICHT_GESPEICHERT); }
    hinweis('Briefchen entfernt', { text: 'Rückgängig', tu: () => speichere('album', { id: b.id, deletedAt: null }).catch(() => hinweis(NICHT_GESPEICHERT)) }, 5000);
  };
  const zeile = (b, klein, weg) => el('div', { className: 'zeile' }, el('span', { textContent: b.text }, el('small', { textContent: klein })), weg && el('button', { className: 'rund', ariaLabel: 'Briefchen entfernen', html: ICON.muell, onclick: entferne(b) }));
  const gruppe = (titel, zeilen) => zeilen.length > 0 && el('section', { className: 'gruppe' }, el('h2', { textContent: titel }), el('div', { className: 'karte' }, zeilen));
  async function lade() {
    const nr = ++lauf, briefe = (await alle('album')).filter(b => b.art === 'brief');
    if (nr !== lauf) return;
    const zu = briefe.filter(b => !b.gelesen).sort((a, b) => a.createdAt - b.createdAt), auf = briefe.filter(b => b.gelesen).sort((a, b) => b.gelesen - a.gelesen);
    platz.replaceChildren(...[
      gruppe(`Noch versiegelt (${zu.length})`, zu.map(b => zeile(b, b.gesendet === b.updatedAt ? 'Wartet bei ihrem Esel' : 'Geht los, sobald du Internet hast', true))),
      gruppe(`Schon geöffnet (${auf.length})`, auf.map(b => zeile(b, `Geöffnet am ${datum(b.gelesen)}`))),
    ].filter(Boolean));
  }
  const frisch = () => lade().catch(() => hinweis('Die Briefe ließen sich gerade nicht laden.'));
  frisch();
  const abmelden = beiAenderung(s => { if (s === 'album') frisch(); });
  addEventListener('sync-stand', frisch); // dann steht hier auch, dass ein Brief angekommen ist
  return () => { abmelden(); removeEventListener('sync-stand', frisch); lauf++; };
}
