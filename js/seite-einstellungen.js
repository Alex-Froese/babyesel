// Einstellungen: in P1 Aussehen, App-Name, Tierfreunde und Daten. Der Rest folgt in P6.
import { el, ICON, hinweis, frage } from './ui.js';
import { wert, setze, FARBEN } from './einstellungen.js';
import { erstelleSicherung, liesSicherung, spieleEin } from './sicherung.js';
import { leereAlles } from './db.js';
import { zeigeAnleitung, istInstalliert } from './installieren.js';

const datum = z => new Date(z).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
const gruppe = (titel, inhalt, notiz) => el('section', { className: 'gruppe' }, el('h2', { textContent: titel }), el('div', { className: 'karte' }, inhalt), notiz && el('p', { textContent: notiz }));
const beschriftet = (titel, text) => el('span', { textContent: titel }, text && el('small', { textContent: text }));
const schalter = (titel, text, k, danach) => el('label', { className: 'zeile' }, beschriftet(titel, text),
  el('input', { type: 'checkbox', className: 'schalter', checked: wert(k), onchange: async e => { await setze(k, e.target.checked); danach?.(); } }));
const taste = (titel, text, tu, art = '') => el('button', { className: 'zeile ' + art, onclick: tu }, beschriftet(titel, text));

async function sichern() {
  let datei;
  try { datei = await erstelleSicherung(); } catch { return hinweis('Die Sicherung hat nicht geklappt. Bitte noch einmal versuchen.'); }
  const merke = () => setze('letzteSicherung', Date.now());
  const teilbar = navigator.canShare?.({ files: [datei] });
  await frage('Deine Sicherung ist fertig', teilbar ? 'Wähle gleich „In Dateien sichern“ oder schick sie dir selbst.' : 'Sie landet im Ordner „Downloads“.', [
    {
      text: 'Sicherung speichern', art: 'haupt', tu: () => {
        if (teilbar) {
          navigator.share({ files: [datei] }).then(merke).then(() => hinweis('Gesichert')).catch(f => { if (f.name !== 'AbortError') hinweis('Das Teilen hat nicht geklappt. Bitte noch einmal versuchen.'); });
        } else {
          const a = el('a', { href: URL.createObjectURL(datei), download: datei.name });
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 60000);
          merke();
          hinweis('Sicherung gespeichert');
        }
      },
    },
    { text: 'Abbrechen' },
  ]);
}

async function zurueckholen(datei) {
  let s;
  try { s = await liesSicherung(datei); } catch (f) { return hinweis(f.message, null, 5000); }
  const n = s.anzahl('items'), w = s.anzahl('wishes');
  const ok = await frage('Diese Sicherung einspielen?', `Vom ${datum(s.erstellt)}, mit ${n} ${n === 1 ? 'Eintrag' : 'Einträgen'} und ${w} ${w === 1 ? 'Wunsch' : 'Wünschen'}. Alles, was jetzt in der App ist, wird ersetzt.`, [{ text: 'Ja, einspielen', art: 'haupt', wert: true }, { text: 'Abbrechen' }]);
  if (!ok) return;
  const app = document.querySelector('#app');
  app.inert = true; // solange nichts antippen
  try { await spieleEin(s); } catch { app.inert = false; return hinweis('Das Einspielen hat nicht geklappt. Es wurde nichts geändert.', null, 5000); }
  location.reload();
}

async function allesLoeschen() {
  if (!await frage('Wirklich alles löschen?', 'Einkaufsliste, Wünsche, Tresor, Bilder und Tiere verschwinden von diesem Gerät.', [{ text: 'Weiter', art: 'rot', wert: true }, { text: 'Abbrechen', art: 'haupt' }])) return;
  if (!await frage('Ganz sicher?', 'Das lässt sich nicht rückgängig machen. Ohne Sicherung ist alles weg.', [{ text: 'Endgültig löschen', art: 'rot', wert: true }, { text: 'Doch nicht', art: 'haupt' }])) return;
  try { await leereAlles(); } catch { return hinweis('Das Löschen hat nicht geklappt. Es ist noch alles da.', null, 5000); }
  try { localStorage.clear(); } catch { /* nicht schlimm */ }
  location.reload();
}

