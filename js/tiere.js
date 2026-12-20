// Babytiere im gemalten Farm-Stil mit Fell und Licht von links oben.
// Eigene Zeichnungen, komplett als SVG. Der Hof dazu steht in hofszene.js.

const FELLE = {
  //        hell       Grund      Schatten   tief       Mähne      Bauch/Maul Iris
  grau:   { h: '#CDC0BC', f: '#A3938F', s: '#75655F', d: '#54453F', m: '#4B382F', b: '#FBF0E2', i: '#8A5220' },
  braun:  { h: '#D9A878', f: '#B07A4B', s: '#83532E', d: '#5E3820', m: '#42261A', b: '#FBE9D0', i: '#6E3D16' },
  creme:  { h: '#FFF3DD', f: '#EDD3AC', s: '#C9A677', d: '#A07F55', m: '#A9733F', b: '#FFFAF0', i: '#5B86A8' },
  schoko: { h: '#A67A60', f: '#795140', s: '#54362A', d: '#38231B', m: '#2B1A14', b: '#EFD8C2', i: '#A0641E' },
  weiss:  { h: '#FFFFFF', f: '#F7EBDD', s: '#D3BDA6', d: '#A98F78', m: '#A8693A', b: '#FFFDF8', i: '#B07A1E' },
  orange: { h: '#FFCE8C', f: '#EE9F4E', s: '#C56F28', d: '#934B16', m: '#B4581A', b: '#FFF6E6', i: '#5E9A3A' },
  nebel:  { h: '#E2E0EA', f: '#B4B1C2', s: '#858196', d: '#5F5B70', m: '#6C6880', b: '#FBFAFE', i: '#4C93A8' },
};
const HERZ = 'M0 4.6C-7-1-5.4-6-2.4-6-1-6 0-4.8 0-3.8 0-4.8 1-6 2.4-6 5.4-6 7-1 0 4.6Z';
const herz = (x, y, k, farbe) => `<path transform="translate(${x} ${y}) scale(${k})" d="${HERZ}" fill="${farbe}"/>`;

let lfd = 0;
const zufall = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const r1 = z => Math.round(z * 10) / 10;
// Viele kurze Pinselstriche in einer Ellipse, als ein einziger Pfad
function striche(seed, n, cx, cy, rx, ry, len, dir) {
  const r = zufall(seed); let d = '';
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, q = Math.sqrt(r()), x = cx + Math.cos(a) * q * rx, y = cy + Math.sin(a) * q * ry;
    const w = dir(x, y) + (r() - .5) * .7, l = len * (.6 + r() * .8);
    d += `M${r1(x)} ${r1(y)}q${r1(Math.cos(w) * l * .5)} ${r1(Math.sin(w) * l * .5 - 1)} ${r1(Math.cos(w) * l)} ${r1(Math.sin(w) * l)}`;
  }
  return d;
}
function tupfen(seed, n, cx, cy, rx, ry, g) {
  const r = zufall(seed); let d = '';
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, q = Math.sqrt(r()), k = r1(g * (.6 + r() * .8));
    d += `M${r1(cx + Math.cos(a) * q * rx)} ${r1(cy + Math.sin(a) * q * ry)}a${k} ${r1(k * .8)} 0 1 0 ${2 * k} 0a${k} ${r1(k * .8)} 0 1 0-${2 * k} 0`;
  }
  return d;
}
const strich = (d, farbe, w = 1.2, o = .6) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
const radial = (id, stops, cx = .36, cy = .24, r = .85) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
const linear = (id, ...f) => `<linearGradient id="${id}" x2="0" y2="1">${f.map((c, i) => `<stop offset="${i / (f.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;

