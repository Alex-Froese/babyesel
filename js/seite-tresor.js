// Tresor: Geschenkideen hinter einer PIN. Entschlüsseltes lebt nur im Arbeitsspeicher und nur, solange der Tresor offen ist.
import { blatt, el, frage, herzchen, hinweis, ICON } from './ui.js';
import { wert } from './einstellungen.js';
import { zeigeGross } from './bilder.js';
import { tier } from './tiere.js';
import { euro, feld, fotofeld, kleinerKnopf, liesLink, linkfeld, preisfeld, schiefGegangen, seiteVon, shopKnopf, textfeld, wunschkarte } from './felder.js';
import { entsperre, leereTresor, richteEin, schloss, stimmt, wechslePin } from './tresor.js';
import { neuePin, pinfeld } from './pinfeld.js';

const LEER = { titel: '', preis: null, link: '', notiz: '', bildId: null, anlass: 'einfach', datum: '', verschenkt: false, verschenktAm: null };
const ANLASS = { geburtstag: 'Geburtstag', jahrestag: 'Jahrestag', weihnachten: 'Weihnachten', einfach: 'Einfach so' };
const nameVon = i => i.titel || seiteVon(i.link) || 'Geschenkidee';
const lang = z => new Date(z).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });

// ---------- Countdown ----------
// Geburtstag und Jahrestag kommen jedes Jahr wieder, Weihnachten kennt die App auch ohne Datum.
export function tageBis({ anlass, datum }, heute = new Date()) {
  const [j, m, t] = datum ? datum.split('-').map(Number) : anlass === 'weihnachten' ? [heute.getFullYear(), 12, 24] : [];
  if (!t) return null;
  const tag = (a, b, c) => Math.round(Date.UTC(a, b, c) / 864e5), jetzt = tag(heute.getFullYear(), heute.getMonth(), heute.getDate());
  if (datum && (anlass === 'einfach' || anlass === 'weihnachten')) return tag(j, m - 1, t) - jetzt;
  const dieses = tag(heute.getFullYear(), m - 1, t) - jetzt;
  return dieses >= 0 ? dieses : tag(heute.getFullYear() + 1, m - 1, t) - jetzt;
}
const inWorten = n => n === 0 ? 'heute' : n === 1 ? 'morgen' : `noch ${n} Tage`;
function anlassText(i) {
  const n = tageBis(i);
  return ANLASS[i.anlass] + (n === null ? '' : n < 0 ? ', ' + lang(i.datum + 'T12:00') : ', ' + inWorten(n));
}

export async function setzeTresorZurueck() {
  if (!await frage('Tresor leeren?', 'Ohne PIN kommt niemand an den Inhalt. Du kannst den Tresor nur leeren und mit einer neuen PIN anfangen.', [{ text: 'Weiter', art: 'rot', wert: true }, { text: 'Abbrechen', art: 'haupt' }])) return false;
  if (!await frage('Ganz sicher?', 'Alle Geschenkideen und Fotos im Tresor sind dann für immer weg.', [{ text: 'Endgültig leeren', art: 'rot', wert: true }, { text: 'Doch nicht', art: 'haupt' }])) return false;
  try { await leereTresor(); } catch { schiefGegangen(); return false; }
  hinweis('Der Tresor ist leer');
  return true;
}

// Aus den Einstellungen: alte PIN, neue PIN, noch einmal
export async function wechsleTresorPin() {
  const s = await schloss();
  if (!s) return hinweis('Öffne zuerst den Tresor und wähle eine PIN.');
  let offen = null;
  const platz = el('div'), d = el('dialog', { className: 'pindialog', ariaLabel: 'PIN ändern', onclose: () => { offen?.raeumeAuf(); d.remove(); } }, platz, el('button', { className: 'knopf leicht', textContent: 'Abbrechen', onclick: () => d.close() }));
  const zeige = f => { offen?.raeumeAuf(); offen = f; platz.replaceChildren(f.teil); };
  zeige(pinfeld({ titel: 'PIN ändern', text: 'Gib zuerst deine bisherige PIN ein', laenge: s.laenge, fertig: async alt => {
    if (!await stimmt(alt)) return 'Das war nicht die richtige PIN.';
    neuePin(zeige, async neu => {
      if (!await wechslePin(alt, neu)) return 'Das hat nicht geklappt. Bitte noch einmal versuchen.';
      d.close();
      hinweis('Deine neue PIN gilt ab jetzt');
    });
  } }));
  document.body.append(d);
  d.showModal();
}

