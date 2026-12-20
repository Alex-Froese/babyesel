// Wünsche: Karten mit Foto, Preis und Link, Sparziel, Weg in die Einkaufsliste und die erfüllten Wünsche
import { alle, beiAenderung, loesche as loescheSatz, neueId, speichere, stelleHer } from './db.js';
import { el, herzchen, hinweis, ICON } from './ui.js';
import { setze, wert } from './einstellungen.js';
import { fotoBild, zeigeFotoGross } from './bilder.js';
import { tier } from './tiere.js';
import { istKategorie, ordneZu } from './kategorien.js';
import { euro, kleinerKnopf, liesLink, schiefGegangen, shopKnopf, wunschkarte } from './felder.js';
import { bearbeiteWunsch, nameVon, spare } from './wunschblatt.js';
import { herzregen } from './herzen.js';

const LEER = { titel: '', preis: null, link: '', notiz: '', herz: 2, bildId: null, spar: false, gespart: 0, gekauft: false, gekauftAm: null, listeId: null };
const ORDNUNG = {
  herz: ['Herz', (a, b) => b.herz - a.herz || b.createdAt - a.createdAt],
  preis: ['Preis', (a, b) => (a.preis ?? Infinity) - (b.preis ?? Infinity) || b.createdAt - a.createdAt],
  datum: ['Neueste', (a, b) => b.createdAt - a.createdAt],
};
const datum = z => new Date(z).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });

