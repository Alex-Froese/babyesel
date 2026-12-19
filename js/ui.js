// Kleine Helfer für die Oberfläche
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
  teilen: st('<path d="M12 15V3M8 6.500L12 3l4 3.500M8 10H5v11h14V10h-3"/>'),
  home: st('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>'),
};

// Baut Elemente sicher: Texte landen immer als Text, nie als HTML.
export function el(tag, eigenschaften = {}, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(eigenschaften)) {
    if (k === 'html') e.innerHTML = v; // nur für feste, eigene Zeichnungen
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && k !== 'list') e[k] = v;
    else e.setAttribute(k, v);
  }
  e.append(...kinder.flat().filter(x => x != null));
  return e;
}

export function hinweis(text, knopf, dauer = 3000) {
  const kasten = el('div', {}, el('span', { textContent: text }));
  if (knopf) kasten.append(el('button', { textContent: knopf.text, onclick: () => { kasten.remove(); knopf.tu(); } }));
  document.querySelector('#hinweis').replaceChildren(kasten);
  if (dauer) setTimeout(() => kasten.remove(), dauer);
}

// Fragt nach und liefert den Wert des gedrückten Knopfs, bei Abbruch null.
// Ein Knopf mit „tu“ führt seine Aktion noch im Fingertipp aus (nötig fürs Teilen auf dem iPhone).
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
