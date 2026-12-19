// Start der App: Einstellungen laden, Tabs aufbauen, Offline-Betrieb anmelden
import { ladeEinstellungen, wert } from './einstellungen.js';
import { el, ICON, hinweis } from './ui.js';
import { tier } from './tiere.js';
import { zeigeEinkauf } from './seite-einkauf.js';
import { zeigeHof } from './seite-hof.js';
import { zeigeEinstellungen } from './seite-einstellungen.js';
import { pruefeInstallation } from './installieren.js';

const seite = document.querySelector('#seite'), fuss = document.querySelector('#fuss'), tabs = document.querySelector('#tabs');
const kopf = titel => el('header', { className: 'kopf' }, el('h1', {}, el('small', { textContent: wert('appName') }), titel), el('button', { className: 'rund', ariaLabel: 'Einstellungen', html: ICON.rad, onclick: () => gehe('einstellungen') }));
const bald = (titel, figur, ueber, text) => () => {
  fuss.replaceChildren();
  seite.replaceChildren(kopf(titel), el('div', { className: 'leer mitte', html: figur }, el('h2', { textContent: ueber }), el('p', { textContent: text })));
};

const BEREICHE = {
  einkauf: { name: 'Einkauf', zeige: () => zeigeEinkauf(seite, fuss, kopf) },
  wuensche: { name: 'Wünsche', zeige: bald('Wünsche', tier('ziege', 'weiss'), 'Hier wohnen bald deine Wünsche', 'Mit Foto, Preis und Sparziel. Hufi hält schon mal den Platz frei.') },
  hof: { name: 'Hof', zeige: () => zeigeHof(seite, fuss) },
  tresor: { name: 'Tresor', zeige: bald('Tresor', tier('katze', 'nebel'), 'Der Tresor wird noch eingerichtet', 'Wölkchen passt auf, bis du deine PIN wählen kannst.') },
  einstellungen: { zeige: () => zeigeEinstellungen(seite, fuss, () => gehe(vorher), maleTabs) },
};

let offen = null, vorher = 'einkauf', aufraeumen = null;
function gehe(ziel) {
  if (offen && offen !== 'einstellungen') vorher = offen;
  aufraeumen?.();
  offen = ziel;
  seite.scrollTop = 0;
  aufraeumen = BEREICHE[ziel].zeige() ?? null;
  maleTabs();
}
function maleTabs() {
  const sichtbar = ['einkauf', 'wuensche', 'hof', 'tresor'].filter(t => t !== 'hof' || wert('tierfreunde'));
  if (!sichtbar.includes(vorher)) vorher = 'einkauf';
  tabs.replaceChildren(...sichtbar.map(t => el('button', { html: ICON[t], onclick: () => gehe(t), ...(t === offen ? { 'aria-current': 'page' } : {}) }, BEREICHE[t].name)));
}

// Tastatur: sichtbare Höhe übernehmen, damit die Eingabe direkt über der Tastatur sitzt
const sicht = window.visualViewport;
function passeHoeheAn() {
  const tippt = document.activeElement?.matches('input[type=text], textarea') && window.innerHeight - sicht.height > 120;
  document.documentElement.classList.toggle('tastatur', !!tippt);
  if (tippt) document.documentElement.style.setProperty('--hoehe', sicht.height + 'px');
  else document.documentElement.style.removeProperty('--hoehe');
  if (tippt) window.scrollTo(0, 0);
}
if (sicht) { sicht.addEventListener('resize', passeHoeheAn); sicht.addEventListener('scroll', passeHoeheAn); }

async function meldeOfflineAn() {
  if (!('serviceWorker' in navigator)) return;
  let gewollt = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (gewollt) location.reload(); });
  try {
    const reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
    const frageNach = sw => hinweis('Es gibt eine neue Version', { text: 'Laden', tu: () => { gewollt = true; sw.postMessage('jetzt-aktualisieren'); } }, 0);
    if (reg.waiting && navigator.serviceWorker.controller) frageNach(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const neu = reg.installing;
      neu?.addEventListener('statechange', () => { if (neu.state === 'installed' && navigator.serviceWorker.controller) frageNach(neu); });
    });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  } catch (f) { console.warn('Offline-Betrieb nicht verfügbar', f); }
}

try {
  await ladeEinstellungen();
  gehe('einkauf');
  pruefeInstallation();
  navigator.storage?.persist?.().catch(() => {});
} catch (f) {
  console.error(f);
  seite.replaceChildren(el('div', { className: 'leer mitte' }, el('h2', { textContent: 'Der Speicher lässt sich nicht öffnen' }), el('p', { textContent: 'Schließ die App ganz und öffne sie neu. Im privaten Modus von Safari funktioniert sie nicht.' }), el('button', { className: 'knopf haupt', textContent: 'Neu versuchen', onclick: () => location.reload() })));
}
meldeOfflineAn();
// Aufräumen hat Zeit, bis die App längst bedienbar ist
setTimeout(() => import('./bilder.js').then(b => b.raeumeAuf()).catch(() => {}), 8000);
