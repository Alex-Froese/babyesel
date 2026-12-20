// Zwei Handys verbinden. Das erste legt das Postfach an und bekommt einen Code, das zweite fügt ihn ein.
// Im Code stecken Adresse, Raum und Schlüssel. Deshalb steht nichts davon im Programm, und nur wer ihn hat, kann mitlesen.
import { alle, STORES, transaktion } from './db.js';
import { blatt, el, frage, hinweis } from './ui.js';
import { setze, wert } from './einstellungen.js';
import { ausAdresse, fuerAdresse, halte, ruf, syncStand } from './sync.js';

const ANFANG = 'BABYESEL-';
const zufall = n => fuerAdresse(crypto.getRandomValues(new Uint8Array(n)));
const andere = rolle => rolle === 'partner' ? 'haupt' : 'partner';
const FEHLER = {
  regeln: 'Das Postfach lehnt die App ab. Dort fehlen noch die Regeln oder sie sind noch nicht veröffentlicht.',
  netz: 'Das Postfach ist nicht erreichbar. Prüf das Internet und die Adresse.',
};

// Nur echte Firebase-Adressen. Auf dem Laptop darf es zum Testen auch der eigene Rechner sein
function liesAdresse(t) {
  try {
    const u = new URL(t.trim().replace(/^(?!https?:)/, 'https://'));
    if (u.protocol === 'https:' && /\.(firebasedatabase\.app|firebaseio\.com)$/.test(u.hostname) || location.hostname === 'localhost' && u.hostname === 'localhost') return u.origin;
  } catch { /* keine Adresse */ }
  return null;
}
const macheCode = v => ANFANG + fuerAdresse(new TextEncoder().encode(JSON.stringify([1, v.adresse, v.raum, v.schluessel, andere(v.rolle)])));
function liesCode(t) {
  try {
    const [art, adresse, raum, schluessel, rolle] = JSON.parse(new TextDecoder().decode(ausAdresse(t.replace(/\s+/g, ' ').match(/BABYESEL-([\w-]+)/)[1])));
    if (art !== 1 || !liesAdresse(adresse) || !/^[\w-]{32}$/.test(raum) || ausAdresse(schluessel).length !== 32 || !['haupt', 'partner'].includes(rolle)) throw 0;
    return { adresse: liesAdresse(adresse), raum, schluessel, rolle };
  } catch { return null; }
}

async function pruefe(v, neu) {
  try {
    if (neu) { await ruf(v, 'PUT', '/b/probe', 'ok'); await ruf(v, 'DELETE', '/b/probe'); }
    await ruf(v, 'GET', '/d', undefined, '?orderBy=%22s%22&startAt=0&limitToFirst=1');
    return null;
  } catch (f) { return [400, 401, 403].includes(f.status) ? 'regeln' : 'netz'; }
}

