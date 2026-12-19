// Babytiere, Hof und App-Icons, Stand 2: gemalter Farm-Stil mit Fell und Licht von links oben.
// Eigene Zeichnungen, komplett als SVG. Wird später in der App weiterverwendet.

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

function auge(x, y, seite, p, n, schlaf) {
  if (schlaf) return `<g transform="translate(${x} ${y})"><path d="M-14 2C-8 11 8 11 14 2" fill="none" stroke="#2E1C14" stroke-width="3.200" stroke-linecap="round"/><path d="M${seite * 13} 3l${seite * 6} 4M${seite * 9} 7l${seite * 4} 6" stroke="#2E1C14" stroke-width="2.200" stroke-linecap="round"/></g>`;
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
    ${maehne}${art === 'ziege' ? OHREN.ziege.map(ohr).join('') + horn : OHREN[art].map(ohr).join('')}${bart}
    <path d="${FORM[art]}" fill="url(#g${n})"/><g clip-path="url(#c${n})">${zeichnung}
      <ellipse cx="${mx}" cy="${my}" rx="${mrx + 12}" ry="${mry + 12}" fill="url(#b${n})"/><g fill="${p.b}" opacity=".6"><ellipse cx="${ax}" cy="${ay + 2}" rx="23" ry="25"/><ellipse cx="${bx}" cy="${by + 2}" rx="23" ry="25"/></g>
      ${strich(striche(3, 60, 100, 92, 56, 62, 8, weg), p.s, 1.300, .28)}${strich(striche(5, 50, 84, 70, 44, 44, 8, weg), p.h, 1.400, .45)}${strich(striche(6, 24, 140, 112, 18, 52, 9, weg), p.d, 1.400, .2)}${strich(striche(8, 46, mx, my, mrx, mry, 7, (x, y) => Math.atan2(y - my + 16, x - mx)), esel ? '#D9C3AE' : p.s, 1.200, .5)}
      <path d="M${katze ? '60 150Q110 172 160 120' : '74 168Q112 196 162 138'}" fill="none" stroke="${p.d}" stroke-width="12" opacity=".16"/></g>
    ${schopf}${nase}<path d="${mund}" fill="none" stroke="#5A3028" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="#F0808A" opacity=".32"><ellipse cx="${katze ? 56 : 62}" cy="${katze ? 122 : 117}" rx="11" ry="8"/><ellipse cx="${katze ? 150 : 147}" cy="${katze ? 121 : 114}" rx="9" ry="8"/></g>
    ${auge(ax, ay, -1, p, n, o.schlaf)}${auge(bx, by, 1, p, n, o.schlaf)}${haarSchnurr}${muetze}`;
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
  const aug = (x, y, kx, ky, s) => o.schlaf ? `<path d="M${x - kx} ${y + 3}q${kx} ${ky * .7} ${2 * kx} 0" fill="none" stroke="#2A1A14" stroke-width="3" stroke-linecap="round"/>`
    : `<ellipse cx="${x}" cy="${y}" rx="${kx + 3.500}" ry="${ky + 4}" fill="${p.b}" opacity=".55"/><g class="auge"><ellipse cx="${x}" cy="${y}" rx="${kx}" ry="${ky}" fill="#fff"/><ellipse cx="${x - kx * .14}" cy="${y + 1}" rx="${kx * .8}" ry="${ky * .84}" ${F.fill('i')}/><ellipse cx="${x - kx * .14}" cy="${y + 1}" rx="${kx * .48}" ry="${ky * .52}" fill="#170D0A"/><circle cx="${x - kx * .42}" cy="${y - ky * .38}" r="${kx * .3}" fill="#fff"/><circle cx="${x + kx * .25}" cy="${y + ky * .48}" r="${kx * .15}" fill="#fff" opacity=".9"/><path d="M${x - kx - 1} ${y - ky * .3}C${x - kx * .6} ${y - ky * 1.250} ${x + kx * .6} ${y - ky * 1.250} ${x + kx + 1} ${y - ky * .3}" fill="none" stroke="#2A1A14" stroke-width="3" stroke-linecap="round"/><path d="M${x + s * kx} ${y - ky * .45}l${s * 5}-4M${x + s * kx * .75} ${y - ky * .8}l${s * 4}-5" stroke="#2A1A14" stroke-width="2.200" stroke-linecap="round"/></g>`;
  const fleck = esel ? '' : `<path d="M100 30C122 26 142 44 136 72C130 88 112 90 102 78C92 64 88 44 100 30Z" fill="${p.m}" opacity=".85"/>`;
  const muetze = o.muetze ? `<path d="M82 36C80 4 120-22 164-4C152 4 146 18 142 40Z" ${F.fill('t')}/><circle cx="165" cy="-2" r="11" fill="#FFF8F2"/><path d="M78 30C98 16 126 18 144 34C151 41 147 53 138 50C122 38 100 36 84 47C75 50 71 37 78 30Z" fill="#FFF8F2"/><path d="M84 41q24-14 56 4" stroke="#DCCFCB" stroke-width="2.500" fill="none"/>` : '';
  return `<defs>${radial('b' + n, [[0, p.h], [.45, p.f], [.85, p.s], [1, p.d]], .34, .12, .95)}${radial('k' + n, [[0, p.h], [.5, p.f], [1, p.s]], .4, .2, .85)}${linear('f' + n, p.s, p.d)}${radial('r' + n, [[0, '#F9C4B8'], [1, '#C07A72']], .5, .8, .9)}${radial('m' + n, [[0, '#fff'], [.6, p.b], [1, p.b, 0]], .42, .4, .6)}${linear('i' + n, '#2E1A10', p.i, '#FFD98C')}${linear('n' + n, '#F2E2C4', '#C2A078', '#8F6F4C')}${radial('t' + n, [[0, '#F4748A'], [.6, '#D23F5B'], [1, '#96233C']])}<clipPath id="c${n}"><path d="${K}"/></clipPath><clipPath id="d${n}"><path d="${rumpf}"/></clipPath></defs>
    ${schwanz}${vorn(-17, -5, 1)}${hinten(-21, -5, 1)}${hinten(0, 0)}<path d="${rumpf}" ${F.fill('b')} ${rand}/><g clip-path="url(#d${n})"><ellipse cx="156" cy="190" rx="52" ry="17" fill="${p.b}" opacity=".6"/><path d="M196 122C184 142 186 164 198 180" stroke="${p.d}" stroke-width="10" fill="none" opacity=".14"/><path d="M140 122Q180 112 216 124" stroke="#fff" stroke-width="6" fill="none" opacity=".3" stroke-linecap="round"/>${esel ? `<path d="M160 112C158 130 160 144 164 154" stroke="${p.m}" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>` : `<path d="M172 108C200 104 212 130 198 146C178 154 160 134 172 108Z" fill="${p.m}" opacity=".85"/>`}</g>${vorn(0, 0)}
    <g class="kopf">${ohr(ohrF, 0)}<path d="${hals}" ${F.fill('b')}/><path d="M92 112C108 122 128 112 138 94L148 118C132 140 110 140 98 136Z" fill="${p.d}" opacity=".28"/><path d="M98 138C104 152 108 160 114 166C124 160 126 148 120 138Z" fill="${p.b}" opacity=".5"/>
      <path d="${K}" ${F.fill('k')} ${rand}/><g clip-path="url(#c${n})">${fleck}<ellipse cx="${esel ? 60 : 68}" cy="${esel ? 112 : 108}" rx="${esel ? 34 : 26}" ry="${esel ? 25 : 19}" transform="rotate(-28 62 110)" ${F.fill('m')}/><path d="M70 130C96 124 122 108 138 78" stroke="${p.d}" stroke-width="13" fill="none" opacity=".2"/><ellipse cx="90" cy="46" rx="17" ry="8" fill="#fff" opacity=".22" transform="rotate(-25 90 46)"/></g>
      ${horn}${maehne}${o.herz ? herz(92, 51, 1.800, '#E5607C') : ''}
      <g fill="${esel ? '#5A403A' : '#D9736F'}"><ellipse cx="${esel ? 59 : 66}" cy="${esel ? 105 : 101}" rx="4" ry="${esel ? 5.500 : 3.500}" transform="rotate(24 60 104)"/><ellipse cx="${esel ? 45 : 55}" cy="${esel ? 106 : 102}" rx="2.600" ry="${esel ? 4.500 : 3}" transform="rotate(14 46 106)"/></g>
      <path d="${esel ? 'M47 118C58 124 72 120 82 109' : 'M57 112C67 116 78 112 86 103'}" fill="none" stroke="#6A4238" stroke-width="2.800" stroke-linecap="round"/><ellipse cx="${esel ? 95 : 98}" cy="90" rx="10" ry="7" fill="#F0808A" opacity=".38"/>
      ${aug(72, 69, 7.500, 12, -1)}${aug(103, 69, 12, 14, 1)}${esel ? '' : `<path d="M84 116C82 128 86 138 92 144C97 136 100 124 98 110Z" ${F.fill('k')} ${rand}/>`}${ohr(ohrN, 1)}${muetze}</g>`;
}

function tier(art, fell, o = {}) {
  if (art !== 'katze') return `<svg viewBox="24 -55 232 302" aria-hidden="true"><ellipse cx="164" cy="234" rx="72" ry="11" fill="#1F3310" opacity=".3"/>${figur(art, fell, o)}</svg>`;
  const p = FELLE[fell], n = 'l' + ++lfd, katze = art === 'katze';
  const bein = (x, y, fern) => `<path d="M${x - 11} ${y}C${x - 9} ${y + 18} ${x - 8} ${y + 28} ${x - 9} ${y + 46}h19C${x + 9} ${y + 28} ${x + 12} ${y + 18} ${x + 13} ${y}Z" fill="url(#${fern ? 's' : 'e'}${n})"/>${katze
    ? `<ellipse cx="${x}" cy="${y + 48}" rx="13" ry="8.500" fill="${fern ? p.s : p.b}"/><path d="M${x - 4} ${y + 48}v6M${x + 3} ${y + 48}v6" stroke="${p.s}" stroke-width="1.600"/>`
    : `<path d="M${x - 10} ${y + 42}h21l3 13q-13 6-27 0Z" fill="${fern ? '#3A2820' : '#57402F'}"/><path d="M${x - 8} ${y + 44}l-2 9" stroke="#A58A70" stroke-width="2.500" stroke-linecap="round"/>`}`;
  const koerper = 'M72 172C68 150 98 144 130 148C166 146 188 164 188 190C188 215 166 226 138 226C104 228 78 218 74 196Z';
  const schwanz = katze ? `<path class="schwanz" d="M180 188C214 192 222 158 204 136" fill="none" stroke="url(#e${n})" stroke-width="15" stroke-linecap="round"/><path class="schwanz" d="M208 148q0-8-4-12" fill="none" stroke="${p.b}" stroke-width="13" stroke-linecap="round"/>`
    : art === 'ziege' ? `<path class="schwanz" d="M180 166C186 148 202 146 208 154C206 170 196 178 182 176Z" fill="url(#e${n})"/>`
    : `<g class="schwanz"><path d="M182 172C202 176 206 196 202 214" fill="none" stroke="${p.s}" stroke-width="8" stroke-linecap="round"/><path d="M196 208C190 224 194 238 203 246C211 236 214 222 208 208Z" fill="${p.m}"/></g>`;
  return `<svg viewBox="-10 -32 232 302" aria-hidden="true"><defs>${radial('e' + n, [[0, p.h], [.45, p.f], [1, p.s]], .35, .15, .95)}${linear('s' + n, p.s, p.d)}<clipPath id="c${n}"><path d="${koerper}"/></clipPath></defs>
    <ellipse cx="136" cy="258" rx="68" ry="10" fill="#2B2410" opacity=".28"/>${schwanz}${bein(120, 200, 1)}${bein(172, 199, 1)}<path d="${koerper}" fill="url(#e${n})"/>
    <g clip-path="url(#c${n})"><ellipse cx="128" cy="230" rx="50" ry="18" fill="${p.b}" opacity=".7"/>${art === 'ziege' ? `<path d="M140 144C166 150 176 176 160 192C142 194 130 168 140 144Z" fill="${p.m}" opacity=".85"/>` : katze ? `<g stroke="${p.m}" stroke-width="7" opacity=".7" stroke-linecap="round"><path d="M132 146q6 14 2 26M150 146q7 14 3 28M168 152q6 12 2 24"/></g>` : `<path d="M132 146C130 166 134 180 138 190" stroke="${p.m}" stroke-width="6" fill="none" opacity=".55" stroke-linecap="round"/>`}
      ${strich(striche(13, 50, 130, 188, 58, 38, 8, () => .9), p.s, 1.300, .28)}${strich(striche(14, 60, 128, 166, 54, 18, 9, () => .6), p.h, 1.400, .7)}<ellipse cx="104" cy="168" rx="46" ry="16" fill="${p.d}" opacity=".35"/></g>
    ${bein(94, 206)}${bein(152, 206)}<path d="M76 172C74 190 82 204 92 212C95 206 98 204 101 202C104 206 107 210 110 214C122 204 130 188 130 172Z" fill="${p.b}" opacity=".92"/>${strich(striche(15, 30, 103, 188, 18, 14, 10, () => 1.500), p.s, 1.300, .5)}
    <g class="kopf">${kopf(art, fell, o)}</g></svg>`;
}
const portrait = (art, fell, o) => art === 'katze' ? `<svg viewBox="-10 -34 222 222" aria-hidden="true">${kopf(art, fell, o)}</svg>` : `<svg viewBox="18 -34 168 168" aria-hidden="true">${figur(art, fell, o)}</svg>`;

function wiese(w, h, rosa) {
  const n = 'm' + ++lfd, y = h * .6;
  return `<defs>${linear('h' + n, ...(rosa ? ['#F58FA6', '#FFC9C6', '#FFF0DC'] : ['#4FB4E8', '#A9DDF2', '#FFF3D6']))}${linear('v' + n, '#B9D65A', '#7FB23A', '#5C9430')}${linear('u' + n, '#D3E28A', '#9CC55A')}</defs><path d="M0 0h${w}v${h}H0z" fill="url(#h${n})"/>
    <g fill="#fff" opacity=".9"><ellipse cx="${w * .16}" cy="${h * .28}" rx="${w * .12}" ry="${h * .07}"/><ellipse cx="${w * .24}" cy="${h * .22}" rx="${w * .08}" ry="${h * .08}"/><ellipse cx="${w * .86}" cy="${h * .2}" rx="${w * .12}" ry="${h * .06}"/><ellipse cx="${w * .8}" cy="${h * .15}" rx="${w * .07}" ry="${h * .07}"/></g>
    <path d="M0 ${y}Q${w * .25} ${y - h * .16} ${w * .55} ${y - h * .03}T${w} ${y - h * .08}V${h}H0z" fill="url(#u${n})"/><path d="M0 ${y + h * .12}Q${w * .4} ${y - h * .04} ${w} ${y + h * .1}V${h}H0z" fill="url(#v${n})"/>${strich(striche(21, 110, w / 2, h * .9, w * .54, h * .19, h * .04, () => -1.500), '#D9EC86', h * .008, .7)}${strich(striche(22, 80, w / 2, h * .92, w * .54, h * .17, h * .04, () => -1.600), '#3F7423', h * .008, .5)}`;
}
// Platzhalter für das spätere echte Foto
const foto = (art = 'esel', fell = 'grau') => `<svg viewBox="0 0 390 220" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Platzhalter für das Tierfoto">${wiese(390, 220)}<g fill="#fff"><circle cx="30" cy="184" r="4"/><circle cx="52" cy="200" r="5"/><circle cx="350" cy="190" r="5"/></g><g transform="translate(92 46) scale(1.180)">${figur(art, fell)}</g></svg>`;

const poly = (pts, farbe, rest = '') => `<path d="M${pts.map(p => p.map(r1).join(' ')).join('L')}Z" fill="${farbe}" ${rest}/>`;
function szene(deko, nacht, winter) {
  const c = winter ? { g: ['#F7FAFD', '#E3ECF4', '#CBDBE8'], t1: '#FFFFFF', t2: '#B4C8D8', l: ['#F4F9FB', '#BDD2D8', '#7F9DA4'], weg: '#E2D6CC', wr: '#BFAF A4'.replace(' ', ''), stroh: ['#FFFFFF', '#DCE6EF'], erde: '#CDBBAF' }
    : { g: ['#A9DC4E', '#74BE3A', '#4A9A31'], t1: '#CDEF78', t2: '#2F7D27', l: ['#A6E04C', '#45A836', '#17692F'], weg: '#E6C588', wr: '#B98C4E', stroh: ['#F2CF78', '#B9852F'], erde: '#8A5A34' };
  const n = 'z' + ++lfd;
  const baum = (x, y, k, seed, apfel) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="14" cy="2" rx="38" ry="9" fill="#23330F" opacity=".28"/><path d="M-9 2C-4-12-6-24-8-38h18C8-24 8-12 13 2Q2 7-9 2Z" fill="#7C5233"/><path d="M-4 0C-1-12-2-24-3-36" stroke="#B58456" stroke-width="3" fill="none"/>
    <g fill="url(#l${n})"><circle cx="-21" cy="-46" r="22"/><circle cx="24" cy="-48" r="22"/><circle cx="2" cy="-40" r="20"/><circle cx="1" cy="-72" r="27"/></g><path d="${tupfen(seed, 34, 8, -44, 34, 24, 3.600)}" fill="${c.l[2]}" opacity=".35"/><path d="${tupfen(seed + 1, 34, -8, -70, 28, 24, 3.600)}" fill="${winter ? '#fff' : '#DDF07E'}" opacity=".65"/>
    ${apfel && !winter ? [[-22, -42], [4, -50], [27, -46], [11, -78], [-13, -66], [-2, -30]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="6" fill="#D93A48"/><circle cx="${a - 2}" cy="${b - 2}" r="2" fill="#FFC1BE"/>`).join('') : ''}</g>`;
  const zaun = (x1, y1, x2, y2, m) => { let s = ''; const P = i => [x1 + (x2 - x1) * i / m, y1 + (y2 - y1) * i / m];
    for (const h of [12, 23]) { const a = P(0), b = P(m); s += `<path d="M${a[0]} ${a[1] - h}L${b[0]} ${b[1] - h}" stroke="#6E4525" stroke-width="7"/><path d="M${a[0]} ${a[1] - h - 1.500}L${b[0]} ${b[1] - h - 1.500}" stroke="#C08A52" stroke-width="3.500"/>`; }
    for (let i = 0; i <= m; i++) { const [x, y] = P(i); s += `<path d="M${r1(x - 5)} ${r1(y + 2)}v-32q5-6 10 0v32q-5 4-10 0z" fill="#875630"/><path d="M${r1(x - 3)} ${r1(y)}v-30" stroke="${winter ? '#fff' : '#D6A269'}" stroke-width="3" stroke-linecap="round"/>`; } return s; };
  const beet = (x, y, art) => { let s = poly([[x, y - 29], [x + 58, y], [x, y + 29], [x - 58, y]], '#5E3A1F', 'transform="translate(0 5)"') + poly([[x, y - 29], [x + 58, y], [x, y + 29], [x - 58, y]], c.erde);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const a = x + (j - i) * 13, b = y - 19.500 + (i + j) * 6.500;
      if (winter) s += `<ellipse cx="${a}" cy="${b}" rx="9" ry="4" fill="#fff"/>`;
      else if (art === 'korn') s += `<path d="M${a - 4} ${b + 2}q-3-12-5-20M${a} ${b + 2}v-24M${a + 4} ${b + 2}q3-12 5-20" stroke="#D59A25" stroke-width="2.500" fill="none"/><g fill="#FFD75E"><ellipse cx="${a - 9}" cy="${b - 20}" rx="3" ry="6"/><ellipse cx="${a}" cy="${b - 24}" rx="3" ry="6"/><ellipse cx="${a + 9}" cy="${b - 20}" rx="3" ry="6"/></g>`;
      else s += `<path d="M${a} ${b + 2}q-8-4-9-12 8 0 9 8 1-8 9-9-1 9-9 13z" fill="#4E9431"/><circle cx="${a}" cy="${b - 9}" r="5.500" fill="#E5607C"/><circle cx="${a - 1.500}" cy="${b - 10.500}" r="2.200" fill="#FFB9C6"/>`; } return s; };
  const blume = ([x, y, f]) => `<g transform="translate(${x} ${y})"><path d="M0 2q-1 8 0 13M0 11q-6-1-7-6M0 12q6-1 7-6" stroke="#3F7A26" stroke-width="2.500" fill="none"/><g fill="${f}">${[0, 72, 144, 216, 288].map(w => `<ellipse cy="-5.500" rx="3.800" ry="5.500" transform="rotate(${w})"/>`).join('')}</g><circle r="3.200" fill="#FFCF45"/></g>`;
  const fels = (x, y, w, h) => `<g transform="translate(${x} ${y})"><ellipse cx="${w * .1}" cy="${h * .46}" rx="${w * .56}" ry="${h * .2}" fill="#1F3310" opacity=".3"/><path d="M${-w * .5} ${h * .3}C${-w * .56} ${-h * .1} ${-w * .3} ${-h * .5} ${w * .02} ${-h * .5}C${w * .36} ${-h * .5} ${w * .54} ${-h * .05} ${w * .5} ${h * .3}Q0 ${h * .62} ${-w * .5} ${h * .3}Z" fill="url(#o${n})"/><path d="M${-w * .36} ${-h * .12}C${-w * .26} ${-h * .42} ${w * .2} ${-h * .46} ${w * .3} ${-h * .16}C${w * .12} ${-h * .02} ${-w * .18} ${h * .02} ${-w * .36} ${-h * .12}Z" fill="${winter ? '#fff' : '#F3E9D6'}" opacity="${winter ? .95 : .7}"/></g>`;
  const busch = (x, y, k, seed, f) => { const r = zufall(seed); return `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="6" cy="2" rx="36" ry="9" fill="#1F3310" opacity=".3"/><g fill="url(#l${n})"><circle cx="-20" cy="-12" r="16"/><circle cx="20" cy="-12" r="17"/><circle cx="0" cy="-24" r="20"/></g><path d="${tupfen(seed, 24, -4, -24, 26, 16, 3.400)}" fill="${winter ? '#fff' : '#CDF070'}" opacity=".6"/>${f ? [...Array(9)].map(() => { const a = -28 + r() * 56, b = -36 + r() * 32; return `<g transform="translate(${r1(a)} ${r1(b)})"><g fill="${f}"><circle cx="-4" cy="-1" r="4.500"/><circle cx="4" cy="-1" r="4.500"/><circle cy="-5" r="4.500"/><circle cx="-2.500" cy="4" r="4.500"/><circle cx="2.500" cy="4" r="4.500"/></g><circle r="2.400" fill="#FFE27A"/></g>`; }).join('') : ''}</g>`; };
  const laube = (x, y) => `<g transform="translate(${x} ${y})"><path d="M4 84L64 58L128 82L66 112Z" fill="#1F3310" opacity=".25"/><g transform="translate(62 92) scale(.8)">${ballen(0, 0)}</g>${[[66, 2, 56], [8, 26, 58], [120, 24, 58], [64, 50, 60]].map(([a, b, l]) => `<path d="M${a - 5} ${b}h11v${l}q-5 4-11 0z" fill="#8A4F28"/><path d="M${a - 2} ${b}v${l}" stroke="#D08A4E" stroke-width="3"/>`).join('')}<path d="M-4 24L66-6L132 20L64 54Z" fill="#8A3F1E"/><path d="M-4 19L66-11L132 15L64 49Z" fill="#D9713A"/><path d="M10 25L79-6M24 31L92-1M38 38L105 5M51 43L119 10" stroke="#A84C22" stroke-width="3"/><path d="M-2 18L66-10" stroke="#FFB27C" stroke-width="3"/>${winter ? '<path d="M-4 17L66-13L132 13L64 46Z" fill="#fff" opacity=".9"/>' : `<g transform="translate(98 34)">${busch(0, 0, .85, 411)}</g><g fill="#5B4BB5">${[[78, 46], [110, 44], [94, 54]].map(([a, b]) => `<circle cx="${a - 4}" cy="${b}" r="4"/><circle cx="${a + 4}" cy="${b}" r="4"/><circle cx="${a}" cy="${b + 6}" r="4"/><circle cx="${a}" cy="${b - 3}" r="4" fill="#8577E0"/>`).join('')}</g>`}</g>`;
  const steine = (cx, cy, rx, ry, m) => [...Array(m)].map((_, i) => { const a = i / m * 6.283; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, i]; }).sort((a, b) => a[1] - b[1]).map(([x, y, i]) => `<ellipse cx="${r1(x)}" cy="${r1(y + 2)}" rx="${9 + i % 3}" ry="${6 + i % 2}" fill="#7D766E"/><ellipse cx="${r1(x - 1)}" cy="${r1(y)}" rx="${8 + i % 3}" ry="${5 + i % 2}" fill="${i % 2 ? '#C9C0B4' : '#B5ABA0'}"/>`).join('');
  // Stall: vordere Ecke F, linke Wand w1, Giebelwand w2, Höhe h, Dachhöhe rh
  const X = 122, Y = 318, w1 = 96, w2 = 112, h = 62, rh = 72, A = [X + w2 / 2, Y - w2 / 4 - h - rh], B = [A[0] - w1, A[1] - w1 / 2], T = [X - 10, Y - h + 16], U = [T[0] - w1 - 4, T[1] - w1 / 2 - 2];
  const dachR = zufall(31); let halm1 = '', halm2 = '';
  for (let i = 0; i < 190; i++) { const u = dachR(), v = dachR() * .84, x = A[0] + (B[0] - A[0]) * u + (T[0] - A[0]) * v, y = A[1] + (B[1] - A[1]) * u + (T[1] - A[1]) * v, s = `M${r1(x)} ${r1(y)}l${r1((T[0] - A[0]) * .15)} ${r1((T[1] - A[1]) * .15)}`; if (i % 2) halm1 += s; else halm2 += s; }
  const stall = `<path d="M${X - w1} ${Y - w1 / 2}L${X} ${Y}l${w2} ${-w2 / 2}l34 14L${X + 16} ${Y + 18}Z" fill="#23330F" opacity=".28"/>
    <g transform="matrix(1 .5 0 1 ${X} ${Y})"><path d="M${-w1} 0v${-h}H0V0z" fill="#D9BC92"/><path d="M${-w1} 0v-20H0V0z" fill="#8F867C"/><g fill="#B3A99D"><rect x="-92" y="-18" width="22" height="8" rx="3"/><rect x="-66" y="-18" width="28" height="8" rx="3"/><rect x="-34" y="-18" width="30" height="8" rx="3"/><rect x="-82" y="-8" width="28" height="7" rx="3"/><rect x="-50" y="-8" width="24" height="7" rx="3"/><rect x="-22" y="-8" width="18" height="7" rx="3"/></g><path d="M-92-60V-20M-48-60v40M-5-60v40M-92-22H-4M-90-58l40 36" stroke="#6E4525" stroke-width="6"/></g>
    ${poly([[X, Y], [X + w2, Y - w2 / 2], [X + w2, Y - w2 / 2 - h], A, [X, Y - h]], '#F6E1BC')}
    <g transform="matrix(1 -.5 0 1 ${X} ${Y})"><path d="M0 0v-20h${w2}V0z" fill="#A89E93"/><g fill="#CFC6BA"><rect x="3" y="-18" width="16" height="8" rx="3"/><rect x="94" y="-18" width="15" height="8" rx="3"/><rect x="5" y="-8" width="13" height="7" rx="3"/><rect x="92" y="-8" width="17" height="7" rx="3"/></g>
      <g stroke="#7C4E2A" stroke-width="7" fill="none"><path d="M4 0v-60M108 0v-60M2-60h108M${w2 / 2}-60v-58M16-62L${w2 / 2}-98M96-62L${w2 / 2}-98"/></g><path d="M26 0v-38Q56-66 86-38V0z" fill="#5A341C"/><path d="M30 0v-36Q56-60 82-36V0z" fill="#A66B3A"/><path d="M43 0v-45M56 0v-50M69 0v-45" stroke="#7C4A25" stroke-width="2.500"/><path d="M32-12h48M32-34h48" stroke="#5A341C" stroke-width="4"/>${herz(56, -22, 2.200, '#F08CA0')}<circle cx="56" cy="-78" r="12" fill="#7C4E2A"/><circle cx="56" cy="-78" r="8.500" fill="${nacht ? '#FFD770' : '#5B3A2A'}"/><path d="M56-87v18M47-78h18" stroke="#7C4E2A" stroke-width="2.500"/></g>
    ${poly([[A[0] + 7, A[1] - 9], [X + w2 + 14, Y - w2 / 2 - h + 13], [X + w2 + 2, Y - w2 / 2 - h + 22], [A[0] - 2, A[1] + 12]], winter ? '#E3EBF2' : '#9C6C26')}
    <path d="M${A[0] + 6} ${A[1] - 10}Q${(A[0] + B[0]) / 2} ${(A[1] + B[1]) / 2 - 12} ${B[0] - 4} ${B[1] - 8}L${U[0]} ${U[1]}Q${(T[0] + U[0]) / 2} ${(T[1] + U[1]) / 2 + 9} ${T[0]} ${T[1]}Z" fill="url(#d${n})"/>${strich(halm2, winter ? '#C3D2DF' : '#8E6020', 1.800, .6)}${strich(halm1, winter ? '#fff' : '#FFE79E', 1.800, .75)}
    <path d="M${A[0] + 6} ${A[1] - 8}Q${(A[0] + B[0]) / 2} ${(A[1] + B[1]) / 2 - 10} ${B[0] - 2} ${B[1] - 6}" stroke="${winter ? '#fff' : '#D8A545'}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M${T[0]} ${T[1]}Q${(T[0] + U[0]) / 2} ${(T[1] + U[1]) / 2 + 9} ${U[0]} ${U[1]}" stroke="${winter ? '#B9CBDA' : '#7F5319'}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const fass = (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="6" cy="3" rx="18" ry="6" fill="#23330F" opacity=".28"/><path d="M-12-30Q-17-14-12 1Q0 7 12 1Q17-14 12-30Z" fill="url(#f${n})"/><path d="M-14-22Q0-16 14-22M-14-7Q0-1 14-7" stroke="#5C5650" stroke-width="3.500" fill="none"/><ellipse cy="-30" rx="12" ry="5" fill="#D6A269"/><ellipse cy="-30" rx="8.500" ry="3.200" fill="${winter ? '#E4EEF5' : '#6BB6CF'}"/></g>`;
  const ballen = (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="8" cy="3" rx="32" ry="8" fill="#23330F" opacity=".28"/>${poly([[-28, -12], [0, 2], [0, -20], [-28, -34]], '#C8922F')}${poly([[0, 2], [28, -12], [28, -34], [0, -20]], '#E3B04A')}${poly([[-28, -34], [0, -20], [28, -34], [0, -48]], '#FFDD7C')}${strich(striche(61, 30, 0, -34, 18, 8, 7, () => .5), '#C8922F', 1.500, .8)}${strich(striche(62, 24, 14, -16, 10, 10, 7, () => -.5), '#FFE79E', 1.500, .8)}<path d="M-14-5v-22L14-41M14-5v-22L-14-41" stroke="#B94F69" stroke-width="3" fill="none"/></g>`;
  return `<svg class="szene" viewBox="0 0 390 720" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><defs>${radial('r' + n, [[0, c.g[0]], [.5, c.g[1]], [1, c.g[2]]], .4, .3, .9)}${radial('l' + n, [[0, c.l[0]], [.6, c.l[1]], [1, c.l[2]]], .32, .25, .85)}${linear('d' + n, ...c.stroh)}<linearGradient id="f${n}"><stop stop-color="#C98F57"/><stop offset=".4" stop-color="#B0743F"/><stop offset="1" stop-color="#6E4323"/></linearGradient>${radial('p' + n, winter ? [[0, '#F4FBFF'], [1, '#B5D3E4']] : [[0, '#7DF0E6'], [.55, '#25C3CC'], [1, '#0E8FAA']])}${radial('o' + n, [[0, '#E9DCC6'], [.55, '#BBAA95'], [1, '#7A6C60']], .35, .2, .9)}</defs>
  <path d="M0 0h390v720H0z" fill="url(#r${n})"/><g fill="${c.g[0]}" opacity=".55"><ellipse cx="110" cy="440" rx="120" ry="44"/><ellipse cx="290" cy="540" rx="120" ry="46"/></g>
  <path d="M188 300C236 324 196 372 214 420S176 560 206 720" stroke="${c.wr}" stroke-width="54" fill="none" opacity=".6"/><path d="M188 298C236 322 196 370 214 418S176 558 206 720" stroke="${c.weg}" stroke-width="44" fill="none"/><path d="${tupfen(51, 34, 206, 470, 16, 190, 2.800)}" fill="${c.wr}" opacity=".5"/>
  ${strich(striche(71, 120, 195, 420, 260, 330, 8, () => -1.400), c.t2, 1.800, .4)}${strich(striche(72, 120, 195, 400, 260, 330, 8, () => -1.700), c.t1, 1.800, .7)}
  ${[[-4, 84, .9], [44, 70, 1], [96, 78, .85], [142, 66, .95], [196, 80, .9], [246, 68, 1], [298, 82, .9], [346, 70, 1], [392, 88, .95]].map(([x, y, k], i) => baum(x, y, k, 100 + i * 7)).join('')}
  ${beet(322, 150, 'korn')}${beet(322, 226, 'rose')}${stall}${fass(28, 300)}${fass(56, 312)}${ballen(262, 296)}${zaun(292, 272, 368, 310, 3)}
  ${[[212, 336], [196, 360], [208, 384], [224, 412], [204, 436], [190, 466], [206, 498], [186, 530]].map(([x, y]) => `<ellipse cx="${x}" cy="${y + 2}" rx="15" ry="7" fill="${c.wr}"/><ellipse cx="${x}" cy="${y}" rx="14" ry="6.500" fill="${winter ? '#F4F6F8' : '#F2E3C4'}"/>`).join('')}<ellipse cx="130" cy="486" rx="70" ry="26" fill="${c.weg}" opacity=".7"/>
  ${busch(386, 300, .9, 201, '#F58FB4')}${busch(16, 356, .8, 221, '#F58FB4')}${fels(372, 556, 54, 36)}${busch(340, 562, .8, 231, '#F58FB4')}${fels(246, 338, 30, 20)}
  ${deko.includes('laube') ? laube(2, 372) : ''}
  ${deko.includes('teich') ? `${fels(352, 356, 58, 42)}${fels(296, 362, 46, 34)}${fels(324, 344, 52, 40)}<path d="M254 412C250 388 284 378 312 382C344 374 394 384 396 414C396 444 356 456 322 452C286 456 258 440 254 412Z" fill="${winter ? '#A9BFCC' : '#3E7A2C'}"/><path d="M260 410C258 392 288 383 314 387C346 380 388 390 389 413C388 438 354 449 322 445C290 449 264 434 260 410Z" fill="url(#p${n})"/><path d="M312 346C322 342 332 344 336 350C334 366 336 380 340 394H306C310 378 312 362 312 346Z" fill="${winter ? '#E6F4FB' : '#8FEBF2'}"/><path d="M318 348v42M325 347v46M331 350v40" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/><ellipse cx="323" cy="395" rx="24" ry="6" fill="#fff" opacity=".75"/><path d="M280 414q12-6 24 0M338 428q14-6 28 0M290 432q8-4 16 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>${fels(262, 420, 34, 24)}${fels(300, 448, 40, 26)}${fels(384, 440, 40, 30)}${winter ? '' : '<ellipse cx="356" cy="414" rx="12" ry="5.500" fill="#3FA03A"/><circle cx="358" cy="409" r="5" fill="#F99BBB"/>'}` : ''}
  ${deko.includes('baum') ? baum(36, 560, 1.100, 300, 1) : ''}${deko.includes('blumen') ? [[78, 500, '#F0708C'], [94, 520, '#FFF6EE'], [74, 536, '#F9A13C'], [108, 540, '#B77BD8'], [300, 482, '#FFF6EE'], [326, 476, '#F0708C'], [346, 492, '#B77BD8'], [306, 506, '#F9A13C'], [328, 512, '#F0708C']].map(blume).join('') : ''}
  ${nacht ? `<path d="M0 0h390v720H0z" fill="#1B1B5A" opacity=".5"/><circle cx="178" cy="212" r="34" fill="#FFD770" opacity=".22"/><circle cx="178" cy="212" r="9" fill="#FFE08A"/><g class="gluehen" fill="#FFF2A0">${[[70, 420], [130, 380], [250, 372], [310, 350], [90, 520], [340, 500], [230, 470]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.600"/><circle cx="${x}" cy="${y}" r="7" opacity=".25"/>`).join('')}</g>` : ''}
  ${winter ? `<path class="schnee" d="${tupfen(81, 60, 195, 340, 260, 420, 2.600)}" fill="#fff"/>` : ''}</svg>`;
}

export { tier, portrait, foto, szene, herz };
