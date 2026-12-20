// Eigene Fotos: verkleinern, speichern, anzeigen und nicht mehr gebrauchte aufräumen
import { hole, speichere, transaktion } from './db.js';
import { el } from './ui.js';

const alsBlob = (leinwand, guete) => new Promise((ok, nein) => leinwand.toBlob(b => b ? ok(b) : nein(new Error('Bild lässt sich nicht umwandeln')), 'image/jpeg', guete));

// Verkleinert auf 1600 px an der längsten Seite, dazu eine quadratische Vorschau.
// Durch das Neuzeichnen fallen auch Ort und Aufnahmedaten aus der Fotodatei weg.
export const speichereFoto = async (datei, zweck, kante) => speichere('images', { zweck, ...await verkleinere(datei, kante) });
export async function verkleinere(datei, kante = 132) {
  const url = URL.createObjectURL(datei), bild = new Image();
  try {
    bild.src = url;
    await bild.decode();
    const b = bild.naturalWidth, h = bild.naturalHeight, f = Math.min(1, 1600 / Math.max(b, h));
    const gross = el('canvas', { width: Math.max(1, Math.round(b * f)), height: Math.max(1, Math.round(h * f)) });
    const male = (c, ...masse) => { const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(...masse); };
    male(gross, bild, 0, 0, gross.width, gross.height);
    const klein = el('canvas', { width: kante, height: kante }), k = Math.min(gross.width, gross.height);
    male(klein, gross, (gross.width - k) / 2, (gross.height - k) / 2, k, k, 0, 0, kante, kante);
    return { blob: await alsBlob(gross, .82), klein: await alsBlob(klein, .8), breite: gross.width, hoehe: gross.height };
  } finally { URL.revokeObjectURL(url); }
}

// Liefert ein <img>, das sich selbst füllt. art: 'klein' oder 'blob' (groß)
export function fotoBild(id, art, alt = '') {
  const img = el('img', { alt, decoding: 'async' });
  hole('images', id).then(s => {
    const b = s?.[art] ?? s?.klein; // das große Foto vom anderen Handy kommt manchmal erst etwas später
    if (!b) { img.dispatchEvent(new Event('error')); return; }
    const url = URL.createObjectURL(b);
    img.onload = img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  }).catch(() => {});
  return img;
}

export const zeigeFotoGross = (id, titel) => zeigeGross(fotoBild(id, 'blob', titel), titel);
export function zeigeGross(bild, titel, quelle, knopf) {
  const d = el('dialog', { className: 'grossbild', ariaLabel: 'Foto: ' + titel, onclose: () => d.remove(), onclick: () => d.close() }, bild,
    quelle && el('p', {}, el('b', { textContent: titel }), quelle),
    el('div', {}, knopf && el('button', { textContent: knopf.text, onclick: knopf.tu }), el('button', { textContent: 'Schließen', autofocus: true })));
  document.body.append(d);
  d.showModal();
}

// Entfernt Fotos, die seit einem Tag zu keinem Eintrag, keinem Wunsch und nicht mehr zu den eigenen Bildern gehören, dazu Einträge und Wünsche, die vor über 60 Tagen gelöscht wurden.
// So bleibt der Start auch nach Jahren schnell. Das Postfach merkt sich Gelöschtes weiter, deshalb taucht nach 60 Tagen nichts wieder auf.
// Das Feld da ist der Tag, an dem ein Foto vom anderen Handy ankam: sein Eintrag kann noch unterwegs sein.
export async function raeumeAuf(jetzt = Date.now()) {
  const TAG = 864e5, weg = e => e.deletedAt && e.deletedAt < jetzt - 6e4; // ganz frisch Gelöschtes lässt sich noch zurückholen
  await transaktion(['items', 'wishes', 'images', 'settings'], 'readwrite', tx => {
    const gebraucht = new Set(), items = tx.objectStore('items').getAll(), wuensche = tx.objectStore('wishes').getAll(), eigene = tx.objectStore('settings').get('eigene');
    items.onsuccess = () => { for (const e of items.result) { if (!weg(e)) gebraucht.add(e.bildId); else if (e.deletedAt < jetzt - 60 * TAG) tx.objectStore('items').delete(e.id); } };
    wuensche.onsuccess = () => {
      for (const w of wuensche.result) { if (!weg(w)) gebraucht.add(w.bildId); else if (w.deletedAt < jetzt - 60 * TAG) tx.objectStore('wishes').delete(w.id); }
    };
    eigene.onsuccess = () => {
      for (const e of eigene.result?.value ?? []) gebraucht.add(e.id);
      const frisch = eigene.result?.updatedAt > jetzt - 6e4; // ein gerade entferntes Bild lässt sich noch zurückholen
      tx.objectStore('images').openCursor().onsuccess = ev => {
        const c = ev.target.result;
        if (!c) return;
        const b = c.value;
        if ((b.zweck !== 'eigen' || !frisch) && !b.deletedAt && !gebraucht.has(b.id) && Math.max(b.updatedAt, b.da ?? 0) < jetzt - TAG) c.update({ ...b, blob: null, klein: null, deletedAt: jetzt, updatedAt: jetzt });
        c.continue();
      };
    };
  });
}