const FORM = {
  esel: 'M47 84C43 46 72 31 100 31C133 31 157 52 153 88C152 106 161 122 159 142C157 169 135 179 112 179C87 179 69 167 67 146C65 127 50 110 47 84Z',
  ziege: 'M48 84C45 47 73 33 100 33C131 33 154 50 151 86C149 108 149 120 145 141C141 163 128 171 112 171C94 171 81 162 77 143C72 122 51 110 48 84Z',
  katze: 'M38 98C33 56 65 38 100 38C139 38 168 60 164 101C161 138 135 157 104 157C69 157 41 136 38 98Z',
};
const OHREN = {
  esel: [['M66 68C38 50 18 18 25-22C50-16 80 18 91 52Z', 'M67 56C46 42 30 16 32-10C50-2 70 24 80 48Z'], ['M110 48C112 14 130-18 158-28C171 6 162 46 141 70Z', 'M122 48C124 22 138-6 153-15C160 10 153 40 138 58Z']],
  ziege: [['M62 68C38 50 8 60-5 90C4 110 34 108 64 92Z', 'M54 72C36 62 14 70 5 90C16 99 36 96 56 86Z'], ['M142 66C162 50 192 58 206 86C198 106 170 106 142 92Z', 'M150 71C166 62 186 70 196 86C186 96 168 95 150 86Z']],
  katze: [['M44 82C34 52 34 26 41 4C62 14 86 32 95 48Z', 'M53 66C46 46 45 30 48 18C62 26 76 38 82 47Z'], ['M116 46C128 28 146 12 164 4C171 28 169 60 158 84Z', 'M129 48C138 36 150 24 158 19C161 34 159 52 151 68Z']],
};

// Für den Hof (sprites.js) trägt jedes bewegliche Teil einen Namen
const T = (name, inhalt) => inhalt && `<g data-t="${name}">${inhalt}</g>`;
// Mit o.teile kommen alle drei Blicke übereinander, gezeigt wird dann immer nur einer
const blicke = (o, augen) => o.teile ? ['auf', 'zu', 'froh'].map(b => T(b, augen(b))).join('') : augen(o.schlaf ? 'zu' : 'auf');

function auge(x, y, seite, p, n, blick) {
  if (blick === 'froh') return `<path d="M${x - 13} ${y + 5}q13-19 26 0" fill="none" stroke="#2E1C14" stroke-width="4" stroke-linecap="round"/>`;
  if (blick === 'zu') return `<g transform="translate(${x} ${y})"><path d="M-14 2C-8 11 8 11 14 2" fill="none" stroke="#2E1C14" stroke-width="3.200" stroke-linecap="round"/><path d="M${seite * 13} 3l${seite * 6} 4M${seite * 9} 7l${seite * 4} 6" stroke="#2E1C14" stroke-width="2.200" stroke-linecap="round"/></g>`;
  return `<g transform="translate(${x} ${y})"><ellipse rx="18" ry="20" cy="1" fill="${p.d}" opacity=".35"/><g class="auge">
    <ellipse rx="15" ry="17.500" fill="url(#w${n})"/><circle cx="2" cy="1" r="12" fill="${p.d}"/><circle cx="2" cy="1" r="11" fill="url(#i${n})"/><circle cx="2" cy="1" r="6.600" fill="#1A0F0B"/>
    <circle cx="-2.500" cy="-5" r="4.200" fill="#fff"/><circle cx="7" cy="6.500" r="2" fill="#fff" opacity=".85"/>
    <path d="M-17-1C-16-24 16-24 17-1C9-12-9-12-17-1Z" fill="${p.f}"/><path d="M-13-12C-6-19 6-19 12-13" fill="none" stroke="${p.h}" stroke-width="2" opacity=".7" stroke-linecap="round"/>
    <path d="M-16.500-1C-9-12.500 9-12.500 16.500-1" fill="none" stroke="#2E1C14" stroke-width="3.200" stroke-linecap="round"/>
    <path d="M${seite * 15}-3l${seite * 8}-5M${seite * 12}-7l${seite * 6}-7M${seite * 7}-9l${seite * 3}-8" stroke="#2E1C14" stroke-width="2.400" stroke-linecap="round"/></g></g>`;
}

