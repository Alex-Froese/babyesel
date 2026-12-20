// Eingebaute Tierfotos (Unsplash-Lizenz) und die Auswahl, welches Bild wann zu sehen ist.
// Neue Fotos immer unter neuem Dateinamen ablegen, das Handy behält einmal geladene Dateien.
import { el } from './ui.js';
import { wert } from './einstellungen.js';
import { fotoBild } from './bilder.js';

// Datei | Name | Gesicht von links in % | Gesicht von oben in % | Breite geteilt durch Höhe | Unsplash-Kennung | Konto | Fotograf
const DATEN = `
babyesel-01|Krümel|36|50|1.500|St6vDgFAJqA|ellenkerbey|Ellen Kerbey
babyesel-02|Pünktchen|70|30|0.667|ACBqRirpuoc|ryanancill|Ryan Ancill
babyesel-03|Mokka|60|55|1.332|v9c3W-VAsJc|floriandormann|Florian Dormann
babyesel-04|Hafer|55|45|1.500|fP5A9-T8Mtw|brianwangenheim|Brian Wangenheim
babyesel-05|Kuschel|55|45|1.500|eRawMQv7Q0c|brianwangenheim|Brian Wangenheim
babyesel-06|Knuffi|55|40|1.414|FLi24HYuv1I|brianwangenheim|Brian Wangenheim
babyesel-07|Scheckchen|52|55|1.500|eeaocUSjpZ0|andy1120|Andy Willis
babyesel-08|Klee|45|45|1.500|UOnvOwmiTXM|filipp_roman_photography|Filipp Romanovski
babyesel-09|Kiesel|40|50|0.667|HVbuH8T-A9k|pennello|Andrea Mancini
babyesel-10|Domino|55|36|0.750|_33T53VHMsU|marikea222|Marikea Schwan
esel-01|Emma|68|40|0.667|RYybEQj4O4E|zacharykadolph|Zachary Kadolph
esel-02|Anton|58|45|1.500|lzjagQchtDY|thedevonartist|Paul Hopkinson
esel-03|Resi & Toni|60|50|0.666|tE2rnQHjdv8|jacquesbopp|Jacques Bopp
esel-04|Carlos|52|45|1.066|8x8MlxrmQ4I|carolhighsmith|Carol Highsmith's America
esel-05|Moritz|62|48|0.667|Yh2HnPoGbPw|virginialong|Virginia Long
esel-06|Grinsi|52|47|0.667|tuG_tiHI3aI|sardinien_blog|Jürgen Scheeff
esel-07|Schnüffel|45|45|1.333|7IB53Py279A|humuku|Daniel Roth
esel-08|Luna|65|37|0.667|KVIUwTcW4jI|laugariglio|Laura Gariglio
esel-09|Hanni & Nanni|45|45|1.500|ILOFQMEuUrQ|erwanhesry|Erwan Hesry
esel-10|Blümchen|50|33|0.491|ctdFg7iW1oI|hugamoo|Dawn Tree
esel-11|Fiete|65|40|1.500|L7-ork5nKnk|dimitriphotography|dimitri.photography
esel-12|Socke|45|55|0.666|FzOaeSAoZTM|masplashti|Ma Ti
esel-13|Butterblume|50|57|0.667|8zm9sZxQfrU|thom_reijnders|Thom Reijnders
katze-01|Winki|48|37|0.667|ZCHj_2lJP00|alvannee|Alvan Nee
katze-02|Hüpfer|50|55|1.500|RCfi7vgJjUY|andriyko|Andriyko Podilnyk
katze-03|Karamell|48|55|1.500|k4_-66jcvzA|marcozzolo90|Marco Grosso
katze-04|Tiger|45|32|0.750|nKC772R_qog|e_d_g_a_r|Edgar
katze-05|Silber|55|42|0.667|YraA6oO9qhY|j_keller|Jan Keller
katze-06|Mausi|42|38|1.000|Y0WXj3xqJz0|feneek|Sergey Semin
katze-07|Gartenbande|50|50|1.496|YCPkW_r_6uA|jarispics|Jari Hytönen
katze-08|Korbkinder|50|55|1.225|2JcixB1Ky3I|theluckyneko|The Lucky Neko
katze-09|Keks|55|37|0.750|zXunvWE06IE|balakov|Mike Stimpson
katze-10|Flausch|55|50|1.500|iYQC9xWMvw4|fredmarriage|freddie marriage
katze-11|Maja|50|38|0.664|WHTLPrTPBk0|tuqa|Tuqa Nabi
katze-12|Rasselbande|50|52|1.308|JYhw8TtoxTg|theluckyneko|The Lucky Neko
katze-13|Honig|65|42|1.000|re6oXuTdMHQ|balakov|Mike Stimpson
katze-14|Perle|55|45|1.500|hhrp_SZTawc|tranmautritam|Tran Mau Tri Tam
katze-15|Motte|55|43|0.667|nH2tftGLScs|brayou|Bryan Debin
katze-16|Mango|50|62|0.667|mpTdfoVQPuA|martindearriba|Martin de Arriba
ziege-01|Schnucki|68|40|1.333|S9xTrgGDHmk|mkultraman|Matt Ketchum
ziege-02|Heidi|55|46|0.667|49OgaOcT8aA|gakusuyama|Gaku Suyama
ziege-03|Schlappi|55|30|0.750|hZsozepjddU|all_farming_|M.f Shaikh
ziege-04|Hopsi|28|45|1.500|05SWcDOYTtI|melanieweidmann_photography|Melanie Weidmann
ziege-05|Löwenzahn|62|45|1.500|dp5o5ERkTqg|virginialong|Virginia Long
ziege-06|Fuchsi|52|42|0.667|cFPAwAW1D4A|speeddragon35|David Magalhães
ziege-07|Frechdachs|45|30|0.750|e7sobIPbpZQ|skyjean101|Skylar Jean
ziege-08|Rosine|55|36|0.667|2dyNOXY7aF4|iamamanartist|Amandeep Chaudhary
ziege-09|Max & Mimi|55|50|1.500|e3U2dYt526Y|jonathanmast|Jonathan Mast
ziege-10|Fleckchen|45|42|0.667|Noz5HE6bqgI|ahmetyuksek|Ahmet Yüksek
ziege-11|Nuss|75|36|0.750|kls0AxWhUOw|marcel_eberle|Marcel Eberle
ziege-12|Herbstchen|55|45|0.667|XKF7SIEnK2c|yuliia_ro|Yuliia Rohozna
ziege-13|Panda|50|42|1.343|o96Lf_wuM5o|plloyd|Peter Lloyd
ziege-14|Schneeball|50|45|1.500|LkTUm-t14Z8|calibrutz|Cali Brutz
ziege-15|Berta & Bertchen|68|52|0.659|lvPSg-YRsRY|shakib2777|Shakib Uzzaman
ziege-16|Lotti|62|45|1.500|6X1OHArB-OE|balesphotographyco|balesstudio`;

