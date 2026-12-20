// Kategorien, deutsches Wörterbuch, Mengen erkennen und Vorschläge. Reine Rechenfunktionen ohne Speicherzugriff.
// Neue Wörter einfach ergänzen. Häufiges steht vorn, es wird zuerst vorgeschlagen.

// Kennung, Name, Wörter
const DATEN = [
  ['obst', 'Obst & Gemüse', 'Äpfel|Bananen|Tomaten|Gurke|Paprika|Kartoffeln|Zwiebeln|Salat|Möhren|Karotten|Zitronen|Erdbeeren|Trauben|Weintrauben|Avocado|Knoblauch|Brokkoli|Champignons|Pilze|Zucchini|Orangen|Mandarinen|Clementinen|Birnen|Himbeeren|Blaubeeren|Heidelbeeren|Brombeeren|Johannisbeeren|Beeren|Kirschen|Pfirsiche|Nektarinen|Aprikosen|Pflaumen|Zwetschgen|Mango|Ananas|Kiwi|Melone|Wassermelone|Granatapfel|Limetten|Grapefruit|Feigen|Datteln|Kokosnuss|Papaya|Physalis|Rhabarber|Feldsalat|Rucola|Eisbergsalat|Kopfsalat|Römersalat|Spinat|Blumenkohl|Rosenkohl|Rotkohl|Weißkohl|Spitzkohl|Wirsing|Grünkohl|Kohlrabi|Kohl|Lauch|Porree|Lauchzwiebeln|Frühlingszwiebeln|Schalotten|Sellerie|Fenchel|Spargel|Aubergine|Kürbis|Hokkaido|Süßkartoffeln|Radieschen|Rettich|Rote Bete|Ingwer|Chili|Peperoni|Artischocke|Zuckerschoten|Maiskolben|Suppengrün|Pak Choi|Chicorée|Mangold|Petersilie|Schnittlauch|Basilikum|Dill|Minze|Koriander|Rosmarin|Thymian|Kresse|Sprossen|Kräuter|Obst|Gemüse'],
  ['brot', 'Brot & Backwaren', 'Brot|Brötchen|Toast|Toastbrot|Baguette|Laugenbrezeln|Brezeln|Croissants|Vollkornbrot|Körnerbrot|Roggenbrot|Weißbrot|Fladenbrot|Knäckebrot|Schwarzbrot|Ciabatta|Aufbackbrötchen|Burgerbrötchen|Hot-Dog-Brötchen|Laugenstangen|Semmeln|Schrippen|Wraps|Tortillas|Bagels|Kuchen|Torte|Muffins|Berliner|Donuts|Hefezopf|Stollen|Rosinenbrötchen|Milchbrötchen|Zwieback|Tortenboden|Naan|Pita'],
  ['kuehl', 'Kühlregal', 'Milch|Butter|Eier|Ei|Käse|Joghurt|Quark|Sahne|Frischkäse|Mozzarella|Schmand|Crème fraîche|Margarine|Hafermilch|Mandelmilch|Sojamilch|Buttermilch|Kondensmilch|H-Milch|Feta|Hirtenkäse|Parmesan|Gouda|Emmentaler|Camembert|Brie|Cheddar|Edamer|Reibekäse|Geriebener Käse|Scheibenkäse|Käsescheiben|Schafskäse|Ziegenkäse|Hüttenkäse|Körniger Frischkäse|Mascarpone|Ricotta|Halloumi|Raclettekäse|Grillkäse|Schlagsahne|Saure Sahne|Kochsahne|Kräuterbutter|Skyr|Pudding|Grießpudding|Milchreis|Fruchtzwerge|Kefir|Ayran|Tofu|Hummus|Tzatziki|Frische Nudeln|Tortellini|Gnocchi|Maultaschen|Pizzateig|Blätterteig|Flammkuchenteig|Teig|Hefe|Kartoffelsalat|Nudelsalat|Fleischsalat|Antipasti|Aufstrich'],
  ['fleisch', 'Fleisch & Fisch', 'Hähnchen|Hähnchenbrust|Hackfleisch|Rinderhack|Gehacktes|Wurst|Aufschnitt|Schinken|Salami|Würstchen|Bratwurst|Speck|Bacon|Schinkenwürfel|Putenbrust|Pute|Schnitzel|Steak|Rindersteak|Rindfleisch|Rind|Schweinefleisch|Schwein|Gulasch|Filet|Kotelett|Braten|Rouladen|Leberwurst|Mettwurst|Teewurst|Fleischwurst|Leberkäse|Wiener|Cabanossi|Mett|Frikadellen|Hähnchenschenkel|Chicken Wings|Geflügel|Ente|Gans|Lamm|Fleisch|Lachs|Räucherlachs|Fisch|Forelle|Garnelen|Krabben|Matjes|Hering|Kabeljau|Seelachs|Thunfischsteak|Muscheln'],
  ['tk', 'Tiefkühl', 'Pizza|Tiefkühlpizza|Pommes|Eis|Fischstäbchen|Speiseeis|Eiscreme|Magnum|Vanilleeis|Erdbeereis|Himbeereis|Wassereis|TK-Gemüse|TK-Beeren|TK-Spinat|Rahmspinat|Blattspinat|Buttergemüse|Kroketten|Rösti|Kartoffelpuffer|Wedges|Nuggets|Chicken Nuggets|Frühlingsrollen|Schlemmerfilet|Eiswürfel|Backfisch|Tiefkühlgemüse|Tiefkühlkräuter'],
  ['vorrat', 'Vorrat', 'Nudeln|Reis|Mehl|Zucker|Salz|Pfeffer|Öl|Olivenöl|Spaghetti|Haferflocken|Müsli|Cornflakes|Marmelade|Honig|Nutella|Tomatenmark|Passierte Tomaten|Gehackte Tomaten|Dosentomaten|Ketchup|Mayo|Mayonnaise|Senf|Essig|Brühe|Gemüsebrühe|Mais|Kidneybohnen|Bohnen|Kichererbsen|Linsen|Erbsen|Thunfisch|Penne|Fusilli|Lasagneplatten|Couscous|Bulgur|Quinoa|Risottoreis|Basmatireis|Sonnenblumenöl|Rapsöl|Kokosöl|Balsamico|Sojasoße|Soße|Sauce|Pesto|Tomatensoße|Currypaste|Kokosmilch|Sauerkraut|Gewürzgurken|Saure Gurken|Essiggurken|Oliven|Kapern|Suppe|Tütensuppe|Backpulver|Vanillezucker|Puderzucker|Brauner Zucker|Speisestärke|Stärke|Trockenhefe|Natron|Puddingpulver|Grieß|Paniermehl|Semmelbrösel|Gelatine|Kuvertüre|Backkakao|Mandeln|Gemahlene Mandeln|Rosinen|Sesam|Chiasamen|Leinsamen|Kerne|Pinienkerne|Sonnenblumenkerne|Paprikapulver|Curry|Zimt|Oregano|Muskatnuss|Gewürze|Kräutersalz|Erdnussbutter|Erdnussmus|Schokocreme|Sirup|Ahornsirup|Agavendicksaft|Süßstoff|Kartoffelpüree|Knödel|Klöße|Apfelmus|Konserven|Röstzwiebeln|Croutons|Fertiggericht|Ravioli|Babybrei|Gläschen'],
  ['getraenke', 'Getränke', 'Wasser|Mineralwasser|Sprudel|Stilles Wasser|Kaffee|Kaffeebohnen|Kaffeepads|Kaffeekapseln|Espresso|Cappuccino|Tee|Teebeutel|Kamillentee|Pfefferminztee|Saft|Apfelsaft|Orangensaft|Multivitaminsaft|Traubensaft|Tomatensaft|Zitronensaft|Cola|Cola Zero|Fanta|Sprite|Limo|Limonade|Eistee|Apfelschorle|Schorle|Bier|Alkoholfreies Bier|Radler|Wein|Rotwein|Weißwein|Roséwein|Sekt|Prosecco|Aperol|Glühwein|Punsch|Kakao|Energydrink|Red Bull|Smoothie|Tonic|Ginger Ale|Gin|Wodka|Rum|Likör|Whisky|Malzbier|7 Up'],
  ['suess', 'Süßes & Snacks', 'Schokolade|Chips|Gummibärchen|Kekse|Haribo|Nüsse|Schoko|Bonbons|Erdnüsse|Cashews|Salzstangen|Popcorn|Cracker|Pralinen|Schokoriegel|Müsliriegel|Riegel|Kinderriegel|Kinder Country|Duplo|Hanuta|Snickers|Twix|Mars|KitKat|Milka|Toffifee|Raffaello|Überraschungseier|Schokobons|Waffeln|Butterkekse|Oreo|Lebkuchen|Plätzchen|Spekulatius|Marzipan|Nougat|Lakritz|Marshmallows|Kaugummi|Lutscher|Studentenfutter|Pistazien|Walnüsse|Haselnüsse|Nachos|Tortillachips|Flips|Erdnussflips|Reiswaffeln|Adventskalender|Süßigkeiten|Snacks'],
  ['drogerie', 'Drogerie', 'Shampoo|Duschgel|Zahnpasta|Deo|Taschentücher|Seife|Handseife|Spülung|Haarspülung|Haarkur|Haarspray|Haargel|Zahnbürste|Zahnseide|Mundwasser|Mundspülung|Wattepads|Wattestäbchen|Watte|Tampons|Binden|Slipeinlagen|Rasierer|Rasierklingen|Rasierschaum|Rasiergel|Rasierwasser|Creme|Handcreme|Gesichtscreme|Sonnencreme|Bodylotion|Lotion|Body Butter|Mascara|Make-up|Puder|Concealer|Lippenstift|Lippenpflege|Labello|Nagellack|Nagellackentferner|Nagelfeile|Abschminktücher|Mizellenwasser|Serum|Gesichtsmaske|Parfüm|Badesalz|Badeschaum|Haarfarbe|Haargummis|Haarklammern|Pflaster|Schmerztabletten|Tabletten|Ibuprofen|Vitamine|Magnesium|Nasenspray|Hustensaft|Hustenbonbons|Windeln|Feuchttücher|Feuchtes Toilettenpapier|Babyöl|Babypuder|Kondome|Desinfektionsmittel|Kontaktlinsenflüssigkeit'],
  ['haushalt', 'Haushalt', 'Klopapier|Toilettenpapier|Küchenrolle|Küchentücher|Spülmittel|Waschmittel|Weichspüler|Müllbeutel|Müllsäcke|Spülmaschinentabs|Spültabs|Spülmaschinensalz|Klarspüler|Schwämme|Alufolie|Frischhaltefolie|Backpapier|Gefrierbeutel|Zip-Beutel|Servietten|Putzmittel|Badreiniger|Glasreiniger|WC-Reiniger|Reiniger|Entkalker|Allzweckreiniger|Waschpulver|Fleckenentferner|Putzlappen|Lappen|Putztücher|Handschuhe|Batterien|Glühbirnen|Kerzen|Teelichter|Streichhölzer|Feuerzeug|Kaffeefilter|Strohhalme|Pappteller|Geschenkpapier|Geschenkband|Klebeband|Tesafilm|Briefmarken|Stifte|Blumen|Blumenerde|Dünger|Katzenfutter|Katzenstreu|Hundefutter|Leckerli|Vogelfutter|Futter|Grillkohle|Anzünder|Staubsaugerbeutel|Duftkerze|Raumduft|Wäscheklammern'],
  ['sonstiges', 'Sonstiges', ''],
];
export const KATEGORIEN = DATEN.map(([id, name]) => ({ id, name }));
// Kategorien in ihrer eigenen Reihenfolge. saetze: Inhalt des Speichers „categories“
export function sortiert(saetze) {
  const rang = new Map(saetze.filter(s => s.art === 'kategorie').map(s => [s.id.slice(4), s.rang]));
  const name = new Map(saetze.filter(s => s.art === 'kategorie' && s.name).map(s => [s.id.slice(4), s.name]));
  return KATEGORIEN.map((k, i) => ({ id: k.id, name: name.get(k.id) ?? k.name, rang: rang.get(k.id) ?? i })).sort((a, b) => a.rang - b.rang);
}
export const istKategorie = id => DATEN.some(d => d[0] === id);

