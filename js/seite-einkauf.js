// Einkauf: in P1 die einfache Fassung (hinzufügen und abhaken). Kategorien, Wischen und Mengen folgen in P2.
import { alle, speichere, beiAenderung } from './db.js';
import { el, ICON, hinweis } from './ui.js';
import { foto, portrait } from './tiere.js';

export function zeigeEinkauf(seite, fuss, kopf) {
  const balken = el('i'), zahl = el('span'), liste = el('div');
  const stand = el('div', { className: 'stand' }, el('div', { className: 'balken' }, balken), zahl);
  seite.replaceChildren(kopf('Einkauf'),
    el('div', { className: 'bild', html: foto('esel', 'grau') }, el('span', { textContent: 'Tier des Tages: Rosi' })), stand, liste);

  const feld = el('input', { type: 'text', id: 'neuer-eintrag', placeholder: 'Was brauchst du?', ariaLabel: 'Neuer Eintrag', autocomplete: 'off', enterKeyHint: 'done', maxLength: 120 });
  const form = el('form', {
    className: 'eingabe',
    onsubmit: async e => {
      e.preventDefault();
      const text = feld.value.trim();
      if (!text) return;
      feld.value = '';
      feld.focus();
      try {
        await speichere('items', { text, kategorie: 'sonstiges', menge: '', notiz: '', bildId: null, erledigt: false, erledigtAm: null, heuErhalten: false });
      } catch {
        if (!feld.value) feld.value = text;
        hinweis('Das konnte ich nicht speichern. Bitte noch einmal versuchen.');
      }
    },
  }, feld, el('button', { ariaLabel: 'Hinzufügen', html: ICON.plus, onpointerdown: e => e.preventDefault() }));
  fuss.replaceChildren(form);

  const zeile = e => el('button', {
    className: 'eintrag', 'aria-pressed': String(e.erledigt), 'data-id': e.id,
    onclick: () => speichere('items', { id: e.id, erledigt: !e.erledigt, erledigtAm: e.erledigt ? null : Date.now() }).catch(() => hinweis('Das konnte ich nicht speichern. Bitte noch einmal versuchen.')),
  }, el('i', { className: 'punkt', html: ICON.haken }), el('span', { textContent: e.text }));
  const gruppe = (titel, eintraege) => eintraege.length ? el('section', { className: 'gruppe' }, el('h2', { textContent: titel }), el('div', { className: 'karte' }, eintraege.map(zeile))) : null;

  let lauf = 0;
  async function male() {
    const nr = ++lauf, eintraege = (await alle('items')).sort((a, b) => a.createdAt - b.createdAt);
    if (nr !== lauf) return;
    const fertig = eintraege.filter(e => e.erledigt), offen = eintraege.filter(e => !e.erledigt), fokus = liste.contains(document.activeElement) && document.activeElement.dataset.id;
    stand.style.display = eintraege.length ? '' : 'none';
    balken.style.width = eintraege.length ? fertig.length / eintraege.length * 100 + '%' : '0';
    zahl.textContent = `${fertig.length} von ${eintraege.length}`;
    liste.replaceChildren(...(eintraege.length ? [gruppe('Noch holen', offen), gruppe('Im Korb', fertig)].filter(Boolean)
      : [el('div', { className: 'leer', html: portrait('katze', 'orange', { schlaf: true }) }, el('h2', { textContent: 'Alles da' }), el('p', { textContent: 'Zimt macht ein Nickerchen, bis dir etwas einfällt.' }))]));
    if (fokus) liste.querySelector(`[data-id="${CSS.escape(fokus)}"]`)?.focus();
  }
  male();
  return beiAenderung(store => { if (store === 'items') male(); });
}
