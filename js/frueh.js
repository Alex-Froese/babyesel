// Läuft vor dem ersten Bild: setzt die zuletzt gewählte Farbwelt, damit nichts aufblitzt.
try {
  const m = JSON.parse(localStorage.getItem('farbe'));
  if (m) document.documentElement.dataset.farbe = m.auto && matchMedia('(prefers-color-scheme: dark)').matches ? 'nacht' : m.farbe;
} catch { /* Standard ist Rosé */ }