function kopf(art, fell, o = {}) {
  const p = FELLE[fell], n = 'k' + ++lfd, weg = (x, y) => Math.atan2(y - 74, x - 100), katze = art === 'katze', esel = art === 'esel';
  const [mx, my, mrx, mry] = { esel: [113, 148, 46, 32], ziege: [112, 146, 34, 26], katze: [105, 128, 34, 23] }[art];
  const ohr = ([a, b], i) => `<g class="ohr o${i}"><path d="${a}" fill="url(#g${n})"/><path d="${b}" fill="url(#r${n})"/>${strich(striche(40 + i, 16, ...({ esel: [[56, 38, 12, 14], [140, 32, 9, 18]], ziege: [[42, 82, 16, 7], [164, 80, 16, 7]], katze: [[68, 48, 11, 10], [142, 48, 9, 10]] }[art][i]), 13, () => art === 'ziege' ? (i ? 0 : 3.14) : -1.7 + i * .5), p.b, 2, .75)}</g>`;
  const maehne = esel ? `<path d="M136 48C164 62 182 108 174 168C166 162 164 156 160 160C160 130 152 100 138 84Z" fill="${p.m}"/>${strich(striche(9, 22, 162, 112, 9, 40, 14, () => 1.2), p.s, 1.600, .8)}` : '';
  const zeichnung = {
    esel: '',
    ziege: `<path d="M112 34C142 36 154 58 150 92C146 112 128 112 114 100C102 88 100 52 112 34Z" fill="${p.m}" opacity=".85"/>`,
    katze: `<g stroke="${p.m}" stroke-width="6" stroke-linecap="round" fill="none" opacity=".75"><path d="M101 42v20M86 44q0 10 4 16M117 44q0 10-4 16M42 100q9 0 14 4M44 116q9-2 15 0M161 102q-9 0-14 4M158 118q-8-2-14 0"/></g>`,
  }[art];
  const schopf = esel
    ? (o.herz ? herz(102, 58, 2.700, '#E5607C') + `<path d="M84 36C92 22 110 22 120 34C114 40 110 42 104 42C96 43 90 42 84 36Z" fill="${p.m}"/>`
      : `<path d="M84 36C75 46 74 58 79 70C84 62 90 56 95 52C93 62 96 74 103 83C109 72 113 60 112 50C118 56 122 64 122 73C132 58 129 40 116 30C105 21 92 24 84 36Z" fill="${p.m}"/>${strich('M92 34C86 42 83 50 82 58M101 30C98 44 99 60 102 72M111 32C117 40 121 50 122 60', p.s, 2.200, .9)}`)
    : art === 'ziege' ? `<path d="M84 40C80 52 84 60 88 66C92 60 94 56 97 54C98 62 102 68 106 72C110 64 112 58 112 52C117 55 119 60 120 64C126 52 122 40 112 34C102 28 90 31 84 40Z" fill="url(#g${n})"/>${strich('M92 40q-3 10-3 18M102 38q0 14 3 26M111 40q5 8 6 16', p.s, 1.600, .8)}` : '';
  const horn = art === 'ziege' ? `<g fill="url(#n${n})"><path d="M72 46C62 24 64 4 78-8C92 6 98 24 94 42Z"/><path d="M110 40C112 20 124 4 142 0C147 18 142 36 129 48Z"/></g><path d="M69 30q12 4 24-2M67 18q11 3 21-2M112 30q11 8 24 5M118 17q10 7 22 4" stroke="#8A6C4B" stroke-width="2" fill="none" opacity=".7"/>` : '';
  const nase = esel
    ? `<ellipse cx="114" cy="134" rx="36" ry="17" fill="#B48E88" opacity=".55"/><g fill="#3E2620"><path d="M96 131c7-5 12 1 10 8-2 6-9 6-11 1-1-3-1-6 1-9z"/><path d="M134 131c-7-5-12 1-10 8 2 6 9 6 11 1 1-3 1-6-1-9z"/></g><path d="M94 143q6 5 12-1M136 143q-6 5-12-1" stroke="#fff" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>`
    : `<path transform="translate(${katze ? 106 : 113} ${katze ? 117 : 137})" d="M-14-5C-8-11 8-11 14-5C13 4 6 9 0 10C-6 9-13 4-14-5Z" fill="url(#z${n})"/><path transform="translate(${katze ? 106 : 113} ${katze ? 117 : 137})" d="M-8-5q6-4 13-2" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round" fill="none"/>${katze ? '' : '<path d="M104 138q3 3 5 1M122 138q-3 3-5 1" stroke="#7A3A36" stroke-width="2.500" stroke-linecap="round" fill="none"/>'}`;
  const mund = { esel: 'M84 153C93 168 104 169 114 163C124 170 138 167 146 151', ziege: 'M113 147v6C106 162 96 160 91 153M113 153C120 162 130 160 135 152', katze: 'M106 127v5C100 141 90 140 85 133M106 132C112 141 122 140 127 132' }[art];
  const bart = art === 'ziege' ? `<path d="M100 166C100 180 106 190 110 196C113 190 114 188 116 186C118 188 119 190 121 192C126 182 126 172 125 165Z" fill="url(#g${n})"/>` : '';
  const haarSchnurr = katze ? `<g stroke="#fff" stroke-width="1.800" stroke-linecap="round" fill="none"><path d="M78 124q-26-7-46-3M78 131q-24 2-42 11M134 124q26-7 46-3M134 131q24 2 42 11"/></g>` : '';
  const muetze = o.muetze ? `<path d="M55 44C62 4 112-22 166 12C152 18 146 30 150 46Z" fill="url(#t${n})"/><path d="M50 36C80 24 124 24 154 36C162 40 160 54 152 54C122 44 82 44 54 54C45 53 43 41 50 36Z" fill="#FFF8F2"/>${strich(striche(77, 30, 102, 41, 48, 6, 7, () => .4), '#DCCFCB', 1.500, .9)}<circle cx="166" cy="14" r="12" fill="#FFF8F2"/>` : '';
  const [ax, ay, bx, by] = { esel: [78, 91, 126, 89], ziege: [77, 90, 125, 88], katze: [74, 96, 133, 95] }[art];
  return `<defs>${radial('g' + n, [[0, p.h], [.42, p.f], [.8, p.s], [1, p.d]])}${radial('b' + n, [[0, '#fff'], [.5, p.b], [.8, p.b, .85], [1, p.b, 0]], .42, .4, .58)}${radial('r' + n, [[0, '#F7C0B4'], [.7, '#D98F86'], [1, '#A9645E']], .5, .75, .8)}
    ${radial('w' + n, [[0, '#fff'], [.75, '#F6F1EE'], [1, '#C9BDB8']], .5, .6, .6)}${radial('i' + n, [[0, '#FFE3A0'], [.45, p.i], [1, p.d]], .6, .85, .9)}${radial('z' + n, [[0, '#FFB9B4'], [.6, '#E8817F'], [1, '#B4544F']])}${linear('n' + n, '#F2E2C4', '#C2A078', '#8F6F4C')}${radial('t' + n, [[0, '#F4748A'], [.6, '#D23F5B'], [1, '#96233C']])}<clipPath id="c${n}"><path d="${FORM[art]}"/></clipPath></defs>
    ${maehne}${art === 'ziege' ? OHREN.ziege.map(ohr).join('') + horn : OHREN[art].map((x, i) => T(i ? 'ohrN' : 'ohrF', ohr(x, i))).join('')}${bart}
    <g data-t="haupt"><path d="${FORM[art]}" fill="url(#g${n})"/><g clip-path="url(#c${n})">${zeichnung}
      <ellipse cx="${mx}" cy="${my}" rx="${mrx + 12}" ry="${mry + 12}" fill="url(#b${n})"/><g fill="${p.b}" opacity=".6"><ellipse cx="${ax}" cy="${ay + 2}" rx="23" ry="25"/><ellipse cx="${bx}" cy="${by + 2}" rx="23" ry="25"/></g>
      ${strich(striche(3, 60, 100, 92, 56, 62, 8, weg), p.s, 1.300, .28)}${strich(striche(5, 50, 84, 70, 44, 44, 8, weg), p.h, 1.400, .45)}${strich(striche(6, 24, 140, 112, 18, 52, 9, weg), p.d, 1.400, .2)}${strich(striche(8, 46, mx, my, mrx, mry, 7, (x, y) => Math.atan2(y - my + 16, x - mx)), esel ? '#D9C3AE' : p.s, 1.200, .5)}
      <path d="M${katze ? '60 150Q110 172 160 120' : '74 168Q112 196 162 138'}" fill="none" stroke="${p.d}" stroke-width="12" opacity=".16"/></g>
    ${schopf}${nase}<path d="${mund}" fill="none" stroke="#5A3028" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="#F0808A" opacity=".32"><ellipse cx="${katze ? 56 : 62}" cy="${katze ? 122 : 117}" rx="11" ry="8"/><ellipse cx="${katze ? 150 : 147}" cy="${katze ? 121 : 114}" rx="9" ry="8"/></g></g>
    ${blicke(o, b => auge(ax, ay, -1, p, n, b) + auge(bx, by, 1, p, n, b))}${T('schnurr', haarSchnurr)}${T('muetze', muetze)}`;
}

