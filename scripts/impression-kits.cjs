/* Plaquette d'impression des kits Comme Avant, d'après l'étiquette « La Pissaladière de Ma' »
 * (etiquettes-ma-recto-verso-08-08-26.pdf : 70 x 42,3 mm, 3 x 7 par A4, Anton / Fraunces / Work Sans / DejaVu,
 * bleu nuit #123a52, crème #f6efdd, ocre #c65a35, jaune #f4b32c). Mesures relevées dans le PDF d'origine (en points).
 *
 * Sortie : docs/impression/*.html (sources) et *.pdf (prêts à imprimer, pages A5).
 * Prérequis hors app : npm i --no-save qrcode (playwright est déjà présent).
 * Lancer : NODE_PATH=$(npm root) node scripts/impression-kits.cjs
 */
const fs = require("fs");
const path = require("path");
const QRCode = require("qrcode");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "docs", "impression");
const SITE = "https://confiture-et-gourmandise.vercel.app/";
const FAB = ""; // date de fabrication imprimée (ex. "08/08/26") ; vide = à remplir à la main

// Couleurs et dimensions de l'étiquette d'origine
const K = { navy: "#123a52", cream: "#f6efdd", ochre: "#c65a35", yellow: "#f4b32c", brun: "#6d6252", ink: "#241a18" };
const LW = 198.4252, LH = 119.9055; // étiquette en points (70 x 42,3 mm)
const MM = 72 / 25.4;
// Languette (pot) : largeur, longueur, bout jaune qui se colle sur la pastille de l'opercule (mm)
const TAB = { w: 16, h: 20, bout: 10 };

/* ---------------------------------- QR ---------------------------------- */
let QR = "";
async function initQR() {
  QR = (await QRCode.toString(SITE, { type: "svg", margin: 1, errorCorrectionLevel: "Q", color: { dark: K.navy, light: K.cream } }))
    .replace(/<svg /, '<svg style="display:block;width:100%;height:100%" ');
}

/* ------------------------------ RECTO (SVG) ------------------------------
 * Reproduction du recto : bandeau « FAIT MAISON », titre Anton, ligne Fraunces italique,
 * mention ocre entre tirets, « VENCE · CÔTE D'AZUR », « FAB. », pastille jaune.
 * Les textes à tirets et à centrer sont posés par le script de mise en page (mesure réelle).  */
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
function recto(o, largeurMm = 70) {
  const cx = LW / 2;
  return `<svg class="recto" viewBox="0 0 ${LW} ${LH}" width="${largeurMm}mm" height="${(largeurMm * LH) / LW}mm" style="display:block">
  <rect width="${LW}" height="${LH}" fill="${K.cream}"/>
  <rect width="${LW}" height="18.70866" fill="${K.navy}"/>
  <rect y="18.70866" width="${LW}" height="1.417323" fill="${K.yellow}"/>
  <text data-c="${cx}" data-ls="2.4" data-dash="6.8,11.62,9.355,${K.cream}" y="12.0904" font-family="Work Sans" font-size="7.6" letter-spacing="2.4" fill="${K.cream}">FAIT MAISON</text>
  <text data-c="${cx}" data-max="184" y="51.8740" font-family="Anton" font-size="${o.t1 || 17}" fill="${K.navy}">${esc(o.l1)}</text>
  <text data-c="${cx}" data-max="184" y="67.7481" font-family="Anton" font-size="${o.t2 || 14}" fill="${K.ochre}">${esc(o.l2)}</text>
  <text data-c="${cx}" data-max="186" y="84.1890" font-family="Fraunces" font-style="italic" font-weight="400" style="font-variation-settings:'opsz' 9" font-size="7.4" fill="${K.brun}">${esc(o.ital)}</text>
  <text data-c="${cx}" data-ls="2.2" data-max="150" data-dash="6.24,9.07,91.5228,${K.ochre}" y="93.8268" font-family="Work Sans" font-size="6.4" letter-spacing="2.2" fill="${K.ochre}">${esc(o.tag)}</text>
  ${o.boite
    // visuel de boîte : ni date, ni poids, ni carré jaune ; « VENCE · CÔTE D'AZUR » centré
    ? `<text data-c="${cx}" data-ls="1.1" y="110.2" font-family="Work Sans" font-size="5.2" letter-spacing="1.1" fill="${K.navy}">VENCE · CÔTE D'AZUR</text>`
    : `<text x="13.9061" y="113.6693" font-family="Work Sans" font-size="5" letter-spacing="1.1" fill="${K.navy}">VENCE · CÔTE D'AZUR</text>
  <text x="96.3780" y="111.2598" font-family="DejaVu Sans" font-weight="bold" font-size="5" letter-spacing="0.4" fill="${K.navy}">FAB. ${o.fab || FAB || "__/__/__"}</text>
  <rect x="147.4016" y="98.6457" width="42.5197" height="17.5748" rx="1.4103" fill="${K.yellow}"/>`}
</svg>`;
}

/* ------------------------------ VERSO (HTML en points) ------------------------------
 * Reproduction du verso : bandeau « UN PETIT GOÛT DE PROVENCE », texte justifié DejaVu italique,
 * ingrédients, conservation, « FLASH » + flèche + QR, association.  */
function verso(o) {
  return `<div class="verso" style="width:${LW}pt;height:${LH}pt">
  <div style="position:absolute;left:0;top:0;width:${LW}pt;height:18.70866pt;background:${K.navy};display:flex;align-items:center;justify-content:center"><span style="font-family:Anton;font-size:11.4pt;letter-spacing:.8pt;color:${K.cream};line-height:1;padding-left:.7pt">${o.bandeau || "UN PETIT GOÛT DE PROVENCE"}</span></div>
  <div style="position:absolute;left:0;top:18.70866pt;width:${LW}pt;height:1.417323pt;background:${K.yellow}"></div>
  <div style="position:absolute;left:9.8pt;right:10pt;top:25.7pt;font-family:'DejaVu Serif';font-style:italic;font-size:6.68pt;line-height:7.74pt;text-align:justify;color:${K.ink}">${o.citation}</div>
  <div style="position:absolute;left:9.8pt;right:10pt;top:${o.topIng || 60.9}pt;font-family:'DejaVu Sans';font-size:5.85pt;line-height:7.05pt;text-align:justify;color:${K.ink}">${o.ingredients}</div>
  <div style="position:absolute;left:9.8pt;width:${o.larCons || 113}pt;top:84.6pt;font-family:'DejaVu Sans';font-size:6pt;line-height:7.1pt;color:${K.ink}"><b style="color:${K.navy}">${o.consTitre}</b> ${o.cons}</div>
  <div style="position:absolute;left:125.4pt;top:91.2pt;font-family:'DejaVu Sans';font-weight:bold;font-size:5.9pt;color:${K.ochre};letter-spacing:.2pt">FLASH</div>
  <svg style="position:absolute;left:127pt;top:99pt" width="27pt" height="11pt" viewBox="0 0 40 16"><path d="M3 2 Q7 12 30 10.6" fill="none" stroke="${K.ochre}" stroke-width="1.4"/><path d="M29 6.6 L37 10.4 L29.6 14.2 Z" fill="${K.ochre}"/></svg>
  <div style="position:absolute;left:153pt;top:82.8pt;width:36.6pt;height:36.6pt">${QR}</div>
  <div style="position:absolute;left:9.8pt;top:103.2pt;font-family:'DejaVu Sans';font-weight:bold;font-size:5.5pt;color:${K.navy};letter-spacing:.12pt">ASSOCIATION COMME AVANT</div>
  <div style="position:absolute;left:9.8pt;top:110.6pt;font-family:'DejaVu Sans';font-size:4.7pt;color:${K.brun}">Quartier de l'Ara — 06140 Vence — 06 13 54 52 24</div>
</div>`;
}
const echelle = (html, k, w = LW, h = LH) => `<div style="width:${w * k}pt;height:${h * k}pt;position:relative;overflow:hidden"><div style="position:absolute;left:0;top:0;transform:scale(${k});transform-origin:0 0">${html}</div></div>`;

/* ------------------------------ contenus des kits ------------------------------ */
const CITATION_PISSA = `La cuisine, c'est avant tout l'envie de partager. <span style="color:${K.navy}">La Pissaladière de ma'</span>, c'est des odeurs, des souvenirs, du goût… <span style="color:${K.ochre}">Le petit kit de survie du Niçois loin de chez lui</span> — un instant d'ici qu'on partage entre amis.`;
const ING_PISSA = `<b>Ingrédients :</b> oignons, huile d'olive vierge extra, huile de tournesol, <b>ANCHOIS (POISSON,</b> sel), ail, sel, thym, poivre. Sans conservateur.`;

const KITS = {
  pissa: {
    titre: "Kit Pissaladière",
    recto: { l1: "LA PISSALADIÈRE", l2: "DE MA’", ital: "en famille, entre amis, en amoureux… ou pour soi", tag: "À FAIRE À LA MAISON" },
    contenu: ["Pot d'oignons confits", "Petit pot d'anchois", "Olives", "Thym ou herbes de Provence"],
    verso: { citation: CITATION_PISSA, ingredients: "<b>Dans la boîte :</b> un pot d'oignons confits aux anchois, un petit pot d'anchois, des olives, du thym ou des herbes de Provence.", consTitre: "Chez vous :", cons: "farine, sel, poivre, huile d'olive, eau." },
  },
  apero: {
    titre: "Kit Apéro Provence",
    recto: { l1: "LE KIT APÉRO", l2: "DE PROVENCE", ital: "crackers, anchoïade, tapenade & confit d'oignon", tag: "À PARTAGER" },
    contenu: ["Crackers", "Anchoïade", "Tapenade", "Confit d'oignon"],
    verso: { citation: `La cuisine, c'est avant tout l'envie de partager. <span style="color:${K.navy}">L'apéro de Provence</span>, c'est le soleil sur la table, les tartines, les olives… <span style="color:${K.ochre}">Un petit goût du Sud à ouvrir entre amis</span> — un instant d'ici qu'on partage.`, ingredients: "<b>Dans le kit :</b> crackers, anchoïade, tapenade, confit d'oignon.", consTitre: "Ingrédients et conservation :", cons: "voir chaque pot." },
  },
  gourmandise: {
    titre: "Kit Gourmandise",
    recto: { l1: "LE KIT", l2: "GOURMANDISE", t2: 15, ital: "caramels, pain d'épices, orangettes, confiture…", tag: "À OFFRIR" },
    contenu: ["Caramels", "Pain d'épices", "Orangettes", "Confiture", "Crème de caramel"],
    verso: { citation: `La cuisine, c'est avant tout l'envie de partager. <span style="color:${K.navy}">Le kit Gourmandise</span>, c'est le goûter d'antan, le caramel qui fond… <span style="color:${K.ochre}">De quoi régaler les gourmands</span> — un instant d'ici qu'on partage.`, ingredients: "<b>Dans le kit :</b> caramels, pain d'épices, orangettes, confiture, crème de caramel.", consTitre: "Ingrédients et conservation :", cons: "voir chaque produit." },
  },
};

