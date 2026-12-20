// Gemeinsame Bausteine für Einträge, Wünsche und Tresor: Preis, Link, Foto und die Karte
import { el, ICON, IOS, hinweis } from './ui.js';

// ---------- Preise, gespeichert in Cent ----------
const geld = stellen => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', minimumFractionDigits: stellen, maximumFractionDigits: stellen });
const GENAU = geld(2), GLATT = geld(0);
export const euro = cent => (cent % 100 ? GENAU : GLATT).format(cent / 100);
// Versteht „24,90“, „1.299 €“ und „12.50“. Leer ergibt null, Unverständliches NaN.
export function liesPreis(roh) {
  let s = roh.replace(/\s|€|euro?/gi, '').replace(/,[-–]+$/, '');
  if (!s) return null;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return /^\d{1,6}(\.\d{1,2})?$/.test(s) ? Math.round(+s * 100) : NaN;
}

// ---------- Links: nur echte Webadressen ----------
// Findet die Adresse auch in einem geteilten Text. Leer ergibt '', Unverständliches null.
export function liesLink(roh) {
  const s = roh.trim();
  if (!s) return '';
  const fund = s.match(/https?:\/\/\S+/i)?.[0] ?? (/^[\p{L}\d-]+(\.[\p{L}\d-]+)+([/?#]\S*)?$/u.test(s) ? 'https://' + s : '');
  try { const u = new URL(fund); return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null; } catch { return null; }
}
export const seiteVon = link => { try { return new URL(link).hostname.replace(/^www\./, ''); } catch { return ''; } };

// ---------- Felder für die Blätter ----------
export const feld = (titel, ...inhalt) => el('label', { className: 'feld' }, el('span', { textContent: titel }), inhalt);
export const gruppenfeld = (titel, ...inhalt) => el('div', { className: 'feld' }, el('span', { textContent: titel }), inhalt);
export const beiEnter = e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } };
export const textfeld = (wert, rest = {}) => el('input', { type: 'text', value: wert ?? '', maxLength: 120, autocomplete: 'off', enterKeyHint: 'done', onkeydown: beiEnter, ...rest });

// Beide liefern { teil, lies }. Was sich nicht verstehen lässt, ändert den alten Wert nicht.
export function preisfeld(titel, alt) {
  const meldung = el('small', { role: 'status' }), f = textfeld(alt == null ? '' : euro(alt), { inputMode: 'decimal', maxLength: 20, placeholder: 'z. B. 24,90', onchange: () => {
    const n = liesPreis(f.value);
    meldung.textContent = Number.isNaN(n) ? 'Schreib den Preis zum Beispiel so: 24,90' : '';
    if (n != null && !Number.isNaN(n)) f.value = euro(n);
  } });
  return { teil: feld(titel, f, meldung), lies: () => { const n = liesPreis(f.value); return Number.isNaN(n) ? alt : n; } };
}
export function linkfeld(alt) {
  const meldung = el('small', { role: 'status' }), pruefe = () => { meldung.textContent = liesLink(f.value) === null ? 'Das sieht nicht nach einem Link aus.' : ''; };
  const f = textfeld(alt, { inputMode: 'url', autocapitalize: 'none', spellcheck: false, maxLength: 2000, placeholder: 'Link zum Shop', ariaLabel: 'Link', onchange: pruefe });
  // Die Zwischenablage darf nur nach einem Tipp gelesen werden, das Handy fragt dann kurz nach
  const ein = navigator.clipboard?.readText && el('button', { type: 'button', className: 'knopf', textContent: 'Einfügen', onclick: async () => {
    try {
      const l = liesLink(await navigator.clipboard.readText());
      if (l) { f.value = l; pruefe(); } else meldung.textContent = 'In der Zwischenablage ist kein Link.';
    } catch { meldung.textContent = `Halte das Feld gedrückt und wähle „${IOS ? 'Einsetzen' : 'Einfügen'}“.`; }
  } });
  return { teil: gruppenfeld('Link', el('div', { className: 'mitknopf' }, f, ein), meldung), lies: () => liesLink(f.value) ?? alt };
}
// nimm: speichert die Datei und liefert die Kennung, bild: liefert das <img>, zeige: zeigt groß
export function fotofeld(id, { nimm, bild, zeige, vorAuswahl }) {
  let laeuft = null;
  const datei = el('input', { type: 'file', accept: 'image/*', hidden: true, onchange: () => {
    const d = datei.files[0];
    datei.value = '';
    if (!d) return;
    male('Foto wird gespeichert …');
    laeuft = nimm(d).then(neu => { id = neu; male(); }, () => male('Das Foto hat nicht geklappt. Bitte noch einmal versuchen.'));
  } });
  const zeile = el('div', { className: 'fotozeile' });
  const male = meldung => zeile.replaceChildren(...[
    id && el('button', { type: 'button', className: 'mini gross', ariaLabel: 'Foto groß zeigen', onclick: () => zeige(id) }, bild(id)),
    el('button', { type: 'button', className: 'knopf', textContent: id ? 'Anderes Foto' : 'Foto hinzufügen', onclick: () => { vorAuswahl?.(); datei.click(); } }),
    id && el('button', { type: 'button', className: 'knopf leicht', textContent: 'Entfernen', onclick: () => { id = null; male(); } }),
    meldung && el('p', { role: 'status', textContent: meldung }),
  ].filter(Boolean));
  male();
  return { teil: gruppenfeld('Foto', zeile, datei), lies: async () => { await laeuft; return id; } };
}

// ---------- Karte für Wünsche und Geschenkideen ----------
export const shopKnopf = link => el('a', { className: 'klein', href: link, target: '_blank', rel: 'noopener noreferrer', ariaLabel: `${seiteVon(link)} öffnen`, html: ICON.raus }, 'Shop');
export const kleinerKnopf = (text, symbol, tu, rest = {}) => el('button', { className: 'klein', html: ICON[symbol], onclick: tu, ...rest }, text);
export function wunschkarte({ titel, bild, zeigeBild, zeilen, notiz, mitte, knoepfe, oeffne }) {
  return el('article', { className: 'karte wunsch' },
    el('div', { className: 'wunschkopf' },
      bild && el('button', { className: 'wunschbild', ariaLabel: `Foto zu ${titel} zeigen`, onclick: zeigeBild }, bild),
      el('button', { className: 'wunschtext', ariaLabel: `${titel} bearbeiten`, onclick: oeffne }, el('b', { textContent: titel }), zeilen, notiz && el('small', { textContent: notiz })),
      el('button', { className: 'rund mehr', tabIndex: -1, ariaHidden: 'true', html: ICON.mehr, onclick: oeffne })),
    mitte, knoepfe.some(Boolean) && el('div', { className: 'wunschfuss' }, knoepfe));
}
export const schiefGegangen = () => hinweis('Das konnte ich nicht speichern. Bitte noch einmal versuchen.', null, 5000);