// Esel und Ziege: seitlicher Dreiviertelblick nach links, glatt gemalt
function figur(art, fell, o = {}) {
  const p = FELLE[fell], n = 'q' + ++lfd, esel = art === 'esel';
  const F = { fill: i => `fill="url(#${i}${n})"` }, rand = `stroke="${p.d}" stroke-width="1.600" stroke-opacity=".55" stroke-linejoin="round"`;
  const K = esel ? 'M86 37C104 24 130 32 136 54C140 74 131 93 113 101C100 107 92 116 80 124C66 132 47 129 42 115C38 102 47 92 55 82C61 69 68 49 86 37Z'
    : 'M88 38C106 25 131 33 136 55C139 75 131 92 115 101C103 107 94 111 84 117C70 124 55 120 52 108C50 98 56 89 61 80C64 68 70 50 88 38Z';
  const rumpf = 'M100 130C114 110 148 120 178 113C206 109 226 126 227 150C227 172 212 183 194 182C172 183 152 188 130 184C108 178 95 160 100 130Z', hals = 'M82 92C88 122 92 146 106 166C132 170 154 146 152 122C142 106 136 88 130 60Z';
  const vorn = (dx, dy, f) => `<g transform="translate(${dx} ${dy})"><path d="M112 158C115 180 121 190 120 203C119 212 120 222 119 232H137C137 220 137 212 138 203C139 190 146 178 148 160Z" ${F.fill(f ? 'f' : 'b')} ${f ? '' : rand}/><path d="M119 222q9-5 18 0l1 9h-20z" fill="${f ? p.s : p.b}"/><path d="M118 229q10-4 20 0l2 10q-12 5-24 0z" fill="#3B2C26"/><path d="M121 231l-1 6" stroke="#9C8B80" stroke-width="2.500" stroke-linecap="round"/></g>`;
  const hinten = (dx, dy, f) => `<g transform="translate(${dx} ${dy})"><path d="M186 146C182 172 198 184 203 196C205 206 200 220 199 232H217C218 220 219 208 221 197C223 184 232 168 226 142Z" ${F.fill(f ? 'f' : 'b')} ${f ? '' : rand}/><path d="M199 222q9-5 18 0l1 9h-20z" fill="${f ? p.s : p.b}"/><path d="M198 229q10-4 20 0l2 10q-12 5-24 0z" fill="#3B2C26"/><path d="M201 231l-1 6" stroke="#9C8B80" stroke-width="2.500" stroke-linecap="round"/></g>`;
  const schwanz = esel ? `<g class="schwanz"><path d="M222 128C238 132 243 152 240 172" fill="none" stroke="${p.s}" stroke-width="8" stroke-linecap="round"/><path d="M235 166C228 184 233 200 244 208C250 194 252 178 246 165Z" fill="${p.m}"/><path d="M240 172q-3 14 2 25" stroke="${p.s}" stroke-width="2" fill="none" opacity=".8"/></g>`
    : `<path class="schwanz" d="M218 124C224 104 240 98 247 106C247 124 236 136 222 136Z" ${F.fill('b')} ${rand}/>`;
  const maehne = esel ? `<path d="M96 24C110 12 130 20 139 38C153 62 160 92 162 122L153 115L150 121C149 112 146 106 142 104C139 82 132 62 121 50C113 45 106 47 97 57C96 50 92 46 88 46C86 38 88 30 96 24Z" fill="${p.m}"/><path d="M138 46C148 66 154 88 156 110M130 44C140 62 146 80 149 98M100 30C108 24 120 26 127 33" stroke="${p.s}" stroke-width="2.600" fill="none" stroke-linecap="round" opacity=".85"/>`
    : `<path d="M86 38C90 24 112 18 124 30C122 40 118 48 112 56C110 50 106 48 103 48C102 54 98 60 93 64C92 56 88 48 86 38Z" ${F.fill('k')} ${rand}/>`;
  const ohrN = esel ? ['M107 42C103 14 116-14 139-27C152 0 147 28 130 48Z', 'M117 36C115 14 124-5 136-13C142 6 138 24 127 40Z'] : ['M122 52C140 42 164 50 172 72C160 86 136 82 120 66Z', 'M130 57C142 52 156 58 163 70C152 77 138 74 129 65Z'];
  const ohrF = esel ? ['M84 44C70 20 68-8 77-26C97-13 105 14 104 38Z', 'M87 34C79 16 77-2 81-13C92-3 97 14 97 31Z'] : ['M84 50C70 40 48 44 38 60C46 72 66 70 82 62Z', 'M76 52C66 48 54 51 46 60C54 65 66 63 76 58Z'];
  const ohr = ([a, b], i) => `<g class="ohr o${i}"><path d="${a}" ${F.fill(i ? 'b' : 'k')} ${rand}/><path d="${b}" ${F.fill('r')}/></g>`;
  const horn = esel ? '' : `<g ${F.fill('n')}><path d="M92 36C84 18 88 2 102-8C112 6 112 24 107 36Z"/><path d="M110 36C112 16 124 2 142 0C144 16 136 32 124 42Z"/></g><path d="M89 22q10 5 20 0M91 11q9 4 18 0M114 24q8 8 20 6M120 13q8 7 18 5" stroke="#8A6C4B" stroke-width="2" fill="none" opacity=".6"/>`;
  const aug = (x, y, kx, ky, s, blick) => blick === 'froh' ? `<path d="M${x - kx} ${y + 4}q${kx} ${-ky * 1.300} ${2 * kx} 0" fill="none" stroke="#2A1A14" stroke-width="3.600" stroke-linecap="round"/>` : blick === 'zu' ? `<path d="M${x - kx} ${y + 3}q${kx} ${ky * .7} ${2 * kx} 0" fill="none" stroke="#2A1A14" stroke-width="3" stroke-linecap="round"/>`
    : `<ellipse cx="${x}" cy="${y}" rx="${kx + 3.500}" ry="${ky + 4}" fill="${p.b}" opacity=".55"/><g class="auge"><ellipse cx="${x}" cy="${y}" rx="${kx}" ry="${ky}" fill="#fff"/><ellipse cx="${x - kx * .14}" cy="${y + 1}" rx="${kx * .8}" ry="${ky * .84}" ${F.fill('i')}/><ellipse cx="${x - kx * .14}" cy="${y + 1}" rx="${kx * .48}" ry="${ky * .52}" fill="#170D0A"/><circle cx="${x - kx * .42}" cy="${y - ky * .38}" r="${kx * .3}" fill="#fff"/><circle cx="${x + kx * .25}" cy="${y + ky * .48}" r="${kx * .15}" fill="#fff" opacity=".9"/><path d="M${x - kx - 1} ${y - ky * .3}C${x - kx * .6} ${y - ky * 1.250} ${x + kx * .6} ${y - ky * 1.250} ${x + kx + 1} ${y - ky * .3}" fill="none" stroke="#2A1A14" stroke-width="3" stroke-linecap="round"/><path d="M${x + s * kx} ${y - ky * .45}l${s * 5}-4M${x + s * kx * .75} ${y - ky * .8}l${s * 4}-5" stroke="#2A1A14" stroke-width="2.200" stroke-linecap="round"/></g>`;
  const fleck = esel ? '' : `<path d="M100 30C122 26 142 44 136 72C130 88 112 90 102 78C92 64 88 44 100 30Z" fill="${p.m}" opacity=".85"/>`;
  const muetze = o.muetze ? `<path d="M82 36C80 4 120-22 164-4C152 4 146 18 142 40Z" ${F.fill('t')}/><circle cx="165" cy="-2" r="11" fill="#FFF8F2"/><path d="M78 30C98 16 126 18 144 34C151 41 147 53 138 50C122 38 100 36 84 47C75 50 71 37 78 30Z" fill="#FFF8F2"/><path d="M84 41q24-14 56 4" stroke="#DCCFCB" stroke-width="2.500" fill="none"/>` : '';
  return `<defs>${radial('b' + n, [[0, p.h], [.45, p.f], [.85, p.s], [1, p.d]], .34, .12, .95)}${radial('k' + n, [[0, p.h], [.5, p.f], [1, p.s]], .4, .2, .85)}${linear('f' + n, p.s, p.d)}${radial('r' + n, [[0, '#F9C4B8'], [1, '#C07A72']], .5, .8, .9)}${radial('m' + n, [[0, '#fff'], [.6, p.b], [1, p.b, 0]], .42, .4, .6)}${linear('i' + n, '#2E1A10', p.i, '#FFD98C')}${linear('n' + n, '#F2E2C4', '#C2A078', '#8F6F4C')}${radial('t' + n, [[0, '#F4748A'], [.6, '#D23F5B'], [1, '#96233C']])}<clipPath id="c${n}"><path d="${K}"/></clipPath><clipPath id="d${n}"><path d="${rumpf}"/></clipPath></defs>
    ${T('schwanz', schwanz)}${T('b0', vorn(-17, -5, 1))}${T('b1', hinten(-21, -5, 1))}${T('b2', hinten(0, 0))}<g data-t="rumpf"><path d="${rumpf}" ${F.fill('b')} ${rand}/><g clip-path="url(#d${n})"><ellipse cx="156" cy="190" rx="52" ry="17" fill="${p.b}" opacity=".6"/><path d="M196 122C184 142 186 164 198 180" stroke="${p.d}" stroke-width="10" fill="none" opacity=".14"/><path d="M140 122Q180 112 216 124" stroke="#fff" stroke-width="6" fill="none" opacity=".3" stroke-linecap="round"/>${esel ? `<path d="M160 112C158 130 160 144 164 154" stroke="${p.m}" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>` : `<path d="M172 108C200 104 212 130 198 146C178 154 160 134 172 108Z" fill="${p.m}" opacity=".85"/>`}</g></g>${T('b3', vorn(0, 0))}
    <g class="kopf">${T('ohrF', ohr(ohrF, 0))}<g data-t="hals"><path d="${hals}" ${F.fill('b')}/><path d="M92 112C108 122 128 112 138 94L148 118C132 140 110 140 98 136Z" fill="${p.d}" opacity=".28"/><path d="M98 138C104 152 108 160 114 166C124 160 126 148 120 138Z" fill="${p.b}" opacity=".5"/></g><g data-t="haupt">
      <path d="${K}" ${F.fill('k')} ${rand}/><g clip-path="url(#c${n})">${fleck}<ellipse cx="${esel ? 60 : 68}" cy="${esel ? 112 : 108}" rx="${esel ? 34 : 26}" ry="${esel ? 25 : 19}" transform="rotate(-28 62 110)" ${F.fill('m')}/><path d="M70 130C96 124 122 108 138 78" stroke="${p.d}" stroke-width="13" fill="none" opacity=".2"/><ellipse cx="90" cy="46" rx="17" ry="8" fill="#fff" opacity=".22" transform="rotate(-25 90 46)"/></g>
      ${horn}${maehne}${o.herz ? herz(92, 51, 1.800, '#E5607C') : ''}
      <g fill="${esel ? '#5A403A' : '#D9736F'}"><ellipse cx="${esel ? 59 : 66}" cy="${esel ? 105 : 101}" rx="4" ry="${esel ? 5.500 : 3.500}" transform="rotate(24 60 104)"/><ellipse cx="${esel ? 45 : 55}" cy="${esel ? 106 : 102}" rx="2.600" ry="${esel ? 4.500 : 3}" transform="rotate(14 46 106)"/></g>
      <path d="${esel ? 'M47 118C58 124 72 120 82 109' : 'M57 112C67 116 78 112 86 103'}" fill="none" stroke="#6A4238" stroke-width="2.800" stroke-linecap="round"/><ellipse cx="${esel ? 95 : 98}" cy="90" rx="10" ry="7" fill="#F0808A" opacity=".38"/></g>
      ${blicke(o, b => aug(72, 69, 7.500, 12, -1, b) + aug(103, 69, 12, 14, 1, b))}${esel ? '' : `<path data-t="bart" d="M84 116C82 128 86 138 92 144C97 136 100 124 98 110Z" ${F.fill('k')} ${rand}/>`}${T('ohrN', ohr(ohrN, 1))}${T('muetze', muetze)}</g>`;
}

