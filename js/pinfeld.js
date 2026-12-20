// Rundes Zahlenfeld wie auf dem iPhone-Sperrbildschirm
import { el, ICON } from './ui.js';
import { wartezeit } from './tresor.js';

// laenge: bekannte PIN-Länge, dann geht es nach der letzten Ziffer von selbst weiter. Sonst 4 bis 6 Ziffern und ein Haken.
// fertig(pin): liefert bei einem Fehler den Text dazu, sonst nichts.
export function pinfeld({ titel, text, laenge, fertig, unten }) {
  let pin = '', zu = false, uhr = 0;
  const punkte = el('div', { className: 'pinpunkte', ariaHidden: 'true' }), status = el('p', { role: 'status', textContent: text });
  const weiter = el('button', { ariaLabel: 'Weiter', className: 'pinweiter', html: ICON.haken, onclick: () => sende() });
  const weg = el('button', { ariaLabel: 'Letzte Ziffer löschen', className: 'pinweg', html: ICON.zurueck, onclick: () => { if (!zu) { pin = pin.slice(0, -1); male(); } } });
  const ziffer = z => el('button', { textContent: z, onclick: () => tippe(z) });
  const tasten = el('div', { className: 'pintasten' }, [...'123456789'].map(ziffer), laenge ? el('span') : weiter, ziffer('0'), weg);
  const teil = el('section', { className: 'pin' }, el('h1', { textContent: titel }), status, punkte, tasten, unten);

  function male() {
    punkte.replaceChildren(...Array.from({ length: Math.max(laenge ?? 4, pin.length) }, (_, i) => el('i', { className: i < pin.length ? 'voll' : '' })));
    weiter.disabled = zu || pin.length < 4;
    weg.disabled = zu || !pin;
    for (const t of tasten.querySelectorAll('button:not(.pinweiter, .pinweg)')) t.disabled = zu;
  }
  function tippe(z) {
    if (zu || pin.length >= (laenge ?? 6)) return;
    pin += z;
    male();
    if (pin.length === (laenge ?? 6)) sende();
  }
  async function sende() {
    if (zu || pin.length < (laenge ?? 4)) return;
    const eingabe = pin;
    zu = true;
    male();
    const langsam = setTimeout(() => { status.textContent = 'Einen Moment …'; }, 400);
    let fehler;
    try { fehler = await fertig(eingabe); } catch (f) { console.error(f); fehler = 'Das hat nicht geklappt. Bitte noch einmal versuchen.'; }
    clearTimeout(langsam);
    pin = '';
    zu = false;
    if (!teil.isConnected) return;
    if (!fehler) return male();
    status.textContent = fehler;
    punkte.classList.remove('falsch');
    void punkte.offsetWidth;
    punkte.classList.add('falsch');
    male();
    warte();
  }
  // Wartezeit nach mehreren falschen Versuchen, sie gilt auch nach einem Neustart
  async function warte() {
    const ms = await wartezeit();
    clearTimeout(uhr);
    if (ms > 0) {
      zu = true;
      const s = Math.ceil(ms / 1000);
      status.textContent = `Zu viele Versuche. Noch ${s} ${s === 1 ? 'Sekunde' : 'Sekunden'} warten.`;
      uhr = setTimeout(warte, Math.min(ms, 500));
    } else if (zu) { zu = false; status.textContent = text; }
    male();
  }
  function beiTaste(e) {
    if (!teil.isConnected || e.metaKey || e.ctrlKey || e.altKey) return;
    const d = document.querySelector('dialog[open]');
    if (d && !d.contains(teil)) return;
    if (/^\d$/.test(e.key)) tippe(e.key); else if (e.key === 'Backspace') weg.click(); else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') sende();
  }
  document.addEventListener('keydown', beiTaste);
  male();
  warte();
  return { teil, raeumeAuf: () => { clearTimeout(uhr); document.removeEventListener('keydown', beiTaste); } };
}

// Neue PIN in zwei Schritten: wählen und wiederholen. zeige(feld) bringt das jeweilige Zahlenfeld auf den Bildschirm.
export function neuePin(zeige, fertig, meldung) {
  const hinweis = () => el('p', { className: 'pinhinweis', textContent: 'Merk sie dir gut: Eine vergessene PIN kann niemand zurückholen, dann lässt sich der Tresor nur noch leeren.' });
  zeige(pinfeld({ titel: 'PIN wählen', text: meldung ?? '4 bis 6 Ziffern, dann auf den Haken', unten: hinweis(), fertig: pin => {
    zeige(pinfeld({ titel: 'Nochmal eingeben', text: 'Zur Sicherheit noch ein zweites Mal', laenge: pin.length, unten: hinweis(), fertig: async zwei => {
      if (zwei !== pin) { neuePin(zeige, fertig, 'Das war nicht zweimal dieselbe PIN. Fang noch einmal an.'); return; }
      return fertig(pin);
    } }));
  } }));
}
