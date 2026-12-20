// Kopfbild im Einkauf: großes Foto, das beim Scrollen zu einem schmalen Streifen wird. Antippen zeigt es groß.
import { el, hinweis } from './ui.js';
import { wert, setze } from './einstellungen.js';
import { zeigeGross } from './bilder.js';
import { ersatzFoto, kopfFoto, tierbild, wuerfleNeu } from './fotos.js';

const STREIFEN = 64; // dieselbe Höhe steht in app.css

export function baueKopfbild(seite) {
  let foto = null, img = null, masse = null, zuletzt = -1, wegSeit = 0;
  // Der Rahmen schneidet unten ab, der Knopf oben. So lässt sich das Schrumpfen allein über transform zeigen.
  const knopf = el('button', { className: 'bild', onclick: gross }), schild = el('span', { className: 'bildname' });
  const halter = el('div', { className: 'kopfbild' }, el('div', { className: 'bildrahmen' }, knopf, schild));

  function setzeFoto(f, mitErsatz = true) {
    foto = f;
    halter.hidden = !f;
    if (!f) return;
    const b = tierbild(f, 'gross', '');
    img = b.firstChild;
    img.addEventListener('error', () => { if (mitErsatz && foto === f) setzeFoto(ersatzFoto(), false); });
    knopf.replaceChildren(b);
    knopf.ariaLabel = `${f.name || 'Dein Bild'}, groß zeigen`;
    schild.hidden = !f.name;
    schild.textContent = wert('kopfbild') === 'taeglich' && f.gruppe !== 'eigen' ? 'Tier des Tages: ' + f.name : f.name;
    masse = null;
    zuletzt = -1;
    schiebe();
  }
  function schiebe() {
    if (!foto || !halter.isConnected) return;
    if (!masse) {
      const h = halter.offsetHeight, bildHoehe = Math.max(h, halter.offsetWidth / foto.r), y = foto.y / 100 * bildHoehe;
      // Wo das Gesicht im Bild sitzt, gerechnet wie in app.css
      masse = { h, gesicht: y + Math.min(0, Math.max(h - bildHoehe, h / 2 - y)), weg: h - STREIFEN, linie: parseFloat(getComputedStyle(halter).top) + h - STREIFEN };
    }
    const { h, weg, linie, gesicht } = masse, d = Math.min(weg, Math.max(0, linie - halter.getBoundingClientRect().top + seite.getBoundingClientRect().top));
    if (d === zuletzt) return;
    zuletzt = d;
    // Im Streifen soll das Gesicht in der Mitte sitzen
    const zumGesicht = Math.min(weg, Math.max(0, h - STREIFEN / 2 - gesicht));
    knopf.style.transform = d ? `translateY(${d}px)` : '';
    schild.style.opacity = Math.max(0, 1 - d / weg * 2); // im Streifen läge das Schild auf dem Gesicht
    img.style.transform = d ? `translateY(${d / weg * zumGesicht - d}px)` : '';
  }
  function gross() {
    const f = foto, fest = wert('kopfbild') === 'fest' && wert('kopfbildFest') === f.id;
    zeigeGross(tierbild(f, 'gross', f.name || 'Dein Bild'), f.name || 'Dein Bild', f.fotograf && `Foto: ${f.fotograf}, Unsplash`, {
      text: fest ? 'Wieder täglich wechseln' : 'Dieses Bild behalten',
      tu: async () => {
        try {
          if (!fest) await setze('kopfbildFest', f.id);
          await setze('kopfbild', fest ? 'taeglich' : 'fest');
          hinweis(fest ? 'Ab jetzt siehst du jeden Tag ein neues Bild' : 'Das bleibt jetzt dein Kopfbild');
        } catch { hinweis('Das konnte ich nicht speichern. Bitte noch einmal versuchen.'); }
        setzeFoto(kopfFoto());
      },
    });
  }
  // Über Nacht oder nach einer Pause kann ein anderes Bild dran sein
  function beiRueckkehr() {
    if (document.hidden) { wegSeit = Date.now(); return; }
    if (Date.now() - wegSeit > 60000) wuerfleNeu();
    const f = kopfFoto();
    if (f?.id !== foto?.id) setzeFoto(f);
  }

  const groesse = new ResizeObserver(() => { masse = null; zuletzt = -1; schiebe(); });
  groesse.observe(halter);
  seite.addEventListener('scroll', schiebe, { passive: true });
  document.addEventListener('visibilitychange', beiRueckkehr);
  setzeFoto(kopfFoto());
  return { halter, raeumeAuf: () => { groesse.disconnect(); seite.removeEventListener('scroll', schiebe); document.removeEventListener('visibilitychange', beiRueckkehr); } };
}
