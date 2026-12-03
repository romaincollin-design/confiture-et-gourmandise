/* Plaquette d'impression des kits (étiquettes A5, étapes, pot avec languette).
 *
 * Génère docs/impression/*.html (sources modifiables) et *.pdf (prêts à imprimer).
 * Prérequis (hors app, rien n'est ajouté à package.json) :
 *   npm i --no-save qrcode            (playwright est déjà présent dans l'environnement)
 * Lancer :  NODE_PATH=$(npm root) node scripts/impression-kits.cjs
 *
 * Charte reprise de app/boutique-ui.js : palette C, polices Pacifico + Raleway,
 * pictogrammes Illu / ING_SVG lus directement dans le fichier (pas de copie).
 */
const fs = require("fs");
const path = require("path");
const QRCode = require("qrcode");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "docs", "impression");
const SITE = "https://confiture-et-gourmandise.vercel.app/";
const SITE_COURT = "confiture-et-gourmandise.vercel.app";
const TEL = "06 13 54 52 24";

// Mesures du pot (à ajuster à ton bocal : tour du bocal, hauteur de l'étiquette, languette)
const POT = { largeur: 190, hauteur: 58, langW: 24, langH: 30 };

const C = { cream: "#EFE7D5", paper: "#FBF6EA", ink: "#241F17", soft: "#8C8068", jam: "#7A2B33", caramel: "#B5722B" };

