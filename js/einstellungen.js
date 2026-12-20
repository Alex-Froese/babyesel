// Einstellungen mit Standardwerten. scope sagt, ob ein Wert nur für dieses Gerät gilt
// oder später mit der gemeinsamen Liste geteilt werden darf.
import { alle, speichere } from './db.js';
import { drehe } from './farbton.js';

const STANDARD = {
  farbe: ['rose', 'geraet'],
  dunkelWieIphone: [false, 'geraet'],
  waerme: [0, 'geraet'], // Farbtemperatur in Grad, -12 (kühl) bis 12 (warm)
  schrift: [1, 'geraet'], // Faktor für die Textgröße
  ersterStart: [null, 'geraet'],
  sicherungErinnern: [true, 'geraet'],
  letzteErinnerung: [null, 'geraet'],
  appName: ['Babyesel Shopping', 'geraet'],
  tierfreunde: [true, 'geraet'],
  hofFuettern: [true, 'geraet'],
  hofDeko: [true, 'geraet'],
  hofZeiten: [true, 'geraet'], // Tages- und Jahreszeiten
  hofBriefe: [true, 'geraet'],
  gastTiere: [true, 'geraet'],
  gastTag: [null, 'geraet'],
  hofNeu: [false, 'geraet'], // Punkt am Hof-Tab
  gemeldet: [null, 'geraet'], // Briefchen, für das es den Punkt schon gab
  namen: [{}, 'geraet'], // eigene Tiernamen, Kennung zu Name
  bewegung: [true, 'geraet'],
  trotzdem: [null, 'geraet'], // Bewegungen auch dann, wenn das Handy sie abgeschaltet hat. null heißt: noch nicht gefragt
  letzteSicherung: [null, 'geraet'],
  vorschlaege: [true, 'geraet'],
  kategorien: [true, 'geraet'],
  mengen: [true, 'geraet'],
  notizen: [true, 'geraet'],
  fotos: [true, 'geraet'],
  haptik: [true, 'geraet'],
  korbOffen: [true, 'geraet'],
  kopfbild: ['taeglich', 'geraet'], // taeglich, oeffnen, fest, aus
  kopfbildFest: [null, 'geraet'],
  zeigBabyesel: [true, 'geraet'],
  zeigEsel: [true, 'geraet'],
  zeigKatzen: [true, 'geraet'],
  zeigZiegen: [true, 'geraet'],
  eigene: [[], 'geraet'], // Liste aus { id, name, kopf, lohn, x, y, r }
  nurEigene: [false, 'geraet'],
  roseFilter: [true, 'geraet'],
  tresorName: ['Geschenkideen für meinen Schatz', 'geraet'],
  tresorSymbol: ['tresor', 'geraet'], // tresor, geschenk, wuensche (Namen aus ICON)
  tresorSperre: [1, 'geraet'], // Minuten ohne Berührung
  wunschFotos: [true, 'geraet'],
  wunschPreise: [true, 'geraet'],
  wunschLinks: [true, 'geraet'],
  wunschInListe: [true, 'geraet'],
  wunschSumme: [true, 'geraet'],
  sparziele: [true, 'geraet'],
  wunschSortierung: ['herz', 'geraet'], // herz, preis, datum
  erfuellteOffen: [true, 'geraet'],
  belohnung: [true, 'geraet'],
  belohnt: [[], 'geraet'], // Einträge, für die es schon eine Belohnung gab
  verbindung: [null, 'geraet'], // { adresse, raum, schluessel, rolle: 'haupt' oder 'partner', seit }, siehe verbinden.js
};
export const FARBEN = {
  rose: { name: 'Rosé', punkt: '#E8879B', grund: '#FFF6F7' },
  zucker: { name: 'Zuckerwatte', punkt: '#D99AD9', grund: '#FBF6FF' },
  pfirsich: { name: 'Pfirsich', punkt: '#F0A08A', grund: '#FFF7F2' },
  nacht: { name: 'Mitternacht', punkt: '#2A1F23', grund: '#1E1619' },
};

const werte = {};
export async function ladeEinstellungen() {
  for (const k in STANDARD) werte[k] = STANDARD[k][0];
  for (const s of await alle('settings')) if (s.id in STANDARD) werte[s.id] = s.value;
  wendeAn();
}
export const wert = k => werte[k];
// Das Partner-Handy schreibt Briefchen und sieht den Hof nur an. Ohne Verbindung ist jedes Handy ein Haupthandy
export const partner = () => werte.verbindung?.rolle === 'partner';
// Ein Wert vom anderen Handy, er liegt schon im Speicher
export function uebernimm(k, value) { werte[k] = value; }
// Zeigt einen Wert sofort, ohne ihn zu speichern (Regler in Bewegung)
export function probiere(k, value) { werte[k] = value; wendeAn(); }
export async function setze(k, value) {
  werte[k] = value;
  wendeAn();
  await speichere('settings', { id: k, value, scope: STANDARD[k][1] });
}

const sparsam = matchMedia('(prefers-reduced-motion: reduce)');
export const handyRuhig = () => sparsam.matches;
export const ruhig = () => !werte.bewegung || sparsam.matches && !werte.trotzdem;

const TOENE = ['--akzent', '--kraeftig', '--linie', '--zart'];
let gedreht = null, tonWaerme = 0, ton = {};
// Holt die Grundfarben aus app.css und dreht sie. Gerechnet wird nur, wenn sich etwas geändert hat.
function faerbe(wurzel, farbe) {
  const art = farbe + werte.waerme;
  if (art === gedreht) return;
  gedreht = art;
  if (tonWaerme !== werte.waerme) { tonWaerme = werte.waerme; ton = {}; }
  for (const t of TOENE) wurzel.style.removeProperty(t);
  if (!werte.waerme) return;
  const stil = getComputedStyle(wurzel);
  ton[farbe] = Object.fromEntries(TOENE.map(t => [t, drehe(stil.getPropertyValue(t).trim(), werte.waerme)]));
  for (const t of TOENE) wurzel.style.setProperty(t, ton[farbe][t]);
}

const dunkel = matchMedia('(prefers-color-scheme: dark)');
dunkel.addEventListener('change', () => wendeAn());
export function wendeAn() {
  const farbe = werte.dunkelWieIphone && dunkel.matches ? 'nacht' : werte.farbe in FARBEN ? werte.farbe : 'rose';
  const wurzel = document.documentElement;
  wurzel.dataset.farbe = farbe;
  wurzel.style.setProperty('--schrift', werte.schrift);
  faerbe(wurzel, farbe);
  wurzel.classList.toggle('ruhig', !werte.bewegung);
  wurzel.classList.toggle('bewegt', werte.bewegung && !!werte.trotzdem);
  wurzel.classList.toggle('grossschrift', werte.schrift > 1.2);
  wurzel.classList.toggle('rosefilter', werte.roseFilter);
  document.querySelector('meta[name=theme-color]').content = FARBEN[farbe].grund;
  document.title = werte.appName;
  // Kleiner Merkzettel, damit beim nächsten Start sofort die richtige Farbe da ist (siehe frueh.js)
  try { localStorage.setItem('farbe', JSON.stringify({ farbe: werte.farbe, auto: werte.dunkelWieIphone, schrift: werte.schrift, ton })); } catch { /* dann eben ohne */ }
}