// Beim Verbinden zählt ihr Handy: Das Partner-Handy fragt, was mit seinen eigenen Sachen passiert.
async function frageNachEigenem() {
  const [items, wishes, album] = await Promise.all([alle('items'), alle('wishes'), alle('album')]), n = items.length + wishes.length, briefe = album.filter(b => b.art === 'brief' && !b.gelesen).length;
  let listen = false, post = false;
  if (n) {
    const a = await frage('Was wird aus deinen Listen?', `Auf diesem Handy ${n === 1 ? 'steht schon ein Eintrag' : `stehen schon ${n} Einträge und Wünsche`}. Nimmst du ihre Listen, verschwinden deine von diesem Handy.`, [{ text: 'Nur ihre Listen', art: 'haupt', wert: 'weg' }, { text: 'Meine dazulegen', wert: 'dazu' }, { text: 'Abbrechen' }]);
    if (!a) return null;
    listen = a === 'dazu';
  }
  if (briefe) {
    const a = await frage('Versiegelte Briefchen', `Auf diesem Handy ${briefe === 1 ? 'wartet noch ein Briefchen' : `warten noch ${briefe} Briefchen`}. Soll ${briefe === 1 ? 'es' : 'sie'} zu ihr?`, [{ text: 'Ja, zu ihr', art: 'haupt', wert: 'ja' }, { text: 'Nein, entfernen', wert: 'nein' }, { text: 'Abbrechen' }]);
    if (!a) return null;
    post = a === 'ja';
  }
  if (!await frage('Dieses Handy verbinden?', 'Hier siehst du dann ihren Hof. Dein eigener Hof und dein Album verschwinden von diesem Handy. Dein Tresor bleibt, wie er ist.', [{ text: 'Verbinden', art: 'haupt', wert: true }, { text: 'Abbrechen' }])) return null;
  return { listen, post };
}
async function richteEin(v, eigenes) {
  const jetzt = Date.now();
  await transaktion(STORES.filter(s => s !== 'vault'), 'readwrite', tx => {
    tx.objectStore('settings').delete('syncStand');
    if (v.rolle === 'partner') tx.objectStore('settings').delete('namen'); // ihre Tiernamen kommen gleich von ihrem Handy
    for (const s of ['items', 'wishes', 'categories', 'images', 'album']) tx.objectStore(s).openCursor().onsuccess = e => {
      const c = e.target.result;
      if (!c) return;
      const { gesendet, ...satz } = c.value;
      const weg = eigenes && (s === 'album' ? satz.art !== 'brief' || satz.gelesen || !eigenes.post : !eigenes.listen && satz.zweck !== 'eigen');
      if (weg) c.delete(); else if (gesendet) c.update(satz);
      c.continue();
    };
  });
  await setze('verbindung', { ...v, seit: jetzt });
}
async function verbinde(v, neu) {
  const schlecht = await pruefe(v, neu);
  if (schlecht) return void hinweis(FEHLER[schlecht], null, 7000);
  const eigenes = v.rolle === 'partner' ? await frageNachEigenem() : null;
  if (v.rolle === 'partner' && !eigenes) return;
  const app = document.querySelector('#app');
  app.inert = true;
  try { await richteEin(v, eigenes); } catch (f) { console.error(f); app.inert = false; return void hinweis('Das Verbinden hat nicht geklappt. Bitte noch einmal versuchen.'); }
  try { sessionStorage.setItem('verbunden', neu ? 'neu' : 'ja'); } catch { /* dann ohne Begrüßung */ }
  location.reload();
}

// Solange etwas läuft, ist der Knopf gesperrt
const taste = (text, tu, art = '') => { const k = el('button', { className: 'knopf ' + art, textContent: text, onclick: async () => { k.disabled = true; try { await tu(); } finally { k.disabled = false; } } }); return k; };