// Gleiche Schreibweise für Vergleiche: klein, ä wird ae, Satzzeichen weg
export const normal = t => t.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
// Einzahl und Mehrzahl angleichen: „Äpfel“ und „Apfel“, „Gurke“ und „Gurken“
const stamm = w => { const s = w.replace(/([aou])e/g, '$1'), k = s.replace(/(en|er|e|n|s)$/, ''); return k.length >= 3 ? k : s; };

let buch = null;
function schlageAuf() {
  return buch ??= DATEN.flatMap(([kat, , w]) => w ? w.split('|').map((text, rang) => { const n = normal(text); return { text, n, s: n.split(' ').map(stamm).join(' '), kat, rang }; }) : []);
}

// Findet die passende Kategorie. gelernt: Map von normal(Text) zu Kategorie, das geht immer vor.
export function ordneZu(text, gelernt = new Map()) {
  const n = normal(text);
  if (!n) return 'sonstiges';
  if (gelernt.has(n)) return gelernt.get(n);
  const alle = schlageAuf(), staemme = n.split(' ').map(stamm), ganz = staemme.join(' ');
  const genau = alle.find(w => w.n === n) ?? alle.find(w => w.s === ganz);
  if (genau) return genau.kat;
  if (/^(tk|tiefkuehl|tiefgefroren|gefroren)/.test(n)) return 'tk';
  let bestes = 0, kat = 'sonstiges';
  for (const w of alle) {
    let punkte = 0;
    if (w.s.includes(' ')) { if (` ${ganz} `.includes(` ${w.s} `)) punkte = 2000 + w.s.length; }
    else n.split(' ').forEach((wort, i) => {
      // Bei zusammengesetzten Wörtern zählt das Ende: „Erdbeermarmelade“ ist Marmelade
      const p = wort === w.n ? 1000 : staemme[i] === w.s ? 900
        : (w.n.length >= 3 && wort.endsWith(w.n)) || (w.s.length >= 4 && staemme[i].endsWith(w.s)) ? 500 + w.n.length
        : w.s.length >= 4 && wort.startsWith(w.n) || w.s.length >= 4 && staemme[i].startsWith(w.s) ? 100 + w.n.length : 0;
      if (p) punkte = Math.max(punkte, p - i * .1); // bei Gleichstand zählt das erste Wort: 
    });
    if (punkte && w.kat === 'obst') punkte -= 50; // „Paprika Chips“ sind Chips
    if (punkte > bestes) { bestes = punkte; kat = w.kat; }
  }
  return kat;
}

