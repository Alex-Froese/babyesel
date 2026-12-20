// Kategorien umbenennen und per Ziehen so sortieren, wie sie durch den Laden geht
import { alle, speichere, speichereMehrere } from './db.js';
import { el, ICON, blatt, hinweis } from './ui.js';
import { KATEGORIEN, sortiert } from './kategorien.js';

export async function zeigeReihenfolge() {
  const liste = el('div', { className: 'karte sortieren' });
  const speichern = () => speichereMehrere('categories', [...liste.children].map((z, rang) => ({ id: 'kat:' + z.dataset.kat, art: 'kategorie', rang })))
    .catch(() => hinweis('Die Reihenfolge konnte ich nicht speichern.'));

  function ziehe(start) {
    const griff = start.currentTarget, zeile = griff.parentElement, hoehe = zeile.offsetHeight;
    let y0 = start.clientY, geaendert = false;
    start.preventDefault();
    griff.setPointerCapture(start.pointerId);
    zeile.classList.add('gezogen');
    const bewege = e => {
      let d = e.clientY - y0;
      while (d > hoehe / 2 && zeile.nextElementSibling) { tausche(zeile.nextElementSibling, true); y0 += hoehe; d -= hoehe; }
      while (d < -hoehe / 2 && zeile.previousElementSibling) { tausche(zeile.previousElementSibling, false); y0 -= hoehe; d += hoehe; }
      zeile.style.transform = `translateY(${d}px)`;
    };
    // Verschoben wird immer die andere Zeile, damit der Finger die gezogene nicht verliert
    const tausche = (andere, runter) => {
      geaendert = true;
      runter ? zeile.before(andere) : zeile.after(andere);
      if (!document.documentElement.classList.contains('ruhig')) andere.animate([{ transform: `translateY(${runter ? hoehe : -hoehe}px)` }, { transform: 'none' }], { duration: 160, easing: 'ease-out' });
    };
    const ende = () => {
      griff.removeEventListener('pointermove', bewege);
      for (const t of ['pointerup', 'pointercancel']) griff.removeEventListener(t, ende);
      zeile.classList.remove('gezogen');
      zeile.style.transform = '';
      if (geaendert) speichern();
    };
    griff.addEventListener('pointermove', bewege);
    for (const t of ['pointerup', 'pointercancel']) griff.addEventListener(t, ende);
  }
  const taste = e => {
    const z = e.currentTarget.parentElement, nachbar = e.key === 'ArrowUp' ? z.previousElementSibling : e.key === 'ArrowDown' ? z.nextElementSibling : null;
    if (!nachbar) return;
    e.preventDefault();
    e.key === 'ArrowUp' ? z.after(nachbar) : z.before(nachbar);
    speichern();
  };

  // Ein leeres Feld holt den ursprünglichen Namen zurück
  const namensfeld = k => {
    const standard = KATEGORIEN.find(x => x.id === k.id).name;
    const f = el('input', { type: 'text', value: k.name, maxLength: 30, ariaLabel: standard + ' umbenennen', autocomplete: 'off', enterKeyHint: 'done', onkeydown: e => { if (e.key === 'Enter') f.blur(); }, onchange: () => {
      const neu = f.value.trim();
      f.value = neu || standard;
      speichere('categories', { id: 'kat:' + k.id, art: 'kategorie', rang: [...liste.children].indexOf(f.parentElement), name: neu === standard ? '' : neu }).catch(() => hinweis('Den Namen konnte ich nicht speichern.'));
    } });
    return f;
  };
  liste.append(...sortiert(await alle('categories')).map(k => el('div', { className: 'zeile', 'data-kat': k.id }, namensfeld(k),
    el('button', { className: 'rund griff', ariaLabel: `${k.name} verschieben, mit Pfeiltasten oder ziehen`, html: ICON.griff, onpointerdown: ziehe, onkeydown: taste }))));
  blatt('Kategorien', [el('p', { textContent: 'Zieh sie so, wie du durch deinen Laden gehst. Tipp auf einen Namen, um ihn zu ändern.' }), liste]);
}