async function gibCode() {
  const code = macheCode(wert('verbindung')), text = `Babyesel Shopping: Kopiere diese Nachricht. Dann in der App unter Einstellungen, App, „Handys verbinden“ einfügen.\n\n${code}`;
  if (navigator.share) { try { await navigator.share({ text }); return; } catch (f) { if (f.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); hinweis('Code kopiert'); } catch { hinweis('Das Kopieren hat nicht geklappt.'); }
}
async function trenne(b) {
  const a = await frage('Verbindung lösen?', 'Alles, was jetzt auf diesem Handy ist, bleibt hier. Neues kommt nicht mehr an. Leerst du auch das Postfach, löst du die Verbindung auf dem anderen Handy danach genauso.', [{ text: 'Nur hier lösen', art: 'haupt', wert: 'hier' }, { text: 'Lösen und Postfach leeren', art: 'rot', wert: 'alles' }, { text: 'Abbrechen' }]);
  if (!a) return;
  const v = wert('verbindung');
  if (a === 'alles') try { await ruf(v, 'DELETE', ''); } catch { return hinweis('Das Postfach war nicht erreichbar. Bitte noch einmal versuchen.'); }
  await halte();
  await setze('verbindung', null);
  b.close();
  location.reload();
}

export function zeigeVerbinden(start) {
  const v = wert('verbindung');
  if (v) {
    const zeile = el('p', { role: 'status' });
    const male = () => {
      const { zeit, fehler } = syncStand(), uhrzeit = zeit && new Date(zeit).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
      zeile.textContent = fehler ? `${FEHLER[fehler]} Deine Änderungen warten auf dem Handy und gehen später von selbst los.` : zeit ? `Alles abgeglichen, zuletzt um ${uhrzeit} Uhr.` : 'Wird gerade abgeglichen …';
    };
    addEventListener('sync-stand', male);
    male();
    const b = blatt(start ? 'Fast fertig' : 'Verbunden', el('div', { className: 'felder' }, start && el('p', { textContent: 'Schick den Code jetzt auf das andere Handy und füg ihn dort ein. Danach seht ihr beide dasselbe.' }), zeile,
      taste('Code für das andere Handy', gibCode, start ? 'haupt' : ''),
      el('p', { className: 'fussnote', textContent: 'Wer den Code hat, kann mitlesen. Schick ihn nur direkt und lösch die Nachricht danach.' }),
      taste('Verbindung lösen', () => trenne(b), 'leicht rotschrift')), () => removeEventListener('sync-stand', male));
    return;
  }
  const code = el('textarea', { rows: 3, id: 'code', placeholder: 'BABYESEL-…', autocapitalize: 'off', autocomplete: 'off', spellcheck: false });
  const adresse = el('input', { type: 'text', id: 'adresse', inputMode: 'url', placeholder: 'https://….firebasedatabase.app', autocapitalize: 'off', autocomplete: 'off', spellcheck: false });
  let rolle = 'partner';
  const wahl = (w, titel, text) => el('label', { className: 'zeile' }, el('span', { textContent: titel }, el('small', { textContent: text })), el('input', { type: 'radio', name: 'rolle', className: 'punkt', checked: w === rolle, onchange: () => { rolle = w; } }));
  const anlegen = el('div', { className: 'felder', hidden: true },
    el('label', { className: 'feld' }, el('span', { textContent: 'Adresse vom Postfach' }), adresse),
    el('div', { className: 'karte' }, wahl('partner', 'Partner-Handy', 'Schreibt Briefchen und schaut den Hof nur an'), wahl('haupt', 'Haupthandy', 'Der Hof wohnt hier')),
    taste('Postfach einrichten', async () => {
      const a = liesAdresse(adresse.value);
      if (!a) return hinweis('Das ist keine Adresse von Firebase. Sie endet auf firebasedatabase.app.', null, 5000);
      await verbinde({ adresse: a, raum: zufall(24), schluessel: zufall(32), rolle }, true);
    }, 'haupt'));
  const auf = el('button', { className: 'knopf leicht', textContent: 'Neues Postfach einrichten', onclick: () => { anlegen.hidden = false; auf.hidden = true; adresse.focus(); } });
  blatt('Handys verbinden', el('div', { className: 'felder' },
    el('p', { textContent: 'Danach seht ihr beide Einkauf und Wünsche und tragt gemeinsam ein. Alles geht verschlüsselt von Handy zu Handy. Jeder Tresor bleibt nur auf dem eigenen Handy.' }),
    el('label', { className: 'feld' }, el('span', { textContent: 'Code vom anderen Handy' }), code),
    taste('Verbinden', async () => {
      const c = liesCode(code.value);
      if (!c) return hinweis('Das ist kein gültiger Code. Kopier am besten die ganze Nachricht.', null, 5000);
      await verbinde(c, false);
    }, 'haupt'), auf, anlegen));
}

// Nach dem Neuladen: kurz sagen, dass es geklappt hat
export function begruesse(art) {
  if (art === 'neu') zeigeVerbinden(true);
  else hinweis('Eure Handys sind verbunden', null, 5000);
}