const ZAHL = '(?:\\d+(?:[.,/-]\\d+)?|[½¼¾])';
const EINHEIT = '(?:kg|g|gramm|kilo|ml|cl|l|liter|stück|stk|packung|packungen|pack|päckchen|pck|pkg|dose|dosen|flasche|flaschen|glas|gläser|becher|beutel|bund|kasten|kästen|kiste|kisten|tüte|tüten|tafel|tafeln|scheibe|scheiben|rolle|rollen|netz|tube|tuben|karton|schale|schalen|kopf)';
const VORN = new RegExp(`^(${ZAHL})\\s*(${EINHEIT})\\.?\\s+(.{2,})$`, 'i'), HINTEN = new RegExp(`^(.{2,}?)[\\s,]+(${ZAHL})\\s*(${EINHEIT})\\.?$`, 'i');
const MAL_VORN = /^(\d{1,3})\s*[x×]\s*(\D.+)$/i, MAL_HINTEN = /^(.{2,}?)[\s,]+(\d{1,3})\s*[x×]$/i, NUR_ZAHL = /^(\d{1,2})\s+(\p{L}.+)$/u;
const NUR_EINHEIT = new RegExp(`^${EINHEIT}$`, 'i'), KEINE_MENGE = /^(7 up|3 wetter|5 minuten)/i;

