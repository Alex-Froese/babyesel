// Einkauf: hinzufügen mit Vorschlägen, nach Kategorien sortiert, abhaken, wischen, rückgängig
import { alle, speichere, speichereMehrere, beiAenderung, neueId } from './db.js';
import { el, ICON, hinweis } from './ui.js';
import { partner, ruhig, wert, setze } from './einstellungen.js';
import { portrait } from './tiere.js';
import { baueKopfbild } from './kopfbild.js';
import { istKategorie, normal, ordneZu, schlageVor, sortiert, zerlege } from './kategorien.js';

const NICHT_GESPEICHERT = 'Das konnte ich nicht speichern. Bitte noch einmal versuchen.';

// Leichtes Tippgefühl. Auf dem iPhone geht das nur über den Umweg eines unsichtbaren Schalters, sonst passiert einfach nichts.
function haptik() {
  if (!wert('haptik')) return;
  if (navigator.vibrate) { navigator.vibrate(12); return; }
  const l = el('label', { ariaHidden: 'true' }, el('input', { type: 'checkbox', switch: true }));
  l.style.display = 'none';
  document.head.append(l);
  l.click();
  l.remove();
}

// Löschen mit Rückgängig. Wer mehrere schnell hintereinander löscht, bekommt alle zusammen zurück.
let zuletztGeloescht = [], vergiss = 0;
async function loesche(ids) {
  try { await speichereMehrere('items', ids.map(id => ({ id, deletedAt: Date.now() }))); } catch { hinweis(NICHT_GESPEICHERT); return false; }
  zuletztGeloescht.push(...ids);
  clearTimeout(vergiss);
  vergiss = setTimeout(() => { zuletztGeloescht = []; }, 5000);
  const n = zuletztGeloescht.length;
  hinweis(n === 1 ? 'Gelöscht' : `${n} Einträge gelöscht`, { text: 'Rückgängig', tu: () => {
    const zurueck = zuletztGeloescht;
    zuletztGeloescht = [];
    speichereMehrere('items', zurueck.map(id => ({ id, deletedAt: null }))).catch(() => hinweis(NICHT_GESPEICHERT));
  } }, 5000);
  return true;
}

