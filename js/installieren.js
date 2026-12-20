// Anleitung zum Installieren. Erscheint von selbst nur im normalen Handy-Browser.
import { el, ICON, IOS } from './ui.js';

export const istInstalliert = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const ANDROID = /Android/.test(navigator.userAgent);

// Chrome auf Android bietet das Installieren selbst an. Das Angebot kommt erst nach einem Moment.
let angebot = null, zeichne = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); angebot = e; zeichne?.(); });
addEventListener('appinstalled', () => { angebot = null; document.querySelector('.anleitung')?.remove(); });

const schritt = (bild, titel, text) => el('li', { html: bild }, el('div', {}, el('b', { textContent: titel }), el('small', { textContent: text })));
const SCHRITTE = {
  ios: () => [
    schritt(ICON.teilen, 'Tippe auf „Teilen“', 'Das Quadrat mit dem Pfeil. Siehst du es nicht, tippe zuerst auf die drei Punkte.'),
    schritt(ICON.home, 'Wähle „Zum Home-Bildschirm“', 'Dafür ein Stück nach unten scrollen.'),
    schritt(ICON.haken, 'Tippe auf „Hinzufügen“', 'Ab jetzt öffnest du die App über den Babyesel.')],
  android: () => [
    schritt(ICON.mehr, 'Tippe auf die drei Punkte', 'Sie sitzen in Chrome oben rechts.'),
    schritt(ICON.home, 'Wähle „Zum Startbildschirm hinzufügen“', 'Manchmal heißt es auch „App installieren“.'),
    schritt(ICON.haken, 'Tippe auf „Installieren“', 'Ab jetzt öffnest du die App über den Babyesel.')],
};

export function zeigeAnleitung() {
  if (document.querySelector('.anleitung')) return;
  const mitte = el('div', { className: 'anleitungsmitte' });
  zeichne = () => mitte.replaceChildren(angebot ? el('button', { className: 'knopf haupt', textContent: 'Installieren', onclick: async () => {
    const a = angebot;
    angebot = null; // jedes Angebot gilt nur einmal
    const { outcome } = await a.prompt();
    if (outcome === 'accepted') zu(); else zeichne?.();
  } }) : el('ol', {}, SCHRITTE[IOS ? 'ios' : 'android']()));
  const zu = () => { zeichne = null; a.remove(); };
  const a = el('section', { className: 'anleitung', 'aria-label': 'App installieren' }, el('div', {},
    el('img', { src: 'icons/icon-192.png', width: 104, height: 104, alt: '' }),
    el('h1', { textContent: `Hol dir den Babyesel auf deinen ${IOS ? 'Home-Bildschirm' : 'Startbildschirm'}` }),
    mitte,
    // Das iPhone trennt die Daten von Browser und App, Android nicht
    IOS && el('p', { textContent: 'Trag deine Liste erst danach ein. Was du hier im Browser schreibst, wandert nicht mit.' }),
    el('button', { className: 'spaeter', textContent: 'Nur kurz umschauen', onclick: zu })));
  zeichne();
  document.body.append(a);
}
export function pruefeInstallation() { if ((IOS || ANDROID) && !istInstalliert()) zeigeAnleitung(); }
