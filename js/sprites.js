// Malt die Zeichnungen einmal als fertige Bilder. Der Hof schiebt und dreht danach nur noch diese Bilder,
// das schafft auch ein einfaches Handy flüssig. Alle Maße sind Einheiten der Zeichnung, dichte ist Pixel je Einheit.
import { tier } from './tiere.js';
import { baeume, dekoBild, szene } from './hofszene.js';

const NS = 'xmlns="http://www.w3.org/2000/svg"';
const speicher = new Map(); // bleibt zwischen zwei Besuchen auf dem Hof erhalten
function merke(art, schluessel, mache) {
  const k = art + '|' + schluessel;
  if (!speicher.has(k)) speicher.set(k, mache().catch(f => { speicher.delete(k); throw f; }));
  return speicher.get(k);
}
// Nach einer Größenänderung oder bei neuer Tageszeit passen die alten Bilder nicht mehr
let gilt = '';
export function vergissAlte(neu) { if (gilt !== neu) { gilt = neu; speicher.clear(); } }

async function rastere(svg, b, h, ton) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })), bild = new Image(b, h);
  try {
    bild.src = url;
    await bild.decode();
    const c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = b; c.height = h;
    x.drawImage(bild, 0, 0, b, h);
    if (ton) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = ton; x.fillRect(0, 0, b, h); }
    return c;
  } finally { URL.revokeObjectURL(url); }
}

// Viele Teile auf einem Bogen: teile = [{ name, html, x, y, w, h }]. Liefert je Teil, wo es auf dem Bogen liegt.
async function bogen(defs, teile, dichte, ton) {
  let x = 1, y = 1, zeile = 0, breit = 0, inhalt = '';
  const liste = teile.map(t => {
    const sw = Math.ceil(t.w * dichte), sh = Math.ceil(t.h * dichte);
    if (x + sw > 1400 && x > 1) { x = 1; y += zeile + 2; zeile = 0; }
    const s = { ...t, sx: x, sy: y, sw, sh };
    delete s.html;
    inhalt += `<svg x="${x}" y="${y}" width="${sw}" height="${sh}" viewBox="${t.x} ${t.y} ${t.w} ${t.h}" preserveAspectRatio="none">${t.html}</svg>`;
    x += sw + 2; zeile = Math.max(zeile, sh); breit = Math.max(breit, x);
    return s;
  });
  const hoch = y + zeile + 1, bild = await rastere(`<svg ${NS} width="${breit}" height="${hoch}"><defs>${defs}</defs>${inhalt}</svg>`, breit, hoch, ton);
  // Als ImageBitmap liegt der Bogen gleich auf der Grafikkarte, das malt sich deutlich schneller
  const fertig = self.createImageBitmap ? await createImageBitmap(bild).catch(() => bild) : bild;
  for (const s of liste) s.bild = fertig;
  return liste;
}
export const male = (c, s) => c.drawImage(s.bild, s.sx, s.sy, s.sw, s.sh, s.x, s.y, s.w, s.h);

// Wie groß ein Teil ist, weiß der Browser am besten. Gemessen wird unsichtbar und nur beim ersten Mal.
function vermiss(svg, waehle) {
  const halter = document.createElement('div');
  halter.style.cssText = 'position:fixed;left:0;top:0;width:300px;height:300px;visibility:hidden;pointer-events:none;contain:strict';
  halter.innerHTML = svg;
  document.body.append(halter);
  const bild = halter.firstElementChild, defs = [...bild.querySelectorAll('defs')].map(d => d.innerHTML).join('');
  const teile = waehle(bild).map(({ name, art, knoten }) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    knoten[0].before(g);
    g.append(...knoten);
    const b = g.getBBox(), rand = 5;
    return { name, art, html: g.outerHTML, x: b.x - rand, y: b.y - rand, w: b.width + 2 * rand, h: b.height + 2 * rand, mx: b.x + b.width / 2, my: b.y + b.height / 2, oben: b.y };
  });
  halter.remove();
  return { defs, teile };
}

const NACHT = 'rgb(27 27 90 / .5)', ABEND = 'rgb(255 160 120 / .16)';

export const ladeTier = ({ art, fell, herz }, { muetze, nacht }, dichte) => merke('tier', [art, fell, !!herz], async () => {
  const { defs, teile } = vermiss(tier(art, fell, { herz, muetze, teile: true }), b => [...b.querySelectorAll('[data-t]')].map(g => ({ name: g.dataset.t, knoten: [g] })));
  return bogen(defs, teile, dichte * 112 / 232 * 1.1, nacht && 'rgb(27 27 90 / .16)');
});

// Was sich an einer Deko bewegt, trägt in der Zeichnung eine dieser Klassen
const BEWEGT = ['fluegel', 'schwebt', 'schwebt2', 'schaukelt'];
export const ladeDeko = (k, zeit, dichte) => merke('deko', k, async () => {
  const { defs, teile } = vermiss(dekoBild(k, zeit), b => {
    const gruppen = [];
    for (const n of [...b.children]) {
      if (n.tagName === 'defs') continue;
      const art = BEWEGT.find(x => n.classList.contains(x));
      if (art && (k === 'falter' || k === 'bienen')) gruppen.push(...[...n.children].map(x => ({ art: k, knoten: [x] })));
      else if (art) gruppen.push({ art, knoten: [n] });
      else if (gruppen.length && !gruppen.at(-1).art) gruppen.at(-1).knoten.push(n);
      else gruppen.push({ knoten: [n] });
    }
    return gruppen;
  });
  return bogen(defs, teile, dichte, zeit.nacht && 'rgb(27 27 90 / .26)');
});