export const GRUPPEN = {
  babyesel: { name: 'Babyesel', schalter: 'zeigBabyesel' },
  esel: { name: 'Esel', schalter: 'zeigEsel' },
  katze: { name: 'Babykatzen', schalter: 'zeigKatzen' },
  ziege: { name: 'Ziegen und Zicklein', schalter: 'zeigZiegen' },
};
export const FOTOS = DATEN.trim().split('\n').map(z => {
  const [id, name, x, y, r, unsplash, konto, fotograf] = z.split('|');
  // Im Album kann sie jedem Tier einen eigenen Namen geben
  return { id, standard: name, get name() { return wert('namen')?.[id] ?? name; }, x: +x, y: +y, r: +r, unsplash, konto, fotograf, gruppe: id.split('-')[0] };
});
// Die ersten drei jeder Gruppe liegen von Anfang an auf dem Handy (siehe sw.js), die übrigen kommen später nach.
const STARTER = FOTOS.filter(f => +f.id.split('-')[1] <= 3);

// Eigene Bilder: Das Foto selbst liegt im Speicher „images“, Name, Zweck und Ausschnitt stehen in der Einstellung „eigene“.
// So kennt der Start alle Bilder, ohne die großen Dateien anzufassen.
export const eigene = () => wert('eigene').map(e => ({ ...e, gruppe: 'eigen' }));
const eingebaute = () => FOTOS.filter(f => wert(GRUPPEN[f.gruppe].schalter));
export const finde = id => FOTOS.find(f => f.id === id) ?? eigene().find(f => f.id === id);

