// Hof: in P1 nur ein erster Blick. Heu, Füttern, Album und Deko folgen in P7.
import { el } from './ui.js';
import { szene, tier, herz } from './tiere.js';
import { wert } from './einstellungen.js';

export function zeigeHof(seite, fuss) {
  const jetzt = new Date(), nacht = jetzt.getHours() >= 20 || jetzt.getHours() < 6, monat = jetzt.getMonth(), winter = monat === 11 || monat < 2;
  fuss.replaceChildren();
  seite.classList.add('voll');
  const rosi = el('button', { className: 'vieh', ariaLabel: 'Rosi streicheln', html: tier('esel', 'grau', { schlaf: nacht, muetze: monat === 11 }) });
  const stelle = (x, y) => { rosi.style.left = x + '%'; rosi.style.top = y + '%'; };
  stelle(42, 66);
  rosi.addEventListener('click', () => {
    rosi.classList.remove('freut'); void rosi.offsetWidth; rosi.classList.add('freut');
    const r = rosi.getBoundingClientRect(), q = seite.getBoundingClientRect();
    for (let i = 0; i < 4; i++) {
      const h = el('div', { className: 'flug', html: `<svg viewBox="-7 -7 14 13">${herz(0, 0, 1, '#E8718B')}</svg>` });
      h.style.cssText = `left:${r.left - q.left + 24 + i * 22}px;top:${r.top - q.top + i % 2 * 16}px;animation-delay:${i * 90}ms`;
      seite.append(h);
      setTimeout(() => h.remove(), 1300);
    }
  });
  seite.replaceChildren(el('div', { html: szene(['blumen', 'teich'], nacht, winter) }), rosi,
    el('div', { className: 'schild' }, el('h1', { textContent: 'Rosi ist schon eingezogen' }), el('p', { textContent: nacht ? 'Psst, sie schläft gerade.' : 'Tipp sie an, sie mag Streicheln.' })));

  const uhr = setInterval(() => {
    if (nacht || document.hidden || !wert('bewegung') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    stelle(25 + Math.random() * 50, 54 + Math.random() * 18);
    rosi.classList.remove('freut');
    rosi.classList.add('geht');
    setTimeout(() => rosi.classList.remove('geht'), 3000);
  }, 6000);
  return () => { clearInterval(uhr); seite.classList.remove('voll'); };
}
