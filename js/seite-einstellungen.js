// Einstellungen: in P1 Aussehen, App-Name, Tierfreunde und Daten. Der Rest folgt in P6.
import { el, ICON, hinweis, frage } from './ui.js';
import { wert, setze, FARBEN } from './einstellungen.js';
import { erstelleSicherung, liesSicherung, spieleEin } from './sicherung.js';
import { leereAlles } from './db.js';
import { zeigeAnleitung, istInstalliert } from './installieren.js';
import { finde, GRUPPEN, tierbild } from './fotos.js';

const datum = z => new Date(z).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
const gruppe = (titel, inhalt, notiz) => el('section', { className: 'gruppe' }, el('h2', { textContent: titel }), el('div', { className: 'karte' }, inhalt), notiz && el('p', { textContent: notiz }));
const beschriftet = (titel, text) => el('span', { textContent: titel }, text && el('small', { textContent: text }));
const schalter = (titel, text, k, danach) => el('label', { className: 'zeile' }, beschriftet(titel, text),
  el('input', { type: 'checkbox', className: 'schalter', checked: wert(k), onchange: async e => { await setze(k, e.target.checked); danach?.(); } }));
const KOPFBILD = { taeglich: 'Täglich neu', oeffnen: 'Bei jedem Öffnen', fest: 'Lieblingsbild', aus: 'Aus' };
const oeffneBilder = fn => () => import('./bilderwahl.js').then(fn).catch(() => hinweis('Das ließ sich gerade nicht öffnen.'));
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
  const modus = el('select', { id: 'kopfbild', onchange: async () => {
    if (modus.value === 'fest' && !finde(wert('kopfbildFest'))) oeffneBilder(b => b.waehleLieblingsbild(zeigeModus))(); else await setze('kopfbild', modus.value);
  } }, Object.entries(KOPFBILD).map(([k, t]) => el('option', { value: k, textContent: t })));
  const zeigeModus = () => { modus.value = wert('kopfbild'); };
  zeigeModus();
  const sperrzeit = el('select', { id: 'tresor-sperre', onchange: () => setze('tresorSperre', +sperrzeit.value) }, [[1, 'Nach 1 Minute'], [3, 'Nach 3 Minuten'], [10, 'Nach 10 Minuten']].map(([m, t]) => el('option', { value: m, textContent: t })));
  sperrzeit.value = wert('tresorSperre');
  const tresorName = el('input', { type: 'text', id: 'tresor-name', ariaLabel: 'Name des Tresors', value: wert('tresorName'), maxLength: 40, enterKeyHint: 'done', onkeydown: e => { if (e.key === 'Enter') tresorName.blur(); }, onchange: async () => { tresorName.value = tresorName.value.trim() || 'Geschenkideen für meinen Schatz'; await setze('tresorName', tresorName.value); tabsNeu(); } });
  const symbole = el('div', { className: 'symbole', role: 'group', ariaLabel: 'Symbol' });
  const maleSymbole = () => symbole.replaceChildren(...Object.entries({ tresor: 'Schloss', geschenk: 'Geschenk', wuensche: 'Herz' }).map(([k, n]) => el('button', { ariaLabel: n, 'aria-pressed': String(wert('tresorSymbol') === k), html: ICON[k], onclick: async () => { await setze('tresorSymbol', k); maleSymbole(); tabsNeu(); } })));
  maleSymbole();
  const imTresor = fn => () => import('./seite-tresor.js').then(fn).catch(() => hinweis('Das ließ sich gerade nicht öffnen.'));
  // Kleines Foto vor dem Schalter: zeigt die Tierart und den Rosé-Schleier
  const mitBild = (zeile, id) => { zeile.prepend(el('span', { className: 'mini' }, tierbild(finde(id), 'klein', ''))); return zeile; };

  seite.replaceChildren(
    el('header', { className: 'kopf' }, el('button', { className: 'rund', ariaLabel: 'Zurück', html: ICON.zurueck, onclick: zurueck }), el('h1', { textContent: 'Einstellungen' })),
    gruppe('Aussehen', [farben, schalter('Dunkel wie das iPhone', 'Wechselt zu Mitternacht, wenn dein iPhone dunkel ist', 'dunkelWieIphone')]),
    gruppe('Einkauf', [
      schalter('Vorschläge beim Tippen', null, 'vorschlaege'), schalter('Nach Kategorien sortieren', null, 'kategorien'),
      taste('Reihenfolge im Laden', 'So, wie du durch deinen Laden gehst', () => import('./reihenfolge.js').then(r => r.zeigeReihenfolge()).catch(() => hinweis('Das ließ sich gerade nicht öffnen.'))),
      schalter('Mengen', 'Zum Beispiel „2×“ oder „500 g“', 'mengen'), schalter('Notizen', null, 'notizen'), schalter('Fotos an Einträgen', null, 'fotos'), schalter('Leichtes Tippgefühl', 'Beim Abhaken, wenn dein iPhone das kann', 'haptik'),
    ]),
    gruppe('Wünsche', [
      schalter('Fotos', null, 'wunschFotos'), schalter('Preise', null, 'wunschPreise'), schalter('Links zum Shop', null, 'wunschLinks'),
      schalter('Sparziele', 'Zählt mit, was du schon zusammen hast', 'sparziele'), schalter('In die Einkaufsliste', 'Knopf an jedem Wunsch', 'wunschInListe'), schalter('Summe anzeigen', null, 'wunschSumme'),
    ]),
    gruppe('Tresor', [
      el('label', { className: 'zeile' }, el('span', { textContent: 'Name' }), tresorName),
      el('div', { className: 'zeile' }, el('span', { textContent: 'Symbol' }), symbole),
      el('label', { className: 'zeile' }, beschriftet('Automatisch sperren', 'Beim Verlassen sperrt er immer sofort'), sperrzeit),
      taste('PIN ändern', null, imTresor(t => t.wechsleTresorPin())), taste('Tresor zurücksetzen', 'Leert ihn für immer', imTresor(t => t.setzeTresorZurueck()), 'gefahr'),
    ]),
    gruppe('Bilder', [
      el('label', { className: 'zeile' }, el('span', { textContent: 'Bild über der Liste' }), modus),
      taste('Lieblingsbild aussuchen', null, oeffneBilder(b => b.waehleLieblingsbild(zeigeModus))),
      taste('Eigene Bilder', 'Eure Fotos über der Liste und als Belohnung', oeffneBilder(b => b.zeigeEigene())),
      schalter('Nur eigene Bilder zeigen', 'Gilt, sobald du welche hinzugefügt hast', 'nurEigene'),
      schalter('Belohnung', 'Ein Tierfoto, wenn alles abgehakt ist', 'belohnung'),
      mitBild(schalter('Rosé-Schleier', 'Ein zarter, warmer Ton auf allen Fotos', 'roseFilter'), 'katze-09'),
    ]),
    gruppe('Diese Tiere zeigen', Object.entries(GRUPPEN).map(([g, { name, schalter: k }]) => mitBild(schalter(name, null, k), g + '-01')).concat(taste('Bildnachweise', null, oeffneBilder(b => b.zeigeNachweise())))),
    gruppe('Tierfreunde', [schalter('Hof anzeigen', 'Aus bedeutet: nur die schlichte App', 'tierfreunde', tabsNeu), schalter('Bewegte Tiere', null, 'bewegung')]),
    gruppe('App', [el('label', { className: 'zeile' }, el('span', { textContent: 'Name' }), name), istInstalliert() ? null : taste('Auf den Home-Bildschirm holen', 'Anleitung in drei Schritten', zeigeAnleitung)].filter(Boolean), 'Der Name unter dem Icon bleibt so, wie er beim Installieren war.'),
    gruppe('Daten', [taste('Sicherung speichern', letzte ? 'Zuletzt am ' + datum(letzte) : 'Noch keine Sicherung', sichern), taste('Sicherung einspielen', null, () => datei.click()), taste('Alles löschen', null, allesLoeschen, 'gefahr')], 'Alles bleibt auf deinem iPhone. Nichts wird ins Internet geschickt.'),
    gruppe('Gemeinsame Liste', [el('div', { className: 'zeile', 'aria-disabled': 'true' }, beschriftet('Zusammen einkaufen', 'Kommt bald'), el('input', { type: 'checkbox', className: 'schalter', disabled: true, ariaLabel: 'Gemeinsame Liste, kommt bald' }))], 'Dann seht ihr beide Einkauf und Wünsche und tragt gemeinsam ein. Der Tresor bleibt nur bei dir.'), datei);
  seite.scrollTop = 0;
}
