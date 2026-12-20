// Merkt sich, wohin „zurück“ führt. Die Pfeile in der App und die Zurück-Taste von Android benutzen denselben Weg.
import { IOS } from './ui.js';

const wege = []; // je Ebene eine Funktion, die eine Ebene höher zeigt
let tiefe = 0, unterwegs = 0;

// Auf Android liegt je Ebene ein Eintrag im Verlauf. Das iPhone hat keine solche Taste, dort bleibt der Verlauf leer.
function gleicheAb() {
  if (IOS || unterwegs) return;
  while (tiefe < wege.length) history.pushState({ tiefe: ++tiefe }, '');
  if (tiefe > wege.length) {
    unterwegs = setTimeout(() => { unterwegs = 0; }, 1000); // falls der Browser nicht antwortet
    history.go(wege.length - tiefe);
  }
}
export function beginne(neu) { wege.splice(0, wege.length, ...neu); gleicheAb(); }
export function tiefer(weg) { wege.push(weg); gleicheAb(); }
export function zurueck() { wege.pop()?.(); gleicheAb(); }
export const ebene = () => wege.length;

if (!IOS) {
  tiefe = history.state?.tiefe ?? 0; // nach einem Neuladen steht der alte Verlauf noch da
  addEventListener('popstate', e => {
    tiefe = e.state?.tiefe ?? 0;
    if (unterwegs) { clearTimeout(unterwegs); unterwegs = 0; return gleicheAb(); }
    // Blätter und Fragen schließt Chrome meist selbst. Ältere Versionen landen hier.
    const blatt = [...document.querySelectorAll('dialog[open]')].at(-1);
    if (blatt) { blatt.close(); return gleicheAb(); }
    if (tiefe < wege.length) zurueck();
  });
}
