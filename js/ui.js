// Kleine Helfer für die Oberfläche
export const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const st = d => `<svg class="st" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const ICON = {
  einkauf: st('<path d="M5 8h14l1 12H4zM9 8V7a3 3 0 0 1 6 0v1"/>'),
  wuensche: st('<path d="M12 20C2 13 4 5 8.500 5 10.500 5 12 7 12 8c0-1 1.500-3 3.500-3C20 5 22 13 12 20z"/>'),
  hof: st('<path d="M3 11l4-6h10l4 6v9H3zM9 20v-7h6v7M9 13l6 7M15 13l-6 7"/>'),
  tresor: st('<path d="M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3"/>'),
  rad: st('<circle cx="12" cy="12" r="3.200"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M5.600 18.400l2.200-2.200M16.200 7.800l2.200-2.200"/>'),
  plus: st('<path d="M12 5v14M5 12h14"/>'),
  haken: st('<path d="M5 13l4 4L19 7"/>'),
  zurueck: st('<path d="M15 5l-7 7 7 7"/>'),
  brief: st('<path d="M3 6h18v13H3zM3 7l9 7 9-7"/>'),
  vor: st('<path d="M9 5l7 7-7 7"/>'),
  teilen: st('<path d="M12 15V3M8 6.500L12 3l4 3.500M8 10H5v11h14V10h-3"/>'),
  mehr: st('<path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="3.500"/>'),
  muell: st('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>'),
  kamera: st('<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.500" r="3.500"/>'),
  auf: st('<path d="M6 9l6 6 6-6"/>'),
  griff: st('<path d="M5 9h14M5 15h14"/>'),
  minus: st('<path d="M5 12h14"/>'),
  raus: st('<path d="M9 5H5v14h14v-4M13 4h7v7M20 4l-9 9"/>'),
  geschenk: st('<path d="M4 12h16v8H4zM3 8h18v4H3zM12 8v12M12 8C8 8 7 3 9.500 3 11.500 3 12 6 12 8c0-2 .5-5 2.500-5C17 3 16 8 12 8z"/>'),
  home: st('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>'),
};

export const herzchen = voll => `<svg class="herzchen${voll ? ' voll' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20C2 13 4 5 8.500 5 10.500 5 12 7 12 8c0-1 1.500-3 3.500-3C20 5 22 13 12 20z"/></svg>`;

// Baut Elemente sicher: Texte landen immer als Text, nie als HTML.
export function el(tag, eigenschaften = {}, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(eigenschaften)) {
    if (k === 'html') e.innerHTML = v; // nur für feste, eigene Zeichnungen
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && k !== 'list') e[k] = v;
    else e.setAttribute(k, v);
  }
  e.append(...kinder.flat().filter(x => x != null && x !== false));
  return e;
}

// Ein offenes Blatt liegt über allem anderen. Der Hinweis zieht deshalb hinein und rechtzeitig wieder heraus.
const tafel = document.querySelector('#hinweis');
document.addEventListener('close', e => { if (e.target.contains(tafel)) document.body.append(tafel); }, true);

export function hinweis(text, knopf, dauer = 3000) {
  const wirt = [...document.querySelectorAll('dialog[open]')].at(-1) ?? document.body;
  if (tafel.parentElement !== wirt) wirt.append(tafel);
  const kasten = el('div', {}, el('span', { textContent: text }));
  if (knopf) kasten.append(el('button', { textContent: knopf.text, onclick: () => { kasten.remove(); knopf.tu(); } }));
  tafel.replaceChildren(kasten);
  if (dauer) setTimeout(() => kasten.remove(), dauer);
}

// Blatt, das von unten hereinkommt. Es schließt über „Fertig“ oder einen Tipp daneben.
export function blatt(titel, inhalt, danach) {
  let zu = false; // danach läuft genau einmal, auch wenn der Tresor das Schließen selbst meldet
  const d = el('dialog', { className: 'blatt', ariaLabel: titel, onclose: () => { if (zu) return; zu = true; d.remove(); danach?.(); }, onclick: e => { if (e.target === d) d.close(); } },
    el('div', {}, el('header', {}, el('h2', { textContent: titel }), el('button', { textContent: 'Fertig', autofocus: true, onclick: () => d.close() })), inhalt));
  document.body.append(d);
  d.showModal();
  return d;
}

// Fragt nach und liefert den Wert des gedrückten Knopfs, bei Abbruch null.
// Ein Knopf mit „tu“ führt seine Aktion noch im Fingertipp aus (nötig fürs Teilen).
export function frage(titel, text, knoepfe) {
  return new Promise(fertig => {
    let antwort = null;
    const d = el('dialog', { onclose: () => { d.remove(); fertig(antwort); } },
      el('h2', { textContent: titel }), el('p', { textContent: text }),
      el('div', { className: 'knoepfe' }, knoepfe.map(k => el('button', {
        className: 'knopf ' + (k.art || ''), textContent: k.text,
        onclick: () => { antwort = k.wert ?? null; k.tu?.(); d.close(); },
      }))));
    document.body.append(d);
    d.showModal();
  });
}