export function zeigeEinstellungen(seite, fuss, zurueck, tabsNeu) {
  fuss.replaceChildren();
  const farben = el('div', { className: 'farben' });
  const maleFarben = () => farben.replaceChildren(...Object.entries(FARBEN).map(([k, f]) => {
    const probe = el('span', { className: 'probe' }, el('i'), el('i'));
    probe.style.background = f.grund;
    probe.children[0].style.background = k === 'nacht' ? '#F2A7B8' : f.punkt;
    probe.children[1].style.background = k === 'nacht' ? '#3A2C31' : '#fff';
    return el('button', { 'aria-pressed': String(wert('farbe') === k), onclick: async () => { await setze('farbe', k); maleFarben(); } }, probe, f.name);
  }));
  maleFarben();
  const datei = el('input', { type: 'file', accept: '.json,application/json', hidden: true, id: 'sicherung-datei', onchange: () => { const d = datei.files[0]; datei.value = ''; if (d) zurueckholen(d); } });
  const name = el('input', { type: 'text', id: 'app-name', ariaLabel: 'Name der App', value: wert('appName'), maxLength: 40, enterKeyHint: 'done', onkeydown: e => { if (e.key === 'Enter') name.blur(); }, onchange: () => { name.value = name.value.trim() || 'Babyesel Shopping'; setze('appName', name.value); } });
  const letzte = wert('letzteSicherung');

  seite.replaceChildren(
    el('header', { className: 'kopf' }, el('button', { className: 'rund', ariaLabel: 'Zurück', html: ICON.zurueck, onclick: zurueck }), el('h1', { textContent: 'Einstellungen' })),
    gruppe('Aussehen', [farben, schalter('Dunkel wie das iPhone', 'Wechselt zu Mitternacht, wenn dein iPhone dunkel ist', 'dunkelWieIphone')]),
    gruppe('Einkauf', [
      schalter('Vorschläge beim Tippen', null, 'vorschlaege'), schalter('Nach Kategorien sortieren', null, 'kategorien'),
      taste('Reihenfolge im Laden', 'So, wie du durch deinen Laden gehst', () => import('./reihenfolge.js').then(r => r.zeigeReihenfolge()).catch(() => hinweis('Das ließ sich gerade nicht öffnen.'))),
      schalter('Mengen', 'Zum Beispiel „2×“ oder „500 g“', 'mengen'), schalter('Notizen', null, 'notizen'), schalter('Fotos an Einträgen', null, 'fotos'), schalter('Leichtes Tippgefühl', 'Beim Abhaken, wenn dein iPhone das kann', 'haptik'),
    ]),
    gruppe('Tierfreunde', [schalter('Hof anzeigen', 'Aus bedeutet: nur die schlichte App', 'tierfreunde', tabsNeu), schalter('Bewegte Tiere', null, 'bewegung')]),
    gruppe('App', [el('label', { className: 'zeile' }, el('span', { textContent: 'Name' }), name), istInstalliert() ? null : taste('Auf den Home-Bildschirm holen', 'Anleitung in drei Schritten', zeigeAnleitung)].filter(Boolean), 'Der Name unter dem Icon bleibt so, wie er beim Installieren war.'),
    gruppe('Daten', [taste('Sicherung speichern', letzte ? 'Zuletzt am ' + datum(letzte) : 'Noch keine Sicherung', sichern), taste('Sicherung einspielen', null, () => datei.click()), taste('Alles löschen', null, allesLoeschen, 'gefahr')], 'Alles bleibt auf deinem iPhone. Nichts wird ins Internet geschickt.'),
    gruppe('Gemeinsame Liste', [el('div', { className: 'zeile', 'aria-disabled': 'true' }, beschriftet('Zusammen einkaufen', 'Kommt bald'), el('input', { type: 'checkbox', className: 'schalter', disabled: true, ariaLabel: 'Gemeinsame Liste, kommt bald' }))], 'Dann seht ihr beide Einkauf und Wünsche und tragt gemeinsam ein. Der Tresor bleibt nur bei dir.'), datei);
  seite.scrollTop = 0;
}
