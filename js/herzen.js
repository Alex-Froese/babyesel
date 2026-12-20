// Aufsteigende Herzen: bei der Belohnung und wenn ein Wunsch in Erfüllung geht
import { el } from './ui.js';
import { ruhig, wert } from './einstellungen.js';
import { herz } from './tiere.js';

const FARBEN = ['#E8718B', '#F5A3B5', '#F0A08A', '#D99AD9'];
export function steigendeHerzen(anzahl = 12) {
  if (ruhig()) return [];
  return Array.from({ length: anzahl }, (_, i) => {
    const h = el('i', { className: 'steigt', ariaHidden: 'true', html: `<svg viewBox="-7 -7 14 13">${herz(0, 0, 1, FARBEN[i % 4])}</svg>` });
    h.style.cssText = `left:${4 + i * 92 / anzahl}%;width:${18 + i * 7 % 20}px;animation-delay:${i * 370 % 1500}ms;animation-duration:${2600 + i * 530 % 1400}ms`;
    return h;
  });
}
export function herzregen() {
  if (ruhig() || !wert('tierfreunde')) return;
  const r = el('div', { className: 'herzregen', ariaHidden: 'true' }, steigendeHerzen(9));
  document.body.append(r);
  setTimeout(() => r.remove(), 2700); // jedes Herz steigt einmal auf
}