export function zeigeWuensche(seite, fuss, kopf) {
  let wuensche = [], aufListe = new Set(), lauf = 0;
  const karten = new Map(), wahl = el('div', { className: 'wahl', role: 'group', ariaLabel: 'Sortieren' }), platz = el('div');
  seite.replaceChildren(kopf('Wünsche'), wahl, platz);

  // ---------- Eingabe ----------
  const feld = el('input', { type: 'text', id: 'neuer-wunsch', placeholder: 'Was wünschst du dir?', ariaLabel: 'Neuer Wunsch', autocomplete: 'off', enterKeyHint: 'done', maxLength: 2000 });
  fuss.replaceChildren(el('form', { className: 'eingabe', onsubmit: async e => {
    e.preventDefault();
    const roh = feld.value.trim(), link = /^(https?:\/\/|www\.)\S+$/i.test(roh) ? liesLink(roh) : '';
    feld.value = '';
    feld.blur();
    if (!roh) return oeffne(LEER);
    // Gleich speichern, damit nichts verloren geht, und dann nach den Einzelheiten fragen
    try { oeffne(await speichere('wishes', { ...LEER, titel: link ? '' : roh.slice(0, 120), link: link || '' })); } catch { feld.value = roh; schiefGegangen(); }
  } }, feld, el('button', { ariaLabel: 'Wunsch hinzufügen', html: ICON.plus })));

  // ---------- Aktionen ----------
  const mitRueckgaengig = (text, zurueck) => hinweis(text, { text: 'Rückgängig', tu: () => zurueck().catch(schiefGegangen) }, 5000);
  const oeffne = w => bearbeiteWunsch(w, { loesche, wiederOffen: x => speichere('wishes', { id: x.id, gekauft: false, gekauftAm: null }).catch(schiefGegangen) });
  async function loesche(w) {
    try { await loescheSatz('wishes', w.id); } catch { return schiefGegangen(); }
    mitRueckgaengig('Wunsch gelöscht', () => stelleHer('wishes', w.id));
  }
  async function erfuelle(w) {
    try { await speichere('wishes', { id: w.id, gekauft: true, gekauftAm: Date.now() }); } catch { return schiefGegangen(); }
    herzregen();
    mitRueckgaengig('Wunsch erfüllt', () => speichere('wishes', { id: w.id, gekauft: false, gekauftAm: null }));
  }
  async function inDieListe(w) {
    const id = neueId(), text = nameVon(w);
    try {
      const gelernt = new Map((await alle('categories')).filter(k => k.art === 'wort' && istKategorie(k.kategorie)).map(k => [k.id.slice(5), k.kategorie]));
      await speichere('items', { id, text, menge: '', notiz: '', bildId: w.bildId, kategorie: ordneZu(text, gelernt), kategorieVon: 'auto', erledigt: false, erledigtAm: null, gezaehlt: false, heuErhalten: false });
      await speichere('wishes', { id: w.id, listeId: id });
    } catch { return schiefGegangen(); }
    mitRueckgaengig('Steht auf der Einkaufsliste', async () => { await loescheSatz('items', id); await speichere('wishes', { id: w.id, listeId: null }); });
  }

  // ---------- Malen ----------
  function karte(w) {
    const drauf = aufListe.has(w.listeId), merkmal = w.updatedAt + ' ' + drauf;
    let k = karten.get(w.id);
    if (k?.merkmal === merkmal) return k.teil;
    const spart = wert('sparziele') && w.spar, balken = el('i');
    balken.style.transform = `scaleX(${w.preis ? Math.min(1, w.gespart / w.preis) : 0})`;
    const teil = wunschkarte({
      titel: nameVon(w), oeffne: () => oeffne(w), notiz: w.notiz,
      bild: wert('wunschFotos') && w.bildId && fotoBild(w.bildId, 'klein'), zeigeBild: () => zeigeFotoGross(w.bildId, nameVon(w)),
      zeilen: el('span', { className: 'wunschzeile' }, wert('wunschPreise') && w.preis != null && el('em', { textContent: euro(w.preis) }), el('span', { className: 'herzen', role: 'img', ariaLabel: `${w.herz} von 3 Herzen`, html: herzchen(true).repeat(w.herz) })),
      mitte: spart && el('div', { className: 'sparzeile' }, el('div', {}, el('span', { textContent: w.preis ? `${euro(w.gespart)} von ${euro(w.preis)} gespart` : `${euro(w.gespart)} gespart` }), w.preis > 0 && el('div', { className: 'balken' }, balken)), el('button', { className: 'klein voll', ariaLabel: `Geld für ${nameVon(w)} dazulegen`, textContent: '+ €', onclick: () => spare(w) })),
      knoepfe: [wert('wunschLinks') && w.link && shopKnopf(w.link), wert('wunschInListe') && (drauf ? kleinerKnopf('Auf der Liste', 'haken', null, { disabled: true }) : kleinerKnopf('In die Liste', 'einkauf', () => inDieListe(w))), kleinerKnopf('Gekauft', 'geschenk', () => erfuelle(w))],
    });
    karten.set(w.id, { merkmal, teil });
    return teil;
  }
  function summe(offen) {
    const mit = offen.filter(w => w.preis != null), ohne = offen.length - mit.length, gespart = wert('sparziele') ? offen.reduce((s, w) => s + (w.spar ? w.gespart : 0), 0) : 0;
    return el('section', { className: 'karte summe' }, el('p', {}, 'Alles zusammen ', el('b', { textContent: euro(mit.reduce((s, w) => s + w.preis, 0)) })),
      (gespart > 0 || ohne > 0) && el('small', { textContent: [gespart > 0 && `${euro(gespart)} schon gespart`, ohne > 0 && (ohne === 1 ? 'ein Wunsch ohne Preis' : `${ohne} Wünsche ohne Preis`)].filter(Boolean).join(', ') }));
  }
  function male() {
    const gewaehlt = wert('wunschSortierung'), nach = !ORDNUNG[gewaehlt] || gewaehlt === 'preis' && !wert('wunschPreise') ? 'herz' : gewaehlt;
    const offen = wuensche.filter(w => !w.gekauft).sort(ORDNUNG[nach][1]), erfuellt = wuensche.filter(w => w.gekauft).sort((a, b) => b.gekauftAm - a.gekauftAm), teile = offen.map(karte);
    const arten = Object.entries(ORDNUNG).filter(([k]) => k !== 'preis' || wert('wunschPreise'));
    wahl.hidden = offen.length < 2;
    wahl.replaceChildren(...arten.map(([k, [name]]) => el('button', { textContent: name, 'aria-pressed': String(nach === k), onclick: () => { setze('wunschSortierung', k).catch(() => {}); male(); } })));
    if (wert('wunschSumme') && wert('wunschPreise') && offen.some(w => w.preis != null)) teile.push(summe(offen));
    if (!offen.length) teile.push(el('div', { className: 'leer' + (erfuellt.length ? '' : ' mitte'), html: tier('ziege', 'weiss') }, el('h2', { textContent: erfuellt.length ? 'Alle Wünsche erfüllt' : 'Was wünschst du dir?' }), el('p', { textContent: erfuellt.length ? 'Hufi ist gespannt, was als Nächstes kommt.' : 'Schreib es unten rein. Hufi passt gut darauf auf.' })));
    if (erfuellt.length) {
      const auf = wert('erfuellteOffen');
      teile.push(el('section', { className: 'gruppe' }, el('h2', {}, el('button', { className: 'klappe', html: ICON.auf, 'aria-expanded': String(auf), onclick: () => { setze('erfuellteOffen', !auf).catch(() => {}); male(); } }, el('span', { textContent: `Erfüllte Wünsche (${erfuellt.length})` }))),
        auf && el('div', { className: 'kacheln erfuellt' }, erfuellt.map(w => el('button', { onclick: () => oeffne(w) }, el('span', { className: 'kachel', html: herzchen(true) }, wert('wunschFotos') && w.bildId && fotoBild(w.bildId, 'klein')), el('b', { textContent: nameVon(w) }), el('small', { textContent: datum(w.gekauftAm) }))))));
    }
    platz.replaceChildren(...teile);
    const da = new Set(offen.map(w => w.id));
    for (const id of karten.keys()) if (!da.has(id)) karten.delete(id);
  }
  async function lade() {
    const nr = ++lauf, [w, items] = await Promise.all([alle('wishes'), alle('items')]);
    if (nr !== lauf) return;
    wuensche = w.map(x => ({ ...LEER, ...x }));
    aufListe = new Set(items.filter(i => !i.erledigt).map(i => i.id));
    male();
  }
  lade().catch(schiefGegangen);
  const abmelden = beiAenderung(s => { if (s === 'wishes' || s === 'items') lade().catch(schiefGegangen); });
  return () => { abmelden(); lauf++; };
}