export function zeigeTresor(seite, fuss, kopf) {
  let weg = false, tresor = null, ideen = [], pad = null, zuletzt = Date.now(), fotoSeit = 0, versteckt = 0, lauf = 0;
  const karten = new Map(), verdecke = an => document.documentElement.classList.toggle('bedeckt', an);

  // ---------- Sperren ----------
  const zeigePad = f => {
    if (weg) return f.raeumeAuf();
    pad?.raeumeAuf();
    pad = f;
    fuss.replaceChildren();
    seite.replaceChildren(f.teil);
  };
  async function sperrbild() {
    const s = await schloss();
    if (weg || tresor) return;
    if (!s) return neuePin(zeigePad, async pin => { const t = await richteEin(pin); if (!weg) zeigeInhalt(t); });
    zeigePad(pinfeld({ titel: wert('tresorName'), text: 'PIN eingeben', laenge: s.laenge, fertig: async pin => {
      const t = await entsperre(pin);
      if (!t) return 'Das war nicht die richtige PIN.';
      // Wer während des Prüfens weggeht, findet den Tresor zu vor
      if (!weg && !document.hidden) zeigeInhalt(t);
    }, unten: el('button', { className: 'knopf leicht', textContent: 'PIN vergessen?', onclick: async () => { if (await setzeTresorZurueck()) sperrbild(); } }) }));
  }
  function sperre() {
    if (!tresor) return;
    tresor = null;
    ideen = [];
    lauf++;
    karten.clear();
    seite.replaceChildren();
    fuss.replaceChildren();
    document.querySelector('#hinweis').replaceChildren();
    // Offene Blätter speichern beim Schließen noch, was sie gerade bearbeitet. Sofort melden: Im Hintergrund käme das Ereignis zu spät.
    document.querySelectorAll('dialog[open]').forEach(d => { d.close(); d.dispatchEvent(new Event('close')); });
    if (!weg) sperrbild();
  }
  // Während Kamera oder Mediathek offen sind, bleibt der Tresor höchstens zwei Minuten verdeckt offen
  const holtFoto = () => Date.now() - fotoSeit < 120000;
  function beiSicht() {
    if (document.hidden) {
      versteckt = Date.now();
      if (!tresor) return;
      verdecke(true);
      if (!holtFoto()) sperre();
    } else {
      if (tresor && Date.now() - versteckt > 120000) sperre();
      zuletzt = Date.now();
      verdecke(false);
    }
  }
  // Der App-Umschalter nimmt dem Fenster den Fokus, oft noch bevor die Seite als verborgen gilt
  const beiBlur = () => setTimeout(() => { if (tresor && !document.hasFocus() && !document.activeElement?.matches('select, input[type=date]') && !holtFoto()) verdecke(true); });
  const beiFokus = () => { if (!document.hidden) verdecke(false); };
  const regt = e => { zuletzt = Date.now(); if (e.type === 'pointerdown') { fotoSeit = 0; beiFokus(); } };
  const wache = setInterval(() => { if (tresor && !holtFoto() && Date.now() - zuletzt > wert('tresorSperre') * 60000) sperre(); }, 2000);
  const ohren = [[document, 'visibilitychange', beiSicht], [window, 'pagehide', sperre], [window, 'blur', beiBlur], [window, 'focus', beiFokus], ...['pointerdown', 'keydown', 'input', 'scroll'].map(a => [document, a, regt])];
  for (const [wo, was, tu] of ohren) wo.addEventListener(was, tu, { capture: true, passive: true });

  // ---------- Inhalt ----------
  const platz = el('div');
  function zeigeInhalt(t) {
    tresor = t;
    zuletzt = Date.now();
    pad?.raeumeAuf();
    pad = null;
    const oben = kopf(wert('tresorName'));
    if (wert('tresorName').length > 16) oben.classList.add('lang');
    oben.lastChild.before(el('button', { className: 'rund', ariaLabel: 'Tresor sperren', html: ICON.tresor, onclick: sperre }));
    const neu = el('input', { type: 'text', id: 'neue-idee', placeholder: 'Neue Geschenkidee', ariaLabel: 'Neue Geschenkidee', autocomplete: 'off', enterKeyHint: 'done', maxLength: 2000 });
    fuss.replaceChildren(el('form', { className: 'eingabe', onsubmit: async e => {
      e.preventDefault();
      const roh = neu.value.trim(), link = /^(https?:\/\/|www\.)\S+$/i.test(roh) ? liesLink(roh) : '', idee = { ...LEER, titel: link ? '' : roh.slice(0, 120), link: link || '' };
      neu.value = '';
      neu.blur();
      if (!roh) return bearbeite(t, LEER);
      try { idee.id = await t.speichereIdee(idee); } catch { neu.value = roh; return schiefGegangen(); }
      await lade();
      if (tresor === t) bearbeite(t, idee);
    } }, neu, el('button', { ariaLabel: 'Idee hinzufügen', html: ICON.plus })));
    platz.replaceChildren();
    seite.replaceChildren(oben, platz);
    seite.scrollTop = 0;
    lade().then(() => { if (tresor === t) return t.raeumeAuf(ideen); }).catch(f => { console.error(f); if (tresor === t) schiefGegangen(); });
  }
  async function lade() {
    const t = tresor, nr = ++lauf;
    if (!t) return;
    const neu = await t.ideen();
    if (nr !== lauf || tresor !== t) return;
    ideen = neu.map(i => ({ ...LEER, ...i }));
    male();
  }
  function bild(t, id, art, alt = '') {
    const img = el('img', { alt, decoding: 'async' });
    t.foto(id, art).then(b => {
      if (!b || tresor !== t) return;
      const url = URL.createObjectURL(b);
      img.onload = img.onerror = () => URL.revokeObjectURL(url);
      img.src = url;
    }).catch(() => {});
    return img;
  }
  const aendere = async (t, idee, neu) => { await t.speichereIdee({ ...idee, ...neu }); await lade(); };
  const mitRueckgaengig = (text, zurueck) => hinweis(text, { text: 'Rückgängig', tu: () => zurueck().then(lade).catch(schiefGegangen) }, 5000);
  async function loesche(t, i) {
    try { await t.loesche(i.id); await lade(); } catch { return schiefGegangen(); }
    if (tresor === t) mitRueckgaengig('Idee gelöscht', () => t.stelleHer(i.id));
  }
  async function verschenke(t, i) {
    try { await aendere(t, i, { verschenkt: true, verschenktAm: Date.now() }); } catch { return schiefGegangen(); }
    if (tresor === t) mitRueckgaengig('Als verschenkt gemerkt', () => t.speichereIdee({ ...i, verschenkt: false, verschenktAm: null }));
  }

  function karte(t, i) {
    const merkmal = i.updatedAt + anlassText(i), alt = karten.get(i.id);
    if (alt?.merkmal === merkmal) return alt.teil;
    const teil = wunschkarte({
      titel: nameVon(i), notiz: i.notiz, oeffne: () => bearbeite(t, i),
      bild: i.bildId && bild(t, i.bildId, 'klein'), zeigeBild: () => zeigeGross(bild(t, i.bildId, 'blob', nameVon(i)), nameVon(i)),
      zeilen: el('span', { className: 'wunschzeile' }, i.preis != null && el('em', { textContent: euro(i.preis) }), el('span', { className: 'anlass', textContent: anlassText(i) })),
      knoepfe: [i.link && shopKnopf(i.link), kleinerKnopf('Verschenkt', 'geschenk', () => verschenke(t, i))],
    });
    karten.set(i.id, { merkmal, teil });
    return teil;
  }
  function male() {
    const t = tresor, wann = i => { const n = tageBis(i); return n === null || n < 0 ? Infinity : n; };
    const offen = ideen.filter(i => !i.verschenkt).sort((a, b) => { const x = wann(a), y = wann(b); return (x === y ? 0 : x - y) || b.createdAt - a.createdAt; }), fertig = ideen.filter(i => i.verschenkt).sort((a, b) => b.verschenktAm - a.verschenktAm);
    const teile = offen.map(i => karte(t, i));
    if (!offen.length) teile.push(el('div', { className: 'leer' + (fertig.length ? '' : ' mitte'), html: tier('katze', 'nebel') }, el('h2', { textContent: 'Noch keine Idee' }), el('p', { textContent: 'Schreib sie unten rein. Wölkchen verrät nichts.' })));
    if (fertig.length) teile.push(el('section', { className: 'gruppe' }, el('h2', { textContent: `Verschenkt (${fertig.length})` }), el('div', { className: 'kacheln erfuellt' }, fertig.map(i => el('button', { onclick: () => bearbeite(t, i) }, el('span', { className: 'kachel', html: herzchen(true) }, i.bildId && bild(t, i.bildId, 'klein')), el('b', { textContent: nameVon(i) }), el('small', { textContent: lang(i.verschenktAm) }))))));
    platz.replaceChildren(...teile);
  }

  function bearbeite(t, i) {
    let verworfen = false;
    const titel = textfeld(i.titel, { placeholder: 'Womit machst du Freude?' }), preis = preisfeld('Preis', i.preis), link = linkfeld(i.link);
    const anlass = el('select', { onchange: () => zeigeZaehler() }, Object.entries(ANLASS).map(([k, n]) => el('option', { value: k, textContent: n })));
    anlass.value = i.anlass;
    const datum = el('input', { type: 'date', value: i.datum, onchange: () => zeigeZaehler() }), zaehler = el('small', { role: 'status' });
    const zeigeZaehler = () => { const n = tageBis({ anlass: anlass.value, datum: datum.value }); zaehler.textContent = n === null || n < 0 ? '' : inWorten(n); };
    zeigeZaehler();
    const notiz = el('textarea', { value: i.notiz, rows: 2, maxLength: 500, placeholder: 'z. B. Größe, Farbe, wo gesehen' });
    const foto = fotofeld(i.bildId, { nimm: d => t.speichereFoto(d), bild: id => bild(t, id, 'klein'), zeige: id => zeigeGross(bild(t, id, 'blob', titel.value), titel.value || 'Geschenkidee'), vorAuswahl: () => { fotoSeit = Date.now(); } });
    async function sichern() {
      if (verworfen) return;
      const neu = { titel: titel.value.trim(), preis: preis.lies(), link: link.lies(), notiz: notiz.value.trim(), anlass: anlass.value, datum: datum.value, bildId: await foto.lies() };
      if (i.id ? Object.keys(neu).every(k => neu[k] === i[k]) : !neu.titel && !neu.link && !neu.bildId && !neu.notiz) return;
      try { await aendere(t, i, neu); } catch { schiefGegangen(); }
    }
    const b = blatt(i.id ? 'Geschenkidee' : 'Neue Geschenkidee', el('div', { className: 'felder' },
      feld('Was', titel), el('div', { className: 'zweier' }, feld('Anlass', anlass), feld('Datum', datum, zaehler)), preis.teil, foto.teil, link.teil, feld('Notiz', notiz),
      i.verschenkt && el('button', { className: 'knopf', textContent: 'Doch noch nicht verschenkt', onclick: () => { verworfen = true; b.close(); aendere(t, i, { verschenkt: false, verschenktAm: null }).catch(schiefGegangen); } }),
      i.id && el('button', { className: 'knopf leicht rotschrift', textContent: 'Idee löschen', onclick: () => { verworfen = true; b.close(); loesche(t, i); } })), sichern);
  }

  sperrbild().catch(f => { console.error(f); schiefGegangen(); });
  return () => {
    weg = true;
    sperre();
    pad?.raeumeAuf();
    clearInterval(wache);
    verdecke(false);
    for (const [wo, was, tu] of ohren) wo.removeEventListener(was, tu, { capture: true });
  };
}
