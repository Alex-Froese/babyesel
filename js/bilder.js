// Eigene Fotos: verkleinern, speichern, anzeigen und nicht mehr gebrauchte aufräumen
import { hole, speichere, transaktion } from './db.js';
import { el } from './ui.js';

const alsBlob = (leinwand, guete) => new Promise((ok, nein) => leinwand.toBlob(b => b ? ok(b) : nein(new Error('Bild lässt sich nicht umwandeln')), 'image/jpeg', guete));

// Speichert das Foto groß (längste Seite 1600 px) und als kleine Vorschau.
// Durch das Neuzeichnen fallen auch Ort und Aufnahmedaten aus der Fotodatei weg.
export async function speichereFoto(datei, zweck) {
  const url = URL.createObjectURL(datei), bild = new Image();
  try {
    bild.src = url;
    await bild.decode();
    const b = bild.naturalWidth, h = bild.naturalHeight, f = Math.min(1, 1600 / Math.max(b, h));
    const gross = el('canvas', { width: Math.max(1, Math.round(b * f)), height: Math.max(1, Math.round(h * f)) });
    const male = (c, ...masse) => { const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(...masse); };
    male(gross, bild, 0, 0, gross.width, gross.height);
    const klein = el('canvas', { width: 132, height: 132 }), k = Math.min(gross.width, gross.height);
    male(klein, gross, (gross.width - k) / 2, (gross.height - k) / 2, k, k, 0, 0, 132, 132);
    const satz = await speichere('images', { zweck, blob: await alsBlob(gross, .82), klein: await alsBlob(klein, .8), breite: gross.width, hoehe: gross.height });
    gross.width = klein.width = 0; // gibt auf dem iPhone sofort Speicher frei
    return satz.id;
  } finally { URL.revokeObjectURL(url); }
}

// Liefert ein <img>, das sich selbst füllt. art: 'klein' oder 'blob' (groß)
export function fotoBild(id, art, alt = '') {
  const img = el('img', { alt, decoding: 'async' });
  hole('images', id).then(s => {
    if (!s?.[art]) return;
    const url = URL.createObjectURL(s[art]);
    img.onload = img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  }).catch(() => {});
  return img;
}

export function zeigeFotoGross(id, titel) {
  const d = el('dialog', { className: 'grossbild', ariaLabel: 'Foto: ' + titel, onclose: () => d.remove(), onclick: () => d.close() }, fotoBild(id, 'blob', titel), el('button', { textContent: 'Schließen' }));
  document.body.append(d);
  d.showModal();
}

// Entfernt Fotos, die seit einem Tag zu keinem Eintrag mehr gehören, und Einträge, die vor über 60 Tagen gelöscht wurden.
// So bleibt der Start auch nach Jahren schnell. Für den Sync (P9) prüfen, ob 60 Tage reichen.
export async function raeumeAuf(jetzt = Date.now()) {
  const TAG = 864e5;
  await transaktion(['items', 'wishes', 'images'], 'readwrite', tx => {
    const gebraucht = new Set(), items = tx.objectStore('items').getAll(), wuensche = tx.objectStore('wishes').getAll();
    items.onsuccess = () => { for (const e of items.result) { if (!e.deletedAt) gebraucht.add(e.bildId); else if (e.deletedAt < jetzt - 60 * TAG) tx.objectStore('items').delete(e.id); } };
    wuensche.onsuccess = () => {
      for (const w of wuensche.result) if (!w.deletedAt) gebraucht.add(w.bildId);
      tx.objectStore('images').openCursor().onsuccess = ev => {
        const c = ev.target.result;
        if (!c) return;
        const b = c.value;
        if (b.zweck === 'eintrag' && !b.deletedAt && !gebraucht.has(b.id) && b.updatedAt < jetzt - TAG) c.update({ ...b, blob: null, klein: null, deletedAt: jetzt, updatedAt: jetzt });
        c.continue();
      };
    };
  });
}