// „2 Milch“, „2x Milch“, „500g Mehl“ oder „Mehl 500 g“ in Menge und Text trennen
export function zerlege(roh) {
  const t = roh.trim().replace(/\s+/g, ' ');
  let m;
  if (KEINE_MENGE.test(t)) return { menge: '', text: t };
  if (m = t.match(VORN)) return { menge: `${m[1]} ${m[2]}`, text: m[3] };
  if (m = t.match(HINTEN)) return { menge: `${m[2]} ${m[3]}`, text: m[1] };
  if (m = t.match(MAL_VORN)) return { menge: `${m[1]}×`, text: m[2].trim() };
  if (m = t.match(MAL_HINTEN)) return { menge: `${m[2]}×`, text: m[1] };
  if ((m = t.match(NUR_ZAHL)) && !NUR_EINHEIT.test(m[2])) return { menge: `${m[1]}×`, text: m[2] };
  return { menge: '', text: t };
}

// Vorschläge zum Anfang eines Wortes. Erst, was sie schon gekauft hat, dann das Wörterbuch.
// gekauft: [{ text, anzahl }], drauf: Set von normal(Text), was schon auf der Liste steht
export function schlageVor(anfang, gekauft, drauf, hoechstens = 8) {
  const a = normal(anfang), gesehen = new Set(drauf), raus = [];
  const nimm = liste => { for (const w of liste) { const n = normal(w.text); if (raus.length < hoechstens && !gesehen.has(n)) { gesehen.add(n); raus.push(w.text); } } };
  const oft = [...gekauft].sort((x, y) => y.anzahl - x.anzahl || y.updatedAt - x.updatedAt);
  if (!a) { nimm(oft.filter(w => w.anzahl > 1)); return raus; }
  const passt = w => { const n = w.n ?? normal(w.text); return n !== a && n.startsWith(a); }, mitte = w => (w.n ?? normal(w.text)).includes(' ' + a);
  const nachRang = (x, y) => x.rang - y.rang;
  nimm(oft.filter(passt)); nimm(schlageAuf().filter(passt).sort(nachRang));
  nimm(oft.filter(mitte)); nimm(schlageAuf().filter(mitte).sort(nachRang));
  return raus;
}