// Das CSS schiebt das Gesicht so weit wie möglich in die Mitte (.tierfoto.mitte in app.css)
export function setzeMitte(rahmen, f) { rahmen.style.setProperty('--x', f.x / 100); rahmen.style.setProperty('--y', f.y / 100); }

// art: 'gross' oder 'klein'. Das Gesicht bleibt beim Zuschneiden im Bild.
export function tierbild(f, art = 'gross', alt = f.name) {
  const img = f.gruppe === 'eigen' ? fotoBild(f.id, art === 'klein' ? 'klein' : 'blob', alt) : el('img', { alt, decoding: 'async', loading: art === 'klein' ? 'lazy' : 'eager', src: `fotos/${art === 'klein' ? 'klein/' : ''}${f.id}.webp` });
  const rahmen = el('span', { className: art === 'klein' ? 'tierfoto' : 'tierfoto mitte' }, img);
  rahmen.style.setProperty('--r', f.r);
  setzeMitte(rahmen, f);
  return rahmen;
}

// ---------- Welches Bild ist dran? ----------
const tag = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const ggt = (a, b) => b ? ggt(b, a % b) : a;
// Geht die ganze Sammlung durch, bevor sich etwas wiederholt, und springt dabei zwischen den Tierarten.
function amTag(liste, t) {
  const n = liste.length;
  let schritt = Math.max(1, Math.round(n * .382));
  while (ggt(schritt, n) !== 1) schritt++;
  return liste[t * schritt % n];
}
const zufaellig = liste => liste[Math.floor(Math.random() * liste.length)];

// Eigene Bilder kommen jedes dritte Mal dran, sonst gingen sie zwischen den vielen Tierfotos unter.
function waehle(zweck, t, nimm) {
  const meine = eigene().filter(e => e[zweck]), tiere = wert('nurEigene') && meine.length ? [] : eingebaute();
  const liste = !tiere.length ? meine : meine.length && t % 3 === 0 ? meine : tiere;
  return liste.length ? nimm(liste) : null;
}

let gewuerfelt = null;
export const wuerfleNeu = () => { gewuerfelt = null; };
export function kopfFoto() {
  const modus = wert('kopfbild'), t = tag();
  if (modus === 'aus') return null;
  if (modus === 'fest') { const f = finde(wert('kopfbildFest')); if (f) return f; }
  if (modus === 'oeffnen') {
    const f = gewuerfelt && finde(gewuerfelt);
    if (f && (f.gruppe === 'eigen' ? f.kopf : wert(GRUPPEN[f.gruppe].schalter))) return f;
    const neu = waehle('kopf', Math.floor(Math.random() * 3), zufaellig);
    gewuerfelt = neu?.id;
    return neu;
  }
  return waehle('kopf', t, liste => amTag(liste, liste[0].gruppe === 'eigen' ? Math.floor(t / 3) : t));
}
// Falls ein Foto noch nicht auf dem Handy ist und gerade kein Internet da ist
export const ersatzFoto = () => amTag(STARTER, tag());
export function lohnFoto() {
  const heute = kopfFoto()?.id;
  return waehle('lohn', Math.floor(Math.random() * 3), l => zufaellig(l.length > 1 ? l.filter(f => f.id !== heute) : l)) ?? ersatzFoto();
}

// Lädt die übrigen Fotos nacheinander im Hintergrund. Der Service Worker legt sie offline ab.
export async function ladeFotosNach() {
  if (!navigator.serviceWorker?.controller || navigator.connection?.saveData) return;
  const da = new Set((await (await caches.open('babyesel-fotos')).keys()).map(r => new URL(r.url).pathname));
  for (const pfad of [...FOTOS.map(f => `fotos/klein/${f.id}.webp`), ...FOTOS.map(f => `fotos/${f.id}.webp`)]) {
    if (da.has(new URL(pfad, location.href).pathname)) continue;
    if (!navigator.onLine || !(await fetch(pfad)).ok) return; // beim nächsten Start geht es weiter
  }
}
