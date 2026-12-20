// Einstellungen: oben das Aussehen mit Vorschau, darunter ein Bereich je Thema. Alles wirkt sofort.
import { el, ICON, hinweis, frage } from './ui.js';
import { handyRuhig, partner, wert, setze } from './einstellungen.js';
import { erstelleSicherung, liesSicherung, spieleEin } from './sicherung.js';
import { leereAlles } from './db.js';
import { tiefer, zurueck } from './zurueck.js';
import { DATEIARTEN, speichereDatei } from './dateien.js';
import { zeigeAnleitung, istInstalliert } from './installieren.js';
import { finde, GRUPPEN, tierbild } from './fotos.js';
import { baueAussehen } from './aussehen.js';

const datum = z => new Date(z).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
const gruppe = (titel, inhalt, notiz) => el('section', { className: 'gruppe' }, titel && el('h2', { textContent: titel }), el('div', { className: 'karte' }, inhalt), notiz && el('p', { textContent: notiz }));
const beschriftet = (titel, text) => el('span', { textContent: titel }, text && el('small', { textContent: text }));
const schalter = (titel, text, k, danach) => el('label', { className: 'zeile' }, beschriftet(titel, text),
  el('input', { type: 'checkbox', className: 'schalter', checked: wert(k), onchange: async e => { await setze(k, e.target.checked); danach?.(); } }));
const eingabe = (k, name, standard, danach) => {
  const f = el('input', { type: 'text', ariaLabel: name, value: wert(k), maxLength: 40, enterKeyHint: 'done', onkeydown: e => { if (e.key === 'Enter') f.blur(); }, onchange: async () => { f.value = f.value.trim() || standard; await setze(k, f.value); danach?.(); } });
  return el('label', { className: 'zeile' }, el('span', { textContent: 'Name' }), f);
};
const taste = (titel, text, tu, art = '') => el('button', { className: 'zeile ' + art, onclick: tu }, beschriftet(titel, text));
const lade = (modul, fn) => () => modul().then(fn).catch(() => hinweis('Das ließ sich gerade nicht öffnen.'));
const inBildern = fn => lade(() => import('./bilderwahl.js'), fn), imTresor = fn => lade(() => import('./seite-tresor.js'), fn);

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
          speichereDatei(datei);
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

