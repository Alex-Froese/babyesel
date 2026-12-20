// Belohnung: Wenn alles abgehakt ist, erscheint ein Tierfoto mit Herzen. Ein Tipp schließt es, danach kommt die Frage nach dem Aufräumen.
import { el, frage } from './ui.js';
import { ersatzFoto, lohnFoto, tierbild } from './fotos.js';
import { steigendeHerzen } from './herzen.js';
import { portrait } from './tiere.js';

const SAETZE = {
  babyesel: ['Der kleine Esel ist stolz auf dich.', 'Dafür gibt es einen Eselkuss.', 'Jetzt ab auf die Wiese.'],
  esel: ['Dafür gibt es ein lautes Iah.', 'Da spitzt sogar der Esel die Ohren.', 'Jetzt ist Zeit für eine Pause.'],
  katze: ['Jetzt darfst du die Pfoten hochlegen.', 'Zeit, dich einzurollen.', 'Dafür wird laut geschnurrt.'],
  ziege: ['Dafür gibt es einen Luftsprung.', 'Da hüpft das Zicklein vor Freude.', 'Darauf ein paar Gänseblümchen.'],
  eigen: ['Das hast du toll gemacht.', 'Jetzt ist Zeit für eine Pause.', 'Alles erledigt, alles gut.'],
};

// Kleine Karte, die ins Album hüpft
const karte = (bild, titel, text) => el('div', { className: 'lohnkarte' }, el('span', { className: 'rundbild' }, bild), el('span', {}, el('b', { textContent: titel }), el('small', { textContent: text })));

// geschenk kommt vom Hof: { foto, tier } oder null, wenn die Tierfreunde aus sind.
// Liefert true, wenn die erledigten Einträge weg sollen
export function belohne(anzahl, geschenk) {
  return new Promise(fertig => {
    // Das neue Tier ist selbst das große Bild, außer ein eigenes Foto ist dran
    const gelost = lohnFoto(), f = geschenk?.foto && gelost.gruppe !== 'eigen' ? geschenk.foto : gelost, saetze = SAETZE[f.gruppe], seit = performance.now();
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
    }, platz, el('h1', { textContent: 'Fertig!' }), el('p', { textContent: saetze[Math.floor(Math.random() * saetze.length)] }), geschenk && karte(geschenk.foto ? tierbild(geschenk.foto, 'klein', '') : el('i', { html: portrait('esel', 'grau') }), geschenk.foto ? `${geschenk.foto.name} ist neu im Album` : 'Für deinen Hof', geschenk.gold ? `${geschenk.gold} Gold für deinen Hof` : 'Schau es dir an'),
      geschenk?.tier && karte(el('i', { html: portrait(geschenk.tier.art, geschenk.tier.fell, { herz: geschenk.tier.herz }) }), `${geschenk.tier.name} zieht auf deinen Hof`, geschenk.tier.herz ? 'Ein ganz seltenes Tier' : 'Schau gleich mal vorbei'),
      el('button', { className: 'knopf', textContent: 'Weiter' }));
    d.append(...steigendeHerzen());
    document.body.append(d);
    d.showModal();
  });
}