function tier(art, fell, o = {}) {
  if (art !== 'katze') return `<svg viewBox="24 -55 232 302" aria-hidden="true"><ellipse data-t="schatten" cx="164" cy="234" rx="72" ry="11" fill="#1F3310" opacity=".3"/>${figur(art, fell, o)}</svg>`;
  const p = FELLE[fell], n = 'l' + ++lfd, katze = art === 'katze';
  const bein = (x, y, fern) => `<path d="M${x - 11} ${y}C${x - 9} ${y + 18} ${x - 8} ${y + 28} ${x - 9} ${y + 46}h19C${x + 9} ${y + 28} ${x + 12} ${y + 18} ${x + 13} ${y}Z" fill="url(#${fern ? 's' : 'e'}${n})"/>${katze
    ? `<ellipse cx="${x}" cy="${y + 48}" rx="13" ry="8.500" fill="${fern ? p.s : p.b}"/><path d="M${x - 4} ${y + 48}v6M${x + 3} ${y + 48}v6" stroke="${p.s}" stroke-width="1.600"/>`
    : `<path d="M${x - 10} ${y + 42}h21l3 13q-13 6-27 0Z" fill="${fern ? '#3A2820' : '#57402F'}"/><path d="M${x - 8} ${y + 44}l-2 9" stroke="#A58A70" stroke-width="2.500" stroke-linecap="round"/>`}`;
  const koerper = 'M72 172C68 150 98 144 130 148C166 146 188 164 188 190C188 215 166 226 138 226C104 228 78 218 74 196Z';
  const schwanz = katze ? `<path class="schwanz" d="M180 188C214 192 222 158 204 136" fill="none" stroke="url(#e${n})" stroke-width="15" stroke-linecap="round"/><path class="schwanz" d="M208 148q0-8-4-12" fill="none" stroke="${p.b}" stroke-width="13" stroke-linecap="round"/>`
    : art === 'ziege' ? `<path class="schwanz" d="M180 166C186 148 202 146 208 154C206 170 196 178 182 176Z" fill="url(#e${n})"/>`
    : `<g class="schwanz"><path d="M182 172C202 176 206 196 202 214" fill="none" stroke="${p.s}" stroke-width="8" stroke-linecap="round"/><path d="M196 208C190 224 194 238 203 246C211 236 214 222 208 208Z" fill="${p.m}"/></g>`;
  return `<svg viewBox="-10 -32 232 302" aria-hidden="true"><defs>${radial('e' + n, [[0, p.h], [.45, p.f], [1, p.s]], .35, .15, .95)}${linear('s' + n, p.s, p.d)}<clipPath id="c${n}"><path d="${koerper}"/></clipPath></defs>
    <ellipse data-t="schatten" cx="136" cy="258" rx="68" ry="10" fill="#2B2410" opacity=".28"/>${T('schwanz', schwanz)}${T('b0', bein(120, 200, 1))}${T('b1', bein(172, 199, 1))}<g data-t="rumpf"><path d="${koerper}" fill="url(#e${n})"/>
    <g clip-path="url(#c${n})"><ellipse cx="128" cy="230" rx="50" ry="18" fill="${p.b}" opacity=".7"/>${art === 'ziege' ? `<path d="M140 144C166 150 176 176 160 192C142 194 130 168 140 144Z" fill="${p.m}" opacity=".85"/>` : katze ? `<g stroke="${p.m}" stroke-width="7" opacity=".7" stroke-linecap="round"><path d="M132 146q6 14 2 26M150 146q7 14 3 28M168 152q6 12 2 24"/></g>` : `<path d="M132 146C130 166 134 180 138 190" stroke="${p.m}" stroke-width="6" fill="none" opacity=".55" stroke-linecap="round"/>`}
      ${strich(striche(13, 50, 130, 188, 58, 38, 8, () => .9), p.s, 1.300, .28)}${strich(striche(14, 60, 128, 166, 54, 18, 9, () => .6), p.h, 1.400, .7)}<ellipse cx="104" cy="168" rx="46" ry="16" fill="${p.d}" opacity=".35"/></g></g>
    ${T('b3', bein(94, 206))}${T('b2', bein(152, 206))}<g data-t="latz"><path d="M76 172C74 190 82 204 92 212C95 206 98 204 101 202C104 206 107 210 110 214C122 204 130 188 130 172Z" fill="${p.b}" opacity=".92"/>${strich(striche(15, 30, 103, 188, 18, 14, 10, () => 1.500), p.s, 1.300, .5)}</g>
    <g class="kopf">${kopf(art, fell, o)}</g></svg>`;
}
const portrait = (art, fell, o) => art === 'katze' ? `<svg viewBox="-10 -34 222 222" aria-hidden="true">${kopf(art, fell, o)}</svg>` : `<svg viewBox="18 -34 168 168" aria-hidden="true">${figur(art, fell, o)}</svg>`;

// Schlichter Umriss für Tiere, die noch nicht im Album sind
const umriss = art => `<svg viewBox="-10 -34 222 222" aria-hidden="true"><g fill="currentColor">${[FORM[art], ...OHREN[art].map(o => o[0])].map(d => `<path d="${d}"/>`).join('')}</g></svg>`;

export { tier, portrait, umriss, herz, linear, r1, radial, strich, striche, tupfen, zufall };