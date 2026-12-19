// Anleitung „Zum Home-Bildschirm“, erscheint nur im normalen iPhone-Browser
import { el, ICON } from './ui.js';

export const istInstalliert = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const istIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export function zeigeAnleitung() {
  if (document.querySelector('.anleitung')) return;
  const schritt = (bild, titel, text) => el('li', { html: bild }, el('div', {}, el('b', { textContent: titel }), el('small', { textContent: text })));
  const a = el('section', { className: 'anleitung', 'aria-label': 'App installieren' }, el('div', {},
    el('img', { src: 'icons/icon-192.png', width: 104, height: 104, alt: '' }),
    el('h1', { textContent: 'Hol dir den Babyesel auf deinen Home-Bildschirm' }),
    el('ol', {},
      schritt(ICON.teilen, 'Tippe auf „Teilen“', 'Das Quadrat mit dem Pfeil. Siehst du es nicht, tippe zuerst auf die drei Punkte.'),
      schritt(ICON.home, 'Wähle „Zum Home-Bildschirm“', 'Dafür ein Stück nach unten scrollen.'),
      schritt(ICON.haken, 'Tippe auf „Hinzufügen“', 'Ab jetzt öffnest du die App über den Babyesel.')),
    el('p', { textContent: 'Trag deine Liste erst danach ein. Was du hier im Browser schreibst, wandert nicht mit.' }),
    el('button', { textContent: 'Nur kurz umschauen', onclick: () => a.remove() })));
  document.body.append(a);
}
export function pruefeInstallation() { if (istIos() && !istInstalliert()) zeigeAnleitung(); }
