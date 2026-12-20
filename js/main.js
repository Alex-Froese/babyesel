// Start der App: Einstellungen laden, Tabs aufbauen, Offline-Betrieb anmelden
import { ladeEinstellungen, partner, ruhig, setze, wert } from './einstellungen.js';
import { el, ICON, hinweis } from './ui.js';
import { beginne, ebene, zurueck } from './zurueck.js';
import { zeigeEinkauf } from './seite-einkauf.js';
import { pruefeInstallation } from './installieren.js';

const seite = document.querySelector('#seite'), fuss = document.querySelector('#fuss'), tabs = document.querySelector('#tabs');
const kopf = titel => el('header', { className: 'kopf' }, el('h1', {}, el('small', { textContent: wert('appName') }), titel), el('button', { className: 'rund', ariaLabel: 'Einstellungen', html: ICON.rad, onclick: () => gehe('einstellungen') }));

// Alles außer dem Einkauf lädt erst beim Öffnen, damit der Start schnell bleibt
const spaet = (lade, zeige) => extra => {
  let weg = false, raeume = null;
  lade().then(m => { if (!weg) raeume = zeige(m, extra) ?? null; }).catch(f => {
    console.error(f);
    if (!weg) { fuss.replaceChildren(); seite.replaceChildren(kopf('Moment'), el('div', { className: 'leer mitte' }, el('h2', { textContent: 'Das ließ sich gerade nicht öffnen' }), el('p', { textContent: 'Schließ die App ganz und öffne sie neu.' }))); }
  });
  return () => { weg = true; raeume?.(); };
};
const MODULE = { wuensche: () => import('./seite-wuensche.js'), hof: () => import('./seite-hof.js'), einstellungen: () => import('./seite-einstellungen.js'), tresor: () => import('./seite-tresor.js'), briefe: () => import('./seite-briefe.js') };

const BEREICHE = {
  einkauf: { name: 'Einkauf', zeige: () => zeigeEinkauf(seite, fuss, kopf) },
  wuensche: { name: 'Wünsche', zeige: spaet(MODULE.wuensche, m => m.zeigeWuensche(seite, fuss, kopf)) },
  briefe: { name: 'Briefe', zeige: spaet(MODULE.briefe, m => m.zeigeBriefe(seite, fuss, kopf)) }, // nur auf dem Partner-Handy
  hof: { name: 'Hof', zeige: spaet(MODULE.hof, m => m.zeigeHof(seite, fuss)) },
  tresor: { name: 'Tresor', zeige: spaet(MODULE.tresor, m => m.zeigeTresor(seite, fuss, kopf)) },
  einstellungen: { zeige: spaet(MODULE.einstellungen, (m, extra) => m.zeigeEinstellungen(seite, fuss, maleTabs, extra)) },
};

let offen = null, vorher = 'einkauf', aufraeumen = null;
function gehe(ziel, extra) {
  if (offen && offen !== 'einstellungen') vorher = offen;
  aufraeumen?.();
  offen = ziel;
  // Zurück führt aus den Einstellungen dorthin, wo sie war, sonst immer zum Einkauf
  const heim = () => gehe('einkauf');
  beginne(ziel === 'einkauf' ? [] : ziel === 'einstellungen' && vorher !== 'einkauf' ? [heim, () => gehe(vorher)] : [heim]);
  seite.scrollTop = 0;
  aufraeumen = BEREICHE[ziel].zeige(extra) ?? null;
  maleTabs();
}
// Noch ein Tipp auf den offenen Tab führt wie gewohnt nach oben, im Album zurück zum Hof
function tippeTab(t) {
  if (t !== offen) gehe(t);
  else if (ebene() > 1) zurueck();
  else seite.scrollTo({ top: 0, behavior: ruhig() ? 'auto' : 'smooth' });
}
function maleTabs() {
  const sichtbar = ['einkauf', 'wuensche', 'briefe', 'hof', 'tresor'].filter(t => t === 'hof' ? wert('tierfreunde') : t !== 'briefe' || partner());
  if (!sichtbar.includes(vorher)) vorher = 'einkauf';
  // Ein langer Tresor-Name passt nicht unter das Symbol, dann steht dort einfach Tresor
  const name = t => t === 'tresor' && wert('tresorName').length <= 10 ? wert('tresorName') : BEREICHE[t].name;
  tabs.replaceChildren(...sichtbar.map(t => el('button', { 'data-tab': t, className: t === 'hof' && t !== offen && wert('hofNeu') ? 'neu2' : '', html: ICON[t === 'tresor' ? wert('tresorSymbol') : t === 'briefe' ? 'brief' : t], onclick: () => tippeTab(t), ...(t === offen ? { 'aria-current': 'page' } : {}) }, name(t))));
}

addEventListener('tabs-neu', maleTabs);
addEventListener('gehe', e => gehe(e.detail));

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

// Sanfte Erinnerung ans Sichern: frühestens 30 Tage nach dem ersten Start, der letzten Sicherung oder der letzten Erinnerung
const MONAT = 30 * 864e5;
function erinnere() {
  if (!wert('ersterStart')) return setze('ersterStart', Date.now());
  const seit = Math.max(wert('ersterStart'), wert('letzteSicherung') ?? 0, wert('letzteErinnerung') ?? 0);
  if (!wert('sicherungErinnern') || Date.now() - seit < MONAT || document.hidden || offen !== 'einkauf' || document.querySelector('dialog[open], .anleitung, #hinweis > div') || document.activeElement?.matches('input')) return;
  hinweis('Magst du deine Listen mal wieder sichern?', { text: 'Sichern', tu: () => gehe('einstellungen', 'daten') }, 9000);
  return setze('letzteErinnerung', Date.now());
}

try {
  await ladeEinstellungen();
  gehe('einkauf');
  pruefeInstallation();
  navigator.storage?.persist?.().catch(() => {});
} catch (f) {
  console.error(f);
  seite.replaceChildren(el('div', { className: 'leer mitte' }, el('h2', { textContent: 'Der Speicher lässt sich nicht öffnen' }), el('p', { textContent: 'Schließ die App ganz und öffne sie neu. In einem privaten Fenster funktioniert sie nicht.' }), el('button', { className: 'knopf haupt', textContent: 'Neu versuchen', onclick: () => location.reload() })));
}
meldeOfflineAn();
// Die übrigen Bereiche vorwärmen, damit auch der erste Tipp sofort reagiert
setTimeout(() => Object.entries(MODULE).forEach(([t, lade]) => { if (t !== 'briefe' || partner()) lade().catch(() => {}); }), 1500);
// Erst wenn die Liste längst da ist, schaut die App nach Neuem vom anderen Handy
setTimeout(() => { if (wert('verbindung')) import('./sync.js').then(s => s.starte()).catch(f => console.warn('Abgleich nicht möglich', f)); }, 600);
try { const art = sessionStorage.getItem('verbunden'); if (art) { sessionStorage.removeItem('verbunden'); import('./verbinden.js').then(v => v.begruesse(art)).catch(() => {}); } } catch { /* ohne Begrüßung */ }
setTimeout(() => { if (offen) import('./hof.js').then(h => h.pruefePost()).catch(() => {}); }, 3000);
setTimeout(() => { if (offen) Promise.resolve(erinnere()).catch(() => {}); }, 5000);
// Aufräumen hat Zeit, bis die App längst bedienbar ist
setTimeout(() => import('./bilder.js').then(b => b.raeumeAuf()).catch(() => {}), 8000);
setTimeout(() => import('./fotos.js').then(f => f.ladeFotosNach()).catch(() => {}), 12000);
