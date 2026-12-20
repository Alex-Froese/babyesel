// Album: Tiere vom Hof und gesammelte Tierfotos. Was noch fehlt, ist ein zarter Umriss.
import { blatt, el, hinweis, ICON } from './ui.js';
import { partner, setze, wert } from './einstellungen.js';
import { zurueck } from './zurueck.js';
import { portrait, tier, umriss } from './tiere.js';
import { FOTOS, GRUPPEN, tierbild } from './fotos.js';
import { aendereTier, benenne, HOECHSTENS, JE_STUFE, ladeHof, merkeGesehen, ORTE, stufe, STUFEN, TIERE } from './hof.js';

const NICHT_GESPEICHERT = 'Das konnte ich nicht speichern. Bitte noch einmal versuchen.';
const datum = z => new Date(z).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
const namensfeld = (id, standard, danach) => {
  if (partner()) return null; // ihr Hof: hier nur anschauen
  const f = el('input', { type: 'text', value: wert('namen')[id] ?? standard, maxLength: 24, enterKeyHint: 'done', autocomplete: 'off', onkeydown: e => { if (e.key === 'Enter') f.blur(); }, onchange: async () => {
    const neu = f.value.trim() || standard;
    f.value = neu;
    try { await benenne(id, neu, standard); } catch { return hinweis(NICHT_GESPEICHERT); }
    danach?.(neu);
  } });
  return el('label', { className: 'feld' }, el('span', { textContent: 'Name' }), f);
};

// gilt: sagt, ob sie noch im Album ist. Wer schnell weitertippt, soll nicht zurückgeholt werden
export async function zeigeAlbum(seite, gilt) {
  const hof = await ladeHof();
  if (!gilt()) return;
  const gibt = FOTOS.filter(f => hof.fotos.has(f.id) || wert(GRUPPEN[f.gruppe].schalter)), da = gibt.filter(f => hof.fotos.has(f.id)).sort((a, b) => hof.fotos.get(b.id).seit - hof.fotos.get(a.id).seit), fehlt = gibt.filter(f => !hof.fotos.has(f.id));
  // Als Umriss kommen nur die nächsten paar, reihum aus jeder Gruppe, sonst wird die Seite eintönig
  const reihe = {}, umrisse = fehlt.map(f => [reihe[f.gruppe] = (reihe[f.gruppe] ?? 0) + 1, f]).sort((a, b) => a[0] - b[0]).slice(0, 9 - da.length % 3).map(x => x[1]), rest = fehlt.length - umrisse.length;
  const balken = el('i');
  balken.style.transform = `scaleX(${gibt.length ? da.length / gibt.length : 0})`;
  const platz = (kind, titel, klein, tu, neu) => el(tu ? 'button' : 'div', { className: 'platz' + (tu ? '' : ' fehlt') + (neu ? ' neu2' : ''), ...(tu ? { onclick: tu } : {}) }, el('span', { className: 'rundbild' }, kind), el('b', { textContent: titel }), klein && el('small', { textContent: klein }));
  const zeichnung = html => el('i', { html });
  const nochmal = () => { if (kopf.isConnected) { const hoehe = seite.scrollTop; zeigeAlbum(seite, gilt).then(() => { seite.scrollTop = hoehe; }); } };
  const n = hof.naechstes ? hof.naechstes.ab - hof.einkaeufe : 0;
  const kopf = el('header', { className: 'kopf' }, el('button', { className: 'rund', ariaLabel: 'Zurück zum Hof', html: ICON.zurueck, onclick: () => zurueck() }), el('h1', { textContent: 'Album' }));
  seite.replaceChildren(kopf,
    el('section', { className: 'gruppe' }, el('h2', { textContent: partner() ? 'Auf ihrem Hof' : 'Auf deinem Hof' }),
      el('div', { className: 'karte sammlung' }, TIERE.map(t => {
        const x = hof.tiere.find(h => h.id === t.id);
        return x ? platz(zeichnung(portrait(t.art, t.fell, { herz: t.herz })), x.name, x.stall ? 'Ruht im Stall' : STUFEN[stufe(x.futter)], () => zeigeTier(x, hof, nochmal)) : platz(zeichnung(umriss(t.art)), 'Noch geheim', t.herz ? 'Selten' : '');
      })),
      el('p', { textContent: n ? `Noch ${n === 1 ? 'ein fertiger Einkauf' : n + ' fertige Einkäufe'}, dann zieht das nächste Tier ein.` : 'Alle Tiere sind eingezogen.' })),
    el('section', { className: 'gruppe' }, el('h2', { textContent: 'Gesammelte Tierfotos' }), el('div', { className: 'stand' }, el('div', { className: 'balken' }, balken), `${da.length} von ${gibt.length}`),
      el('div', { className: 'karte sammlung' }, da.map(f => platz(tierbild(f, 'klein', ''), f.name, '', () => zeigeFoto(f, hof.fotos.get(f.id), nochmal), hof.fotos.get(f.id).neu)), umrisse.map(f => platz(zeichnung(umriss(f.gruppe === 'babyesel' ? 'esel' : f.gruppe)), 'Noch geheim', ''))),
      el('p', { textContent: fehlt.length ? `${rest ? `Und ${rest} weitere warten noch. ` : ''}Jede fertige Einkaufsliste mit mindestens 3 Einträgen bringt ein neues Foto.` : 'Du hast alle Tierfotos gesammelt.' })));
  seite.scrollTop = 0;
  const neue = da.filter(f => hof.fotos.get(f.id).neu).map(f => 'foto:' + f.id);
  if (neue.length && !partner()) merkeGesehen(neue).catch(() => {});
}

