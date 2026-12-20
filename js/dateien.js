// Dateien auf das Gerät legen und wieder auswählen
import { el } from './ui.js';

// Absichtlich weit gefasst: Manche Android-Handys kennen .json nicht und zeigen solche Dateien sonst grau
export const DATEIARTEN = '.json,.txt,application/json,text/plain,application/octet-stream';
export function speichereDatei(datei) {
  const a = el('a', { href: URL.createObjectURL(datei), download: datei.name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}