// ---------- Die Bereiche ----------
const einkauf = () => [
  gruppe(null, [
    schalter('Vorschläge beim Tippen', null, 'vorschlaege'), schalter('Nach Kategorien sortieren', null, 'kategorien'),
    taste('Kategorien', 'Umbenennen und so sortieren, wie du durch deinen Laden gehst', lade(() => import('./reihenfolge.js'), r => r.zeigeReihenfolge())),
  ]),
  gruppe('An jedem Eintrag', [schalter('Mengen', 'Zum Beispiel „2×“ oder „500 g“', 'mengen'), schalter('Notizen', null, 'notizen'), schalter('Fotos', 'Zum Beispiel von genau diesem Shampoo', 'fotos')]),
  gruppe('Beim Abhaken', [schalter('Belohnung', 'Ein Tierfoto, wenn alles abgehakt ist', 'belohnung'), schalter('Leichtes Tippgefühl', 'Wenn dein Handy das kann', 'haptik')]),
];
const wuensche = () => [
  gruppe(null, [
    schalter('Fotos', null, 'wunschFotos'), schalter('Preise', null, 'wunschPreise'), schalter('Links zum Shop', null, 'wunschLinks'),
    schalter('Sparziele', 'Zählt mit, was du schon zusammen hast', 'sparziele'), schalter('In die Einkaufsliste', 'Knopf an jedem Wunsch', 'wunschInListe'), schalter('Summe anzeigen', null, 'wunschSumme'),
  ], 'Was du ausschaltest, wird nur ausgeblendet. Es geht nichts verloren.'),
];
const tresor = tabsNeu => {
  const symbole = el('div', { className: 'symbole', role: 'group', ariaLabel: 'Symbol' });
  const male = () => symbole.replaceChildren(...Object.entries({ tresor: 'Schloss', geschenk: 'Geschenk', wuensche: 'Herz' }).map(([k, n]) => el('button', { ariaLabel: n, 'aria-pressed': String(wert('tresorSymbol') === k), html: ICON[k], onclick: async () => { await setze('tresorSymbol', k); male(); tabsNeu(); } })));
  male();
  const zeit = el('select', { id: 'tresor-sperre', onchange: () => setze('tresorSperre', +zeit.value) }, [[1, '1 Minute'], [3, '3 Minuten'], [10, '10 Minuten']].map(([m, t]) => el('option', { value: m, textContent: t })));
  zeit.value = wert('tresorSperre');
  return [
    gruppe(null, [
      eingabe('tresorName', 'Name des Tresors', 'Geschenkideen für meinen Schatz', tabsNeu),
      el('div', { className: 'zeile' }, el('span', { textContent: 'Symbol' }), symbole),
      el('label', { className: 'zeile' }, beschriftet('Sperren nach', 'Beim Verlassen immer sofort'), zeit),
    ]),
    gruppe(null, [taste('PIN ändern', null, imTresor(t => t.wechsleTresorPin())), taste('Tresor zurücksetzen', 'Leert ihn für immer', imTresor(t => t.setzeTresorZurueck()), 'gefahr')], 'Die PIN schützt vor neugierigen Blicken. Vergisst du sie, lässt sich der Tresor nur noch leeren.'),
  ];
};
const bilder = () => {
  const namen = { taeglich: 'Täglich neu', oeffnen: 'Bei jedem Öffnen', fest: 'Lieblingsbild', aus: 'Aus' };
  const modus = el('select', { id: 'kopfbild', onchange: async () => {
    if (modus.value === 'fest' && !finde(wert('kopfbildFest'))) inBildern(b => b.waehleLieblingsbild(zeigeModus))(); else await setze('kopfbild', modus.value);
  } }, Object.entries(namen).map(([k, t]) => el('option', { value: k, textContent: t })));
  const zeigeModus = () => { modus.value = wert('kopfbild'); };
  zeigeModus();
  // Kleines Foto vor dem Schalter: zeigt die Tierart und den Rosé-Schleier
  const mitBild = (zeile, id) => { zeile.prepend(el('span', { className: 'mini' }, tierbild(finde(id), 'klein', ''))); return zeile; };
  return [
    gruppe(null, [
      el('label', { className: 'zeile' }, el('span', { textContent: 'Bild über der Liste' }), modus),
      taste('Lieblingsbild aussuchen', null, inBildern(b => b.waehleLieblingsbild(zeigeModus))),
      mitBild(schalter('Rosé-Schleier', 'Ein zarter, warmer Ton auf allen Fotos', 'roseFilter'), 'katze-09'),
    ]),
    gruppe('Diese Tiere zeigen', Object.entries(GRUPPEN).map(([g, { name, schalter: k }]) => mitBild(schalter(name, null, k), g + '-01'))),
    gruppe('Eure Fotos', [taste('Eigene Bilder', 'Über der Liste und als Belohnung', inBildern(b => b.zeigeEigene())), schalter('Nur eigene Bilder zeigen', 'Gilt, sobald du welche hinzugefügt hast', 'nurEigene')]),
    gruppe(null, [taste('Bildnachweise', null, inBildern(b => b.zeigeNachweise()))]),
  ];
};
async function albumZurueck() {
  if (!await frage('Album zurücksetzen?', 'Tiere, Fotos, Heu, Gold und Grundstücke fangen von vorn an. Briefchen bleiben.', [{ text: 'Zurücksetzen', art: 'rot', wert: true }, { text: 'Abbrechen', art: 'haupt' }])) return;
  try { await (await import('./hof.js')).setzeAlbumZurueck(); } catch { return hinweis('Das hat nicht geklappt. Es ist noch alles da.'); }
  hinweis('Rosi fängt noch einmal von vorn an');
}
const tierfreunde = (tabsNeu, neu) => [
  gruppe(null, [schalter('Hof und Album', 'Aus bedeutet: nur die schlichte App', 'tierfreunde', () => { tabsNeu(); neu(); }), schalter('Bewegungen', 'Aus hält alle Tiere und Übergänge an', 'bewegung', neu), handyRuhig() && wert('bewegung') && schalter('Trotz Handy-Einstellung', 'Dein Handy schaltet Animationen ab, zum Beispiel beim Stromsparen', 'trotzdem')].filter(Boolean)),
  ...wert('tierfreunde') ? [
    !partner() && gruppe('Auf dem Hof', [schalter('Füttern und wachsen', 'Heu gibt es für jeden abgehakten Eintrag', 'hofFuettern'), schalter('Bauen', 'Gold für fertige Listen, für Deko und neue Grundstücke', 'hofDeko'), schalter('Tages- und Jahreszeiten', 'Abends schlafen die Tiere, im Winter schneit es', 'hofZeiten'), schalter('Gast-Tiere beim Einkauf', 'Ab und zu lugt ein Eselchen hervor', 'gastTiere')]),
    !partner() && gruppe('Briefchen', [schalter('Der Esel bringt Briefchen', null, 'hofBriefe')]),
    !partner() && gruppe(null, [taste('Album zurücksetzen', null, albumZurueck, 'gefahr')]),
  ].filter(Boolean) : [],
];
const app = () => [
  gruppe(null, [eingabe('appName', 'Name der App', 'Babyesel Shopping'), !istInstalliert() && taste('App installieren', 'Holt den Babyesel auf deinen Bildschirm', zeigeAnleitung)], 'Der Name unter dem Icon bleibt so, wie er beim Installieren war.'),
  gruppe('Gemeinsame Liste', [taste('Handys verbinden', wert('verbindung') ? `Verbunden seit ${datum(wert('verbindung').seit)}` : 'Einkauf und Wünsche zu zweit', lade(() => import('./verbinden.js'), v => v.zeigeVerbinden()))], 'Ihr seht beide Einkauf und Wünsche und tragt gemeinsam ein. Der Tresor bleibt nur bei dir.'),
];
const daten = () => {
  const datei = el('input', { type: 'file', accept: DATEIARTEN, hidden: true, id: 'sicherung-datei', onchange: () => { const d = datei.files[0]; datei.value = ''; if (d) zurueckholen(d); } }), letzte = wert('letzteSicherung');
  return [
    gruppe('Sicherung', [taste('Sicherung speichern', letzte ? 'Zuletzt am ' + datum(letzte) : 'Noch keine Sicherung', sichern), taste('Sicherung einspielen', null, () => datei.click()), schalter('Daran erinnern', 'Höchstens einmal im Monat', 'sicherungErinnern')], 'In der Datei steckt alles, auch deine Bilder. Der Tresor bleibt darin verschlüsselt.'),
    gruppe(null, [taste('Alles löschen', null, allesLoeschen, 'gefahr')], wert('verbindung') ? 'Einkauf, Wünsche und der Hof gehen verschlüsselt an euer anderes Handy. Der Tresor bleibt auf diesem Gerät.' : 'Alles bleibt auf diesem Gerät. Nichts wird ins Internet geschickt.'), datei,
  ];
};
// Name, Symbol aus ICON, was darin steckt, Inhalt
const BEREICHE = {
  einkauf: ['Einkauf', 'einkauf', 'Vorschläge, Kategorien, Belohnung', einkauf],
  wuensche: ['Wünsche', 'wuensche', 'Preise, Sparziele, Summe', wuensche],
  tresor: ['Tresor', 'tresor', 'Name, PIN, automatisch sperren', tresor],
  bilder: ['Bilder', 'kamera', 'Tiere, Lieblingsbild, eigene Fotos', bilder],
  tierfreunde: ['Tierfreunde', 'hof', 'Hof, Album, Briefchen', tierfreunde],
  app: ['App', 'home', 'Name und gemeinsame Liste', app],
  daten: ['Daten', 'teilen', 'Sichern, einspielen, löschen', daten],
};