export function zeigeEinkauf(seite, fuss, kopf) {
  let eintraege = [], ordnung = sortiert([]), woerter = [], gelernt = new Map();
  let lauf = 0, uhr = 0, lohnUhr = 0, lohne = null, ruheBis = 0, wischt = false, springeZu = null, letzter = null, ersterLauf = true, fertigPruefen = false;
  const zeilen = new Map(), gruppen = new Map();

  const balken = el('i'), zahl = el('span'), liste = el('div');
  const stand = el('div', { className: 'stand' }, el('div', { className: 'balken' }, balken), zahl);
  const kopfbild = baueKopfbild(seite);
  seite.replaceChildren(kopf('Einkauf'), kopfbild.halter, stand, liste);

  // ---------- Eingabe und Vorschläge ----------
  const feld = el('input', { type: 'text', id: 'neuer-eintrag', placeholder: 'Was brauchst du?', ariaLabel: 'Neuer Eintrag', autocomplete: 'off', enterKeyHint: 'done', maxLength: 120, oninput: maleVorschlaege, onfocus: maleVorschlaege, onblur: () => setTimeout(maleVorschlaege, 150) });
  const halteFokus = e => e.preventDefault(); // die Tastatur bleibt offen
  const vorschlaege = el('div', { className: 'vorschlaege', ariaLabel: 'Vorschläge', role: 'group', onmousedown: halteFokus });
  fuss.replaceChildren(vorschlaege, el('form', { className: 'eingabe', onsubmit: e => { e.preventDefault(); nimmFeld(); } },
    feld, el('button', { ariaLabel: 'Hinzufügen', html: ICON.plus, onpointerdown: halteFokus, onmousedown: halteFokus })));

  function lies(roh) { return wert('mengen') ? zerlege(roh) : { menge: '', text: roh.trim() }; }
  function maleVorschlaege() {
    const roh = feld.value, { menge, text } = lies(roh);
    const worte = wert('vorschlaege') && document.activeElement === feld ? schlageVor(text, woerter, eintraege.filter(e => !e.erledigt).map(e => normal(e.text))) : [];
    const leer = !vorschlaege.firstChild;
    vorschlaege.replaceChildren(...worte.map(w => el('button', { type: 'button', onclick: () => { feld.value = ''; feld.focus(); fuegeHinzu({ menge, text: w }); } }, menge ? `${menge} ${w}` : w)));
    vorschlaege.scrollLeft = 0;
    // Die Vorschläge nehmen Platz weg: den letzten neuen Eintrag sichtbar halten
    if (leer === !!worte.length && letzter) zeilen.get(letzter)?.huelle.scrollIntoView({ block: 'nearest' });
  }
  function nimmFeld() {
    const roh = feld.value;
    if (!roh.trim()) return;
    feld.value = '';
    feld.focus();
    fuegeHinzu(lies(roh), roh);
  }
  async function fuegeHinzu({ menge, text }, roh = text, trotzdem = false) {
    const n = normal(text), schonDa = !menge && !trotzdem && n && eintraege.find(e => !e.erledigt && normal(e.text) === n);
    if (schonDa) {
      springe(schonDa.id);
      maleVorschlaege();
      return hinweis(`${schonDa.text} steht schon drauf`, { text: 'Trotzdem', tu: () => fuegeHinzu({ menge, text }, roh, true) });
    }
    const id = springeZu = letzter = neueId();
    maleVorschlaege();
    try {
      await speichere('items', { id, text, menge, notiz: '', bildId: null, kategorie: ordneZu(text, gelernt), kategorieVon: 'auto', erledigt: false, erledigtAm: null, gezaehlt: false, heuErhalten: false });
      if (wert('tierfreunde')) import('./hof.js').then(h => h.vielleichtGast(fuss)).catch(() => {});
    } catch {
      if (!feld.value) feld.value = roh;
      hinweis(NICHT_GESPEICHERT);
    }
  }

  // ---------- Abhaken ----------
  async function hakeAb(e) {
    e.erledigt = !e.erledigt;
    zeilen.get(e.id)?.haupt.setAttribute('aria-pressed', String(e.erledigt));
    maleStand();
    haptik();
    // Erst kurz den Haken zeigen, dann rutscht die Zeile. Bei schnellem Abhaken springt so nichts unter dem Finger weg.
    ruheBis = Date.now() + 450;
    lauf++;
    planeLaden();
    pruefeFertig();
    const zaehlen = e.erledigt && !e.gezaehlt, n = normal(e.text), heu = e.erledigt && !e.heuErhalten && wert('tierfreunde') && !partner(); // hakt er etwas ab, bekommt ihr Hof das Heu (sync.js)
    e.gezaehlt ||= zaehlen;
    e.heuErhalten ||= heu; // jeder Eintrag bringt nur einmal Heu
    try {
      await speichere('items', { id: e.id, erledigt: e.erledigt, erledigtAm: e.erledigt ? Date.now() : null, gezaehlt: e.gezaehlt, heuErhalten: !!e.heuErhalten });
      if (heu) import('./hof.js').then(h => { h.zeigeHeu(zeilen.get(e.id)?.haupt); return h.gibHeu(1); }).catch(() => {});
      // Gekauftes merken, daraus werden die Vorschläge
      if (zaehlen && n) {
        const w = woerter.find(x => x.id === 'wort:' + n);
        if (w) w.anzahl++;
        await speichere('categories', { id: 'wort:' + n, art: 'wort', text: e.text, anzahl: w?.anzahl ?? 1 });
      }
    } catch { hinweis(NICHT_GESPEICHERT); planeLaden(); }
  }

  // Belohnung, wenn alles im Korb liegt. Mindestens 3 Einträge müssen seit der letzten dazugekommen sein.
  // Am Partner-Handy gibt es keine, dafür wartet sie auf ihrem, sobald sie die App öffnet
  function pruefeFertig(warte = 800) {
    clearTimeout(lohnUhr);
    lohne = null;
    if (partner()) return;
    const alleDa = () => eintraege.length && eintraege.every(e => e.erledigt), schon = new Set(wert('belohnt'));
    if (!wert('belohnung') && !wert('tierfreunde') || !alleDa() || eintraege.filter(e => !schon.has(e.id)).length < 3) return;
    const modul = import('./belohnung.js'), hof = wert('tierfreunde') ? import('./hof.js') : null;
    modul.catch(() => {});
    hof?.catch(() => {});
    // Wechselt sie vorher den Tab, gibt es die Belohnung trotzdem, dann nur als kleinen Hinweis
    lohne = async unterwegs => {
      lohne = null;
      if (!alleDa() || feld.value) return;
      const ids = eintraege.map(e => e.id);
      setze('belohnt', ids).catch(() => {});
      const geschenk = await hof?.then(h => h.feiere()).catch(() => null);
      if (unterwegs || !wert('belohnung')) {
        if (geschenk) hinweis(geschenk.tier ? `${geschenk.tier.name} zieht auf deinen Hof` : geschenk.foto ? `${geschenk.foto.name} ist neu im Album` :'Die Tiere freuen sich', { text: 'Ansehen', tu: () => dispatchEvent(new CustomEvent('gehe', { detail: 'hof' })) }, 6000);
        return;
      }
      document.activeElement?.blur();
      try { if (await (await modul).belohne(ids.length, geschenk)) loesche(eintraege.filter(e => e.erledigt).map(e => e.id)); } catch (f) { console.warn('Belohnung ausgefallen', f); }
    };
    const los = () => { if (document.querySelector('dialog[open]')) lohnUhr = setTimeout(los, 1500); else lohne?.(); };
    lohnUhr = setTimeout(los, warte);
  }
  // Gab es das Letzte nicht und sie wischt es weg, ist die Liste auch fertig. Vorher bleibt Zeit für „Rückgängig“.
  async function wirfWeg(id) {
    const war = eintraege.find(e => e.id === id), gut = await loesche([id]);
    if (gut && war && !war.erledigt) { await lade(); pruefeFertig(5200); }
    return gut;
  }

  // ---------- Wischen: nach rechts abhaken, nach links löschen ----------
  function machWischbar(huelle, vorn, id) {
    let start = null, an = false, sperreBis = 0;
    const setze = (x, weich) => { vorn.style.transition = weich && !ruhig() ? 'transform .2s ease-out' : 'none'; vorn.style.transform = x ? `translateX(${x}px)` : ''; };
    const schluss = () => { start = null; if (an) { an = false; wischt = false; setTimeout(() => huelle.classList.remove('wischt'), 200); } };
    vorn.addEventListener('pointerdown', ev => { if (ev.isPrimary && ev.button === 0 && !wischt) start = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, t: ev.timeStamp }; });
    vorn.addEventListener('pointermove', ev => {
      if (!start || ev.pointerId !== start.id) return;
      const dx = ev.clientX - start.x, dy = ev.clientY - start.y;
      if (!an) {
        if (Math.abs(dy) > 10) { start = null; return; }
        if (Math.abs(dx) < 10) return;
        an = wischt = true;
        huelle.classList.add('wischt');
        vorn.setPointerCapture(ev.pointerId);
      }
      huelle.dataset.seite = dx > 0 ? 'rechts' : 'links';
      huelle.classList.toggle('bereit', Math.abs(dx) > 84);
      setze(dx);
    });
    vorn.addEventListener('pointerup', async ev => {
      if (!start || !an) { start = null; return; }
      const dx = ev.clientX - start.x, flott = Math.abs(dx) > 40 && Math.abs(dx) / Math.max(1, ev.timeStamp - start.t) > .5, gilt = flott || Math.abs(dx) > 84;
      sperreBis = ev.timeStamp + 300;
      schluss();
      if (gilt && dx < 0) { setze(-huelle.offsetWidth, true); haptik(); if (!await wirfWeg(id)) setze(0, true); } else { setze(0, true); const e = eintraege.find(x => x.id === id); if (gilt && e) hakeAb(e); }
    });
    // Ein Wischen ist kein Tippen
    vorn.addEventListener('click', ev => { if (ev.timeStamp < sperreBis) { ev.stopPropagation(); ev.preventDefault(); } }, true);
    vorn.addEventListener('pointercancel', () => { if (an) setze(0, true); schluss(); });
  }

  // ---------- Zeilen ----------
  function zeile(e) {
    const bild = wert('fotos') && e.bildId, notiz = wert('notizen') && e.notiz, menge = wert('mengen') && e.menge;
    const merkmal = JSON.stringify([e.text, menge, notiz, bild]);
    let z = zeilen.get(e.id);
    if (z?.merkmal !== merkmal) {
      z = { merkmal };
      const jetzt = () => eintraege.find(x => x.id === e.id);
      z.haupt = el('button', { className: 'eintrag', 'data-id': e.id, onclick: () => { const x = jetzt(); if (x) hakeAb(x); } },
        el('i', { className: 'punkt', html: ICON.haken }),
        el('span', {}, el('b', { textContent: e.text }), menge && ' ', menge && el('em', { textContent: menge }), notiz && el('small', { textContent: notiz })));
      const bildplatz = el('span', { className: 'bildplatz' });
      if (bild) import('./bilder.js').then(b => bildplatz.replaceChildren(el('button', { className: 'mini', ariaLabel: `Foto zu ${e.text} zeigen`, onclick: () => b.zeigeFotoGross(bild, e.text) }, b.fotoBild(bild, 'klein')))).catch(() => {});
      const vorn = el('div', { className: 'vorn' }, z.haupt, bild ? bildplatz : null, el('button', { className: 'rund mehr', ariaLabel: `${e.text} bearbeiten`, html: ICON.mehr, onclick: () => oeffne(jetzt()) }));
      z.huelle = el('div', { className: 'huelle' }, el('div', { className: 'hinten', ariaHidden: 'true' }, el('span', { html: ICON.haken }), el('span', { html: ICON.muell })), vorn);
      machWischbar(z.huelle, vorn, e.id);
      zeilen.set(e.id, z);
    }
    z.haupt.setAttribute('aria-pressed', String(e.erledigt));
    return z.huelle;
  }
  async function oeffne(e) {
    if (!e) return;
    try {
      const { bearbeite } = await import('./eintrag.js');
      bearbeite({ ...e, kategorie: kategorieVon(e) }, { kategorien: ordnung, gelernt, loesche: wirfWeg });
    } catch { hinweis('Das ließ sich gerade nicht öffnen.'); }
  }

  // ---------- Liste malen ----------
  const kategorieVon = e => e.kategorieVon && istKategorie(e.kategorie) ? e.kategorie : ordneZu(e.text, gelernt);
  function gruppe(id, titel, inhalt) {
    let g = gruppen.get(id);
    if (!g) {
      g = { karte: el('div', { className: 'karte' }), titel: el('h2') };
      g.ganz = el('section', { className: 'gruppe' }, g.titel, g.karte);
      if (id === 'korb') {
        g.klappe = el('button', { className: 'klappe', html: ICON.auf, onclick: async () => { setze('korbOffen', !wert('korbOffen')).catch(() => {}); male(); } }, el('span'));
        g.titel.append(g.klappe, el('button', { className: 'leeren', textContent: 'Leeren', ariaLabel: 'Erledigte entfernen', onclick: () => loesche(eintraege.filter(e => e.erledigt).map(e => e.id)) }));
      }
      gruppen.set(id, g);
    }
    if (id === 'korb') {
      const auf = wert('korbOffen');
      g.klappe.lastChild.textContent = titel;
      g.klappe.setAttribute('aria-expanded', String(auf));
      g.karte.hidden = !auf;
    } else g.titel.textContent = titel;
    g.karte.replaceChildren(...inhalt.map(zeile));
    return g.ganz;
  }
  function maleStand() {
    const n = eintraege.length, fertig = eintraege.filter(e => e.erledigt).length;
    stand.style.display = n ? '' : 'none';
    balken.style.transform = `scaleX(${n ? fertig / n : 0})`;
    zahl.textContent = `${fertig} von ${n}`;
  }
  // Lage in der Liste, unabhängig davon, wie weit gescrollt ist
  const hoch = x => x.getBoundingClientRect().top + seite.scrollTop;
  function male() {
    const aktiv = liste.contains(document.activeElement) && document.activeElement, oben = new Map();
    if (!ersterLauf && !ruhig()) {
      for (const g of gruppen.values()) if (g.ganz.isConnected) oben.set(g.ganz, hoch(g.ganz));
      for (const z of zeilen.values()) if (z.huelle.isConnected) oben.set(z.huelle, [hoch(z.huelle), z.huelle.closest('.gruppe')]);
    }
    const offen = eintraege.filter(e => !e.erledigt), korb = eintraege.filter(e => e.erledigt).sort((a, b) => (b.erledigtAm ?? 0) - (a.erledigtAm ?? 0)), teile = [];
    if (wert('kategorien')) {
      const nach = Map.groupBy ? Map.groupBy(offen, kategorieVon) : offen.reduce((m, e) => { const k = kategorieVon(e); m.has(k) ? m.get(k).push(e) : m.set(k, [e]); return m; }, new Map());
      for (const k of ordnung) if (nach.has(k.id)) teile.push(gruppe(k.id, k.name, nach.get(k.id)));
    } else if (offen.length) teile.push(gruppe('offen', 'Noch holen', offen));
    if (korb.length) teile.push(gruppe('korb', `Im Korb (${korb.length})`, korb));
    if (!eintraege.length) teile.push(el('div', { className: 'leer', html: portrait('katze', 'orange', { schlaf: true }) }, el('h2', { textContent: 'Alles da' }), el('p', { textContent: 'Zimt macht ein Nickerchen, bis dir etwas einfällt.' })));
    liste.replaceChildren(...teile);
    const da = new Set(eintraege.map(e => e.id));
    for (const id of zeilen.keys()) if (!da.has(id)) zeilen.delete(id);
    maleStand();
    if (aktiv && aktiv !== document.activeElement && aktiv.isConnected) aktiv.focus({ preventScroll: true });
    if (springeZu && da.has(springeZu)) { springe(springeZu); springeZu = null; }
    if (oben.size) gleite(oben);
    ersterLauf = false;
  }
  // Zeilen und Karten gleiten an ihren neuen Platz, statt zu springen (nur transform und opacity)
  function gleite(oben) {
    const wege = new Map(), bewegungen = [], wie = { duration: 220, easing: 'ease-out' };
    for (const g of gruppen.values()) if (g.ganz.isConnected) {
      const d = oben.has(g.ganz) ? oben.get(g.ganz) - hoch(g.ganz) : null;
      wege.set(g.ganz, d);
      bewegungen.push([g.ganz, d]);
    }
    for (const z of zeilen.values()) if (z.huelle.isConnected) {
      const vorher = oben.get(z.huelle), g = z.huelle.closest('.gruppe');
      if (wege.get(g) === null) continue; // neue Karte blendet als Ganzes ein
      bewegungen.push([z.huelle, vorher && vorher[1] === g ? vorher[0] - hoch(z.huelle) - wege.get(g) : null]);
    }
    for (const [was, d] of bewegungen) if (d === null) was.animate([{ opacity: 0 }, { opacity: 1 }], wie); else if (Math.abs(d) > 1) was.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], wie);
  }
  function springe(id) {
    const z = zeilen.get(id)?.huelle;
    if (!z) return;
    z.scrollIntoView({ block: 'nearest' });
    z.classList.remove('neu');
    void z.offsetWidth;
    z.classList.add('neu');
    z.addEventListener('animationend', () => z.classList.remove('neu'), { once: true });
  }

  // ---------- Laden ----------
  async function lade() {
    if (wischt) return planeLaden(150);
    const nr = ++lauf;
    const [items, kats] = await Promise.all([alle('items'), alle('categories')]);
    if (nr !== lauf) return;
    if (wischt) return planeLaden(150);
    eintraege = items.sort((a, b) => a.createdAt - b.createdAt);
    ordnung = sortiert(kats);
    woerter = kats.filter(k => k.art === 'wort' && k.anzahl > 0);
    gelernt = new Map(kats.filter(k => k.art === 'wort' && istKategorie(k.kategorie)).map(k => [k.id.slice(5), k.kategorie]));
    male();
    if (document.activeElement === feld) maleVorschlaege();
    if (fertigPruefen) { fertigPruefen = false; pruefeFertig(1500); }
  }
  function planeLaden(mindestens = 0) {
    clearTimeout(uhr);
    const warte = Math.max(mindestens, ruheBis - Date.now());
    if (warte > 0) uhr = setTimeout(hole, warte); else hole();
  }
  const hole = () => lade().catch(f => { console.error(f); hinweis('Die Liste ließ sich gerade nicht laden. Schließ die App und öffne sie neu.', null, 6000); });
  hole();
  const abmelden = beiAenderung((store, fremd) => {
    if (store !== 'items' && store !== 'categories') return;
    if (fremd && store === 'items') fertigPruefen = true;
    planeLaden();
  });
  return () => { abmelden(); kopfbild.raeumeAuf(); clearTimeout(uhr); clearTimeout(lohnUhr); lohne?.(true); lauf++; };
}