/* --------------------------------- CSS --------------------------------- */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Special+Elite&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Anton&family=Fraunces:ital,opsz,wght@1,9..144,400;1,9..144,600;1,9..144,900&family=Work+Sans:wght@400;600;700&display=swap');
@font-face { font-family: 'DejaVu Sans'; src: url('https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSans.ttf') }
@font-face { font-family: 'DejaVu Sans'; font-weight: bold; src: url('https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSans-Bold.ttf') }
@font-face { font-family: 'DejaVu Serif'; font-style: italic; src: url('https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSerif-Italic.ttf') }
@page { size: 148mm 210mm; margin: 0 }
@page a4p { size: 210mm 297mm; margin: 0 }
@page a5l { size: 210mm 148mm; margin: 0 }
@page etq { size: 70mm 51mm; margin: 0 }
.etq { page: etq; width: 70mm; height: 51mm; overflow: hidden; break-after: page; background: #f6efdd }
@page ancho { size: 40mm 15mm; margin: 0 }
.ancho { page: ancho; width: 40mm; height: 15mm; overflow: hidden; break-after: page }
.a5l { page: a5l; width: 210mm; height: 148mm; position: relative; overflow: hidden; break-after: page; background: #f6efdd }
.pan { width: 210mm; height: 148mm; position: relative; overflow: hidden; background: #f6efdd }
@page a4l { size: 297mm 210mm; margin: 0 }
.a4p { page: a4p; width: 210mm; height: 297mm; position: relative; overflow: hidden; break-after: page; background: #fff }
.a4l { page: a4l; width: 297mm; height: 210mm; position: relative; overflow: hidden; break-after: page; background: #fff; display: flex }
.a4l > .page { break-after: auto; flex: none }
.qte { color: #c65a35; font-weight: bold }
* { box-sizing: border-box; margin: 0; padding: 0 }
html, body { background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact }
body { font-family: 'Work Sans', sans-serif; color: ${K.ink} }
.page { width: 148mm; height: 210mm; position: relative; overflow: hidden; break-after: page; background: ${K.cream} }
.page.mini { width: 133.5mm; height: 180mm; break-after: auto; flex: none }
.page.blanc { background: #fff }
.page:last-child { break-after: auto }
.verso { position: relative; background: ${K.cream}; overflow: hidden }
.abs { position: absolute }
.anton { font-family: Anton; font-weight: 400; line-height: 1.05 }
.fr { font-family: Fraunces; font-style: italic; font-weight: 400; font-variation-settings: 'opsz' 9 }
.dv { font-family: 'DejaVu Sans' }
.esp { letter-spacing: .34em; text-transform: uppercase }
`;

// Mise en page des textes centrés (mesure réelle, comme le PDF d'origine), tirets et ajustement des titres
const LAYOUT = `<script>
document.fonts.ready.then(() => {
  document.querySelectorAll("svg text[data-c]").forEach((t) => {
    const ls = parseFloat(t.dataset.ls || 0), max = parseFloat(t.dataset.max || 0);
    let w = t.getComputedTextLength() - ls;
    if (max && w > max) { const fs = parseFloat(t.getAttribute("font-size")) * max / w; t.setAttribute("font-size", fs.toFixed(2)); w = t.getComputedTextLength() - ls; }
    const x = parseFloat(t.dataset.c) - w / 2; t.setAttribute("x", x.toFixed(3));
    if (t.dataset.dash) {
      const [gap, len, y, col] = t.dataset.dash.split(",");
      const mk = (x1, x2) => { const l = document.createElementNS("http://www.w3.org/2000/svg", "line"); Object.entries({ x1, x2, y1: y, y2: y, stroke: col, "stroke-width": .45 }).forEach(([k, v]) => l.setAttribute(k, v)); t.parentNode.appendChild(l); };
      mk(x - gap - len, x - gap); mk(x + w + +gap, x + w + +gap + +len);
    }
  });
  document.body.dataset.pret = "1";
});
</script>`;

/* --------------------------------- pages --------------------------------- */
const k5 = 148 / 70; // agrandissement A5 (largeur 70 mm -> 148 mm)

// Bandeau « dans le kit » entre recto et verso agrandis
const bandeauKit = (kit) => `<div style="height:${210 - 2 * (LH * k5) / MM}mm;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.2mm;padding:0 9mm">
  <div style="display:flex;align-items:center;gap:3mm;color:${K.ochre}"><i style="width:9mm;border-top:.35mm solid ${K.ochre}"></i><span class="esp" style="font-size:3.1mm">Dans le kit</span><i style="width:9mm;border-top:.35mm solid ${K.ochre}"></i></div>
  <div class="anton" style="text-align:center;color:${K.navy};font-size:${kit.contenu.length > 4 ? 4.6 : 5}mm;line-height:1.25">${kit.contenu.map((c) => `<span style="white-space:nowrap">${c.toUpperCase()}</span>`).join(`<span style="color:${K.yellow}"> &nbsp;·&nbsp; </span>`)}</div>
</div>`;

const dessus = (kit) => `<section class="page">
  ${recto({ ...kit.recto, boite: true }, 148)}
  ${bandeauKit(kit)}
  ${echelle(verso(kit.verso), k5)}
</section>`;

// Intérieur : mode préparatoire (Pissaladière) — même bandeaux, mêmes polices, mêmes couleurs
const ETAPES = [
  ["Allume le four", "Préchauffe ton four à 200 °C."],
  ["Prépare la pâte", "Étale une pâte à pain ou à pizza (non fournie) sur une plaque huilée ou du papier cuisson."],
  ["Les oignons", "Ouvre le pot d'oignons confits et étale-le sur toute la pâte, jusqu'aux bords. Il est prêt à l'emploi."],
  ["Les anchois", "Dispose les anchois en croisillons, comme une grille, sur les oignons."],
  ["Les olives et le thym", "Pose une olive au milieu de chaque losange, puis parsème de thym."],
  ["Au four", "Enfourne 20 à 25 minutes, jusqu'à ce que la pâte soit bien dorée. Se déguste tiède ou froide."],
];
const bandeauHaut = (txt) => `<div style="height:${18.70866 * k5}pt;background:${K.navy};display:flex;align-items:center;justify-content:center;gap:5mm;color:${K.cream}"><i style="width:10mm;border-top:.3mm solid ${K.cream}"></i><span style="font-size:${7.6 * k5}pt;letter-spacing:${(txt.length > 18 ? 1.3 : 2.4) * k5}pt;white-space:nowrap">${txt}</span><i style="width:10mm;border-top:.3mm solid ${K.cream}"></i></div><div style="height:${1.417323 * k5}pt;background:${K.yellow}"></div>`;
const piedPage = (texte) => `<div class="abs" style="left:0;right:0;bottom:0">
  <div style="display:flex;align-items:center;gap:4mm;padding:3mm 9mm 3.4mm">
    <div style="flex:1">
      <div class="dv" style="font-weight:bold;font-size:${6.5 * 1.55}pt;color:${K.navy};letter-spacing:.2pt">ASSOCIATION COMME AVANT</div>
      <div class="dv" style="font-size:${4.7 * 1.55}pt;color:${K.brun};margin-top:.8mm">Quartier de l'Ara — 06140 Vence — 06 13 54 52 24</div>
      <div class="dv" style="font-size:${4.9 * 1.55}pt;color:${K.ink};margin-top:1.6mm">${texte}</div>
    </div>
    <div class="dv" style="font-weight:bold;font-size:10pt;color:${K.ochre};text-align:right;line-height:1.1">FLASH<svg width="16mm" height="6mm" viewBox="0 0 40 16" style="display:block"><path d="M3 2 Q7 12 30 10.6" fill="none" stroke="${K.ochre}" stroke-width="1.4"/><path d="M29 6.6 L37 10.4 L29.6 14.2 Z" fill="${K.ochre}"/></svg></div>
    <div style="width:22mm;height:22mm">${QR}</div>
  </div>
  <div style="height:${1.417323 * k5}pt;background:${K.yellow}"></div>
  <div style="height:${18.70866 * k5}pt;background:${K.navy};display:flex;align-items:center;justify-content:center"><span class="anton" style="font-size:${11.4 * k5}pt;letter-spacing:${1.05 * k5}pt;color:${K.cream};line-height:1">UN PETIT GOÛT DE PROVENCE</span></div>
</div>`;
const titreBloc = (l1, l2, ital, tag) => `<div style="text-align:center;padding-top:6mm">
  <div class="anton" style="font-size:${17 * 1.6}pt;color:${K.navy}">${l1}</div>
  <div class="anton" style="font-size:${14 * 1.6}pt;color:${K.ochre}">${l2}</div>
  <div class="fr" style="font-size:${7.4 * 1.6}pt;color:${K.brun};margin-top:1.6mm">${ital}</div>
  <div style="display:flex;align-items:center;justify-content:center;gap:3mm;color:${K.ochre};margin-top:1.6mm"><i style="width:7mm;border-top:.3mm solid ${K.ochre}"></i><span style="font-size:${6.4 * 1.6}pt;letter-spacing:${2.2 * 1.6}pt">${tag}</span><i style="width:7mm;border-top:.3mm solid ${K.ochre}"></i></div>
</div>`;

// Proposition « mode préparatoire » : 4 étapes (pâte, façonnage, étalage, mise au four), pictos dans la charte
const PICTO = {
  pate: `<svg viewBox="0 0 64 64" width="17mm" height="17mm"><path d="M30 6 l10 22" stroke="${K.ochre}" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="41.5" cy="31" rx="3.4" ry="5" fill="${K.ochre}" transform="rotate(-24 41.5 31)"/><path d="M16 30 Q32 14 48 30 Z" fill="${K.cream}" stroke="#e3d7bb" stroke-width="1"/><path d="M8 30 H56 Q54 52 32 54 Q10 52 8 30 Z" fill="${K.navy}"/><path d="M11 34 H53" stroke="${K.yellow}" stroke-width="2.4"/><rect x="14" y="40" width="5" height="9" rx="2.5" fill="rgba(255,255,255,.16)"/></svg>`,
  faconnage: `<svg viewBox="0 0 64 64" width="17mm" height="17mm"><path d="M8 42 Q8 36 16 36 H48 Q56 36 56 42 Q56 48 48 48 H16 Q8 48 8 42 Z" fill="#ead7ab"/><path d="M12 42 H52" stroke="#d9bf86" stroke-width="1.2" stroke-dasharray="3 3"/><g transform="rotate(-14 32 26)"><rect x="12" y="20" width="40" height="11" rx="5.5" fill="${K.ochre}"/><rect x="15" y="22" width="34" height="3" rx="1.5" fill="rgba(255,255,255,.25)"/><rect x="2" y="23" width="11" height="5" rx="2.5" fill="${K.navy}"/><rect x="51" y="23" width="11" height="5" rx="2.5" fill="${K.navy}"/></g></svg>`,
  etalage: `<svg viewBox="0 0 64 64" width="17mm" height="17mm"><rect x="6" y="16" width="52" height="34" rx="5" fill="#e0ae55"/><rect x="10" y="20" width="44" height="26" rx="3" fill="#e9ce94"/><g stroke="#cda663" stroke-width="1.2" fill="none" stroke-linecap="round"><path d="M13 26 q8 -2 18 0 t20 0"/><path d="M13 38 q9 2 18 0 t20 0"/></g><g stroke="${K.navy}" stroke-width="2.4" stroke-linecap="round"><line x1="15" y1="21" x2="26" y2="45"/><line x1="26" y1="21" x2="37" y2="45"/><line x1="37" y1="21" x2="48" y2="45"/><line x1="26" y1="21" x2="15" y2="45"/><line x1="37" y1="21" x2="26" y2="45"/><line x1="48" y1="21" x2="37" y2="45"/></g><g fill="#2b2620"><circle cx="20.5" cy="33" r="2.4"/><circle cx="31.5" cy="27" r="2.4"/><circle cx="31.5" cy="39" r="2.4"/><circle cx="42.5" cy="33" r="2.4"/></g><g fill="#6f8f3a"><circle cx="17" cy="27" r="1"/><circle cx="46" cy="40" r="1"/><circle cx="40" cy="24" r="1"/></g></svg>`,
  four: `<svg viewBox="0 0 64 64" width="17mm" height="17mm"><rect x="8" y="10" width="48" height="46" rx="5" fill="${K.navy}"/><rect x="8" y="10" width="48" height="9" rx="4" fill="#1c516f"/><circle cx="16" cy="14.5" r="2" fill="${K.yellow}"/><circle cx="23" cy="14.5" r="2" fill="${K.yellow}"/><rect x="34" y="12.5" width="16" height="4" rx="2" fill="${K.cream}" opacity=".85"/><rect x="14" y="24" width="36" height="26" rx="3" fill="${K.yellow}"/><rect x="17" y="27" width="30" height="20" rx="2" fill="#f7c75a"/><path d="M22 44 q3 -6 0 -11 M32 44 q3 -6 0 -11 M42 44 q3 -6 0 -11" stroke="${K.ochre}" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
};
const ETAPES4 = [
  ["pate", "La pâte", "Dans un saladier : 250 g de farine, 1 sachet de levure de boulanger, 1 pincée de sel, 2 cuillères à soupe d'huile d'olive et 15 cl d'eau tiède. Pétris 5 minutes, puis laisse lever 1 heure sous un linge."],
  ["faconnage", "Le façonnage", "Huile une plaque. Étale la pâte du bout des doigts en un rectangle fin, 3 à 4 mm, en relevant un peu les bords."],
  ["etalage", "L'étalage", "Étale tout le pot d'oignons confits jusqu'aux bords. Pose les anchois en croisillons, une olive dans chaque losange, puis parsème de thym."],
  ["four", "La mise au four", "Four préchauffé à 220 °C : 20 à 25 minutes, jusqu'à ce que la pâte soit dorée. Un filet d'huile d'olive, et à table, tiède ou froide."],
];
const interieurPissa = () => `<section class="page">
  ${bandeauHaut("MODE PRÉPARATOIRE")}
  ${titreBloc("LA PISSALADIÈRE", "DE MA’", "la pâte, le façonnage, l'étalage, le four", "À FAIRE SOI-MÊME")}
  <div style="margin:5mm 9mm 0;display:grid;grid-template-columns:1fr 1fr;column-gap:4mm;row-gap:4mm">
    ${ETAPES4.map(([k, t, d], i) => `<div style="background:#fbf6ea;border:.3mm solid ${K.navy}22;border-top:1.4mm solid ${i % 2 ? K.ochre : K.navy};border-radius:2mm;padding:2.6mm 3mm 3mm">
      <div style="display:grid;grid-template-columns:1fr 17mm;align-items:center">
        <div><div class="anton" style="font-size:22pt;color:${K.ochre};line-height:1">${i + 1}</div><div class="anton" style="font-size:13pt;color:${K.navy};letter-spacing:.3pt;line-height:1.1;margin-top:.6mm">${t.toUpperCase()}</div></div>
        ${PICTO[k]}
      </div>
      <div class="dv" style="font-size:8.2pt;line-height:1.36;margin-top:1.8mm">${d}</div></div>`).join("")}
  </div>
  ${piedPage("<b>Dans le kit :</b> oignons confits aux anchois, anchois, olives, thym. <b>À prévoir :</b> farine, levure de boulanger, huile d'olive, sel.")}
</section>`;

const IDEES = {
  apero: [["Crackers", "Croquants, pour tartiner ou tremper."], ["Anchoïade", "Sur un cracker ou avec des légumes crus."], ["Tapenade", "Sur un cracker ou sur du pain grillé."], ["Confit d'oignon", "Avec un fromage de chèvre, ou sur un toast."]],
  gourmandise: [["Caramels", "À croquer sans modération."], ["Pain d'épices", "En tranches, avec la confiture ou du beurre."], ["Orangettes", "Avec le café, en fin de repas."], ["Confiture", "Sur le pain d'épices, une tartine ou un yaourt."], ["Crème de caramel", "Sur un yaourt, une crêpe, ou à la cuillère."]],
};
const interieurIdees = (cle) => {
  const kit = KITS[cle], r = kit.recto, idees = IDEES[cle];
  return `<section class="page">
  ${bandeauHaut("DANS LA BOÎTE")}
  ${titreBloc(r.l1, r.l2, "quelques idées pour les déguster", r.tag)}
  <div style="margin:8mm 12mm 0;display:grid;row-gap:5mm">
    ${idees.map(([t, d], i) => `<div style="display:grid;grid-template-columns:11mm 1fr;column-gap:3mm;align-items:start;padding-bottom:3mm;border-bottom:${i < idees.length - 1 ? `.25mm dashed ${K.ochre}88` : "none"}">
      <div class="anton" style="font-size:22pt;color:${K.ochre};line-height:.95;text-align:center">${i + 1}</div>
      <div><div class="anton" style="font-size:15pt;color:${K.navy};letter-spacing:.3pt">${t.toUpperCase()}</div><div class="dv" style="font-size:10.4pt;line-height:1.4;margin-top:.8mm">${d}</div></div></div>`).join("")}
  </div>
  ${piedPage("Un instant d'ici qu'on partage entre amis.")}
</section>`;
};

// Planche pot : étiquette d'origine à taille réelle (70 x 42,3 mm) + languette qui se rabat sur la pastille de l'opercule
const potAvecLanguette = () => {
  const lw = 70, lh = (70 * LH) / LW, gx = 4, gy = 4, cols = 2, rows = 3;
  const cellH = TAB.h + lh, x0 = (148 - cols * lw - (cols - 1) * gx) / 2, y0 = (210 - rows * cellH - (rows - 1) * gy) / 2 - 1.5;
  let out = "";
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = x0 + c * (lw + gx), y = y0 + r * (cellH + gy), tx = x + (lw - TAB.w) / 2;
    out += `<div class="abs" style="left:${tx}mm;top:${y}mm;width:${TAB.w}mm;height:${TAB.h}mm;background:${K.navy};border-radius:${TAB.w / 2}mm ${TAB.w / 2}mm 0 0;overflow:hidden">
      <div style="position:absolute;left:0;right:0;top:0;height:${TAB.bout}mm;background:${K.yellow};display:flex;align-items:center;justify-content:center"><span class="anton" style="font-size:6.4pt;color:${K.navy};line-height:1.05;text-align:center">DE<br>MA’</span></div>
      <div style="position:absolute;left:0;right:0;top:${TAB.bout}mm;bottom:0;display:flex;align-items:center;justify-content:center"><span style="font-size:4.6pt;letter-spacing:1.2pt;color:${K.cream};writing-mode:vertical-rl;transform:rotate(180deg)">FAIT MAISON</span></div>
    </div>
    <div class="abs" style="left:${x}mm;top:${y + TAB.h}mm">${recto({ ...KITS.pissa.recto, ital: "oignons confits aux anchois", tag: "PRÊT À L'EMPLOI" })}</div>
    <svg class="abs" style="left:${x - 1}mm;top:${y - 1}mm;overflow:visible" width="${lw + 2}mm" height="${cellH + 2}mm" viewBox="${-1} ${-1} ${lw + 2} ${cellH + 2}">
      <path d="M0 ${TAB.h} H${(lw - TAB.w) / 2} V${TAB.w / 2} A${TAB.w / 2} ${TAB.w / 2} 0 0 1 ${(lw + TAB.w) / 2} ${TAB.w / 2} V${TAB.h} H${lw} V${cellH} H0 Z" fill="none" stroke="#9a9a9a" stroke-width=".18" stroke-dasharray=".9 .6"/>
      <line x1="${(lw - TAB.w) / 2}" x2="${(lw + TAB.w) / 2}" y1="${TAB.h}" y2="${TAB.h}" stroke="${K.cream}" stroke-width=".25" stroke-dasharray=".7 .6"/>
      <line x1="${(lw - TAB.w) / 2}" x2="${(lw + TAB.w) / 2}" y1="${TAB.bout}" y2="${TAB.bout}" stroke="${K.cream}" stroke-width=".25" stroke-dasharray=".7 .6"/>
    </svg>`;
  }
  return `<section class="page blanc">${out}
  <div class="abs dv" style="left:${x0}mm;right:${x0}mm;bottom:2mm;font-size:5.6pt;color:#777;text-align:center"><span>Étiquette 70 × 42,3 mm (modèle d'origine) + languette ${TAB.w} × ${TAB.h} mm · découper sur le pointillé gris · plier au bord du couvercle · coller le bout jaune sur la pastille de l'opercule</span></div>
</section>`;
};
const potVersos = () => {
  const lw = 70, lh = (70 * LH) / LW, gx = 4, gy = 4, cols = 2, rows = 4;
  const x0 = (148 - cols * lw - gx) / 2, y0 = (210 - rows * lh - (rows - 1) * gy) / 2;
  let out = "";
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out += `<div class="abs" style="left:${x0 + c * (lw + gx)}mm;top:${y0 + r * (lh + gy)}mm;outline:.18mm dashed #9a9a9a">${echelle(verso({ citation: CITATION_PISSA, ingredients: ING_PISSA, consTitre: "À conserver au frais.", cons: "5 jours après ouverture." }), 70 * MM / LW)}</div>`;
  return `<section class="page blanc">${out}</section>`;
};

/* ------------------------------ FULL BRANDING · kit Pissaladière ------------------------------ */
const sw = (nom, hex, txt = "#fff") => `<div style="display:grid;grid-template-rows:15mm auto;border-radius:2mm;overflow:hidden;border:.25mm solid ${K.navy}22"><div style="background:${hex}"></div><div style="background:#fbf6ea;padding:1.4mm 1.6mm"><div class="anton" style="font-size:8.6pt;color:${K.navy}">${nom}</div><div class="dv" style="font-size:6.4pt;color:${K.brun}">${hex.toUpperCase()}</div></div></div>`;
const charte = () => `<section class="page">
  ${bandeauHaut("CHARTE DU KIT")}
  <div style="margin:5mm 9mm 0">
    <div class="esp" style="font-size:6.4pt;color:${K.ochre}">1 · Le logo</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:3mm;margin-top:2mm">
      <div style="background:#fbf6ea;border:.25mm solid ${K.navy}22;border-radius:2mm;height:30mm;display:flex;flex-direction:column;align-items:center;justify-content:center"><div class="anton" style="font-size:20pt;color:${K.navy};line-height:1">LA PISSALADIÈRE</div><div class="anton" style="font-size:16.5pt;color:${K.ochre};line-height:1.05">DE MA’</div></div>
      <div style="background:${K.navy};border-radius:2mm;height:30mm;display:flex;flex-direction:column;align-items:center;justify-content:center;border-bottom:1.2mm solid ${K.yellow}"><div class="anton" style="font-size:20pt;color:${K.cream};line-height:1">LA PISSALADIÈRE</div><div class="anton" style="font-size:16.5pt;color:${K.yellow};line-height:1.05">DE MA’</div></div>
    </div>
    <div class="esp" style="font-size:6.4pt;color:${K.ochre};margin-top:5mm">2 · Les couleurs</div>
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:2mm;margin-top:2mm">${sw("Bleu nuit", K.navy)}${sw("Ocre", K.ochre)}${sw("Jaune", K.yellow)}${sw("Crème", K.cream)}${sw("Brun", K.brun)}</div>
    <div class="esp" style="font-size:6.4pt;color:${K.ochre};margin-top:5mm">3 · Les polices</div>
    <div style="display:grid;grid-template-columns:28mm 1fr;row-gap:2mm;margin-top:2mm;align-items:baseline">
      <div class="dv" style="font-size:6.8pt;color:${K.brun}">Anton · titres</div><div class="anton" style="font-size:16pt;color:${K.navy}">LA PISSALADIÈRE</div>
      <div class="dv" style="font-size:6.8pt;color:${K.brun}">Fraunces · accroches</div><div class="fr" style="font-size:12pt;color:${K.brun}">oignons confits aux anchois</div>
      <div class="dv" style="font-size:6.8pt;color:${K.brun}">Work Sans · mentions</div><div style="font-size:8pt;letter-spacing:3pt;color:${K.ochre}">PRÊT À L'EMPLOI</div>
      <div class="dv" style="font-size:6.8pt;color:${K.brun}">DejaVu · textes</div><div style="font-family:'DejaVu Serif';font-style:italic;font-size:8.6pt">La cuisine, c'est avant tout l'envie de partager.</div>
    </div>
    <div class="esp" style="font-size:6.4pt;color:${K.ochre};margin-top:5mm">4 · Les pictos des étapes</div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:2mm;margin-top:2mm;text-align:center">${ETAPES4.map(([k, t]) => `<div style="background:#fbf6ea;border:.25mm solid ${K.navy}22;border-radius:2mm;padding:1.6mm 0 1.4mm;display:flex;flex-direction:column;align-items:center">${PICTO[k]}<div class="anton" style="font-size:8.6pt;color:${K.navy};margin-top:.6mm">${t.toUpperCase()}</div></div>`).join("")}</div>
    <div class="esp" style="font-size:6.4pt;color:${K.ochre};margin-top:5mm">5 · Les règles</div>
    <div class="dv" style="font-size:7.6pt;line-height:1.45;margin-top:1.4mm">Bandeau bleu nuit + filet jaune en haut (« FAIT MAISON ») et en bas (« UN PETIT GOÛT DE PROVENCE »). Fond crème. Titre en Anton bleu nuit, « DE MA’ » toujours en ocre. Mentions espacées entre deux tirets ocre. QR toujours accompagné de « FLASH » et de la flèche ocre.</div>
  </div>
</section>`;

// Étiquettes des composants : même recto, en 50 mm, reliées aux étapes
const COMPOSANTS = [
  { l1: "LES ANCHOIS", l2: "DE MA’", ital: "à poser en croisillons", tag: "ÉTAPE 3" },
  { l1: "LES OLIVES", l2: "DE MA’", ital: "une dans chaque losange", tag: "ÉTAPE 3" },
  { l1: "LE THYM", l2: "DE MA’", ital: "à parsemer avant le four", tag: "ÉTAPE 3" },
];
const etiquettesComposants = () => {
  const lw = 52, lh = (lw * LH) / LW, cols = 2, rows = 6, gx = 6, gy = 1.6;
  const x0 = (148 - cols * lw - gx) / 2, y0 = (210 - rows * lh - (rows - 1) * gy) / 2 - 2.5;
  let out = "";
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const o = COMPOSANTS[Math.floor(r / 2)];
    out += `<div class="abs" style="left:${x0 + c * (lw + gx)}mm;top:${y0 + r * (lh + gy)}mm;outline:.18mm dashed #9a9a9a">${recto({ ...o, boite: true }, lw)}</div>`;
  }
  return `<section class="page blanc">${out}<div class="abs dv" style="left:0;right:0;bottom:2mm;text-align:center;font-size:5.6pt;color:#777">Étiquettes composants 52 × 31 mm · 4 anchois, 4 olives, 4 thym · découper sur le pointillé</div></section>`;
};

// Pastilles rondes de fermeture (40 mm)
const pastille = (id) => `<svg viewBox="0 0 100 100" width="40mm" height="40mm" style="display:block">
  <defs><path id="arc${id}" d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0"/></defs>
  <circle cx="50" cy="50" r="49" fill="${K.navy}"/><circle cx="50" cy="50" r="46.5" fill="none" stroke="${K.yellow}" stroke-width="1.2"/>
  <circle cx="50" cy="50" r="29" fill="${K.cream}"/>
  <text font-family="Work Sans" font-size="7.6" letter-spacing="2.2" fill="${K.cream}"><textPath href="#arc${id}" startOffset="0">FAIT MAISON · VENCE · CÔTE D'AZUR ·</textPath></text>
  <text x="50" y="46" text-anchor="middle" font-family="Anton" font-size="11.5" fill="${K.navy}">LA PISSA</text>
  <text x="50" y="61" text-anchor="middle" font-family="Anton" font-size="13" fill="${K.ochre}">DE MA’</text>
</svg>`;
const planchePastilles = () => {
  let out = ""; const cols = 3, rows = 4, d = 40, gx = 4, gy = 6, x0 = (148 - cols * d - (cols - 1) * gx) / 2, y0 = (210 - rows * d - (rows - 1) * gy) / 2;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out += `<div class="abs" style="left:${x0 + c * (d + gx)}mm;top:${y0 + r * (d + gy)}mm">${pastille(r * cols + c)}</div>`;
  return `<section class="page blanc">${out}<div class="abs dv" style="left:0;right:0;bottom:3mm;text-align:center;font-size:5.6pt;color:#777">12 pastilles Ø 40 mm · pour fermer la boîte ou le sachet de thym</div></section>`;
};

// Bandeaux de boîte (138 x 40 mm) et cartes merci (A6)
const bandeau = () => `<div style="width:138mm;height:40mm;background:${K.cream};position:relative;overflow:hidden;outline:.18mm dashed #9a9a9a">
  <div style="height:6mm;background:${K.navy};display:flex;align-items:center;justify-content:center;gap:3mm;color:${K.cream}"><i style="width:7mm;border-top:.25mm solid ${K.cream}"></i><span style="font-size:7pt;letter-spacing:2.4pt">FAIT MAISON</span><i style="width:7mm;border-top:.25mm solid ${K.cream}"></i></div>
  <div style="height:.5mm;background:${K.yellow}"></div>
  <div style="display:flex;align-items:baseline;justify-content:center;gap:2.4mm;margin-top:4.4mm"><span class="anton" style="font-size:22pt;color:${K.navy}">LA PISSALADIÈRE</span><span class="anton" style="font-size:22pt;color:${K.ochre}">DE MA’</span></div>
  <div style="display:flex;align-items:center;justify-content:center;gap:3mm;color:${K.ochre};margin-top:1.4mm"><i style="width:7mm;border-top:.25mm solid ${K.ochre}"></i><span style="font-size:6.6pt;letter-spacing:2.2pt">LE KIT À FAIRE SOI-MÊME</span><i style="width:7mm;border-top:.25mm solid ${K.ochre}"></i></div>
  <div style="position:absolute;left:0;right:0;bottom:0"><div style="height:.5mm;background:${K.yellow}"></div><div style="height:6mm;background:${K.navy};display:flex;align-items:center;justify-content:center"><span class="anton" style="font-size:10pt;letter-spacing:.8pt;color:${K.cream}">UN PETIT GOÛT DE PROVENCE</span></div></div>
</div>`;
const carteMerci = () => `<div style="width:138mm;height:95mm;background:${K.cream};position:relative;overflow:hidden;outline:.18mm dashed #9a9a9a">
  <div style="height:7mm;background:${K.navy};display:flex;align-items:center;justify-content:center;color:${K.cream};font-size:7.4pt;letter-spacing:2.6pt">MERCI</div><div style="height:.5mm;background:${K.yellow}"></div>
  <div style="display:grid;grid-template-columns:1fr 36mm;gap:5mm;padding:6mm 8mm 0">
    <div>
      <div class="anton" style="font-size:20pt;color:${K.navy};line-height:1.05">LA PISSALADIÈRE</div><div class="anton" style="font-size:16.5pt;color:${K.ochre}">DE MA’</div>
      <div class="fr" style="font-size:11pt;color:${K.brun};margin-top:2.4mm;line-height:1.3">Merci d'avoir choisi notre kit. Que ta pissaladière ait le goût de celle de ma'.</div>
      <div style="font-family:'DejaVu Serif';font-style:italic;font-size:8pt;margin-top:3mm;line-height:1.4">Retrouve nos confitures, nos gourmandises et nos autres kits sur la boutique.</div>
    </div>
    <div style="text-align:center"><div class="dv" style="font-weight:bold;font-size:9pt;color:${K.ochre};margin-bottom:1.2mm">FLASH</div><div style="width:34mm;height:34mm;margin:0 auto">${QR}</div></div>
  </div>
  <div style="position:absolute;left:8mm;bottom:10mm" class="dv"><div style="font-weight:bold;font-size:7.6pt;color:${K.navy}">ASSOCIATION COMME AVANT</div><div style="font-size:6.2pt;color:${K.brun}">Quartier de l'Ara — 06140 Vence — 06 13 54 52 24</div></div>
  <div style="position:absolute;left:0;right:0;bottom:0"><div style="height:.5mm;background:${K.yellow}"></div><div style="height:6mm;background:${K.navy}"></div></div>
</div>`;
const pageBandeaux = () => `<section class="page blanc"><div class="abs" style="left:5mm;top:6mm;display:grid;row-gap:8mm">${bandeau()}${bandeau()}${bandeau()}${bandeau()}</div><div class="abs dv" style="left:0;right:0;bottom:3mm;text-align:center;font-size:5.6pt;color:#777">4 bandeaux de boîte 138 × 40 mm · à coller sur la tranche ou en ceinture</div></section>`;
const pageCartes = () => `<section class="page blanc"><div class="abs" style="left:5mm;top:6mm;display:grid;row-gap:6mm">${carteMerci()}${carteMerci()}</div><div class="abs dv" style="left:0;right:0;bottom:3mm;text-align:center;font-size:5.6pt;color:#777">2 cartes merci A6 · à glisser dans la boîte</div></section>`;

/* ------------------------- ÉTIQUETTE POT 70 x 50 mm (recto / verso) -------------------------
 * Même étiquette que l'originale (mêmes polices, couleurs, textes), passée de 42,3 à 50 mm de haut :
 * le bandeau garde sa hauteur, les lignes sont réparties sur la hauteur gagnée.
 * Recto : « LOT » à remplir à la main (à la place de la date), poids à la main dans l'encart jaune.  */
const H50 = 51 * MM; // étiquette de la planche : 70 x 51 mm
const Y = (y) => 20.126 + (y - 20.126) * (H50 - 20.126) / (LH - 20.126);
function recto50() {
  const cx = LW / 2, r = KITS.pissa;
  return `<svg viewBox="0 0 ${LW} ${H50}" width="70mm" height="51mm" style="display:block">
  <rect width="${LW}" height="${H50}" fill="${K.cream}"/>
  <rect width="${LW}" height="18.70866" fill="${K.navy}"/>
  <rect y="18.70866" width="${LW}" height="1.417323" fill="${K.yellow}"/>
  <text data-c="${cx}" data-ls="2.4" data-dash="6.8,11.62,9.355,${K.cream}" y="12.0904" font-family="Work Sans" font-size="7.6" letter-spacing="2.4" fill="${K.cream}">FAIT MAISON</text>
  <text data-c="${cx}" y="${Y(51.874)}" font-family="Anton" font-size="17" fill="${K.navy}">LA PISSALADIÈRE</text>
  <text data-c="${cx}" y="${Y(67.748)}" font-family="Anton" font-size="14" fill="${K.ochre}">DE MA’</text>
  <text data-c="${cx}" y="${Y(84.189)}" font-family="Fraunces" font-style="italic" font-weight="400" style="font-variation-settings:'opsz' 9" font-size="7.4" fill="${K.brun}">oignons confits aux anchois</text>
  <text data-c="${cx}" data-ls="2.2" data-dash="6.24,9.07,${Y(91.5228)},${K.ochre}" y="${Y(93.8268)}" font-family="Work Sans" font-size="6.4" letter-spacing="2.2" fill="${K.ochre}">PRÊT À L'EMPLOI</text>
  <text x="13.9061" y="${H50 - 6.236}" font-family="Work Sans" font-size="5" letter-spacing="1.1" fill="${K.navy}">VENCE · CÔTE D'AZUR</text>
  <text x="96.378" y="${H50 - 8.646}" font-family="DejaVu Sans" font-weight="bold" font-size="5" letter-spacing="0.4" fill="${K.navy}">LOT</text>
  <line x1="108.5" x2="141" y1="${H50 - 8.3}" y2="${H50 - 8.3}" stroke="${K.navy}" stroke-width=".4"/>
  <rect x="147.4016" y="${H50 - 23.5}" width="42.5197" height="20.2" rx="1.4103" fill="${K.yellow}"/>
  <text x="150.6" y="${H50 - 18.2}" font-family="Work Sans" font-size="3.9" letter-spacing=".7" fill="${K.navy}">POIDS NET</text>
  <text x="184.4" y="${H50 - 6.6}" font-family="DejaVu Sans" font-weight="bold" font-size="6" fill="${K.navy}">g</text>
</svg>`;
}
function verso50() {
  const o = { citation: CITATION_PISSA, ingredients: ING_PISSA };
  return `<div class="verso" style="width:${LW}pt;height:${H50}pt">
  <div style="position:absolute;left:0;top:0;width:${LW}pt;height:18.70866pt;background:${K.navy};display:flex;align-items:center;justify-content:center"><span style="font-family:Anton;font-size:11.4pt;letter-spacing:.8pt;color:${K.cream};line-height:1;padding-left:.7pt">UN PETIT GOÛT DE PROVENCE</span></div>
  <div style="position:absolute;left:0;top:18.70866pt;width:${LW}pt;height:1.417323pt;background:${K.yellow}"></div>
  <div style="position:absolute;left:9.8pt;right:10pt;top:${Y(25.7)}pt;font-family:'DejaVu Serif';font-style:italic;font-size:6.68pt;line-height:7.74pt;text-align:justify;color:${K.ink}">${o.citation}</div>
  <div style="position:absolute;left:9.8pt;right:10pt;top:${Y(60.9)}pt;font-family:'DejaVu Sans';font-size:5.85pt;line-height:7.05pt;text-align:justify;color:${K.ink}">${o.ingredients}</div>
  <div style="position:absolute;left:9.8pt;width:113pt;top:${Y(84.6)}pt;font-family:'DejaVu Sans';font-size:6pt;line-height:7.1pt;color:${K.ink}"><b style="color:${K.navy}">À conserver au frais.</b> 5 jours après ouverture.</div>
  <div style="position:absolute;left:125.4pt;top:${H50 - 32}pt;font-family:'DejaVu Sans';font-weight:bold;font-size:5.9pt;color:${K.ochre};letter-spacing:.2pt">FLASH</div>
  <svg style="position:absolute;left:127pt;top:${H50 - 24}pt" width="27pt" height="11pt" viewBox="0 0 40 16"><path d="M3 2 Q7 12 30 10.6" fill="none" stroke="${K.ochre}" stroke-width="1.4"/><path d="M29 6.6 L37 10.4 L29.6 14.2 Z" fill="${K.ochre}"/></svg>
  <div style="position:absolute;left:152pt;top:${H50 - 40}pt;width:38.4pt;height:38.4pt">${QR}</div>
  <div style="position:absolute;left:9.8pt;top:${H50 - 16.7}pt;font-family:'DejaVu Sans';font-weight:bold;font-size:5.5pt;color:${K.navy};letter-spacing:.12pt">ASSOCIATION COMME AVANT</div>
  <div style="position:absolute;left:9.8pt;top:${H50 - 9.3}pt;font-family:'DejaVu Sans';font-size:4.7pt;color:${K.brun}">Quartier de l'Ara — 06140 Vence — 06 13 54 52 24</div>
</div>`;
}
// Planche A4 : 3 colonnes bord à bord (3 x 70 = 210 mm), 5 rangées de 50 mm, marges haut et bas égales
const HAUT_A4 = 21, PAS_A4 = 51; // planche prédécoupée 3 x 5 : marges haut et bas 21 mm, étiquettes 70 x 51 mm (21 + 5 x 51 + 21 = 297)
const plancheA4 = (cellule) => {
  let out = "";
  for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) out += `<div class="abs" style="left:${c * 70}mm;top:${HAUT_A4 + r * PAS_A4}mm;width:70mm;height:${PAS_A4}mm;overflow:hidden;background:${K.cream}">${cellule()}</div>`;
  return `<section class="a4p">${out}</section>`;
};

/* ------------------------------ LIVRET A4 plié en deux (4 pages A5) ------------------------------ */
// Quantités de la pâte : à renseigner ; vide = « ___ » en ocre à l'impression d'essai
const QTE = { farine: "", olive: "", tournesol: "", sel: "" };
const q = (k, unite) => QTE[k] ? `${QTE[k]}${unite ? " " + unite : ""}` : `<span class="qte">___${unite ? " " + unite : ""}</span>`;
const ETAPES_LIVRET = [
  ["Préchauffez le four", "Réglez le four à 180 °C. Le temps de faire la pâte, il sera monté en température."],
  ["La pâte", `Dans le saladier, versez la farine (<b>250&nbsp;g</b>), l'huile d'olive (<b>½&nbsp;verre, soit 88&nbsp;g</b>), l'eau (<b>½&nbsp;verre, soit 88&nbsp;g</b>) et le sel. Pour ceux qui le souhaitent, et c'est mon cas, un peu de poivre. Mélangez, malaxez avec vos mains propres. Une fois la boule homogène, laissez-la reposer.`],
  ["La plaque", "Prenez votre plaque et posez dessus le papier sulfurisé. Ouvrez votre pot d'oignons."],
  ["Le façonnage", "Prenez votre pâte et étalez-la sur la plaque, au rouleau ou avec les mains."],
  ["L'étalage", "Versez le pot d'oignons sur la pâte et étalez de manière homogène. Laissez une bordure d'environ 1,5 cm tout autour, si vous souhaitez avoir un beau « trottoir », comme on dit chez nous."],
  ["Les anchois et les olives", "Placez les filets d'anchois en diagonale, environ tous les 2 cm. Ouvrez votre pot d'olives et placez une olive à chaque anchois. Parsemez de thym ou d'herbes de Provence."],
  ["La cuisson", "Placez la plaque dans le four et réglez la minuterie sur environ 35 minutes. Surveillez la cuisson à partir de 25 minutes, toutes les 5 minutes : certains fours chauffent plus vite que d'autres. Eh oui, c'est possible."],
  ["Sortez la plaque", "Une fois la cuisson faite, sortez la plaque du four. Attention, c'est chaud !"],
];
const etape = (i) => { const [t, d] = ETAPES_LIVRET[i]; return `<div style="display:grid;grid-template-columns:10mm 1fr;column-gap:3mm;align-items:start;padding:2.6mm 0;border-bottom:.25mm dashed ${K.ochre}88">
  <div class="anton" style="font-size:22pt;color:${K.ochre};line-height:.95;text-align:center">${i + 1}</div>
  <div><div class="anton" style="font-size:13.5pt;color:${K.navy};letter-spacing:.3pt">${t.toUpperCase()}</div><div class="dv" style="font-size:9.5pt;line-height:1.42;margin-top:.6mm">${d}</div></div></div>`; };
const basDePage = (num) => `<div class="abs" style="left:0;right:0;bottom:0"><div style="height:${1.417323 * k5}pt;background:${K.yellow}"></div><div style="height:${18.70866 * k5}pt;background:${K.navy};display:flex;align-items:center;justify-content:space-between;padding:0 9mm"><span style="font-size:7pt;letter-spacing:2pt;color:${K.cream}">VENCE · CÔTE D'AZUR</span><span class="anton" style="font-size:11pt;color:${K.yellow}">${num}</span></div></div>`;
const livret1 = () => `<section class="page">
  ${bandeauHaut("FAIT MAISON")}
  <div style="text-align:center;padding-top:13mm">
    <div class="anton" style="font-size:40pt;color:${K.navy};line-height:1">LA PISSALADIÈRE</div>
    <div class="anton" style="font-size:33pt;color:${K.ochre};line-height:1.1">DE MA’</div>
    <div class="fr" style="font-size:14pt;color:${K.brun};margin-top:3mm">le livret de la recette</div>
    <div style="display:flex;align-items:center;justify-content:center;gap:3mm;color:${K.ochre};margin-top:2.4mm"><i style="width:9mm;border-top:.3mm solid ${K.ochre}"></i><span style="font-size:10pt;letter-spacing:3.4pt">À FAIRE À LA MAISON</span><i style="width:9mm;border-top:.3mm solid ${K.ochre}"></i></div>
    <div style="display:flex;justify-content:center;margin-top:9mm">${PICTO.etalage.replace('width="17mm" height="17mm"', 'width="62mm" height="62mm"')}</div>
    <div class="fr" style="font-size:13pt;color:${K.navy};line-height:1.45;margin:4mm 14mm 0">En famille, entre amis, en amoureux,<br>ou tout simplement pour soi.</div>
  </div>
  <div class="abs" style="left:0;right:0;bottom:0"><div style="height:${1.417323 * k5}pt;background:${K.yellow}"></div><div style="height:${18.70866 * k5}pt;background:${K.navy};display:flex;align-items:center;justify-content:center"><span class="anton" style="font-size:${11.4 * k5}pt;letter-spacing:${0.8 * k5}pt;color:${K.cream};line-height:1">UN PETIT GOÛT DE PROVENCE</span></div></div>
</section>`;
const liste = (titre, items, note) => `<div style="margin-top:4.4mm"><div class="anton" style="font-size:13.5pt;color:${K.navy};letter-spacing:.3pt">${titre}</div>
  <div class="dv" style="font-size:9.6pt;line-height:1.5;margin-top:1mm">${items.map(([a, b]) => `<div style="display:grid;grid-template-columns:3mm 1fr"><span style="color:${K.ochre}">•</span><span><b>${a}</b>${b ? ` <span style="color:${K.brun}">— ${b}</span>` : ""}</span></div>`).join("")}</div>
  ${note ? `<div class="fr" style="font-size:9pt;color:${K.brun};margin-top:1mm">${note}</div>` : ""}</div>`;
const livret2 = () => `<section class="page">
  ${bandeauHaut("DE QUOI AVEZ-VOUS BESOIN ?")}
  <div style="margin:2mm 10mm 0">
    ${liste("LES USTENSILES", [["Un saladier", "pour faire la pâte"], ["Une plaque", "pour aller au four"], ["Un four", "pour y mettre la plaque"], ["Du papier sulfurisé", "pour poser la pâte dessus"], ["Un rouleau à pâtisserie", "avec les mains, c'est possible aussi"]])}
    ${liste("DANS LE PLACARD", [["De la farine", ""], ["Du sel et du poivre", ""], ["De l'huile d'olive", ""], ["De l'eau", ""]], "Théoriquement, on a tout ça à la maison.")}
    ${liste("DANS VOTRE BOÎTE", [["Le pot d'oignons confits", ""], ["Le petit pot d'anchois", ""], ["Les olives", ""], ["Le thym ou les herbes de Provence", ""]])}
    <div style="margin-top:3mm">${etape(0)}${etape(1)}</div>
  </div>
  ${basDePage(2)}
</section>`;
const livret3 = () => `<section class="page">
  ${bandeauHaut("LES ÉTAPES")}
  <div style="margin:1.4mm 10mm 0">${[2, 3, 4, 5, 6, 7].map(etape).join("")}</div>
  ${basDePage(3)}
</section>`;
const livret4 = () => `<section class="page">
  ${bandeauHaut("BON APPÉTIT")}
  <div style="text-align:center;padding-top:14mm">
    <div class="anton" style="font-size:30pt;color:${K.navy};line-height:1.05">PRÊT À VOUS</div>
    <div class="anton" style="font-size:30pt;color:${K.ochre};line-height:1.05">RÉGALER</div>
    <div class="fr" style="font-size:13.5pt;color:${K.brun};line-height:1.5;margin:7mm 14mm 0">Fermez les yeux, sentez les odeurs…<br>vous êtes dans un petit coin de Provence qu'on appelle <span style="color:${K.navy}">Vence</span>.</div>
    <div style="display:flex;align-items:center;justify-content:center;gap:3mm;color:${K.ochre};margin-top:7mm"><i style="width:9mm;border-top:.3mm solid ${K.ochre}"></i><span style="font-size:10pt;letter-spacing:3pt">BON APPÉTIT ET À BIENTÔT</span><i style="width:9mm;border-top:.3mm solid ${K.ochre}"></i></div>
    <div class="dv" style="font-size:9pt;margin-top:3mm">Passez un bon moment.</div>
  </div>
  <div class="abs" style="left:0;right:0;bottom:${(18.70866 + 1.417323) * k5}pt;display:grid;grid-template-columns:1fr 30mm;align-items:center;column-gap:5mm;padding:0 12mm 9mm">
    <div><div class="dv" style="font-weight:bold;font-size:10pt;color:${K.ochre}">FLASH</div><div class="dv" style="font-size:8.6pt;line-height:1.4;margin-top:1mm">Nos confitures, nos gourmandises et nos autres kits sur la boutique.</div>
      <div class="dv" style="font-weight:bold;font-size:9pt;color:${K.navy};margin-top:4mm">ASSOCIATION COMME AVANT</div><div class="dv" style="font-size:7.2pt;color:${K.brun};margin-top:.6mm">Quartier de l'Ara — 06140 Vence — 06 13 54 52 24</div></div>
    <div style="width:30mm;height:30mm">${QR}</div>
  </div>
  <div class="abs" style="left:0;right:0;bottom:0"><div style="height:${1.417323 * k5}pt;background:${K.yellow}"></div><div style="height:${18.70866 * k5}pt;background:${K.navy};display:flex;align-items:center;justify-content:center"><span class="anton" style="font-size:${11.4 * k5}pt;letter-spacing:${0.8 * k5}pt;color:${K.cream};line-height:1">UN PETIT GOÛT DE PROVENCE</span></div></div>
</section>`;
// Imposition pour une feuille A4 recto verso pliée en deux : recto = [4 | 1], verso = [2 | 3]
const a4l = (g, d) => `<section class="a4l">${g}${d}</section>`;

/* ------------------- À L'ITALIENNE : étiquette de boîte A5 + fascicule A4 plié en deux ------------------- */
const ING = JSON.parse(fs.readFileSync(path.join(ROOT, "app", "boutique-ui.js"), "utf8").match(/^const ING_SVG = (\{.*\});$/m)[1]);
const ing = (k, mm) => ING[k].replace(/width="34" height="34"/, `width="${mm}mm" height="${mm}mm"`);
const mini = `<g transform="translate(6.4 20) scale(.8)"><rect x="6" y="16" width="52" height="34" rx="5" fill="#e0ae55"/><rect x="10" y="20" width="44" height="26" rx="3" fill="#e9ce94"/><g stroke="${K.navy}" stroke-width="2.4" stroke-linecap="round"><line x1="15" y1="21" x2="26" y2="45"/><line x1="26" y1="21" x2="37" y2="45"/><line x1="37" y1="21" x2="48" y2="45"/><line x1="26" y1="21" x2="15" y2="45"/><line x1="37" y1="21" x2="26" y2="45"/><line x1="48" y1="21" x2="37" y2="45"/></g><g fill="#2b2620"><circle cx="20.5" cy="33" r="2.4"/><circle cx="31.5" cy="27" r="2.4"/><circle cx="31.5" cy="39" r="2.4"/><circle cx="42.5" cy="33" r="2.4"/></g></g>`;
Object.assign(PICTO, {
  pot: `<svg viewBox="0 0 64 64" width="17mm" height="17mm"><rect x="19" y="8" width="26" height="8" rx="3" fill="${K.navy}"/><rect x="19" y="8" width="26" height="3" rx="1.5" fill="#1c516f"/><path d="M17 16 h30 v32 q0 8 -8 8 h-14 q-8 0 -8 -8 z" fill="#b9772e"/><rect x="17" y="24" width="30" height="20" fill="${K.cream}"/><rect x="17" y="24" width="30" height="4" fill="${K.navy}"/><rect x="22" y="32" width="20" height="3" rx="1.5" fill="${K.navy}"/><rect x="25" y="37.5" width="14" height="2.4" rx="1.2" fill="${K.ochre}"/><rect x="20" y="18" width="3" height="34" rx="1.5" fill="rgba(255,255,255,.2)"/></svg>`,
  plaque: `<svg viewBox="0 0 64 64" width="17mm" height="17mm"><rect x="3" y="28" width="46" height="26" rx="4" fill="${K.navy}"/><rect x="6" y="31" width="40" height="20" rx="2.5" fill="#1c516f"/><path d="M9 24 h34 l3 4 v19 h-40 v-19 z" fill="#fbf6ea" stroke="#e3d7bb" stroke-width="1"/><path d="M12 33 h28 M12 39 h22" stroke="#e3d7bb" stroke-width="1.2" stroke-linecap="round"/><rect x="49" y="18" width="12" height="4.4" rx="1.6" fill="${K.ochre}"/><path d="M48 22.4 h14 v24 q0 4 -4 4 h-6 q-4 0 -4 -4 z" fill="#b9772e"/><rect x="48" y="29" width="14" height="10" fill="${K.cream}"/><rect x="51" y="32.6" width="8" height="2" rx="1" fill="${K.navy}"/></svg>`,
  oignons: `<svg viewBox="0 0 64 64" width="17mm" height="17mm"><rect x="5" y="14" width="54" height="36" rx="5" fill="#e9ce94"/><rect x="5" y="14" width="54" height="36" rx="5" fill="none" stroke="#e0ae55" stroke-width="1.6"/><rect x="12" y="21" width="40" height="22" rx="3" fill="#c98f3f"/><g stroke="#a8742c" stroke-width="1.4" fill="none" stroke-linecap="round"><path d="M15 27 q6 -3 12 0 t12 0 t10 0"/><path d="M15 33 q6 3 12 0 t12 0 t10 0"/><path d="M15 39 q6 -3 12 0 t12 0 t10 0"/></g><g stroke="${K.ochre}" stroke-width="1.6" stroke-linecap="round"><line x1="6.5" y1="56" x2="11.5" y2="56"/><line x1="6.5" y1="54" x2="6.5" y2="58"/><line x1="11.5" y1="54" x2="11.5" y2="58"/></g><text x="14.5" y="58.6" font-family="DejaVu Sans" font-weight="bold" font-size="6.4" fill="${K.ochre}">1,5 cm</text></svg>`,
  minuteur: `<svg viewBox="0 0 64 64" width="17mm" height="17mm"><rect x="27" y="4" width="10" height="6" rx="2" fill="${K.ochre}"/><rect x="30" y="9" width="4" height="5" fill="${K.navy}"/><circle cx="32" cy="36" r="24" fill="${K.navy}"/><circle cx="32" cy="36" r="19.5" fill="${K.cream}"/><path d="M32 36 L32 16.5 A19.5 19.5 0 1 1 15.1 45.75 Z" fill="${K.yellow}"/><circle cx="32" cy="36" r="12.5" fill="${K.cream}"/><text x="32" y="41.4" text-anchor="middle" font-family="Anton" font-size="15" fill="${K.navy}">35</text></svg>`,
  sortie: `<svg viewBox="0 0 64 64" width="17mm" height="17mm"><g stroke="${K.ochre}" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M20 26 q4 -6 0 -11 q-4 -5 0 -10"/><path d="M32 26 q4 -6 0 -11 q-4 -5 0 -10"/><path d="M44 26 q4 -6 0 -11 q-4 -5 0 -10"/></g>${mini}</svg>`,
});
// La pissaladière, redessinée : croûte dorée et son « trottoir », oignons confits, filets d'anchois en diagonale, une olive à chaque anchois, thym
const pissaArt = (() => {
  const X0 = 30, Y0 = 30, W = 140, H = 90;
  // filets d'anchois posés en diagonale, parallèles, une olive à chaque anchois (pas de croisillons)
  let anch = "", oliv = "";
  const filet = `<path d="M-16 0 Q-8 -4.2 5 -3 Q14 -1.6 17 0 Q14 1.8 5 3 Q-8 4.2 -16 0 Z"/>`;
  [[46, 0, 5], [75, 15, 4], [104, 0, 5]].forEach(([y, dec, n]) => { for (let k = 0; k < n; k++) {
    const x = X0 + 14 + dec + 27 * k;
    anch += `<g transform="translate(${x} ${y}) rotate(-38)"><g transform="translate(.8 1.6)" fill="#00000022">${filet}</g><g fill="#8a4f3a">${filet}</g><path d="M-13 0 Q-2 -1.6 14 0" fill="none" stroke="#c08f7a" stroke-width="1.1" stroke-linecap="round"/><path d="M-9 1.9 Q0 2.6 9 1.6" fill="none" stroke="#6b3a2a" stroke-width=".7" stroke-linecap="round" opacity=".7"/></g>`;
    oliv += `<g transform="translate(${x + 9.5} ${y + 7.5})"><ellipse cx=".8" cy="1.4" rx="5.4" ry="4.9" fill="#00000026"/><ellipse rx="5.2" ry="4.7" fill="#1d1a1c"/><ellipse rx="1.8" ry="1.5" fill="#3b3336"/><ellipse cx="-2.1" cy="-1.9" rx="1.5" ry=".9" fill="#ffffff55" transform="rotate(-30 -2.1 -1.9)"/></g>`;
  } });
  return `<defs><clipPath id="pz"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}" rx="9"/></clipPath></defs>
  <path d="M10 22 L186 14 L194 132 L16 140 Z" fill="#fbf6ea" stroke="#e3d7bb" stroke-width="1.2"/>
  <rect x="18" y="20" width="164" height="112" rx="17" fill="#00000018" transform="translate(1.5 3)"/>
  <rect x="17" y="18" width="166" height="114" rx="18" fill="#d39a45"/>
  <rect x="20" y="21" width="160" height="108" rx="15.5" fill="#e6b867"/>
  <g fill="#c98a3a" opacity=".75"><ellipse cx="34" cy="26" rx="7" ry="2"/><ellipse cx="150" cy="25.4" rx="9" ry="2"/><ellipse cx="24.6" cy="80" rx="2" ry="9"/><ellipse cx="175.6" cy="60" rx="2" ry="8"/><ellipse cx="80" cy="125" rx="10" ry="2"/><ellipse cx="160" cy="124.6" rx="6" ry="2"/></g>
  <rect x="${X0}" y="${Y0}" width="${W}" height="${H}" rx="9" fill="#c98a33"/>
  <g clip-path="url(#pz)">
    <g fill="none" stroke-linecap="round"><g stroke="#e0aa55" stroke-width="2.6" opacity=".9"><path d="M28 44 q12 -8 24 0 t24 0 t24 0 t24 0 t24 0 t24 0"/><path d="M28 66 q12 8 24 0 t24 0 t24 0 t24 0 t24 0 t24 0"/><path d="M28 88 q12 -8 24 0 t24 0 t24 0 t24 0 t24 0 t24 0"/><path d="M28 108 q12 8 24 0 t24 0 t24 0 t24 0 t24 0 t24 0"/></g>
    <g stroke="#a86c22" stroke-width="1.6" opacity=".7"><path d="M34 55 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0"/><path d="M30 77 q10 6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0"/><path d="M36 99 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0"/></g></g>
    ${anch}
    ${oliv}
    <g fill="#5f7f33"><ellipse cx="52" cy="50" rx="3.2" ry="1.2" transform="rotate(-35 52 50)"/><ellipse cx="55.5" cy="52" rx="3.2" ry="1.2" transform="rotate(25 55.5 52)"/><ellipse cx="121" cy="103" rx="3.2" ry="1.2" transform="rotate(40 121 103)"/><ellipse cx="124" cy="100.4" rx="3.2" ry="1.2" transform="rotate(-20 124 100.4)"/><ellipse cx="148" cy="47" rx="3.2" ry="1.2" transform="rotate(15 148 47)"/><ellipse cx="86" cy="106" rx="3.2" ry="1.2" transform="rotate(-50 86 106)"/><ellipse cx="100" cy="42" rx="3.2" ry="1.2" transform="rotate(60 100 42)"/></g>
  </g>
  <rect x="${X0}" y="${Y0}" width="${W}" height="${H}" rx="9" fill="none" stroke="#a86c22" stroke-width="1" opacity=".5"/>`;
})();
PICTO.etalage = `<svg viewBox="0 0 200 150" width="17mm" height="17mm">${pissaArt}</svg>`;
PICTO.sortie = `<svg viewBox="0 0 64 64" width="17mm" height="17mm"><g stroke="${K.ochre}" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M20 22 q4 -5 0 -9 q-4 -4 0 -9"/><path d="M32 22 q4 -5 0 -9 q-4 -4 0 -9"/><path d="M44 22 q4 -5 0 -9 q-4 -4 0 -9"/></g><g transform="translate(3.5 22.5) scale(.285)">${pissaArt.replace(/pz/g, "pz2")}</g></svg>`;
const pic = (k, mm) => PICTO[k].replace('width="17mm" height="17mm"', `width="${mm}mm" height="${mm}mm"`);
const bH = (txt, h = 13) => `<div style="height:${h}mm;background:${K.navy};display:flex;align-items:center;justify-content:center;gap:5mm;color:${K.cream}"><i style="width:12mm;border-top:.3mm solid ${K.cream}"></i><span style="font-size:${h * 0.86}pt;letter-spacing:${h * 0.27}pt;white-space:nowrap">${txt}</span><i style="width:12mm;border-top:.3mm solid ${K.cream}"></i></div><div style="height:1mm;background:${K.yellow}"></div>`;
const bB = (h = 13, txt = "UN PETIT GOÛT DE PROVENCE") => `<div class="abs" style="left:0;right:0;bottom:0"><div style="height:1mm;background:${K.yellow}"></div><div style="height:${h}mm;background:${K.navy};display:flex;align-items:center;justify-content:center"><span class="anton" style="font-size:${h * 1.72}pt;letter-spacing:${h * 0.12}pt;color:${K.cream};line-height:1">${txt}</span></div></div>`;
const tirets = (txt, pt, w = 12) => `<div style="display:flex;align-items:center;justify-content:center;gap:4mm;color:${K.ochre}"><i style="width:${w}mm;border-top:.35mm solid ${K.ochre}"></i><span style="font-size:${pt}pt;letter-spacing:${pt * 0.34}pt;white-space:nowrap">${txt}</span><i style="width:${w}mm;border-top:.35mm solid ${K.ochre}"></i></div>`;

// Étiquette de boîte A5 à l'italienne
const panBoite = () => `${bH("FAIT MAISON", 16)}
  <div style="text-align:center;padding-top:11mm">
    <div class="anton" style="font-size:76pt;color:${K.navy};line-height:1">LA PISSALADIÈRE</div>
    <div class="anton" style="font-size:62pt;color:${K.ochre};line-height:1.08">DE MA’</div>
    <div class="fr" style="font-size:25pt;color:${K.brun};margin-top:5mm">kit de cuisine</div>
    <div style="margin-top:4.5mm">${tirets("MADE IN VENCE", 15, 16)}</div>
  </div>
  ${bB(16)}`;

// Fascicule : devanture
const panCouv = () => `${bH("FAIT MAISON")}
  <div style="display:grid;grid-template-columns:70mm 1fr;align-items:center;height:${148 - 28}mm;padding:0 12mm 0 10mm;column-gap:6mm">
    <div style="display:flex;justify-content:center">${pic("etalage", 70)}</div>
    <div style="text-align:center">
      <div class="anton" style="font-size:46pt;color:${K.navy};line-height:1">LA PISSALADIÈRE</div>
      <div class="anton" style="font-size:38pt;color:${K.ochre};line-height:1.08">DE MA’</div>
      <div class="fr" style="font-size:15pt;color:${K.brun};margin-top:4mm;line-height:1.35">un petit moment de cuisine à partager…<br>ou simplement solo, pour se régaler</div>
      <div style="margin-top:4mm">${tirets("SUIVEZ LES ÉTAPES", 11, 8)}</div>
      <div class="anton" style="font-size:15pt;color:${K.navy};letter-spacing:.6pt;margin-top:2.4mm">UN RÉGAL ASSURÉ</div>
    </div>
  </div>
  ${bB()}`;

// Fascicule : dernière de couverture (le texte du pot)
const panDos = () => `${bH("UN PETIT GOÛT DE PROVENCE")}
  <div style="padding:8mm 16mm 0">
    <div style="font-family:'DejaVu Serif';font-style:italic;font-size:15.5pt;line-height:1.42;text-align:justify;color:${K.ink}">${CITATION_PISSA}</div>
    <div style="display:grid;grid-template-columns:1fr 34mm;column-gap:8mm;align-items:end;margin-top:7mm">
      <div>
        <div class="fr" style="font-size:13pt;color:${K.brun};line-height:1.4">Fermez les yeux, sentez les odeurs… vous êtes dans un petit coin de Provence qu'on appelle <span style="color:${K.navy}">Vence</span>.</div>
        <div class="anton" style="font-size:15pt;color:${K.ochre};letter-spacing:.6pt;margin-top:2.6mm">BON APPÉTIT ET À BIENTÔT</div>
        <div class="dv" style="font-weight:bold;font-size:10pt;color:${K.navy};margin-top:5mm">ASSOCIATION COMME AVANT</div>
        <div class="dv" style="font-size:8pt;color:${K.brun};margin-top:.6mm">Quartier de l'Ara — 06140 Vence — 06 13 54 52 24</div>
      </div>
      <div style="text-align:center"><div class="dv" style="font-weight:bold;font-size:10.5pt;color:${K.ochre};margin-bottom:1mm">FLASH</div><div style="width:34mm;height:34mm">${QR}</div></div>
    </div>
  </div>
  ${bB(13, "MADE IN VENCE")}`;

// Fascicule : intérieur (deux volets qui se lisent de haut en bas)
const besoin = (titre, pictos, items, note) => `<div style="background:#fbf6ea;border:.3mm solid ${K.navy}22;border-top:1.3mm solid ${K.navy};border-radius:2mm;padding:2.6mm 3.4mm 2.6mm">
  <div class="anton" style="font-size:14pt;color:${K.navy};letter-spacing:.3pt;white-space:nowrap">${titre}</div>
  <div style="display:flex;gap:1.4mm;margin-top:1.4mm">${pictos.join("")}</div>
  <div class="dv" style="font-size:9pt;line-height:1.46;margin-top:1.6mm">${items.map(([a, b]) => `<div style="display:grid;grid-template-columns:3mm 1fr"><span style="color:${K.ochre}">•</span><span><b>${a}</b>${b ? ` <span style="color:${K.brun}">— ${b}</span>` : ""}</span></div>`).join("")}</div>
  ${note ? `<div class="fr" style="font-size:9.4pt;color:${K.brun};margin-top:1.4mm">${note}</div>` : ""}</div>`;
const VISUEL = ["four", "pate", "plaque", "faconnage", "oignons", "etalage", "minuteur", "sortie"];
// carte d'étape : numéro + titre à gauche, visuel à droite, texte dessous (ou à côté pour les cartes larges)
const carte = (i, large) => { const [t, d] = ETAPES_LIVRET[i]; const c = i % 2 ? K.ochre : K.navy;
  if (large) return `<div style="background:#fbf6ea;border:.3mm solid ${K.navy}22;border-top:1.3mm solid ${c};border-radius:2mm;padding:3mm 3.6mm;display:grid;grid-template-columns:30mm 1fr;column-gap:4mm;align-items:center">
  <div style="display:flex;justify-content:center">${pic(VISUEL[i], 30)}</div>
  <div><div style="display:flex;align-items:baseline;gap:2.4mm"><span class="anton" style="font-size:30pt;color:${K.ochre};line-height:1">${i + 1}</span><span class="anton" style="font-size:15pt;color:${K.navy};letter-spacing:.3pt">${t.toUpperCase()}</span></div><div class="dv" style="font-size:9.2pt;line-height:1.42;margin-top:1.4mm">${d}</div></div></div>`;
  return `<div style="background:#fbf6ea;border:.3mm solid ${K.navy}22;border-top:1.3mm solid ${c};border-radius:2mm;padding:2.6mm 3.4mm">
  <div style="display:grid;grid-template-columns:1fr 23mm;align-items:center;column-gap:2mm"><div><div class="anton" style="font-size:30pt;color:${K.ochre};line-height:1">${i + 1}</div><div class="anton" style="font-size:13.5pt;color:${K.navy};letter-spacing:.3pt;line-height:1.12;margin-top:.8mm">${t.toUpperCase()}</div></div>${pic(VISUEL[i], 23)}</div>
  <div class="dv" style="font-size:8.5pt;line-height:1.4;margin-top:1.8mm">${d}</div></div>`; };
const panInt1 = () => `${bH("DE QUOI AVEZ-VOUS BESOIN ?")}
  <div style="margin:5mm 8mm 0;display:grid;grid-template-columns:1.2fr 1fr 1fr;column-gap:3.4mm">
    ${besoin("LES USTENSILES", [pic("pate", 10), pic("faconnage", 10), pic("four", 10), pic("plaque", 10)], [["Un saladier", "pour faire la pâte"], ["Une plaque", "pour aller au four"], ["Un four", "pour y mettre la plaque"], ["Du papier sulfurisé", "pour la pâte"], ["Un rouleau à pâtisserie", "avec les mains, c'est possible aussi"]])}
    ${besoin("DANS LE PLACARD", [ing("farine", 10), ing("sel", 10), ing("poivre", 10), ing("huile", 10)], [["De la farine", ""], ["Du sel et du poivre", ""], ["De l'huile d'olive", ""], ["De l'eau", ""]], "Théoriquement, on a tout ça à la maison.")}
    ${besoin("DANS VOTRE BOÎTE", [pic("pot", 10), ing("anchois", 10), ing("olive", 10), ing("thym", 10)], [["Le pot d'oignons confits", ""], ["Le petit pot d'anchois", ""], ["Les olives", ""], ["Le thym ou les herbes de Provence", ""]], "Le reste se trouve dans votre boîte.")}
  </div>
  <div style="margin:4.5mm 8mm 0;display:grid;grid-template-columns:.8fr 1.2fr;column-gap:3.4mm;height:54mm">${carte(0, true)}${carte(1, true)}</div>`;
const panInt2 = () => `<div style="margin:5mm 8mm 0;display:grid;grid-template-columns:1fr 1fr 1fr;column-gap:3.4mm;row-gap:3.4mm;grid-auto-rows:61.5mm">${[2, 3, 4, 5, 6, 7].map((i) => carte(i, false)).join("")}</div>
  ${bB(10, "PRÊT À VOUS RÉGALER · BON APPÉTIT")}`;
/* ------------------- FASCICULE A5 EN HAUTEUR (A4 plié en deux) : 4 pages ------------------- */
const besoinP = (titre, pictos, items, note, cols = 1) => `<div style="background:#fbf6ea;border:.3mm solid ${K.navy}22;border-top:1.3mm solid ${K.navy};border-radius:2mm;padding:2.4mm 3.4mm 2.4mm">
  <div style="display:flex;align-items:center;justify-content:space-between"><div class="anton" style="font-size:12.5pt;color:${K.navy};letter-spacing:.3pt;white-space:nowrap">${titre}</div><div style="display:flex;gap:.8mm">${pictos.join("")}</div></div>
  <div class="dv" style="font-size:8.8pt;line-height:1.46;margin-top:1.2mm;display:grid;grid-template-columns:repeat(${cols},1fr);column-gap:3mm">${items.map(([a, b]) => `<div style="display:grid;grid-template-columns:3mm 1fr"><span style="color:${K.ochre}">•</span><span><b>${a}</b>${b ? ` <span style="color:${K.brun}">— ${b}</span>` : ""}</span></div>`).join("")}</div>
  ${note ? `<div class="fr" style="font-size:9pt;color:${K.brun};margin-top:1mm">${note}</div>` : ""}</div>`;
const rond = (contenu, d, fond = "#fbf6ea", bord = `.3mm solid ${K.navy}33`) => `<div style="width:${d}mm;height:${d}mm;border-radius:50%;background:${fond};border:${bord};display:flex;align-items:center;justify-content:center;flex:none">${contenu}</div>`;
const pilule = (txt, fond, pt = 10) => `<span style="display:inline-block;background:${fond};color:${K.cream};font-size:${pt}pt;letter-spacing:${pt * 0.3}pt;padding:1.6mm 5mm 1.5mm;border-radius:99mm;white-space:nowrap">${txt}</span>`;
const TEMPS = [["pot", "IL VOUS FAUT"], ["pate", "PRÉPARATION"], ["faconnage", "FAÇONNAGE"], ["minuteur", "CUISSON"], ["sortie", "DÉGUSTATION"]];
// Couverture sans visuel : tout en typographie, comme l'étiquette
const fP1 = () => `<section class="page">${bH("FAIT MAISON", 14)}
  <div style="height:${210 - 30}mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
    <div class="anton" style="font-size:58pt;color:${K.navy};line-height:1">LA PISSALADIÈRE</div>
    <div class="anton" style="font-size:48pt;color:${K.ochre};line-height:1.08">DE MA’</div>
    <div class="fr" style="font-size:18pt;color:${K.brun};margin-top:5mm">kit de cuisine</div>
    <div style="margin-top:4mm">${tirets("MADE IN VENCE", 11, 10)}</div>
    <div style="width:18mm;height:1.2mm;background:${K.yellow};margin:13mm 0"></div>
    <div class="fr" style="font-size:15pt;color:${K.brun};line-height:1.45">à préparer à la maison,<br>à partager entre amis…<br>ou simplement solo, pour se régaler</div>
    <div style="margin-top:12mm">${tirets("SUIVEZ LES ÉTAPES", 11, 9)}</div>
  </div>${bB(14)}</section>`;
// Intérieur en 5 temps : gros chiffre, titre, filet jaune, lignes illustrées (pas de cadres)
const sec = (n, titre, sous, contenu) => `<div style="display:grid;grid-template-columns:21mm minmax(0,1fr);column-gap:2mm;align-items:start">
  <div class="anton" style="font-size:74pt;color:${K.ochre};line-height:.86;text-align:center">${n}</div>
  <div><div style="display:flex;align-items:baseline;gap:3mm"><span class="anton" style="font-size:22pt;color:${K.navy};letter-spacing:.4pt;line-height:1">${titre}</span><span style="font-size:8.6pt;font-weight:600;letter-spacing:2pt;color:${K.ochre};white-space:nowrap">${sous}</span></div>
    <div style="width:16mm;height:1.1mm;background:${K.yellow};margin:1.6mm 0 3mm"></div>${contenu}</div></div>`;
const ligne = (k, lead, txt, mm = 17) => `<div style="display:grid;grid-template-columns:${mm}mm minmax(0,1fr);column-gap:3.4mm;align-items:center;margin-bottom:2.4mm">${pic(k, mm)}<div class="dv" style="font-size:10.3pt;line-height:1.38"><b style="color:${K.navy}">${lead}</b> ${txt}</div></div>`;
// verre d'eau (même style que les pictos d'ingrédients)
const eauS = (mm) => `<svg viewBox="0 0 46 46" width="${mm}mm" height="${mm}mm" style="display:block"><path d="M13 9 H33 L30 40 Q29.6 42 27.6 42 H18.4 Q16.4 42 16 40 Z" fill="#EAF4F8" stroke="#9FC3D3" stroke-width="1.2"/><path d="M14.6 19 H31.4 L29.4 39.6 Q29.2 40.6 28 40.6 H18 Q16.8 40.6 16.6 39.6 Z" fill="#5FA8D3"/><path d="M14.6 19 q4.2 -2 8.4 0 t8.4 0" fill="#8CC3E3"/><rect x="18" y="22" width="2.4" height="14" rx="1.2" fill="rgba(255,255,255,.45)"/></svg>`;
const tournesol = (mm) => ing("huile", mm).replace(/#C9A227/g, "#EBC74A").replace(/#6f8f3a/g, "#D99A1E");
const colonne = (titre, items) => `<div style="background:#fbf6ea;border-radius:2.4mm;overflow:hidden;border:.3mm solid ${K.navy}22">
  <div class="anton" style="background:${K.navy};color:${K.cream};font-size:11.5pt;letter-spacing:.6pt;text-align:center;padding:1.7mm 0 1.5mm;border-bottom:.9mm solid ${K.yellow}">${titre}</div>
  <div style="padding:.6mm 2.6mm 1mm">${items.map(([svg, a], n) => `<div style="display:grid;grid-template-columns:12.4mm minmax(0,1fr);column-gap:2.2mm;align-items:center;height:13.8mm;border-top:${n ? `.25mm dashed ${K.ochre}77` : "none"}">${rond(svg.replace(/(width|height)="8mm"/g, '$1="9.6mm"'), 12.4, K.cream, `.3mm solid ${K.navy}22`)}<div class="dv" style="font-size:9.2pt;line-height:1.2;font-weight:bold;color:${K.ink}">${a}</div></div>`).join("")}</div></div>`;
const sep = `<div style="border-top:.25mm dashed ${K.ochre}88"></div>`;
const fP2 = () => `<section class="page">${bH("AVANT DE COMMENCER", 11)}
  <div style="margin:4mm 9mm 0 6mm;height:180mm;display:flex;flex-direction:column;justify-content:space-evenly">
    <div>
      <div style="display:grid;grid-template-columns:21mm minmax(0,1fr);column-gap:2mm;align-items:center">
        <div class="anton" style="font-size:74pt;color:${K.ochre};line-height:.86;text-align:center">1</div>
        <div><div class="anton" style="font-size:22pt;color:${K.navy};letter-spacing:.4pt;line-height:1">CE QU'IL VOUS FAUT</div><div style="width:16mm;height:1.1mm;background:${K.yellow};margin:1.6mm 0 1.6mm"></div><div class="fr" style="font-size:10pt;color:${K.brun}">Théoriquement, vous devriez trouver ça dans vos placards. Sinon, pas de panique : vous trouverez ça chez le marchand du coin.</div></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:3mm;margin:4mm 0 0 3mm">
        ${colonne("LES USTENSILES", [[pic("pate", 8), "Un saladier"], [pic("plaque", 8), "Plaque et papier sulfurisé"], [pic("four", 8), "Un four"], [pic("faconnage", 8), "Un rouleau, ou vos mains"]])}
        ${colonne("DANS LE PLACARD", [[ing("farine", 8), "De la farine"], [ing("sel", 8), "Du sel et du poivre"], [ing("huile", 8), "De l'huile d'olive"], [eauS(8), "De l'eau"]])}
        ${colonne("DANS VOTRE BOX", [[pic("pot", 8), "Le pot d'oignons confits"], [ing("anchois", 8), "Le petit pot d'anchois"], [ing("olive", 8), "Les olives"], [ing("thym", 8), "Thym ou herbes de Provence"]])}
      </div>
    </div>
    ${sep}
    ${sec(2, "LA PRÉPARATION", "LE FOUR · LA PÂTE", `
      ${ligne("four", "Préchauffez le four à 180 °C.", "Le temps de faire la pâte, il sera monté en température.", 22)}
      ${ligne("pate", "La pâte.", `Dans le saladier, versez la farine (<b>250&nbsp;g</b>), l'huile d'olive (<b>½&nbsp;verre, soit 88&nbsp;g</b>), l'eau (<b>½&nbsp;verre, soit 88&nbsp;g</b>) et le sel. Pour ceux qui le souhaitent, et c'est mon cas, un peu de poivre. Mélangez, malaxez avec vos mains propres. Une fois la boule homogène, laissez-la reposer.`, 22)}`)}
  </div>${bB(9, "MADE IN VENCE")}</section>`;
const fP3 = () => `<section class="page">${bH("À VOUS DE JOUER", 11)}
  <div style="margin:4mm 9mm 0 6mm;height:180mm;display:flex;flex-direction:column;justify-content:space-evenly">
    ${sec(3, "LE FAÇONNAGE", "LA MISE EN PLACE", `
      ${ligne("faconnage", "La pâte.", "Posez le papier sulfurisé sur la plaque et étalez la pâte dessus, au rouleau ou avec les mains.")}
      ${ligne("oignons", "Les oignons.", "Versez le pot et étalez de manière homogène. Laissez une bordure d'environ 1,5 cm pour avoir un beau « trottoir », comme on dit chez nous.")}
      ${ligne("etalage", "Les anchois et les olives.", "Posez les filets d'anchois en diagonale, environ tous les 2 cm, et une olive à chaque anchois. Parsemez de thym ou d'herbes de Provence.")}`)}
    ${sep}
    ${sec(4, "LA CUISSON", "ENVIRON 35 MINUTES", `
      ${ligne("minuteur", "Enfournez et réglez la minuterie sur 35 minutes.", "Surveillez à partir de 25 minutes, toutes les 5 minutes : certains fours chauffent plus vite que d'autres. Eh oui, c'est possible. Sortez la plaque : attention, c'est chaud !", 22)}`)}
    ${sep}
    ${sec(5, "LA DÉGUSTATION", "", `<div style="display:grid;grid-template-columns:minmax(0,1fr) 20mm;column-gap:4mm;align-items:center"><div class="fr" style="font-size:11.5pt;color:${K.brun};line-height:1.42">Fermez les yeux, sentez les odeurs… vous êtes dans un petit coin de Provence qu'on appelle <span style="color:${K.navy}">Vence</span>. Passez un bon moment.</div>${pic("sortie", 20)}</div>`)}
  </div>${bB(9, "PRÊT À VOUS RÉGALER")}</section>`;
const fP4 = () => `<section class="page">${bH("UN PETIT GOÛT DE PROVENCE", 14)}
  <div style="padding:13mm 14mm 0">
    <div style="font-family:'DejaVu Serif';font-style:italic;font-size:15.5pt;line-height:1.45;text-align:justify;color:${K.ink}">${CITATION_PISSA}</div>
    <div class="fr" style="font-size:13.5pt;color:${K.brun};line-height:1.45;margin-top:9mm;text-align:center">On espère qu'avec ce petit kit,<br>on vous donnera l'envie de cuisiner.</div>
    <div style="margin-top:6mm">${tirets("BON APPÉTIT ET À BIENTÔT", 10.5, 8)}</div>
  </div>
  <div class="abs" style="left:14mm;right:14mm;bottom:26mm;display:grid;grid-template-columns:1fr 34mm;column-gap:6mm;align-items:end">
    <div><div class="dv" style="font-weight:bold;font-size:12pt;color:${K.ochre}">FLASH</div><div class="dv" style="font-size:10pt;line-height:1.4;margin-top:1mm">Nos confitures, nos gourmandises et nos autres box sur la boutique.</div>
      <div class="dv" style="font-weight:bold;font-size:10.5pt;color:${K.navy};margin-top:5mm">ASSOCIATION COMME AVANT</div><div class="dv" style="font-size:9pt;color:${K.brun};margin-top:.6mm">Quartier de l'Ara — 06140 Vence — 06 13 54 52 24</div></div>
    <div style="width:34mm;height:34mm">${QR}</div>
  </div>${bB(14, "MADE IN VENCE")}</section>`;
const a5l = (h) => `<section class="a5l">${h}</section>`;
// A4 portrait plié en deux par le milieu (pli en haut) : extérieur = dos (tête en bas) + devanture ; intérieur = recette
const a4plie = (haut, bas, retourne) => `<section class="a4p"><div class="pan abs" style="left:0;top:0;height:148.5mm;${retourne ? "transform:rotate(180deg);" : ""}">${haut}</div><div class="pan abs" style="left:0;top:148.5mm;height:148.5mm">${bas}</div></section>`;

/* ------------------- ANCHOIS DE PROFIL (pastille capuchon 40 x 15 mm, noir et blanc, trait enfantin) ------------------- */
const A_CORPS = "M24 79 C52 55 112 45 196 47 C252 49 296 58 322 69 C300 82 258 95 198 99 C118 104 58 99 24 79 Z";
const A_QUEUE = "M318 70 L368 34 C360 52 357 64 362 72 C356 82 360 96 371 108 Z";
const A_DORSALE = "M182 49 C188 36 196 28 208 24 C210 34 214 42 226 50 Z";
const A_VENTRALE = "M160 101 C164 110 170 116 180 118 C180 110 184 104 190 100 Z";
const A_ANALE = "M262 92 C268 100 276 104 286 104 C284 98 286 92 292 87 Z";
const A_FORMES = [A_CORPS, A_QUEUE, A_DORSALE, A_VENTRALE, A_ANALE];
const A_DETAILS = `<path d="M28 80 C44 84 60 86 78 86"/><path d="M94 55 C104 66 106 84 96 97"/><circle cx="62" cy="68" r="11"/>`;
const ANCHOIS = `<svg viewBox="0 0 400 150" width="40mm" height="15mm" style="display:block">
  <defs><clipPath id="anchoisInt">${A_FORMES.map((d) => `<path d="${d}"/>`).join("")}</clipPath></defs>
  ${A_FORMES.map((d) => `<path d="${d}" fill="#fff"/>`).join("")}
  <g clip-path="url(#anchoisInt)" fill="none" stroke="${K.ochre}" stroke-linecap="round" stroke-linejoin="round" opacity=".55" style="mix-blend-mode:multiply">
    <g stroke-width="17" transform="translate(2.5 3)">${A_FORMES.map((d) => `<path d="${d}"/>`).join("")}</g>
    <g stroke-width="10" transform="translate(2 2.5)">${A_DETAILS}</g>
  </g>
  <g fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round">
    <path d="M330 69 L356 52 M332 72 L358 92" stroke-width="2.2"/>
    <path d="M196 40 L200 48 M206 33 L210 48" stroke-width="2"/>
    <path d="M102 60 C109 69 110 81 104 91" stroke-width="2"/>
    <g stroke-width="4.6">${A_DETAILS}</g>
    <circle cx="64.5" cy="68.5" r="5" fill="#000" stroke="none"/>
    <circle cx="66.5" cy="66" r="1.6" fill="#fff" stroke="none"/>
    <path d="M118 73 C140 69 150 77 172 73 C194 69 206 77 228 73 C250 69 262 76 284 72 C296 70 304 71 312 70" stroke-width="3.2" stroke-dasharray="14 9"/>
    <g fill="#000" stroke="none"><circle cx="140" cy="60" r="2.2"/><circle cx="165" cy="58" r="2.2"/><circle cx="240" cy="62" r="2.2"/><circle cx="152" cy="88" r="2.2"/><circle cx="218" cy="88" r="2.2"/><circle cx="268" cy="66" r="2"/></g>
  </g>
  <g fill="none" stroke="${K.navy}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${A_FORMES.map((d) => `<path d="${d}"/>`).join("")}</g>
</svg>`;
const anchoisSeul = () => `<section class="ancho" style="display:flex;align-items:center;justify-content:center;background:#fff">${ANCHOIS}</section>`;
// Planche A4 : 4 colonnes x 16 rangées de pastilles 40 x 15 mm (64), trait de coupe gris
const anchoisPlanche = () => {
  const cols = 4, rows = 16, w = 40, h = 15, gx = 6, gy = 2.6;
  const x0 = (210 - cols * w - (cols - 1) * gx) / 2, y0 = (297 - rows * h - (rows - 1) * gy) / 2;
  let out = "";
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out += `<div class="abs" style="left:${x0 + c * (w + gx)}mm;top:${y0 + r * (h + gy)}mm;width:${w}mm;height:${h}mm;outline:.15mm dashed #aaa;border-radius:2mm">${ANCHOIS}</div>`;
  return `<section class="a4p">${out}</section>`;
};

/* ------------------- PROPOSITIONS « COLIS » pour l'étiquette de box (A5 horizontal) ------------------- */
const ROUGE = "#c4302b";
const TW = "font-family:'Special Elite',monospace";
// Timbre : bord dentelé, soleil, mer, « PROVENCE »
const timbre = (w = 30, id = "t") => { const h = w * 1.2, r = 1.15; let dents = "";
  for (let x = 2.3; x < w; x += 2.3) dents += `<circle cx="${x}" cy="0" r="${r}"/><circle cx="${x}" cy="${h}" r="${r}"/>`;
  for (let y = 2.3; y < h; y += 2.3) dents += `<circle cx="0" cy="${y}" r="${r}"/><circle cx="${w}" cy="${y}" r="${r}"/>`;
  return `<svg viewBox="-1 -1 ${w + 2} ${h + 2}" width="${w}mm" height="${h}mm" style="display:block;filter:drop-shadow(.3mm .4mm 0 #0002)">
  <defs><mask id="m${id}"><rect x="0" y="0" width="${w}" height="${h}" fill="#fff"/><g fill="#000">${dents}</g></mask></defs>
  <g mask="url(#m${id})"><rect width="${w}" height="${h}" fill="#fff"/></g>
  <rect x="2.6" y="2.6" width="${w - 5.2}" height="${h - 5.2}" fill="${K.navy}"/>
  <circle cx="${w / 2}" cy="${h * 0.42}" r="${w * 0.17}" fill="${K.yellow}"/>
  <g stroke="${K.yellow}" stroke-width=".8" stroke-linecap="round">${[...Array(12)].map((_, k) => { const a = k * Math.PI / 6, c = w / 2, d = h * 0.42, r1 = w * 0.22, r2 = w * 0.29; return `<line x1="${c + r1 * Math.cos(a)}" y1="${d + r1 * Math.sin(a)}" x2="${c + r2 * Math.cos(a)}" y2="${d + r2 * Math.sin(a)}"/>`; }).join("")}</g>
  <rect x="2.6" y="${h * 0.58}" width="${w - 5.2}" height="${h * 0.42 - 2.6}" fill="#1c516f"/>
  <path d="M2.6 ${h * 0.64} q${w * 0.1} -2 ${w * 0.2} 0 t${w * 0.2} 0 t${w * 0.2} 0 t${w * 0.2} 0" stroke="${K.cream}" stroke-width=".6" fill="none"/>
  <path d="M2.6 ${h * 0.7} q${w * 0.1} -2 ${w * 0.2} 0 t${w * 0.2} 0 t${w * 0.2} 0 t${w * 0.2} 0" stroke="${K.cream}" stroke-width=".6" fill="none" opacity=".7"/>
  <text x="${w / 2}" y="${h * 0.86}" text-anchor="middle" font-family="Anton" font-size="${w * 0.17}" fill="${K.cream}" letter-spacing=".4">PROVENCE</text>
  <text x="4" y="7.6" font-family="Anton" font-size="${w * 0.14}" fill="${K.cream}">06</text>
  <text x="${w - 4}" y="7.6" text-anchor="end" font-family="Work Sans" font-size="${w * 0.07}" fill="${K.cream}" letter-spacing=".3">VENCE</text>
  </svg>`; };
// Tampon rond rouge (oblitération) + ondes
const oblit = (d = 34, id = "o", rot = -12, ondes = true) => `<svg viewBox="0 0 ${ondes ? d * 2.2 : d} ${d}" width="${ondes ? d * 2.2 : d}mm" height="${d}mm" style="display:block;transform:rotate(${rot}deg);opacity:.86">
  <defs><path id="c${id}" d="M${d / 2} ${d / 2} m-${d * 0.36} 0 a${d * 0.36} ${d * 0.36} 0 1 1 ${d * 0.72} 0 a${d * 0.36} ${d * 0.36} 0 1 1 -${d * 0.72} 0"/></defs>
  <g fill="none" stroke="${ROUGE}"><circle cx="${d / 2}" cy="${d / 2}" r="${d * 0.47}" stroke-width="1.1"/><circle cx="${d / 2}" cy="${d / 2}" r="${d * 0.27}" stroke-width=".7"/></g>
  <text font-family="Work Sans" font-weight="600" font-size="${d * 0.11}" letter-spacing="${d * 0.03}" fill="${ROUGE}"><textPath href="#c${id}">VENCE · ALPES-MARITIMES · 06140 ·</textPath></text>
  <text x="${d / 2}" y="${d / 2 - 0.6}" text-anchor="middle" font-family="Anton" font-size="${d * 0.13}" fill="${ROUGE}">MADE IN</text>
  <text x="${d / 2}" y="${d / 2 + d * 0.13}" text-anchor="middle" font-family="Anton" font-size="${d * 0.13}" fill="${ROUGE}">VENCE</text>
  ${ondes ? `<g fill="none" stroke="${ROUGE}" stroke-width="1" stroke-linecap="round">${[0.3, 0.42, 0.54, 0.66].map((t) => `<path d="M${d * 0.98} ${d * t} q${d * 0.15} -${d * 0.06} ${d * 0.3} 0 t${d * 0.3} 0 t${d * 0.3} 0 t${d * 0.25} 0"/>`).join("")}</g>` : ""}
</svg>`;
// Tampon rectangulaire rouge
const cachet = (lignes, rot = -7, pt = 13) => `<div style="display:inline-block;transform:rotate(${rot}deg);border:.9mm solid ${ROUGE};outline:.35mm solid ${ROUGE};outline-offset:.8mm;padding:1.4mm 3.4mm;color:${ROUGE};text-align:center;opacity:.88">${lignes.map((l, n) => `<div class="anton" style="font-size:${n ? pt * 0.62 : pt}pt;letter-spacing:${n ? 1.6 : 1}pt;line-height:1.15">${l}</div>`).join("")}</div>`;
const codeBarres = (w = 58, h = 11) => { let x = 0, out = "", k = 7; while (x < w) { k = (k * 37 + 11) % 97; const b = 0.3 + (k % 4) * 0.28; out += `<rect x="${x.toFixed(2)}" width="${b.toFixed(2)}" height="${h}"/>`; x += b + 0.3 + ((k >> 2) % 3) * 0.3; } return `<svg viewBox="0 0 ${w} ${h}" width="${w}mm" height="${h}mm" style="display:block"><g fill="${K.ink}">${out}</g></svg>`; };
const champ = (lib, n = 2, w = "100%") => `<div style="width:${w}"><div class="anton" style="font-size:10pt;color:${K.navy};letter-spacing:1.2pt">${lib}</div>${[...Array(n)].map(() => `<div style="border-bottom:.3mm dotted ${K.navy};height:7mm"></div>`).join("")}</div>`;
const logoMa = (t1 = 30, t2 = 25) => `<div class="anton" style="font-size:${t1}pt;color:${K.navy};line-height:1">LA PISSALADIÈRE</div><div class="anton" style="font-size:${t2}pt;color:${K.ochre};line-height:1.05">DE MA’</div>`;
const FONT_COLIS = "@import url('https://fonts.googleapis.com/css2?family=Special+Elite&display=swap');";

// Proposition A : étiquette d'expédition
const colisA = () => `<section class="a5l" style="background:${K.cream}">
  <div style="height:12mm;background:${K.navy};display:flex;align-items:center;justify-content:space-between;padding:0 8mm;color:${K.cream}"><span style="font-size:9.5pt;letter-spacing:3pt">COLIS · FAIT MAISON</span><span style="${TW};font-size:10pt">N° MA-06140-PISSA</span></div><div style="height:1mm;background:${K.yellow}"></div>
  <div style="display:grid;grid-template-columns:1fr 44mm;column-gap:6mm;padding:6mm 9mm 0">
    <div style="display:grid;row-gap:4mm">
      <div style="display:grid;grid-template-columns:1fr 1fr;column-gap:6mm">${champ("EXPÉDITEUR")}${champ("DESTINATAIRE")}</div>
      <div style="border:.4mm solid ${K.navy};border-radius:1.6mm;padding:2.6mm 4mm;background:#fbf6ea">
        <div style="display:grid;grid-template-columns:30mm 1fr;row-gap:1.6mm;align-items:baseline">
          <span class="anton" style="font-size:10pt;color:${K.navy};letter-spacing:1.2pt">DESTINATION</span><span class="fr" style="font-size:14pt;color:${K.ochre}">le goût de la Provence</span>
          <span class="anton" style="font-size:10pt;color:${K.navy};letter-spacing:1.2pt">TRANSPORTEUR</span><span class="anton" style="font-size:13pt;color:${K.navy}">LA PISSALADIÈRE DE MA’</span>
        </div>
        <div style="${TW};font-size:8.6pt;color:${K.ink};margin-top:2mm;line-height:1.4">Transporte le goût, les odeurs et la chaleur de la Provence.</div>
      </div>
    </div>
    <div style="display:flex;flex-direction:column;align-items:center">${timbre(30, "a")}</div>
  </div>
  <div class="abs" style="left:116mm;top:9mm">${oblit(30, "a", -14)}</div>
  <div style="display:grid;grid-template-columns:1fr auto;column-gap:6mm;align-items:end;padding:4mm 9mm 0">
    <div><div class="anton" style="font-size:10pt;color:${K.navy};letter-spacing:1.2pt">CONTENU</div><div style="${TW};font-size:9.4pt;line-height:1.45;margin-top:.8mm">Un petit carnet de voyage, de préparation pour un décollage vers le soleil azuréen.</div>
      <div style="margin-top:2.4mm">${codeBarres()}</div></div>
    ${cachet(["FRAGILE", "FAIT MAISON · À OUVRIR AVEC GOURMANDISE"], -6, 15)}
  </div>
</section>`;

// Proposition retenue : étiquette d'expédition, couleurs de la charte (bleu nuit, ocre)
const enBleu = (h) => h.split(ROUGE).join(K.navy);
const ligneA = (lib) => `<div style="display:grid;grid-template-columns:31mm minmax(0,1fr);align-items:end;column-gap:3mm"><span class="anton" style="font-size:12pt;color:${K.navy};letter-spacing:1.4pt">${lib}</span><span style="border-bottom:.35mm dotted ${K.navy};height:8mm"></span></div>`;
const colisFinal = () => `<section class="a5l" style="background:${K.cream}">
  <div style="height:11mm;background:${K.navy};display:flex;align-items:center;padding:0 9mm;color:${K.cream}"><span style="${TW};font-size:11pt;letter-spacing:.6pt">N° MA-06140-PISSA</span></div><div style="height:1.1mm;background:${K.yellow}"></div>
  <div class="abs" style="left:10mm;top:19mm;width:118mm;display:grid;row-gap:3mm">${ligneA("EXPÉDITEUR")}${ligneA("DESTINATAIRE")}</div>
  <div class="abs" style="left:10mm;top:46mm;width:136mm">
    <div class="anton" style="font-size:12pt;color:${K.navy};letter-spacing:1.4pt">DESTINATION</div>
    <div class="fr" style="font-size:30pt;color:${K.ochre};line-height:1.05;margin-top:.6mm">le goût de la Provence</div>
  </div>
  <div class="abs" style="left:10mm;top:70mm;width:136mm;border:.45mm solid ${K.navy};border-radius:2mm;background:#fbf6ea;padding:3mm 4.4mm">
    <div style="display:flex;align-items:baseline;gap:3mm"><span class="anton" style="font-size:12pt;color:${K.navy};letter-spacing:1.4pt">TRANSPORTEUR</span><span class="anton" style="font-size:19pt;color:${K.navy}">LA PISSALADIÈRE <span style="color:${K.ochre}">DE MA’</span></span></div>
    <div style="${TW};font-size:10pt;color:${K.ink};margin-top:1.4mm">Transporte le goût, les odeurs et la chaleur de la Provence.</div>
  </div>
  <div class="abs" style="left:10mm;top:99mm;width:88mm">
    <div class="anton" style="font-size:12pt;color:${K.navy};letter-spacing:1.4pt">CONTENU</div>
    <div style="${TW};font-size:10.4pt;line-height:1.45;margin-top:.8mm">Un petit carnet de voyage, de préparation pour un décollage vers le soleil azuréen.</div>
    <div style="margin-top:3mm">${codeBarres(66, 11)}</div>
  </div>
  <div class="abs" style="right:10mm;top:16mm">${timbre(40, "f")}</div>
  <div class="abs" style="right:38mm;top:38mm">${enBleu(oblit(30, "f", -13, false))}</div>
  <div class="abs" style="right:10mm;top:105mm">${cachet(["FRAGILE", "TRANSPORT DE GOÛT ET DE SAVEURS"], -6, 25).split(ROUGE).join(K.ochre)}</div>
</section>`;

// Proposition B : enveloppe « par avion »
const liseré = (cote) => `<div class="abs" style="${cote};background:repeating-linear-gradient(45deg,${ROUGE} 0 6mm,${K.cream} 6mm 9mm,${K.navy} 9mm 15mm,${K.cream} 15mm 18mm)"></div>`;
const colisB = () => `<section class="a5l" style="background:${K.cream}">
  ${liseré("left:0;right:0;top:0;height:5mm")}${liseré("left:0;right:0;bottom:0;height:5mm")}${liseré("left:0;top:0;bottom:0;width:5mm")}${liseré("right:0;top:0;bottom:0;width:5mm")}
  <div class="abs" style="left:12mm;top:11mm">${logoMa(26, 21)}<div class="fr" style="font-size:11pt;color:${K.brun};margin-top:1mm">kit de cuisine</div></div>
  <div class="abs" style="right:12mm;top:10mm">${timbre(28, "b")}</div>
  <div class="abs" style="right:28mm;top:16mm">${oblit(27, "b", -10)}</div>
  <div class="abs" style="left:12mm;top:44mm;background:${K.navy};color:${K.cream};padding:1.6mm 4mm;border-radius:1mm"><span class="anton" style="font-size:12pt;letter-spacing:1.6pt">PAR AVION</span> <span style="font-size:8pt;letter-spacing:1.6pt;margin-left:2mm">VERS LE SOLEIL AZURÉEN</span></div>
  <div class="abs" style="left:12mm;top:58mm;width:70mm">${champ("DE LA PART DE", 2)}</div>
  <div class="abs" style="left:96mm;top:58mm;width:100mm">${champ("POUR", 1)}<div style="margin-top:4mm"><div class="anton" style="font-size:10pt;color:${K.navy};letter-spacing:1.2pt">DESTINATION</div><div class="fr" style="font-size:17pt;color:${K.ochre};margin-top:.6mm">le goût de la Provence</div></div></div>
  <div class="abs" style="left:12mm;bottom:12mm;width:110mm;${TW};font-size:9pt;line-height:1.45;color:${K.ink}">Acheminé par <b>La Pissaladière de Ma’</b>, qui transporte le goût, les odeurs et la chaleur de la Provence. À l'intérieur : votre carnet de voyage.</div>
  <div class="abs" style="right:14mm;bottom:12mm">${cachet(["MADE IN VENCE", "06140 · CÔTE D'AZUR"], 5, 14)}</div>
</section>`;

// Proposition C : carte d'embarquement
const colisC = () => `<section class="a5l" style="background:${K.cream}">
  <div class="abs" style="left:7mm;right:7mm;top:9mm;bottom:9mm;background:#fbf6ea;border-radius:4mm;box-shadow:0 .6mm 0 #0002;display:grid;grid-template-columns:1fr 50mm;overflow:hidden">
    <div style="position:relative">
      <div style="height:13mm;background:${K.navy};display:flex;align-items:center;justify-content:space-between;padding:0 6mm;color:${K.cream}"><span class="anton" style="font-size:13pt;letter-spacing:1pt">CARTE D'EMBARQUEMENT</span><span style="font-size:8.6pt;letter-spacing:2.4pt">VOL MA’ 06</span></div><div style="height:1mm;background:${K.yellow}"></div>
      <div style="display:grid;grid-template-columns:1fr 14mm 1fr;align-items:center;padding:4mm 6mm 0">
        <div><div style="font-size:7pt;letter-spacing:2pt;color:${K.brun}">DÉPART</div><div class="anton" style="font-size:24pt;color:${K.navy};line-height:1">VENCE</div><div style="${TW};font-size:8pt">votre cuisine</div></div>
        <svg viewBox="0 0 40 20" width="14mm" height="7mm"><path d="M2 12 H30" stroke="${K.ochre}" stroke-width="1.4" stroke-dasharray="3 2"/><path d="M28 6 L38 12 L28 18 L31 12 Z" fill="${K.ochre}"/></svg>
        <div style="text-align:right"><div style="font-size:7pt;letter-spacing:2pt;color:${K.brun}">DESTINATION</div><div class="anton" style="font-size:16pt;color:${K.ochre};line-height:1.05">LE GOÛT DE<br>LA PROVENCE</div></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;column-gap:6mm;padding:3mm 6mm 0">${champ("PASSAGER", 1)}${champ("OFFERT PAR", 1)}</div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);column-gap:3mm;padding:4mm 6mm 0">${[["TRANSPORTEUR", "LA PISSA DE MA’"], ["PORTE", "180 °C"], ["DURÉE", "35 MIN"], ["SIÈGE", "À TABLE"]].map(([a, b]) => `<div><div style="font-size:6.6pt;letter-spacing:1.6pt;color:${K.brun}">${a}</div><div class="anton" style="font-size:11.5pt;color:${K.navy}">${b}</div></div>`).join("")}</div>
      <div style="${TW};font-size:9.6pt;line-height:1.45;padding:4.4mm 6mm 0;color:${K.ink}">Le goût, les odeurs et la chaleur de la Provence. Carnet de voyage à bord pour un décollage vers le soleil azuréen.</div>
    </div>
    <div style="border-left:.6mm dashed ${K.brun}88;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:6mm 3mm 5mm">
      <div style="text-align:center">${logoMa(14, 12)}</div>
      ${timbre(24, "c")}
      <div>${codeBarres(40, 9)}</div>
    </div>
  </div>
  <div class="abs" style="left:22mm;top:104mm">${cachet(["EMBARQUEMENT IMMÉDIAT", "MADE IN VENCE"], -6, 15)}</div>
</section>`;

/* ------------------- PAGE DE CALAGE : contours des 15 étiquettes, à imprimer sur papier normal ------------------- */
const plancheCalage = () => {
  let out = "";
  for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) out += `<div class="abs" style="left:${c * 70}mm;top:${HAUT_A4 + r * PAS_A4}mm;width:70mm;height:${PAS_A4}mm;box-sizing:border-box;border:.2mm solid #000;display:flex;align-items:center;justify-content:center;font-family:'DejaVu Sans';font-size:7pt;color:#555">70 × 51 mm</div>`;
  return `<section class="a4p">${out}<div class="abs dv" style="left:0;right:0;top:6mm;text-align:center;font-size:8pt;color:#333">PAGE DE CALAGE · imprimer à 100 % sur papier normal, poser sur la planche prédécoupée à contre-jour : les traits doivent tomber sur les découpes.</div><div class="abs dv" style="left:0;right:0;top:${HAUT_A4 - 1}mm;border-top:.2mm dashed #c00"></div><div class="abs dv" style="left:0;right:0;top:${297 - HAUT_A4}mm;border-top:.2mm dashed #c00"></div></section>`;
};

/* ------------------- A4 COUPÉ EN DEUX : deux A5 horizontaux l'un sous l'autre ------------------- */
const versPan = (sec, top) => sec.trim().replace(/^<section class="a5l"(?: style="([^"]*)")?>/, (m, st) => `<div class="pan abs" style="left:0;top:${top}mm;height:148.5mm;${st || ""}">`).replace(/<\/section>$/, "</div>");
const a4deux = (a, b) => `<section class="a4p">${versPan(a, 0)}${versPan(b, 148.5)}<div class="abs" style="left:0;right:0;top:148.5mm;border-top:.25mm dashed #888"></div></section>`;

/* ------------------- CARNET DE VOYAGE (les étapes, version voyage) ------------------- */
const escale = (n) => `<div style="display:flex;justify-content:center"><div style="width:19mm;height:19mm;border-radius:50%;border:.7mm solid ${K.navy};outline:.3mm solid ${K.navy};outline-offset:.7mm;display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(-8deg)"><span style="font-size:5.4pt;letter-spacing:1.4pt;color:${K.navy}">ESCALE</span><span class="anton" style="font-size:24pt;color:${K.ochre};line-height:1">${n}</span></div></div>`;
const enVoyage = (h) => h
  .replace(/<div class="anton" style="font-size:74pt;color:#c65a35;line-height:\.86;text-align:center">(\d)<\/div>/g, (m, n) => escale(n))
  .replace("AVANT DE COMMENCER", "CARNET DE VOYAGE · PRÉPARATIFS").replace("À VOUS DE JOUER", "CARNET DE VOYAGE · EN ROUTE")
  .replace("CE QU'IL VOUS FAUT", "LES BAGAGES")
  .replace(/>LA CUISSON<\/span>(<span[^>]*>)ENVIRON 35 MINUTES/, ">LE DÉCOLLAGE</span>$1LA CUISSON · 35 MIN")
  .replace(/>LA DÉGUSTATION<\/span>(<span[^>]*>)<\/span>/, ">L'ATTERRISSAGE</span>$1LA DÉGUSTATION</span>")
  .replace(">PRÊT À VOUS RÉGALER<", ">BIENVENUE EN PROVENCE<");
const cP1 = () => `<section class="page">${bH("CARNET DE VOYAGE", 14)}
  <div style="text-align:center;padding-top:9mm">
    <div style="font-size:9pt;letter-spacing:3pt;color:${K.ochre}">VOL MA’ 06</div>
    <div class="anton" style="font-size:52pt;color:${K.navy};line-height:1;margin-top:2mm">LA PISSALADIÈRE</div>
    <div class="anton" style="font-size:43pt;color:${K.ochre};line-height:1.08">DE MA’</div>
    <div class="fr" style="font-size:16pt;color:${K.brun};margin-top:3mm">carnet de voyage vers le soleil azuréen</div>
  </div>
  <div class="abs" style="left:12mm;right:12mm;top:112mm;background:#fbf6ea;border:.45mm solid ${K.navy};border-radius:3mm;padding:5mm 6mm">
    <div style="display:grid;grid-template-columns:1fr 12mm 1fr;align-items:center">
      <div><div style="font-size:8.2pt;font-weight:600;letter-spacing:2pt;color:${K.brun}">DÉPART</div><div class="anton" style="font-size:24pt;color:${K.navy};line-height:1">VENCE</div></div>
      <svg viewBox="0 0 40 20" width="12mm" height="6mm"><path d="M2 10 H30" stroke="${K.ochre}" stroke-width="1.4" stroke-dasharray="3 2"/><path d="M28 4 L38 10 L28 16 L31 10 Z" fill="${K.ochre}"/></svg>
      <div style="text-align:right"><div style="font-size:8.2pt;font-weight:600;letter-spacing:2pt;color:${K.brun}">DESTINATION</div><div class="anton" style="font-size:24pt;color:${K.ochre};line-height:1">À TABLE</div></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr;text-align:center;margin-top:4mm;border-top:.3mm dashed ${K.navy}66;padding-top:3mm">${[["DURÉE DU VOL", "35 MIN"]].map(([a, b]) => `<div><div style="font-size:8.2pt;font-weight:600;letter-spacing:1.6pt;color:${K.brun}">${a}</div><div class="anton" style="font-size:16pt;color:${K.navy}">${b}</div></div>`).join("")}</div>
  </div>
  <div class="abs" style="right:9mm;top:80mm;transform:rotate(6deg)">${timbre(24, "cv")}</div>
  <div class="abs" style="right:26mm;top:84mm">${enBleu(oblit(22, "cv", -12, false))}</div>
  <div class="abs" style="left:0;right:0;top:170mm">${tirets("SUIVEZ LES ESCALES", 11, 10)}</div>
  ${bB(14)}</section>`;
const cP2 = () => enVoyage(fP2());
const cP3 = () => enVoyage(fP3());
const cP4 = () => fP4().replace('<div style="margin-top:6mm">', `<div class="abs" style="right:16mm;top:112mm">${enBleu(cachet(["BON VOYAGE", "MADE IN VENCE"], -8, 15))}</div><div style="margin-top:6mm">`);

/* ------------------- BOX GOURMANDISE (sucrée) : pain d'épices, orangettes, caramels ------------------- */
const SRC_APP = fs.readFileSync(path.join(ROOT, "app", "boutique-ui.js"), "utf8");
function illu(k, col, mm) {
  let b = SRC_APP.match(new RegExp('if \\(k === "' + k + '"\\) return wrap\\(<>([\\s\\S]*?)</>\\);'))[1];
  if (k === "orange") b = b.replace(/\{\[0, 1, 2, 3, 4, 5\][\s\S]*?\/>\)\}/, [0, 1, 2, 3, 4, 5].map((i) => `<line x1="23" y1="26" x2="${23 + 12 * Math.cos((i * 60 - 90) * Math.PI / 180)}" y2="${26 + 12 * Math.sin((i * 60 - 90) * Math.PI / 180)}"/>`).join(""));
  b = b.replace(/\{leaf\}/g, '<path d="M23 8 Q21 3 16 4 Q18 9 23 10 Z" fill="#6f8f3a"/>').replace(/(fill|stroke)=\{col\}/g, `$1="${col}"`).replace(/(fill|stroke)=\{hl\}/g, '$1="rgba(255,255,255,.30)"')
    .replace(/strokeWidth/g, "stroke-width").replace(/strokeLinecap/g, "stroke-linecap").replace(/<\/?>/g, "");
  return `<svg viewBox="0 0 46 46" width="${mm}mm" height="${mm}mm" style="display:block">${b}</svg>`;
}
const orangettesS = (mm) => `<svg viewBox="0 0 46 46" width="${mm}mm" height="${mm}mm" style="display:block"><g stroke-linecap="round" fill="none"><path d="M12 36 Q10 22 20 11" stroke="#4A2A18" stroke-width="6"/><path d="M12 36 Q11.4 31 12.6 26" stroke="#E07A1F" stroke-width="6"/><path d="M26 38 Q24 24 33 14" stroke="#4A2A18" stroke-width="6"/><path d="M26 38 Q25.4 33 26.6 28" stroke="#E07A1F" stroke-width="6"/><path d="M15 33 Q13.6 24 18.5 15" stroke="rgba(255,255,255,.25)" stroke-width="1.6"/></g></svg>`;
// Box sucrée : couleurs de Comme Avant (bordeaux, caramel, crème) au lieu du bleu nuit / ocre de la Pissaladière
const bordeaux = (h) => [["#123a52", "#7A2B33"], ["#123A52", "#7A2B33"], ["#1c516f", "#94434A"], ["#c65a35", "#B5722B"], ["#C65A35", "#B5722B"], ["#f4b32c", "#D9A45A"], ["#F4B32C", "#D9A45A"]].reduce((t, [a, b]) => t.split(a).join(b), h);
const panBoiteSucree = () => `${bH("FAIT MAISON", 16)}
  <div style="text-align:center;padding-top:11mm">
    <div class="anton" style="font-size:72pt;color:${K.navy};line-height:1">LES GOURMANDISES</div>
    <div class="anton" style="font-size:60pt;color:${K.ochre};line-height:1.08">DE MA’</div>
    <div class="fr" style="font-size:24pt;color:${K.brun};margin-top:5mm">la box sucrée</div>
    <div style="margin-top:4.5mm">${tirets("MADE IN VENCE", 15, 16)}</div>
  </div>
  ${bB(16)}`;
const colisSucre = () => colisFinal()
  .replace("N° MA-06140-PISSA", "N° MA-06140-GOURMAND")
  .replace(">le goût de la Provence<", ">les douceurs de la Provence<")
  .replace(/LA PISSALADIÈRE <span style="color:#c65a35">DE MA’<\/span>/, 'LES GOURMANDISES <span style="color:#c65a35">DE MA’</span>')
  .replace("Transporte le goût, les odeurs et la chaleur de la Provence.", "Transportent le miel de nos montagnes et le soleil de nos vergers.")
  .replace("Un petit carnet de voyage, de préparation pour un décollage vers le soleil azuréen.", "Un pain d'épices, des oranges confites et des caramels, faits maison à Vence.");
const produit = (svg, nom, txt) => `<div style="display:flex;flex-direction:column;align-items:center;text-align:center">
  <div style="width:30mm;height:30mm;border-radius:50%;background:#fbf6ea;border:.4mm solid ${K.navy}33;display:flex;align-items:center;justify-content:center">${svg}</div>
  <div class="anton" style="font-size:17pt;color:${K.navy};margin-top:3mm;letter-spacing:.4pt">${nom}</div>
  <div style="width:12mm;height:1mm;background:${K.yellow};margin:1.6mm 0 2mm"></div>
  <div class="fr" style="font-size:12pt;color:${K.brun};line-height:1.35">${txt}</div></div>`;
const carteSucree = () => `<section class="a5l">${bH("DANS VOTRE BOX", 12)}
  <div style="text-align:center;padding-top:5mm"><span class="anton" style="font-size:22pt;color:${K.navy}">LES GOURMANDISES </span><span class="anton" style="font-size:22pt;color:${K.ochre}">DE MA’</span></div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);column-gap:8mm;padding:5mm 12mm 0">
    ${produit(illu("loaf", "#8A5320", 29), "LE PAIN D'ÉPICES", "au miel local,<br>butiné dans nos montagnes")}
    ${produit(illu("orange", "#E07A1F", 29), "LES ORANGES CONFITES", "des oranges du coin,<br>non traitées")}
    ${produit(illu("caramel", "#9A5E1F", 29), "LES CARAMELS", "faits maison,<br>comme avant")}
  </div>
  <div class="abs" style="left:12mm;right:12mm;bottom:15mm;display:grid;grid-template-columns:1fr 20mm;column-gap:5mm;align-items:center">
    <div style="font-family:'DejaVu Serif';font-style:italic;font-size:9.6pt;line-height:1.4">La cuisine, c'est avant tout l'envie de partager. <span style="color:${K.ochre}">Un petit goût du Sud à offrir ou à se garder</span> — un instant d'ici qu'on partage.<div class="dv" style="font-style:normal;font-weight:bold;font-size:8pt;color:${K.navy};margin-top:1.6mm">ASSOCIATION COMME AVANT <span style="font-weight:normal;color:${K.brun}">· Quartier de l'Ara — 06140 Vence — 06 13 54 52 24</span></div></div>
    <div style="width:20mm;height:20mm">${QR}</div>
  </div>
  ${bB(10, "UN PETIT GOÛT DE PROVENCE")}</section>`;

/* ------------------- ÉTIQUETTE DE BOÎTE 210 x 99 mm (3 par A4), avec liseré ------------------- */
const etiqBoite = (l1, l2, sous, t1 = 50, t2 = 42) => `<div style="position:relative;width:210mm;height:99mm;background:${K.cream};overflow:hidden">
  <div class="abs" style="inset:3.5mm;border:1.4mm solid ${K.yellow};border-radius:2.4mm;overflow:hidden;display:grid;grid-template-rows:10mm .9mm 1fr .9mm 10mm">
    <div style="background:${K.navy};display:flex;align-items:center;justify-content:center;gap:5mm;color:${K.cream}"><i style="width:12mm;border-top:.35mm solid ${K.cream}"></i><span style="font-size:10pt;font-weight:700;letter-spacing:4pt">FAIT MAISON</span><i style="width:12mm;border-top:.35mm solid ${K.cream}"></i></div>
    <div style="background:${K.yellow}"></div>
    <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
      <div class="anton" style="font-size:${t1}pt;color:${K.navy};line-height:.98">${l1}</div>
      <div class="anton" style="font-size:${t2}pt;color:${K.ochre};line-height:1.02;margin-top:.6mm">${l2}</div>
      <div class="fr" style="font-size:17pt;font-weight:600;color:${K.brun};margin-top:3.2mm;line-height:1">${sous}</div>
      <div style="display:flex;align-items:center;justify-content:center;gap:4mm;color:${K.ochre};margin-top:3mm"><i style="width:14mm;border-top:.4mm solid ${K.ochre}"></i><span style="font-size:11pt;font-weight:700;letter-spacing:3.8pt">MADE IN VENCE</span><i style="width:14mm;border-top:.4mm solid ${K.ochre}"></i></div>
    </div>
    <div style="background:${K.yellow}"></div>
    <div style="background:${K.navy};display:flex;align-items:center;justify-content:center"><span class="anton" style="font-size:16pt;letter-spacing:1.6pt;color:${K.cream};line-height:1">UN PETIT GOÛT DE PROVENCE</span></div>
  </div>
</div>`;
const planche3 = (etiq) => `<section class="a4p">${[0, 1, 2].map((k) => `<div class="abs" style="left:0;top:${k * 99}mm">${etiq}</div>`).join("")}<div class="abs" style="left:0;right:0;top:99mm;border-top:.2mm dashed #999"></div><div class="abs" style="left:0;right:0;top:198mm;border-top:.2mm dashed #999"></div></section>`;

/* ------------------- FASCICULE AU FORMAT ROGNÉ : A4 - 3 cm x 3 cm = 267 x 180 mm, plié en 133,5 x 180 mm ------------------- */
const miniP = (h) => h.trim()
  .replace(/^<section class="page">/, '<div class="page mini">').replace(/<\/section>$/, "</div>")
  .replace("height:180mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center", "height:152mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center")
  .split("height:180mm;display:flex;flex-direction:column;justify-content:space-evenly").join("height:152mm;display:flex;flex-direction:column;justify-content:space-evenly")
  .replace('font-size:58pt;color:#123a52;line-height:1">LA PISSALADIÈRE', 'font-size:50pt;color:#123a52;line-height:1">LA PISSALADIÈRE')
  .replace('font-size:48pt;color:#c65a35;line-height:1.08">DE MA’', 'font-size:42pt;color:#c65a35;line-height:1.08">DE MA’')
  .replace("margin:13mm 0", "margin:8mm 0").replace('<div style="margin-top:12mm">', '<div style="margin-top:8mm">')
  .replace('<div style="padding:13mm 14mm 0">', '<div style="padding:9mm 12mm 0">')
  .replace("font-style:italic;font-size:15.5pt;line-height:1.45;text-align:justify", "font-style:italic;font-size:14pt;line-height:1.42;text-align:justify")
  .replace("line-height:1.45;margin-top:9mm;text-align:center", "line-height:1.42;margin-top:6mm;text-align:center")
  .replace('style="left:14mm;right:14mm;bottom:26mm;display:grid;grid-template-columns:1fr 34mm', 'style="left:12mm;right:12mm;bottom:21mm;display:grid;grid-template-columns:1fr 30mm')
  .replace('<div style="width:34mm;height:34mm">', '<div style="width:30mm;height:30mm">')
  .replace('margin:4mm 9mm 0 6mm;', 'margin:3mm 7mm 0 4mm;')
  // intérieur plus compact pour tenir sur 133,5 x 180 mm, textes gardés lisibles (8,7 pt mini)
  .split("font-size:74pt;color:#c65a35;line-height:.86;text-align:center").join("font-size:54pt;color:#c65a35;line-height:.86;text-align:center")
  .split("grid-template-columns:21mm minmax(0,1fr)").join("grid-template-columns:15mm minmax(0,1fr)")
  .split("font-size:22pt;color:#123a52;letter-spacing:.4pt;line-height:1").join("font-size:19pt;color:#123a52;letter-spacing:.4pt;line-height:1")
  .split("height:13.8mm;").join("height:12.4mm;")
  .split("width:12.4mm;height:12.4mm").join("width:9.6mm;height:9.6mm")
  .split('width="9.6mm" height="9.6mm"').join('width="7.4mm" height="7.4mm"')
  .split("grid-template-columns:12.4mm minmax(0,1fr)").join("grid-template-columns:9.6mm minmax(0,1fr)")
  .split("font-size:9.2pt;line-height:1.2;font-weight:bold").join("font-size:8.7pt;line-height:1.15;font-weight:bold")
  .split("font-size:10.3pt;line-height:1.38").join("font-size:9.4pt;line-height:1.34")
  .split('width="22mm" height="22mm"').join('width="15mm" height="15mm"').split("grid-template-columns:22mm minmax").join("grid-template-columns:15mm minmax")
  .split('width="17mm" height="17mm"').join('width="13mm" height="13mm"').split("grid-template-columns:17mm minmax").join("grid-template-columns:13mm minmax")
  .split("margin:1.6mm 0 3mm").join("margin:1.2mm 0 2mm");
// feuille A4 paysage : zone utile 267 x 180 mm centrée, traits de coupe aux coins, repère de pli au milieu
const a4rogne = (g, d) => { const x0 = 15, y0 = 15, W = 267, H = 180, m = "stroke:#000;stroke-width:.2";
  const coins = [[x0, y0], [x0 + W, y0], [x0, y0 + H], [x0 + W, y0 + H]].map(([x, y]) => `<line x1="${x < 100 ? x - 9 : x + 2}" y1="${y}" x2="${x < 100 ? x - 2 : x + 9}" y2="${y}" style="${m}"/><line x1="${x}" y1="${y < 100 ? y - 9 : y + 2}" x2="${x}" y2="${y < 100 ? y - 2 : y + 9}" style="${m}"/>`).join("");
  return `<section class="a4l" style="display:block;background:#fff">
  <div class="abs" style="left:${x0}mm;top:${y0}mm;width:${W}mm;height:${H}mm;display:flex">${miniP(g)}${miniP(d)}</div>
  <svg class="abs" style="left:0;top:0" width="297mm" height="210mm" viewBox="0 0 297 210">${coins}<line x1="148.5" y1="4" x2="148.5" y2="12" style="${m};stroke-dasharray:1 1"/><line x1="148.5" y1="198" x2="148.5" y2="206" style="${m};stroke-dasharray:1 1"/></svg>
  <div class="abs dv" style="left:0;right:0;bottom:2mm;text-align:center;font-size:6pt;color:#888">Couper sur les traits des coins (267 x 180 mm) · plier au milieu (pointillés)</div>
</section>`; };

const guide = () => `<section class="page">
  ${bandeauHaut("PLAQUETTE D'IMPRESSION")}
  ${titreBloc("LES KITS", "DE MA’", "Pissaladière · Apéro Provence · Gourmandise", "FORMAT A5")}
  <div style="margin:7mm 11mm 0" class="dv">
    <table style="width:100%;border-collapse:collapse;font-size:8.4pt">
      <tr class="anton" style="color:${K.ochre};font-size:9pt;letter-spacing:.4pt"><td style="padding:1.4mm 0;width:10mm">PAGE</td><td>PIÈCE</td><td style="width:36mm">OÙ</td></tr>
      ${[["2", "Pissaladière · étiquette de boîte (à l'italienne)", "Couvercle"], ["3-6", "Fascicule de la recette (4 pages)", "Dans la boîte"], ["7", "Charte du kit", "Référence"], ["9", "12 pastilles de fermeture", "Boîte, sachet"], ["10", "4 bandeaux de boîte", "Tranche ou ceinture"], ["11", "2 cartes merci", "Dans la boîte"], ["12-13", "Apéro Provence", "Couvercle, intérieur"], ["14-15", "Gourmandise", "Couvercle, intérieur"]].map(([p, t, o]) => `<tr style="border-top:.25mm dashed ${K.ochre}88"><td style="padding:1.6mm 0;font-weight:bold;color:${K.navy}">${p}</td><td style="font-weight:bold">${t}</td><td style="color:${K.brun}">${o}</td></tr>`).join("")}
    </table>
    <div class="anton" style="color:${K.navy};font-size:12pt;margin-top:6mm">POUR IMPRIMER</div>
    <div style="font-size:8.4pt;line-height:1.45;margin-top:1.4mm">Papier autocollant A5 (ou A4 coupé en deux). Imprimer à <b>100 % / taille réelle</b>, jamais « ajuster à la page ». Étiquettes de pot 70 × 50 mm : fichier « etiquettes-pot-70x50-A4 » (planche A4, 15 par page). Fascicule : fichier « livret-pissaladiere-A4-plie » (A4 recto verso, retourner sur le bord court, plier en deux). Faire un essai sur papier ordinaire et scanner le QR avant le tirage.</div>
  </div>
  <div class="abs dv" style="left:0;right:0;bottom:9mm;text-align:center;font-size:7pt;color:${K.brun};letter-spacing:.2em">PAGE GUIDE · NE PAS IMPRIMER SUR AUTOCOLLANT</div>
</section>`;

/* --------------------------------- assemblage --------------------------------- */
const doc = (titre, pages) => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${titre}</title><style>${CSS}</style></head><body>${pages.join("\n")}${LAYOUT}</body></html>`;

(async () => {
  await initQR();
  fs.mkdirSync(OUT, { recursive: true });
  const sets = {
    "kit-pissaladiere": ["Box La Pissaladière de Ma'", [a5l(panBoite()), fP1(), fP2(), fP3(), fP4(), charte(), planchePastilles(), pageBandeaux(), pageCartes()]],
    "boite-pissaladiere-A5": ["Box La Pissaladière de Ma' · étiquette A5 horizontale", [a5l(panBoite())]],
    "livret-pissaladiere-A5": ["Fascicule La Pissaladière de Ma' · 4 pages A5", [fP1(), fP2(), fP3(), fP4()]],
    "livret-pissaladiere-A4-plie": ["Fascicule La Pissaladière de Ma' · A4 plié en deux", [a4l(fP4(), fP1()), a4l(fP2(), fP3())]],
    "etiquettes-pot-70x50-A4": ["Étiquettes pot 70 x 50 · planche A4", [plancheA4(recto50), plancheA4(verso50)]],
    "anchois-capuchon-40x15": ["Anchois · pastille capuchon 40 x 15 mm", [anchoisSeul()]],
    "anchois-capuchon-planche-A4": ["Anchois · planche A4 de 64 pastilles 40 x 15 mm", [anchoisPlanche()]],
    "boite-pissaladiere-3-par-A4": ["Box Pissaladière · 3 étiquettes 210 x 99 mm par A4", [planche3(etiqBoite("LA PISSALADIÈRE", "DE MA’", "kit de cuisine"))]],
    "box-sucree-3-par-A4": ["Box sucrée · 3 étiquettes 210 x 99 mm par A4", [bordeaux(planche3(etiqBoite("LES GOURMANDISES", "DE MA’", "la box sucrée", 48, 40)))]],
    "etiquettes-70x51-CALAGE-A4": ["Étiquettes 70 x 51 · page de calage", [plancheCalage()]],
    "boite-fait-maison-A4-coupe": ["Box Pissaladière · étiquette Fait maison x 2 (A4 à couper en deux)", [a4deux(a5l(panBoite()), a5l(panBoite()))]],
    "boite-colis-A4-coupe": ["Box Pissaladière · étiquette colis x 2 (A4 à couper en deux)", [a4deux(colisFinal(), colisFinal())]],
    "carnet-voyage-pissaladiere-A4-plie": ["Carnet de voyage La Pissaladière de Ma' · A4 plié", [a4l(cP4(), cP1()), a4l(cP2(), cP3())]],
    "fascicule-EXTERIEUR-267x180": ["Fascicule recette · extérieur (dos + couverture), 267 x 180 mm sur A4", [a4rogne(fP4(), fP1())]],
    "fascicule-INTERIEUR-267x180": ["Fascicule recette · intérieur (les étapes), 267 x 180 mm sur A4", [a4rogne(fP2(), fP3())]],
    "carnet-voyage-EXTERIEUR-A4": ["Carnet de voyage · extérieur (dos + couverture), A4 à plier en A5", [a4l(cP4(), cP1())]],
    "carnet-voyage-INTERIEUR-A4": ["Carnet de voyage · intérieur (les escales), A4 à plier en A5", [a4l(cP2(), cP3())]],
    "carnet-voyage-pissaladiere-A5": ["Carnet de voyage La Pissaladière de Ma' · pages A5", [cP1(), cP2(), cP3(), cP4()]],
    "box-sucree-fait-maison-A4-coupe": ["Box sucrée · étiquette Fait maison x 2 (A4 à couper en deux)", [bordeaux(a4deux(a5l(panBoiteSucree()), a5l(panBoiteSucree())))]],
    "box-sucree-colis-A4-coupe": ["Box sucrée · étiquette colis x 2 (A4 à couper en deux)", [bordeaux(a4deux(colisSucre(), colisSucre()))]],
    "box-sucree-carte-interieur-A4-coupe": ["Box sucrée · carte intérieur x 2 (A4 à couper en deux)", [bordeaux(a4deux(carteSucree(), carteSucree()))]],
    "etiquette-70x51-RECTO-seule": ["Étiquette 70 x 51 · recto seul", [`<section class="etq">${recto50()}</section>`]],
    "etiquette-70x51-VERSO-seule": ["Étiquette 70 x 51 · verso seul", [`<section class="etq">${verso50()}</section>`]],
    "boite-colis-A5": ["Box La Pissaladière de Ma' · étiquette colis A5 horizontal", [colisFinal()]],
    "propositions-boite-colis-A5": ["Propositions box colis · A5 horizontal", [colisA(), colisB(), colisC()]],
    "etiquettes-70x51-RECTO-A4": ["Étiquettes 70 x 51 · planche RECTO", [plancheA4(recto50)]],
    "etiquettes-70x51-VERSO-A4": ["Étiquettes 70 x 51 · planche VERSO", [plancheA4(verso50)]],
    "kit-apero-provence": ["Kit Apéro Provence · A5", [dessus(KITS.apero), interieurIdees("apero")]],
    "kit-gourmandise": ["Kit Gourmandise · A5", [dessus(KITS.gourmandise), interieurIdees("gourmandise")]],
  };
  sets["plaquette-complete"] = ["Plaquette d'impression · Kits de Ma'", [guide(), ...sets["kit-pissaladiere"][1], ...sets["kit-apero-provence"][1], ...sets["kit-gourmandise"][1]]];
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const [nom, [titre, pages]] of Object.entries(sets)) {
    const f = path.join(OUT, nom + ".html");
    fs.writeFileSync(f, doc(titre, pages));
    await page.goto("file://" + f, { waitUntil: "networkidle" });
    await page.waitForSelector("body[data-pret]");
    await page.pdf({ path: path.join(OUT, nom + ".pdf"), preferCSSPageSize: true, printBackground: true });
    console.log("ok", nom);
  }
  // Contrôle : le recto et le verso d'origine refaits à l'identique, à la même échelle, pour comparaison image contre image
  fs.writeFileSync(path.join(OUT, "controle-etiquette.html"), doc("Contrôle", [`<section class="page blanc" style="width:70mm;height:${(70 * LH) / LW * 2}mm">${recto({ ...KITS.pissa.recto, ital: "oignons confits aux anchois", tag: "PRÊT À L'EMPLOI", fab: "08/08/26" })}${echelle(verso({ citation: CITATION_PISSA, ingredients: ING_PISSA, consTitre: "À conserver au frais.", cons: "5 jours après ouverture." }), 70 * MM / LW)}</section>`]).replace("@page { size: 148mm 210mm", `@page { size: 70mm ${((70 * LH) / LW) * 2}mm`));
  await page.goto("file://" + path.join(OUT, "controle-etiquette.html"), { waitUntil: "networkidle" });
  await page.waitForSelector("body[data-pret]");
  await page.pdf({ path: path.join(OUT, "controle-etiquette.pdf"), preferCSSPageSize: true, printBackground: true });
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