/* ------------------------- pictogrammes : lus dans boutique-ui.js ------------------------- */
const SRC = fs.readFileSync(path.join(ROOT, "app", "boutique-ui.js"), "utf8");
const ING = JSON.parse(SRC.match(/^const ING_SVG = (\{.*\});$/m)[1]);
const HL = "rgba(255,255,255,.30)";
const LEAF = '<path d="M23 8 Q21 3 16 4 Q18 9 23 10 Z" fill="#6f8f3a"/>';
function illu(k, col, s = 46) {
  const m = SRC.match(new RegExp('if \\(k === "' + k + '"\\) return wrap\\(<>([\\s\\S]*?)</>\\);'));
  if (!m) throw new Error("Illu introuvable : " + k);
  let b = m[1];
  if (k === "orange") b = b.replace(/\{\[0, 1, 2, 3, 4, 5\][\s\S]*?\/>\)\}/, [0, 1, 2, 3, 4, 5].map((i) => `<line x1="23" y1="26" x2="${23 + 12 * Math.cos((i * 60 - 90) * Math.PI / 180)}" y2="${26 + 12 * Math.sin((i * 60 - 90) * Math.PI / 180)}"/>`).join(""));
  if (k === "mure") b = b.replace(/\{\[\[18, 18\][\s\S]*?\/>\)\}/, [[18, 18], [24, 16], [30, 18], [15, 24], [21, 23], [27, 23], [33, 24], [19, 30], [25, 31], [31, 30]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${i % 2 ? "#7B1FA2" : col}"/>`).join(""));
  b = b.replace(/\{leaf\}/g, LEAF).replace(/\{hl\}/g, '"' + HL + '"')
    .replace(/(fill|stroke)=\{col\}/g, `$1="${col}"`).replace(/(fill|stroke)=\{hl\}/g, `$1="${HL}"`)
    .replace(/strokeWidth/g, "stroke-width").replace(/strokeLinecap/g, "stroke-linecap").replace(/strokeLinejoin/g, "stroke-linejoin")
    .replace(/<g\s*>\{?/g, "<g>").replace(/<\/?>/g, "");
  if (/\{|\}/.test(b)) throw new Error("JSX restant dans " + k);
  return `<svg width="${s}" height="${s}" viewBox="0 0 46 46" style="display:block">${b}</svg>`;
}
const ing = (k, s = 34) => ING[k].replace(/width="34" height="34"/, `width="${s}" height="${s}"`);
const jar = (body, lid = "#123a52", s = 46) => `<svg width="${s}" height="${s}" viewBox="0 0 46 46" style="display:block"><rect x="13" y="6" width="20" height="5" rx="2" fill="${lid}"/><path d="M12 11 h22 v24 q0 5 -5 5 h-12 q-5 0 -5 -5 z" fill="${body}"/><path d="M15 12 h3 v26 h-1.4 q-1.6 0 -1.6 -2 z" fill="rgba(255,255,255,.22)"/><rect x="12" y="17" width="22" height="16" rx="1.5" fill="#f6efdd"/><rect x="14.6" y="21.5" width="16.8" height="2.5" rx="1" fill="${lid}"/><rect x="16.4" y="25.6" width="13.2" height="1.5" rx=".75" fill="#c65a35"/><rect x="17.4" y="28.6" width="11.2" height="1" rx=".5" fill="${lid}" opacity=".6"/></svg>`;
const crackers = (s = 46) => `<svg width="${s}" height="${s}" viewBox="0 0 46 46" style="display:block"><g transform="rotate(-10 23 23)"><rect x="8" y="12" width="21" height="21" rx="3" fill="#E0AE55"/><rect x="10" y="14" width="17" height="17" rx="2" fill="#E9CE94"/><g fill="#B98A3E"><circle cx="14" cy="18" r="1"/><circle cx="19" cy="22" r="1"/><circle cx="23" cy="17" r="1"/><circle cx="15" cy="26" r="1"/><circle cx="23" cy="27" r="1"/></g></g><g transform="rotate(14 32 28)"><rect x="22" y="19" width="19" height="19" rx="3" fill="#D79B45"/><rect x="24" y="21" width="15" height="15" rx="2" fill="#E6C27F"/><g fill="#B98A3E"><circle cx="28" cy="25" r="1"/><circle cx="34" cy="28" r="1"/><circle cx="29" cy="32" r="1"/></g></g></svg>`;
const orangettes = (s = 46) => `<svg width="${s}" height="${s}" viewBox="0 0 46 46" style="display:block"><g stroke-linecap="round" fill="none"><path d="M12 36 Q10 22 20 11" stroke="#4A2A18" stroke-width="6"/><path d="M12 36 Q11.4 31 12.6 26" stroke="#E07A1F" stroke-width="6"/><path d="M26 38 Q24 24 33 14" stroke="#4A2A18" stroke-width="6"/><path d="M26 38 Q25.4 33 26.6 28" stroke="#E07A1F" stroke-width="6"/><path d="M15 33 Q13.6 24 18.5 15" stroke="rgba(255,255,255,.25)" stroke-width="1.6"/></g></svg>`;

// pictogrammes lucide (traits) utilisés dans les pastilles de durée
const LU = {
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" x2="8.12" y1="4" y2="15.88"/><line x1="14.47" x2="20" y1="14.48" y2="20"/><line x1="8.12" x2="12" y1="8.12" y2="12"/>',
};
const lu = (k, s = 5, col = "currentColor") => `<svg width="${s}mm" height="${s}mm" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block">${LU[k]}</svg>`;

/* ------------------------------------ QR code ------------------------------------ */
let QR = "";
async function initQR() {
  const svg = await QRCode.toString(SITE, { type: "svg", margin: 0, errorCorrectionLevel: "Q", color: { dark: C.ink, light: "#0000" } });
  QR = svg.replace(/<svg /, '<svg style="display:block;width:100%;height:100%" ');
}
const qrTile = (mm, bg = "#fff") => `<div class="qr" style="width:${mm}mm;height:${mm}mm;background:${bg};padding:${(mm * 0.07).toFixed(1)}mm;border-radius:2.5mm">${QR}</div>`;

/* ------------------------------------ données des kits ------------------------------------ */
const KITS = {
  pissa: {
    qte: "1 kit", nom: "La Pissaladière", pre: "Le kit à faire soi-même", accent: C.jam, hero: () => illu("pissa", "#E0AE55", 290),
    contenu: [["Pot d'oignons<br>confits 300&nbsp;g", illu("oignon", "#C08A5A", 44)], ["Farine", ing("farine", 44)], ["Huile d'olive", ing("huile", 44)], ["Anchois", ing("anchois", 44)], ["Olives", ing("olive", 44)], ["Thym", ing("thym", 44)]],
  },
  apero: {
    qte: "1 kit", nom: "Apéro Provence", pre: "Le kit pour trinquer", accent: "#4F6A2A", hero: () => `<div style="position:relative;width:76mm;height:46mm">
      <div style="position:absolute;left:1mm;top:12mm">${jar("#7a6a45", "#4F6A2A", 125)}</div>
      <div style="position:absolute;left:21mm;top:2mm">${jar("#3f4a22", "#4F6A2A", 150)}</div>
      <div style="position:absolute;left:43mm;top:12mm">${crackers(125)}</div></div>`,
    contenu: [["Crackers", crackers(44)], ["Anchoïade", jar("#7a6a45", "#4F6A2A", 44)], ["Tapenade", jar("#3f4a22", "#4F6A2A", 44)], ["Confit d'oignon", illu("oignon", "#C08A5A", 44)]],
    idees: [["Crackers", "Croquants, pour tartiner ou tremper."], ["Anchoïade", "Sur un cracker ou avec des légumes crus."], ["Tapenade", "Sur un cracker ou sur du pain grillé."], ["Confit d'oignon", "Avec un fromage de chèvre, ou sur un toast."]],
  },
  gourmandise: {
    qte: "1 kit", nom: "Gourmandise", pre: "Le kit des gourmands", accent: "#8A4A1C", hero: () => `<div style="position:relative;width:76mm;height:46mm">
      <div style="position:absolute;left:0;top:14mm">${illu("loaf", "#8A5320", 125)}</div>
      <div style="position:absolute;left:19mm;top:2mm">${illu("caramel", "#9A5E1F", 155)}</div>
      <div style="position:absolute;left:44mm;top:14mm">${illu("orange", "#E07A1F", 125)}</div></div>`,
    contenu: [["Caramels", illu("caramel", "#9A5E1F", 40)], ["Pain d'épices", illu("loaf", "#8A5320", 40)], ["Orangettes", orangettes(40)], ["Confiture", illu("mure", "#5B2150", 40)], ["Crème de caramel", jar("#B5722B", "#8A4A1C", 40)]],
    idees: [["Caramels", "À croquer sans modération."], ["Pain d'épices", "En tranches, avec la confiture ou du beurre."], ["Orangettes", "Avec le café, en fin de repas."], ["Confiture", "Sur le pain d'épices, une tartine ou un yaourt."], ["Crème de caramel", "Sur un yaourt, une crêpe, ou à la cuillère."]],
  },
};

/* ------------------------------------ feuille de style ------------------------------------ */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Pacifico&family=Raleway:wght@400;500;600;700;800&display=swap');
@page { size: 148mm 210mm; margin: 0 }
@page paysage { size: 210mm 148mm; margin: 0 }
* { box-sizing: border-box; margin: 0; padding: 0 }
html, body { background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact }
body { font-family: 'Raleway', system-ui, sans-serif; color: ${C.ink}; font-variant-numeric: lining-nums tabular-nums }
.page { width: 148mm; height: 210mm; position: relative; overflow: hidden; break-after: page; background: ${C.paper} }
.page.paysage { page: paysage; width: 210mm; height: 148mm }
.page:last-child { break-after: auto }
.abs { position: absolute }
.script { font-family: 'Pacifico', cursive; font-weight: 400 }
.cap { text-transform: uppercase; letter-spacing: .16em; font-weight: 700 }
.center { text-align: center }
.frame { position: absolute; inset: 5mm; border: 1.1mm solid var(--a); border-radius: 5mm }
.frame2 { position: absolute; inset: 7.6mm; border: .35mm dashed ${C.caramel}; border-radius: 3.4mm }
.mono { width: 15mm; height: 15mm; border-radius: 50%; background: var(--a); color: #fff; display: flex; align-items: center; justify-content: center; font-family: 'Pacifico', cursive; font-size: 4.1mm; line-height: 1; white-space: nowrap; padding-top: .6mm }
.chip { display: flex; flex-direction: column; align-items: center; gap: 1.2mm }
.chip b { font-size: 2.9mm; line-height: 1.15; font-weight: 700; text-align: center }
.pastille { display: inline-flex; align-items: center; gap: 1.4mm; white-space: nowrap; background: #fff; border: .3mm solid ${C.caramel}55; border-radius: 99mm; padding: 1.4mm 2.8mm; font-size: 2.8mm; font-weight: 700 }
.band { position: absolute; left: 0; right: 0; background: var(--a); color: #fff }
.ligne { display: flex; flex-direction: column; font-size: 2.4mm; white-space: nowrap; font-weight: 600; color: #fff }
.ligne i { display: block; border-bottom: .3mm solid rgba(255,255,255,.8); height: 5mm }
.guide { font-size: 3.1mm; line-height: 1.4 }
.coupe { stroke: #8a8a8a; stroke-width: .25; fill: none }
`;

/* ------------------------------------ pages ------------------------------------ */
// Bloc « étiquette de lot » : mêmes champs et mêmes mots que l'étiquette du bac de l'appli
// (ticketHTML : Lot, Fabriqué le, À consommer avant le, À conserver à, Quantité), agrandis et à remplir.
const ligneLot = (lib, valeur = "", gras = true) => `<div style="display:flex;align-items:flex-end;gap:2mm;padding:.5mm 0;border-bottom:.2mm solid #ddd6c6"><span style="font-size:2.9mm;white-space:nowrap">${lib}</span><i style="flex:1;border-bottom:.25mm solid ${C.ink};height:4.4mm"></i>${valeur ? `<b style="font-size:3mm;white-space:nowrap">${valeur}</b>` : ""}</div>`;
const blocLot = (qte) => `<div style="display:grid;grid-template-columns:34mm 1fr;column-gap:3mm">
    <div style="border:.5mm solid ${C.ink};border-radius:2mm;padding:2.4mm 3mm;display:flex;flex-direction:column;justify-content:space-between;background:#fff">
      <div class="cap" style="font-size:2.4mm;color:#6b6355;letter-spacing:.09em">Lot</div>
      <i style="display:block;border-bottom:.3mm solid ${C.ink};height:9mm"></i>
    </div>
    <div style="border:.5mm solid ${C.ink};border-radius:2mm;padding:1.4mm 3mm;background:#fff">
      ${ligneLot("Fabriqué le")}${ligneLot("À consommer avant le")}${ligneLot("À conserver à", "°C")}${ligneLot("Quantité", qte)}
    </div>
  </div>`;

const dessus = (K) => {
  const n = K.contenu.length;
  const taille = n === 6 ? 11.5 : n === 5 ? 12.5 : 13.5;
  return `<section class="page" style="--a:${K.accent}">
  <div class="frame"></div><div class="frame2"></div>
  <div class="abs center" style="top:10.5mm;left:0;right:0">
    <div style="display:flex;align-items:center;justify-content:center;gap:3mm">
      <div class="mono" style="width:11mm;height:11mm;font-size:3.2mm">C&nbsp;&amp;&nbsp;G</div>
      <div class="script" style="font-size:8mm;color:var(--a);line-height:1.2">Comme Avant</div>
    </div>
    <div class="cap" style="font-size:2.2mm;color:${C.soft};margin-top:1mm">Confitures, gourmandises &amp; produits locaux</div>
  </div>
  <div class="abs" style="left:27mm;top:30mm;width:94mm;height:52mm;display:flex;align-items:center;justify-content:center">
    <div class="abs" style="left:21mm;top:0;width:52mm;height:52mm;border-radius:50%;background:${C.cream};border:.5mm dashed ${C.caramel}"></div>
    <div style="position:relative;display:flex;align-items:center;justify-content:center;transform:scale(.8)">${K.hero()}</div>
  </div>
  <div class="abs center" style="left:0;right:0;top:84mm">
    <div class="script" style="font-size:${K.nom.length > 14 ? 11 : 12.5}mm;line-height:1.15;color:var(--a)">${K.nom}</div>
    <div style="margin-top:1.2mm"><span class="cap" style="display:inline-block;background:var(--a);color:#fff;font-size:2.6mm;padding:1.4mm 4mm;border-radius:99mm">${K.pre}</span></div>
  </div>
  <div class="abs" style="left:13mm;right:13mm;top:112mm;display:grid;grid-template-columns:repeat(${n},1fr);column-gap:1.4mm;align-items:start">
    ${K.contenu.map(([l, svg]) => `<div class="chip" style="gap:.8mm"><div style="width:${taille}mm;height:${taille}mm;display:flex;align-items:center;justify-content:center;background:#fff;border:.3mm solid ${C.caramel}40;border-radius:50%">${svg.replace(/width="\d+"( height="\d+")/, `width="${taille - 3}mm"$1`).replace(/height="\d+"/, `height="${taille - 3}mm"`)}</div><b style="font-size:2.4mm">${l}</b></div>`).join("")}
  </div>
  <div class="abs" style="left:11mm;right:11mm;top:138mm">${blocLot(K.qte)}</div>
  <div class="band" style="bottom:5mm;left:5mm;right:5mm;height:27mm;border-radius:0 0 3.6mm 3.6mm;display:flex;align-items:center;gap:4mm;padding:0 6mm">
    ${qrTile(21)}
    <div style="flex:1;min-width:0;white-space:nowrap">
      <div class="script" style="font-size:5.4mm;line-height:1.2">Scanne-moi</div>
      <div style="font-size:2.9mm;font-weight:600;line-height:1.3">Recettes, produits &amp; commandes</div>
      <div style="font-size:2.6mm;font-weight:800;margin-top:.6mm">${SITE_COURT}</div>
      <div style="font-size:2.8mm;font-weight:600">${TEL}</div>
    </div>
  </div>
</section>`;
};

const etapes = [
  ["Allume le four", "Préchauffe à 200 °C (th. 6-7). Sors une plaque et du papier cuisson."],
  ["Prépare la pâte", "Dans un saladier, mélange la farine, une cuillère à soupe d'huile d'olive, une pincée de sel et environ 10 cl d'eau tiède. Pétris 5 minutes."],
  ["Laisse reposer", "Couvre d'un linge propre et attends 30 minutes."],
  ["Étale", "Étale la pâte en rectangle fin sur le papier cuisson, puis pique-la à la fourchette."],
  ["Garnis", "Étale tout le pot d'oignons confits. Pose les anchois en croisillons, une olive dans chaque losange, puis parsème de thym."],
  ["Cuis et déguste", "Enfourne 20 à 25 minutes, jusqu'à ce que les bords soient dorés. Se déguste tiède ou froide, avec un filet d'huile d'olive."],
];
const interieurPissa = () => {
  const K = KITS.pissa;
  return `<section class="page" style="--a:${K.accent}">
  <div class="frame"></div><div class="frame2"></div>
  <div class="abs" style="left:15mm;right:15mm;top:12mm;display:flex;align-items:center;gap:4mm">
    <div style="flex:0 0 22mm;height:22mm;background:${C.cream};border-radius:50%;display:flex;align-items:center;justify-content:center">${illu("pissa", "#E0AE55", 64).replace(/width="64" height="64"/, 'width="17mm" height="17mm"')}</div>
    <div>
      <div class="cap" style="font-size:2.3mm;color:${C.soft}">Comme Avant · La Pissaladière</div>
      <div class="script" style="font-size:8.6mm;line-height:1.2;color:var(--a)">Les étapes de la préparation</div>
    </div>
  </div>
  <div class="abs" style="left:15mm;right:15mm;top:38mm;display:flex;gap:2.4mm;justify-content:center;flex-wrap:nowrap">
    <span class="pastille">${lu("flame", 4.4, K.accent)}Four 200&nbsp;°C</span>
    <span class="pastille">${lu("clock", 4.4, K.accent)}15&nbsp;min + 30&nbsp;min de repos</span>
    <span class="pastille">${lu("clock", 4.4, K.accent)}Cuisson 20-25&nbsp;min</span>
  </div>
  <div class="abs" style="left:14mm;right:14mm;top:52mm;display:grid;grid-template-rows:repeat(6,1fr);height:112mm;row-gap:1.4mm">
    ${etapes.map(([t, d], i) => `<div style="display:grid;grid-template-columns:11mm 1fr;column-gap:3.4mm;align-items:start;padding:1.6mm 0;border-bottom:${i < 5 ? `.3mm dashed ${C.caramel}66` : "none"}">
      <div style="width:10mm;height:10mm;border-radius:50%;background:var(--a);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:4.6mm">${i + 1}</div>
      <div><div style="font-weight:800;font-size:3.9mm;color:var(--a);line-height:1.2">${t}</div><div style="font-size:3.2mm;line-height:1.38;margin-top:.6mm">${d}</div></div></div>`).join("")}
  </div>
  <div class="abs" style="left:14mm;right:14mm;top:166mm;font-size:2.9mm;color:${C.soft};font-weight:600;line-height:1.35">À prévoir chez toi : de l'eau, une pincée de sel, un saladier et une plaque de four.</div>
  <div class="band" style="bottom:5mm;left:5mm;right:5mm;height:27mm;border-radius:0 0 3.6mm 3.6mm;display:flex;align-items:center;gap:5mm;padding:0 8mm">
    ${qrTile(19)}
    <div class="script" style="font-size:6.6mm;line-height:1.2;flex:1;white-space:nowrap">Bon appétit&nbsp;!</div>
    <div style="text-align:right;font-size:2.6mm;font-weight:700;line-height:1.4;white-space:nowrap">${SITE_COURT}<br><span style="font-weight:600;opacity:.95">${TEL}</span></div>
  </div>
</section>`;
};

const interieurIdees = (K) => {
  const n = K.idees.length, h = n === 5 ? 21 : 26;
  return `<section class="page" style="--a:${K.accent}">
  <div class="frame"></div><div class="frame2"></div>
  <div class="abs center" style="top:12mm;left:0;right:0">
    <div class="cap" style="font-size:2.3mm;color:${C.soft}">Comme Avant · ${K.nom}</div>
    <div class="script" style="font-size:9.4mm;line-height:1.25;color:var(--a);margin-top:1mm">Dans la boîte</div>
    <div style="font-size:3.3mm;font-weight:600;color:${C.soft};margin-top:.6mm">Quelques idées pour les déguster</div>
  </div>
  <div class="abs" style="left:15mm;right:15mm;top:46mm">
    ${K.idees.map(([t, d], i) => `<div style="display:grid;grid-template-columns:18mm 1fr;column-gap:4mm;align-items:center;height:${h}mm;border-bottom:${i < n - 1 ? `.3mm dashed ${C.caramel}66` : "none"}">
      <div style="width:17mm;height:17mm;border-radius:50%;background:#fff;border:.3mm solid ${C.caramel}40;display:flex;align-items:center;justify-content:center">${K.contenu[i][1].replace(/width="\d+"/, 'width="12mm"').replace(/height="\d+"/, 'height="12mm"')}</div>
      <div><div style="font-weight:800;font-size:4.3mm;color:var(--a)">${t}</div><div style="font-size:3.4mm;line-height:1.35;margin-top:.8mm">${d}</div></div></div>`).join("")}
  </div>
  <div class="band" style="bottom:5mm;left:5mm;right:5mm;height:27mm;border-radius:0 0 3.6mm 3.6mm;display:flex;align-items:center;gap:5mm;padding:0 8mm">
    ${qrTile(19)}
    <div class="script" style="font-size:6.2mm;line-height:1.2;flex:1;white-space:nowrap">Bonne dégustation&nbsp;!</div>
    <div style="text-align:right;font-size:2.6mm;font-weight:700;line-height:1.4;white-space:nowrap">${SITE_COURT}<br><span style="font-weight:600;opacity:.95">${TEL}</span></div>
  </div>
</section>`;
};

// Étiquette de pot avec languette (champs de l'étiquette de lot de l'appli) : A5 paysage. Le dessin est en mm (viewBox = mm).
const potLabel = () => {
  const K = KITS.pissa, a = K.accent;
  const { largeur: W, hauteur: H, langW, langH } = POT;
  const x0 = (210 - W) / 2, yTab = 10, yBody = yTab + langH;
  const cx = x0 + W / 2, tx = cx - langW / 2;
  const p1 = x0 + W * 0.30, p2 = x0 + W * 0.70; // séparations des trois faces
  const contour = `M${x0} ${yBody} H${tx} V${yTab} H${tx + langW} V${yBody} H${x0 + W} V${yBody + H} H${x0} Z`;
  return `<section class="page paysage" style="--a:${a}">
  <svg class="abs" style="left:0;top:0" width="210mm" height="148mm" viewBox="0 0 210 148">
    <defs><clipPath id="cp"><path d="${contour}"/></clipPath></defs>
    <path d="${contour}" fill="${C.paper}" stroke="none"/>
    <g clip-path="url(#cp)">
      <rect x="${tx}" y="${yTab}" width="${langW}" height="${langH + 1}" fill="${a}"/>
      <rect x="${x0}" y="${yBody}" width="${W}" height="${H}" fill="${C.paper}"/>
      <rect x="${x0 + 1.4}" y="${yBody + 1.4}" width="${W - 2.8}" height="${H - 2.8}" rx="2.4" fill="none" stroke="${a}" stroke-width=".7"/>
    </g>
  </svg>
  <!-- face avant -->
  <div class="abs center" style="left:${p1}mm;width:${p2 - p1}mm;top:${yBody}mm;height:${H}mm;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2mm 3mm">
    <div style="display:flex;align-items:center;gap:2.4mm">
      <div class="mono" style="width:9mm;height:9mm;font-size:2.5mm">C&nbsp;&amp;&nbsp;G</div>
      <div class="script" style="font-size:5.6mm;color:var(--a);line-height:1.2">Comme Avant</div>
    </div>
    <div style="margin:1.4mm 0 .6mm;display:flex;align-items:center;justify-content:center;width:100%;gap:2mm">
      <div style="flex:0 0 15mm;height:15mm;border-radius:50%;background:${C.cream};display:flex;align-items:center;justify-content:center">${illu("oignon", "#C08A5A", 46).replace(/width="46" height="46"/, 'width="12mm" height="12mm"')}</div>
      <div class="script" style="font-size:6.1mm;line-height:1.15;color:${C.ink};text-align:left">Pissaladière<br>de ma mère</div>
    </div>
    <div class="cap" style="font-size:2.3mm;color:var(--a);margin-top:.6mm">Oignons confits · 300 g</div>
    <div style="font-size:2.2mm;color:${C.soft};font-weight:600;margin-top:.8mm">Des goûts et des saveurs d'antan</div>
  </div>
  <!-- face gauche : champs de l'étiquette de lot de l'appli (Lot, fabriqué le, DLC, conservation, quantité) -->
  <div class="abs" style="left:${x0 + 4}mm;width:${p1 - x0 - 8}mm;top:${yBody}mm;height:${H}mm;display:flex;flex-direction:column;justify-content:center;font-size:2.6mm">
    <div style="border:.4mm solid ${C.ink};border-radius:1.6mm;padding:1.2mm 2mm;background:#fff;margin-bottom:1.4mm;display:flex;align-items:flex-end;gap:2mm"><span class="cap" style="font-size:2.1mm;color:#6b6355;letter-spacing:.09em">Lot</span><i style="flex:1;border-bottom:.3mm solid ${C.ink};height:5mm"></i></div>
    <div style="border:.4mm solid ${C.ink};border-radius:1.6mm;padding:.6mm 2mm;background:#fff">
      ${[["Fabriqué le", ""], ["À consommer avant le", ""], ["À conserver à", "°C"], ["Quantité", "300 g"]].map(([l, v]) => `<div style="display:flex;align-items:flex-end;gap:1.4mm;padding:.3mm 0;border-bottom:.15mm solid #ddd6c6"><span style="white-space:nowrap;font-size:2.35mm">${l}</span><i style="flex:1;border-bottom:.2mm solid ${C.ink};height:3.5mm"></i>${v ? `<b style="font-size:2.4mm">${v}</b>` : ""}</div>`).join("")}
    </div>
  </div>
  <!-- face droite : QR -->
  <div class="abs center" style="left:${p2 + 4}mm;width:${x0 + W - p2 - 8}mm;top:${yBody}mm;height:${H}mm;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.4mm">
    ${qrTile(23, "#fff")}
    <div class="script" style="font-size:3.8mm;color:var(--a);line-height:1.1">Scanne-moi</div>
    <div style="font-size:2.3mm;font-weight:700;line-height:1.3">${SITE_COURT}<br>${TEL}</div>
  </div>
  <!-- languette -->
  <div class="abs center" style="left:${tx}mm;width:${langW}mm;top:${yTab}mm;height:${langH}mm;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:2.6mm 1mm 2.4mm">
    <div class="script" style="font-size:3.9mm;line-height:1.15">Comme<br>Avant</div>
    <div class="cap" style="font-size:1.8mm;letter-spacing:.12em;line-height:1.4;opacity:.92">Pastille<br>de l'opercule</div>
  </div>
  <!-- traits de découpe et de pli -->
  <svg class="abs" style="left:0;top:0;pointer-events:none" width="210mm" height="148mm" viewBox="0 0 210 148">
    <path d="${contour}" class="coupe" stroke-dasharray="1.2 .8"/>
    <line x1="${tx - 1.5}" y1="${yBody}" x2="${tx + langW + 1.5}" y2="${yBody}" stroke="#fff" stroke-width=".4" stroke-dasharray="1 .9"/>
    <line x1="${p1}" y1="${yBody + 3}" x2="${p1}" y2="${yBody + H - 3}" stroke="${C.caramel}" stroke-width=".25" stroke-dasharray=".7 1" opacity=".6"/>
    <line x1="${p2}" y1="${yBody + 3}" x2="${p2}" y2="${yBody + H - 3}" stroke="${C.caramel}" stroke-width=".25" stroke-dasharray=".7 1" opacity=".6"/>
  </svg>
  <div class="abs" style="left:${tx + langW + 3}mm;top:${yTab + 4}mm;font-size:2.7mm;color:${C.soft};font-weight:600;line-height:1.35">Découpe suivant le trait gris pointillé.<br>Plie la languette sur le trait blanc.</div>
  <!-- mode d'emploi -->
  <div class="abs" style="left:${x0}mm;width:${W}mm;top:${yBody + H + 9}mm;display:grid;grid-template-columns:repeat(3,1fr);column-gap:6mm">
    ${[["Colle l'étiquette", `Fais le tour du bocal (${W / 10} cm). Le bord droit recouvre le bord gauche de quelques millimètres.`], ["Rabats la languette", `Elle passe par-dessus le bord du couvercle (${langH} mm de long).`], ["Scelle sur la pastille", "Colle le bout de la languette sur la pastille de l'opercule : le pot est fermé, et on voit s'il a été ouvert."]].map(([t, d], i) => `<div style="display:grid;grid-template-columns:8mm 1fr;column-gap:2.4mm"><div style="width:7.4mm;height:7.4mm;border-radius:50%;background:var(--a);color:#fff;font-weight:800;font-size:3.6mm;display:flex;align-items:center;justify-content:center">${i + 1}</div><div><div style="font-weight:800;font-size:3.1mm;color:var(--a)">${t}</div><div style="font-size:2.7mm;line-height:1.35;margin-top:.5mm">${d}</div></div></div>`).join("")}
  </div>
  <div class="abs" style="left:${x0}mm;width:${W}mm;bottom:4mm;font-size:2.4mm;color:${C.soft};font-weight:600;display:flex;justify-content:space-between"><span>Étiquette pot · ${W} × ${H} mm + languette ${langW} × ${langH} mm</span><span>Mesure ton bocal avant le tirage en série</span></div>
</section>`;
};

const couverture = () => `<section class="page" style="--a:${C.jam}">
  <div class="frame"></div><div class="frame2"></div>
  <div class="abs center" style="top:13mm;left:0;right:0">
    <div class="mono" style="margin:0 auto 3mm">C&nbsp;&amp;&nbsp;G</div>
    <div class="script" style="font-size:9.6mm;color:var(--a);line-height:1.2">Plaquette d'impression</div>
    <div class="cap" style="font-size:2.4mm;color:${C.soft};margin-top:2.6mm">Comme Avant · Kits · Étiquettes A5</div>
  </div>
  <div class="abs" style="left:14mm;right:14mm;top:54mm">
    <table style="width:100%;border-collapse:collapse;font-size:3.2mm">
      <tr style="color:var(--a);font-weight:800;font-size:2.7mm;text-transform:uppercase;letter-spacing:.1em"><td style="padding:1.4mm 0;width:11mm">Page</td><td>Pièce</td><td style="width:44mm">Où ça se colle</td></tr>
      ${[["2", "Pissaladière · dessus de boîte", "Couvercle"], ["3", "Pissaladière · étapes", "Intérieur de la boîte"], ["4", "Pissaladière · étiquette de pot + languette", "Pot d'oignons (A5 paysage)"], ["5", "Apéro Provence · dessus de boîte", "Couvercle"], ["6", "Apéro Provence · dans la boîte", "Intérieur de la boîte"], ["7", "Gourmandise · dessus de boîte", "Couvercle"], ["8", "Gourmandise · dans la boîte", "Intérieur de la boîte"]].map(([p, t, o]) => `<tr style="border-top:.3mm dashed ${C.caramel}66"><td style="padding:1.7mm 0;font-weight:800">${p}</td><td style="font-weight:700">${t}</td><td style="color:${C.soft}">${o}</td></tr>`).join("")}
    </table>
  </div>
  <div class="abs guide" style="left:14mm;right:14mm;top:112mm">
    <div style="font-weight:800;color:var(--a);font-size:3.6mm;margin-bottom:1.4mm">Pour imprimer</div>
    <div style="display:grid;grid-template-columns:5mm 1fr;row-gap:1.3mm">
      <b>1.</b><span>Papier <b>autocollant A5</b> (ou A4 coupé en deux). Imprime à <b>100 % / taille réelle</b>, jamais « ajuster à la page ».</span>
      <b>2.</b><span>Une imprimante de bureau laisse 3 à 5 mm de blanc sur les bords : les dessins sont prévus pour (cadre à 5 mm).</span>
      <b>3.</b><span>Fais un essai sur papier ordinaire, puis scanne le QR code avec ton téléphone avant le tirage en série.</span>
      <b>4.</b><span>Les cadres portent la couleur du kit : bordeaux, vert olive, caramel.</span>
    </div>
  </div>
  <div class="abs" style="left:14mm;right:14mm;top:158mm;background:#fff;border:.3mm solid ${C.caramel}66;border-radius:3mm;padding:3mm 4mm;font-size:2.9mm;line-height:1.4">
    <div style="font-weight:800;color:var(--a);font-size:3.3mm;margin-bottom:.8mm">À valider avant le tirage</div>
    Composition de chaque kit, recette (quantité d'eau, temps de repos et de cuisson). Les cases Lot, Fabriqué le, À consommer avant le, À conserver à et Quantité reprennent l'étiquette de lot de l'appli : elles se remplissent à la main. Ingrédients et allergènes à ajouter si besoin.
  </div>
  <div class="abs center cap" style="bottom:11mm;left:0;right:0;font-size:2.4mm;color:${C.soft}">Page guide · ne pas imprimer sur autocollant</div>
</section>`;

/* ------------------------------------ assemblage ------------------------------------ */
const doc = (titre, pages) => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${titre}</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>${CSS}</style></head><body>${pages.join("\n")}</body></html>`;

(async () => {
  await initQR();
  fs.mkdirSync(OUT, { recursive: true });
  const sets = {
    "kit-pissaladiere": ["Kit Pissaladière · impression A5", [dessus(KITS.pissa), interieurPissa(), potLabel()]],
    "kit-apero-provence": ["Kit Apéro Provence · impression A5", [dessus(KITS.apero), interieurIdees(KITS.apero)]],
    "kit-gourmandise": ["Kit Gourmandise · impression A5", [dessus(KITS.gourmandise), interieurIdees(KITS.gourmandise)]],
  };
  sets["plaquette-complete"] = ["Plaquette d'impression · Comme Avant", [couverture(), ...sets["kit-pissaladiere"][1], ...sets["kit-apero-provence"][1], ...sets["kit-gourmandise"][1]]];
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const [nom, [titre, pages]] of Object.entries(sets)) {
    const f = path.join(OUT, nom + ".html");
    fs.writeFileSync(f, doc(titre, pages));
    await page.goto("file://" + f, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: path.join(OUT, nom + ".pdf"), preferCSSPageSize: true, printBackground: true });
    console.log("ok", nom);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
