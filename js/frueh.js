// Läuft vor dem ersten Bild: setzt die zuletzt gewählte Farbwelt und Textgröße, damit nichts aufblitzt.
try {
  const m = JSON.parse(localStorage.getItem('farbe')), w = document.documentElement;
  if (m) {
    w.dataset.farbe = m.auto && matchMedia('(prefers-color-scheme: dark)').matches ? 'nacht' : m.farbe;
    for (const [k, v] of Object.entries({ ...m.ton?.[w.dataset.farbe], '--schrift': m.schrift ?? 1 })) w.style.setProperty(k, v);
  }
} catch { /* Standard ist Rosé */ }