function zeigeFoto(f, satz, danach) {
  const titel = f.name, d = blatt(titel, el('div', { className: 'felder' }, el('div', { className: 'albumbild' }, tierbild(f)),
    el('p', { textContent: `Seit ${datum(satz.seit)} in ${partner() ? 'ihrem' : 'deinem'} Album` }),
    namensfeld(f.id, f.standard, neu => { d.querySelector('h2').textContent = neu; }),
    el('button', { className: 'knopf', textContent: 'Als Bild über der Liste', onclick: async () => {
      try { await setze('kopfbildFest', f.id); await setze('kopfbild', 'fest'); } catch { return hinweis(NICHT_GESPEICHERT); }
      hinweis(`${f.name} begrüßt dich jetzt beim Einkauf`);
    } })), danach);
}

// Wo ein Tier wohnt: eins der Grundstücke oder der Stall
function wohnung(t, hof) {
  const andere = hof.tiere.filter(x => x.id !== t.id && !x.stall), belegt = o => andere.filter(x => x.ort === o).length;
  const orte = Object.keys(ORTE).filter(o => !ORTE[o].preis || hof.orte.has(o));
  const wahl = (wert, titel, klein, zu) => el('label', { className: 'zeile' }, el('span', { textContent: titel }, el('small', { textContent: klein })),
    el('input', { type: 'radio', name: 'wohnung', className: 'punkt', checked: wert === (t.stall ? 'stall' : t.ort), disabled: zu, onchange: async () => {
      try { await aendereTier(t.id, wert === 'stall' ? { stall: true } : { stall: false, ort: wert }); } catch { hinweis(NICHT_GESPEICHERT); }
    } }));
  return el('section', { className: 'gruppe' }, el('h2', { textContent: 'Wohnt' }), el('div', { className: 'karte' },
    orte.map(o => wahl(o, ORTE[o].name, `${belegt(o)} von ${HOECHSTENS} Plätzen belegt`, belegt(o) >= HOECHSTENS)),
    wahl('stall', 'Im Stall', andere.length ? 'Zum Ausruhen' : 'Ein Tier bleibt immer draußen', !andere.length)));
}

export function zeigeTier(t, hof, danach) {
  const s = stufe(t.futter);
  const d = blatt(t.name, el('div', { className: 'felder' }, el('div', { className: 'albumbild zeichnung', html: tier(t.art, t.fell, { herz: t.herz }) }),
    el('p', { textContent: [t.seit && `Seit ${datum(t.seit)} auf ${partner() ? 'ihrem' : 'deinem'} Hof`, wert('hofFuettern') && (s === 2 ? 'ausgewachsen' : `${STUFEN[s]}, noch ${JE_STUFE - t.futter % JE_STUFE} Heu bis „${STUFEN[s + 1]}“`)].filter(Boolean).join(' · ') }),
    namensfeld(t.id, t.standard, neu => { d.querySelector('h2').textContent = neu; }),
    !partner() && wohnung(t, hof)), danach);
}
