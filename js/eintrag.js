// Blatt zum Bearbeiten eines Eintrags. Wird erst geladen, wenn sie es zum ersten Mal öffnet.
import { speichere } from './db.js';
import { el, ICON, blatt, hinweis } from './ui.js';
import { wert } from './einstellungen.js';
import { normal, ordneZu } from './kategorien.js';
import { speichereFoto, fotoBild, zeigeFotoGross } from './bilder.js';

// kategorien: in ihrer Reihenfolge, gelernt: Map wie bei ordneZu, loesche: löscht mit Rückgängig
export function bearbeite(eintrag, { kategorien, gelernt, loesche }) {
  let bildId = eintrag.bildId ?? null, geloescht = false, laeuft = null, gewaehlt = false;
  const feld = (titel, inhalt) => el('label', { className: 'feld' }, el('span', { textContent: titel }), inhalt);
  const beiEnter = e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } };
  const name = el('input', { type: 'text', value: eintrag.text, maxLength: 120, autocomplete: 'off', enterKeyHint: 'done', onkeydown: beiEnter });
  const menge = el('input', { type: 'text', value: eintrag.menge ?? '', maxLength: 30, placeholder: 'z. B. 2× oder 500 g', ariaLabel: 'Menge', autocomplete: 'off', enterKeyHint: 'done', onkeydown: beiEnter });
  const notiz = el('textarea', { value: eintrag.notiz ?? '', rows: 2, maxLength: 500, placeholder: 'z. B. die ohne Zucker' });
  const kat = el('select', { onchange: () => { gewaehlt = true; } }, kategorien.map(k => el('option', { value: k.id, textContent: k.name })));
  kat.value = eintrag.kategorie;

  // − und + ändern die Zahl vorn, die Einheit bleibt stehen
  const schritt = d => () => {
    const m = menge.value.trim().match(/^(\d+)(?![.,/\d-])(.*)$/), weite = m && +m[1] >= 100 && /^\s*(g|ml)$/i.test(m[2]) ? 100 : 1, n = (m ? +m[1] : menge.value.trim() ? NaN : 1) + d * weite;
    if (Number.isNaN(n)) return;
    menge.value = n < 1 || (n === 1 && (!m || /^\s*×?$/.test(m[2]))) ? '' : n + (m ? m[2] : '×');
  };
  const mengenfeld = el('div', { className: 'stufen' }, el('button', { type: 'button', ariaLabel: 'Weniger', html: ICON.minus, onclick: schritt(-1) }), menge, el('button', { type: 'button', ariaLabel: 'Mehr', html: ICON.plus, onclick: schritt(1) }));

  const datei = el('input', { type: 'file', accept: 'image/*', hidden: true, onchange: () => {
    const d = datei.files[0];
    datei.value = '';
    if (!d) return;
    maleFoto('Foto wird gespeichert …');
    laeuft = speichereFoto(d, 'eintrag').then(id => { bildId = id; maleFoto(); }, () => maleFoto('Das Foto hat nicht geklappt. Bitte noch einmal versuchen.'));
  } });
  const fotos = el('div', { className: 'fotozeile' });
  const maleFoto = meldung => fotos.replaceChildren(...[
    bildId && el('button', { className: 'mini gross', ariaLabel: 'Foto groß zeigen', onclick: () => zeigeFotoGross(bildId, name.value) }, fotoBild(bildId, 'klein')),
    el('button', { className: 'knopf', onclick: () => datei.click() }, bildId ? 'Anderes Foto' : 'Foto hinzufügen'),
    bildId && el('button', { className: 'knopf leicht', textContent: 'Entfernen', onclick: () => { bildId = null; maleFoto(); } }),
    meldung && el('p', { role: 'status', textContent: meldung }),
  ].filter(Boolean));
  maleFoto();

  async function sichern() {
    if (geloescht) return;
    await laeuft;
    const neu = { text: name.value.trim() || eintrag.text, menge: menge.value.trim(), notiz: notiz.value.trim(), bildId, kategorie: kat.value, kategorieVon: gewaehlt ? 'hand' : eintrag.kategorieVon ?? 'auto' };
    if (neu.kategorieVon === 'auto' && normal(neu.text) !== normal(eintrag.text)) neu.kategorie = ordneZu(neu.text, gelernt);
    if (Object.keys(neu).every(k => neu[k] === (eintrag[k] ?? (k === 'bildId' ? null : '')))) return;
    try {
      await speichere('items', { id: eintrag.id, ...neu });
      // Selbst gewählte Kategorie für das nächste Mal merken
      const n = normal(neu.text);
      if (gewaehlt && n) await speichere('categories', { id: 'wort:' + n, art: 'wort', text: neu.text, kategorie: neu.kategorie });
    } catch { hinweis('Das konnte ich nicht speichern. Bitte noch einmal versuchen.', null, 5000); }
  }

  const b = blatt('Eintrag', el('div', { className: 'felder' }, ...[
    feld('Was', name),
    wert('mengen') && el('div', { className: 'feld' }, el('span', { textContent: 'Menge' }), mengenfeld),
    wert('kategorien') && feld('Kategorie', kat),
    wert('notizen') && feld('Notiz', notiz),
    wert('fotos') && el('div', { className: 'feld' }, el('span', { textContent: 'Foto' }), fotos, datei),
    el('button', { className: 'knopf leicht rotschrift', textContent: 'Eintrag löschen', onclick: () => { geloescht = true; b.close(); loesche(eintrag.id); } }),
  ].filter(Boolean)), sichern);
}
