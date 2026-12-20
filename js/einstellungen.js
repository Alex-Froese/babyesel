// Einstellungen mit Standardwerten. scope sagt, ob ein Wert nur für dieses Gerät gilt
// oder später mit der gemeinsamen Liste geteilt werden darf.
import { alle, speichere } from './db.js';

const STANDARD = {
  farbe: ['rose', 'geraet'],
  dunkelWieIphone: [false, 'geraet'],
  appName: ['Babyesel Shopping', 'geraet'],
  tierfreunde: [true, 'geraet'],
  bewegung: [true, 'geraet'],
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
export async function setze(k, value) {
  werte[k] = value;
  wendeAn();
  await speichere('settings', { id: k, value, scope: STANDARD[k][1] });
}

export const ruhig = () => !werte.bewegung || matchMedia('(prefers-reduced-motion: reduce)').matches;

const dunkel = matchMedia('(prefers-color-scheme: dark)');
dunkel.addEventListener('change', () => wendeAn());
export function wendeAn() {
  const farbe = werte.dunkelWieIphone && dunkel.matches ? 'nacht' : werte.farbe in FARBEN ? werte.farbe : 'rose';
  const wurzel = document.documentElement;
  wurzel.dataset.farbe = farbe;
  wurzel.classList.toggle('ruhig', !werte.bewegung);
  wurzel.classList.toggle('rosefilter', werte.roseFilter);
  document.querySelector('meta[name=theme-color]').content = FARBEN[farbe].grund;
  document.title = werte.appName;
  // Kleiner Merkzettel, damit beim nächsten Start sofort die richtige Farbe da ist (siehe frueh.js)
  try { localStorage.setItem('farbe', JSON.stringify({ farbe: werte.farbe, auto: werte.dunkelWieIphone })); } catch { /* dann eben ohne */ }
}
