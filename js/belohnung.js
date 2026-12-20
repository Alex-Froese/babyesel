// Belohnung: Wenn alles abgehakt ist, erscheint ein Tierfoto mit Herzen. Ein Tipp schließt es, danach kommt die Frage nach dem Aufräumen.
import { el, frage } from './ui.js';
import { ersatzFoto, lohnFoto, tierbild } from './fotos.js';
import { steigendeHerzen } from './herzen.js';

const SAETZE = {
  babyesel: ['Der kleine Esel ist stolz auf dich.', 'Dafür gibt es einen Eselkuss.', 'Jetzt ab auf die Wiese.'],
  esel: ['Dafür gibt es ein lautes Iah.', 'Da spitzt sogar der Esel die Ohren.', 'Jetzt ist Zeit für eine Pause.'],
  katze: ['Jetzt darfst du die Pfoten hochlegen.', 'Zeit, dich einzurollen.', 'Dafür wird laut geschnurrt.'],
  ziege: ['Dafür gibt es einen Luftsprung.', 'Da hüpft das Zicklein vor Freude.', 'Darauf ein paar Gänseblümchen.'],
  eigen: ['Das hast du toll gemacht.', 'Jetzt ist Zeit für eine Pause.', 'Alles erledigt, alles gut.'],
};

// Liefert true, wenn die erledigten Einträge weg sollen
export function belohne(anzahl) {
  return new Promise(fertig => {
    const f = lohnFoto(), saetze = SAETZE[f.gruppe], seit = performance.now();
    const platz = el('div', { className: 'lohnbild' }, tierbild(f));
    platz.querySelector('img').addEventListener('error', () => { if (f.gruppe === 'eigen' || !navigator.onLine) platz.replaceChildren(tierbild(ersatzFoto())); }, { once: true });
    const d = el('dialog', {
      className: 'belohnung', ariaLabel: 'Geschafft',
      // Wer noch schnell am Abhaken ist, soll das Bild nicht aus Versehen wegtippen
      onclick: () => { if (performance.now() - seit > 500) d.close(); },
      onclose: async () => {
        d.remove();
        fertig(await frage('Erledigte entfernen?', `${anzahl} Einträge liegen im Korb. Danach ist deine Liste leer.`, [{ text: 'Ja, aufräumen', art: 'haupt', wert: true }, { text: 'Noch behalten' }]));
      },
    }, platz, el('h1', { textContent: 'Fertig!' }), el('p', { textContent: saetze[Math.floor(Math.random() * saetze.length)] }), el('button', { className: 'knopf', textContent: 'Weiter' }));
    d.append(...steigendeHerzen());
    document.body.append(d);
    d.showModal();
  });
}