// start: öffnet gleich einen Bereich, zum Beispiel „daten“ aus der Erinnerung ans Sichern
export function zeigeEinstellungen(seite, fuss, tabsNeu, start) {
  let hoehe = 0;
  fuss.replaceChildren();
  const kopf = (titel, wohin) => el('header', { className: 'kopf' }, el('button', { className: 'rund', ariaLabel: wohin, html: ICON.zurueck, onclick: () => zurueck() }), el('h1', { textContent: titel }));
  function uebersicht(zuletzt) {
    seite.replaceChildren(kopf('Einstellungen', 'Zurück'),
      gruppe('Aussehen', [...baueAussehen(), schalter('Dunkel wie das Handy', 'Wechselt zu Mitternacht, wenn dein Handy dunkel ist', 'dunkelWieIphone')]),
      gruppe(null, Object.entries(BEREICHE).map(([k, [name, symbol, text]]) => el('button', { className: 'zeile', id: 'bereich-' + k, onclick: () => bereich(k) }, el('i', { className: 'zeichen', html: ICON[symbol] }), beschriftet(name, text), el('i', { className: 'pfeil', html: ICON.vor })))));
    seite.scrollTop = hoehe;
    if (zuletzt) document.querySelector('#bereich-' + zuletzt).focus({ preventScroll: true });
  }
  function bereich(k) {
    hoehe = seite.scrollTop;
    tiefer(() => uebersicht(k));
    const [name, , , baue] = BEREICHE[k], oben = kopf(name, 'Zurück zu den Einstellungen');
    const male = () => seite.replaceChildren(oben, ...baue(tabsNeu, male));
    male();
    seite.scrollTop = 0;
    oben.firstChild.focus({ preventScroll: true });
  }
  if (start in BEREICHE) bereich(start); else uebersicht();
}
