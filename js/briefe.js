// Briefchen: kleine Sätze, die der Esel ab und zu bringt. Die Texte liegen nur auf dem Gerät, nie im Programm.
// Wer sie schreibt, sieht hinterher nur noch „versiegelt“. Mit P9 kommen sie dann direkt von Gerät zu Gerät.
import { blatt, el, frage, hinweis } from './ui.js';
import { portrait } from './tiere.js';
import { alle, speichereMehrere } from './db.js';
import { liesBrief, versiegle } from './hof.js';
import { DATEIARTEN, speichereDatei } from './dateien.js';

const KENNUNG = 'babyesel-briefchen', LAENGSTENS = 300;
const NICHT_GESPEICHERT = 'Das konnte ich nicht speichern. Bitte noch einmal versuchen.';
const datum = z => new Date(z).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });
const papier = text => el('p', { className: 'brief', textContent: text });

// Im Hof: ein neues Briefchen aufmachen oder die alten noch einmal lesen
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

// In den Einstellungen: schreiben, weitergeben, annehmen
const zeilen = t => t.split('\n').map(z => z.trim()).filter(Boolean).map(z => z.slice(0, LAENGSTENS));
const verpacke = texte => btoa(Array.from(new TextEncoder().encode(JSON.stringify(texte)), b => String.fromCharCode(b)).join(''));
const packeAus = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s), z => z.charCodeAt(0))));

export function schreibe() {
  const feld = el('textarea', { rows: 5, id: 'briefchen', placeholder: 'Schön, dass es dich gibt.', oninput: zaehle }), stand = el('p', { role: 'status' });
  const siegel = el('button', { className: 'knopf haupt', textContent: 'Hier versiegeln', onclick: sichere }), datei = el('button', { className: 'knopf', textContent: 'Als Datei weitergeben', onclick: teile });
  const wahl = el('input', { type: 'file', accept: DATEIARTEN, hidden: true, id: 'briefchen-datei', onchange: () => { const d = wahl.files[0]; wahl.value = ''; if (d) nimmAn(d); } });
  const weg = el('button', { className: 'knopf leicht rotschrift', textContent: 'Versiegelte entfernen', onclick: entferne });
  const wartende = async () => (await alle('album')).filter(b => b.art === 'brief' && !b.gelesen);
  async function male() {
    const n = (await wartende()).length;
    stand.textContent = n ? `${n} ${n === 1 ? 'Briefchen wartet' : 'Briefchen warten'} versiegelt auf ihren Tag.` : 'Gerade wartet kein Briefchen.';
    weg.hidden = !n;
    zaehle();
  }
  function zaehle() { const leer = !zeilen(feld.value).length; siegel.disabled = datei.disabled = leer; }
  async function sichere() {
    const t = zeilen(feld.value);
    try { await versiegle(t); } catch { return hinweis(NICHT_GESPEICHERT); }
    feld.value = '';
    hinweis(t.length === 1 ? 'Briefchen versiegelt' : `${t.length} Briefchen versiegelt`);
    male();
  }
  // Als .txt, weil Android beim Teilen keine .json-Dateien annimmt
  async function teile() {
    const f = new File([JSON.stringify({ kennung: KENNUNG, siegel: verpacke(zeilen(feld.value)) })], 'Briefchen.txt', { type: 'text/plain' });
    if (navigator.canShare?.({ files: [f] })) {
      try { await navigator.share({ files: [f] }); hinweis('Auf dem anderen Gerät „Datei annehmen“ wählen', null, 5000); } catch (x) { if (x.name !== 'AbortError') hinweis('Das Teilen hat nicht geklappt. Bitte noch einmal versuchen.'); }
      return;
    }
    speichereDatei(f);
    hinweis('Datei gespeichert. Auf dem anderen Gerät „Datei annehmen“ wählen.', null, 5000);
  }
  async function nimmAn(d) {
    let texte;
    try { const x = JSON.parse(await d.text()); texte = x.kennung === KENNUNG && packeAus(x.siegel); if (!Array.isArray(texte) || !texte.length || texte.some(t => typeof t !== 'string')) throw 0; } catch { return hinweis('Das ist keine Datei mit Briefchen.'); }
    try {
      // Dieselbe Datei ein zweites Mal bringt nichts doppelt
      const da = new Set((await alle('album')).filter(b => b.art === 'brief').map(b => b.text));
      texte = [...new Set(texte.map(t => t.slice(0, LAENGSTENS)))].filter(t => !da.has(t));
      if (!texte.length) return hinweis('Diese Briefchen sind schon da.');
      await versiegle(texte);
    } catch { return hinweis(NICHT_GESPEICHERT); }
    hinweis(texte.length === 1 ? 'Ein Briefchen angenommen' : `${texte.length} Briefchen angenommen`);
    male();
  }
  async function entferne() {
    if (!await frage('Versiegelte Briefchen entfernen?', 'Ungelesene Briefchen verschwinden. Schon geöffnete bleiben.', [{ text: 'Entfernen', art: 'rot', wert: true }, { text: 'Abbrechen', art: 'haupt' }])) return;
    try { await speichereMehrere('album', (await wartende()).map(b => ({ id: b.id, text: '', deletedAt: Date.now() }))); } catch { return hinweis(NICHT_GESPEICHERT); }
    male();
  }
  male();
  blatt('Briefchen', el('div', { className: 'felder' },
    el('p', { textContent: 'Jede Zeile wird ein eigenes Briefchen. Der Esel bringt alle drei Tage höchstens eins, das erste frühestens morgen. Bis dahin bleibt es versiegelt und niemand kann es hier lesen.' }),
    el('label', { className: 'feld' }, el('span', { textContent: 'Was soll darin stehen?' }), feld), siegel, datei,
    el('button', { className: 'knopf', textContent: 'Datei annehmen', onclick: () => wahl.click() }), stand, weg, wahl));
}