export const ladeGrund = (ort, zeit, dichte) => merke('grund', ort, () => rastere(szene(zeit, ort).replace('<svg ', `<svg ${NS} width="${390 * dichte}" height="${720 * dichte}" `), Math.round(390 * dichte), Math.round(720 * dichte)));

export const ladeBaeume = (ort, zeit, dichte) => merke('baum', ort, () => {
  const { defs, liste, davor } = baeume(zeit, ort), teile = liste.map(b => ({ name: 'baum', fx: b.x, fy: b.y, k: b.k, html: b.html, x: -48, y: -103, w: 106, h: 116 }));
  if (davor) teile.push({ name: 'davor', ...davor });
  return bogen(defs, teile, dichte, zeit.nacht ? NACHT : zeit.abend && ABEND);
});

// ---------- Kleinkram: Herzen, Heu, Gold, Vögel, Schmetterlinge, Blätter ----------
const HERZ = 'M0 4.6C-7-1-5.4-6-2.4-6-1-6 0-4.8 0-3.8 0-4.8 1-6 2.4-6 5.4-6 7-1 0 4.6Z';
const herz = f => [`<path d="${HERZ}" fill="${f}"/><path d="M-3.600-3.600q.6-1.200 1.700-1.100" stroke="#fff" stroke-width="1" stroke-linecap="round" fill="none" opacity=".8"/>`, -7, -7, 14, 13];
const vogel = (f, b, w) => [`<path d="M0-1v5M4-1v5" stroke="#8A5A34" stroke-width="1.600" stroke-linecap="round"/><path d="M8-9l12-3-1 5-9 4z" fill="${w}"/><ellipse cx="2" cy="-7" rx="10" ry="8" fill="${f}"/><circle cx="-7" cy="-13" r="6.500" fill="${f}"/><ellipse cx="-2.500" cy="-6" rx="6.500" ry="6" fill="${b}"/><path d="M-13-13.500l-5 2 5 1.800z" fill="#F0A030"/><circle cx="-9" cy="-14.500" r="1.500" fill="#2A1A14"/><circle cx="-9.500" cy="-15" r=".5" fill="#fff"/>`, -20, -22, 42, 28];
const schwinge = w => [`<path d="M-3-9C3-17 13-15 16-6C9-1 1-2-3-9Z" fill="${w}"/><path d="M2-9q6-2 10 3" stroke="#fff" stroke-width="1.200" fill="none" opacity=".5"/>`, -5, -18, 23, 18];
const fluegel = f => [`<path d="M0 0C4-13 18-13 16-3C15 3 6 4 0 0C8 4 11 12 5 12C1 12 0 6 0 0Z" fill="${f}"/><circle cx="10" cy="-5" r="2.500" fill="#fff" opacity=".8"/>`, -1, -14, 19, 28];
const KLEIN = {
  herz0: herz('#E8718B'), herz1: herz('#F5A3B5'), herz2: herz('#E5486A'),
  gold: ['<circle cy="1" r="11" fill="#B9791B"/><circle cy="-.5" r="10.500" fill="#F7C544"/><circle cy="-.5" r="7.500" fill="none" stroke="#D99A2B" stroke-width="1.500"/><path d="M0 4.500C-4.500 1-4-3-1.500-3-.5-3 0-2 0-1.500 0-2 .5-3 1.500-3 4-3 4.500 1 0 4.500Z" fill="#C9801A"/>', -12, -12, 24, 25],
  heu: ['<ellipse cx="2" cy="1" rx="20" ry="5" fill="#1F3310" opacity=".28"/><path d="M-19 0C-16-13-8-18 0-18C9-18 16-12 19 0C10 4-10 4-19 0Z" fill="#E3B04A"/><path d="M-15-1C-12-11-6-15 0-16M-8 1C-7-8-2-13 3-15M1 2C2-7 5-12 8-13M9 1C10-5 11-8 13-9" stroke="#C8922F" stroke-width="1.800" fill="none" stroke-linecap="round"/><path d="M-12-4l-9-5M-4-16l-4-6M7-15l6-5M15-5l8-3M-2-7l7-4" stroke="#FFDD7C" stroke-width="2" stroke-linecap="round"/>', -23, -24, 48, 31],
  vogel: vogel('#7FA9CF', '#FFE7B0', '#587FA6'), schwinge: schwinge('#587FA6'),
  robin: vogel('#8C7160', '#F0703A', '#6B5347'), robinschwinge: schwinge('#6B5347'),
  falter0: fluegel('#F08CA0'), falter1: fluegel('#FFB648'), falter2: fluegel('#7FB8F0'),
  z: ['<path d="M-4-5H4L-4 5H4" fill="none" stroke="#5B4A7A" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M-4-5H4L-4 5H4" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>', -8, -9, 16, 18],
  blatt: ['<path d="M-6 0C-3-6 4-6 7-1C3 5-3 5-6 0Z" fill="#E5852B"/><path d="M-8 1L5-1" stroke="#A2441A" stroke-width="1"/>', -9, -6, 17, 12],
  blatt2: ['<path d="M-6 0C-3-6 4-6 7-1C3 5-3 5-6 0Z" fill="#D0562E"/><path d="M-8 1L5-1" stroke="#8A3417" stroke-width="1"/>', -9, -6, 17, 12],
  bluete: ['<path d="M-4 0C-3-5 4-5 4 0C3 4-3 4-4 0Z" fill="#FFD0DE"/><path d="M-3 0q3-1 6 0" stroke="#F2A3BF" stroke-width=".8" fill="none"/>', -5, -5, 10, 9],
};
export const ladeKlein = dichte => merke('klein', '', async () => Object.fromEntries((await bogen('', Object.entries(KLEIN).map(([name, [html, x, y, w, h]]) => ({ name, html, x, y, w, h })), dichte * 1.4)).map(s => [s.name, s])));
