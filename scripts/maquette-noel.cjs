/* Maquette (proposition, non codée dans l'app) : accueil corrigé + offre de Noël + carrousel des box + catégorie Idées cadeaux.
 * Rendu PNG 390 px de large dans docs/maquettes/propositions/. Lancer : NODE_PATH=$(npm root -g) node scripts/maquette-noel.cjs */
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "..");
const SRC = fs.readFileSync(path.join(ROOT, "app", "boutique-ui.js"), "utf8");
const C = { cream: "#EFE7D5", paper: "#FBF6EA", ink: "#241F17", soft: "#8C8068", soft2: "#6E6452", jam: "#7A2B33", caramel: "#B5722B", ok: "#3F7A4B" };
function illu(k, col, px) {
  let b = SRC.match(new RegExp('if \\(k === "' + k + '"\\) return wrap\\(<>([\\s\\S]*?)</>\\);'))[1];
  b = b.replace(/\{leaf\}/g, '<path d="M23 8 Q21 3 16 4 Q18 9 23 10 Z" fill="#6f8f3a"/>').replace(/(fill|stroke)=\{col\}/g, `$1="${col}"`).replace(/(fill|stroke)=\{hl\}/g, '$1="rgba(255,255,255,.30)"')
    .replace(/strokeWidth/g, "stroke-width").replace(/strokeLinecap/g, "stroke-linecap").replace(/<\/?>/g, "");
  return `<svg viewBox="0 0 46 46" width="${px}" height="${px}" style="display:block">${b}</svg>`;
}
const BOX = [
  { nom: "Kit Pissaladière", sous: "Pot d'oignons, anchois, olives, thym + carnet de recette", prix: "29 €", vis: [illu("pissa", "#E0AE55", 46), illu("potpissa", "#b9772e", 40)] },
  { nom: "Kit Gourmandise", sous: "Pain d'épices au miel, oranges confites, caramels", prix: "29 €", vis: [illu("loaf", "#8A5320", 44), illu("caramel", "#9A5E1F", 40)] },
  { nom: "Duo de Noël", sous: "Kit Pissaladière + Kit Gourmandise", prix: "55 €", barre: "58 €", noel: true, vis: [illu("pissa", "#E0AE55", 42), illu("loaf", "#8A5320", 42)] },
  { nom: "Box Apéro", sous: "Crackers, anchoïade, tapenade, confit d'oignon", prix: "17 €", vis: [illu("oignon", "#C08A5A", 40), illu("pissa", "#E0AE55", 40)] },
];
const css = `@import url('https://fonts.googleapis.com/css2?family=Pacifico&family=Raleway:wght@400;500;600;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0} body{background:#E8DFCC;font-family:Raleway,sans-serif;color:${C.ink}}
.scr{width:390px;background:${C.cream};position:relative;overflow:hidden} .script{font-family:Pacifico,cursive;font-weight:400}
.top{display:flex;align-items:center;gap:12px;padding:12px 16px;background:${C.paper};border-bottom:1px solid #241F1718}
.ic{width:40px;height:40px;border-radius:11px;background:#16140F;display:grid;place-items:center;color:#fff;font-size:18px}
.card{margin:14px 12px;background:${C.paper};border-radius:22px;box-shadow:0 6px 20px #241F170f;overflow:hidden}
.tag{display:inline-block;font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}
.btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;border:none;border-radius:13px;padding:15px;font:700 16px Raleway;cursor:pointer}
.note{position:absolute;right:8px;background:#C65A35;color:#fff;font:700 11px Raleway;padding:3px 8px;border-radius:99px;box-shadow:0 2px 6px #0003}
.pill{font-size:13px;font-weight:600;color:${C.jam};background:#7A2B3314;padding:6px 13px;border-radius:20px}`;
const logo = `<div style="width:66px;height:66px;border-radius:50%;background:${C.jam};color:#fff;display:grid;place-items:center;margin:0 auto 12px;box-shadow:0 3px 10px #7A2B3340"><span class="script" style="font-size:19px;line-height:1;white-space:nowrap;letter-spacing:-.3px;transform:translateY(-1px)">C&amp;G</span></div>`;
const carteBox = (b) => `<div style="flex:none;width:252px;background:#fff;border-radius:18px;border:1px solid ${b.noel ? C.jam : "#241F1714"};overflow:hidden;position:relative">
  ${b.noel ? `<div style="position:absolute;top:10px;left:10px;background:${C.jam};color:#fff;font:700 11px Raleway;letter-spacing:.08em;padding:4px 9px;border-radius:99px">OFFRE DE NOËL</div>` : ""}
  <div style="height:104px;background:${b.noel ? "#F3E2DF" : "#F4ECDB"};display:flex;align-items:center;justify-content:center;gap:6px">${b.vis.join("")}</div>
  <div style="padding:12px 14px 14px"><div class="script" style="font-size:21px;color:${C.jam};line-height:1.25">${b.nom}</div>
  <div style="font-size:13.5px;color:${C.soft2};line-height:1.4;margin-top:3px;min-height:38px">${b.sous}</div>
  <div style="display:flex;align-items:center;justify-content:space-between;margin-top:10px"><div><span class="script" style="font-size:22px;color:${C.jam}">${b.prix}</span>${b.barre ? `<span style="font-size:13px;color:${C.soft};text-decoration:line-through;margin-left:6px">${b.barre}</span>` : ""}</div>
  <button class="btn" style="width:auto;padding:10px 16px;font-size:14px;background:${C.jam};color:#fff">Commander</button></div></div></div>`;
const accueil = `<div class="scr" id="a">
  <div class="top"><div class="ic">⌂</div><div><div class="script" style="font-size:21px;color:${C.jam};line-height:1.2">Comme Avant</div><div style="font-size:12px;letter-spacing:.12em;color:${C.soft2};text-transform:uppercase">Confitures &amp; gourmandises</div></div></div>
  <div class="card"><div style="background:#ECE1CC;padding:24px 22px 16px;text-align:center;position:relative">
    <span class="note" style="top:28px">1 · logo dans le cercle</span>
    ${logo}<div style="font-size:12px;color:${C.caramel}">✦ &nbsp; ✦ &nbsp; ✦</div>
    <div class="tag" style="color:${C.soft2};margin-top:6px;font-size:12px;letter-spacing:.18em">Bienvenue · Association artisanale</div>
    <span class="note" style="top:96px">2 · textes plus grands</span>
    <div class="script" style="font-size:38px;color:${C.jam};margin-top:6px;line-height:1.25">Comme Avant</div>
    <div class="script" style="font-size:16.5px;line-height:1.3">Confitures, gourmandises &amp; produits locaux</div>
  </div>
  <div style="padding:16px 18px 6px;text-align:center"><div class="script" style="font-size:22px;color:${C.jam};line-height:1.35">Des goûts et des saveurs d'antan, par amour du goût du vrai.</div>
  <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:7px;margin-top:12px"><span class="pill">Circuit court</span><span class="pill">Fait main</span><span class="pill">Producteurs indépendants</span></div></div>
  <div style="margin:16px 14px 0;border-radius:18px;background:${C.jam};color:#fff;padding:16px 16px 14px;position:relative;overflow:hidden">
    <span class="note" style="top:-2px;right:6px;background:#E3B100;color:${C.ink}">3 · vignette Noël</span>
    <div style="position:absolute;right:-6px;bottom:-4px;opacity:.95">${illu("loaf", "#C98A4B", 86)}</div>
    <div class="tag" style="color:#F3D9A8;font-size:12px">Offre spéciale Noël</div>
    <div class="script" style="font-size:25px;line-height:1.25;margin-top:4px;max-width:230px">Réservez vos pains d'épices</div>
    <div style="font-size:14px;line-height:1.4;margin-top:4px;max-width:220px;opacity:.95">Au miel de nos montagnes. Retrait au marché, avant Noël.</div>
    <button class="btn" style="margin-top:12px;width:auto;padding:11px 20px;background:#fff;color:${C.jam}">Commander ›</button>
  </div>
  <div style="padding:18px 0 4px 14px;position:relative"><span class="note" style="top:12px;right:10px">4 · carrousel des box</span>
    <div class="script" style="font-size:24px;color:${C.jam}">Nos box à offrir</div>
    <div style="font-size:13.5px;color:${C.soft2};margin-top:2px">Faites glisser →</div>
    <div style="display:flex;gap:12px;overflow:hidden;margin-top:10px;padding-bottom:6px">${BOX.map(carteBox).join("")}</div>
    <div style="display:flex;gap:6px;justify-content:center;margin:8px 0 6px">${BOX.map((_, i) => `<i style="width:${i ? 7 : 18}px;height:7px;border-radius:9px;background:${i ? "#C9BCA3" : C.jam}"></i>`).join("")}</div>
  </div>
  <div style="padding:8px 18px 22px"><button class="btn" style="background:#16140F;color:#fff">Bon retour Simon — Commander ›</button>
  <button class="btn" style="margin-top:10px;background:transparent;border:1.5px solid #241F1722;color:${C.jam}">Modifier mes coordonnées</button></div>
  </div></div>`;
const cat = (t, s, open) => `<div style="padding:18px 20px;border-top:1px solid #241F1714;position:relative"><div style="display:flex;justify-content:space-between;align-items:center"><div class="script" style="font-size:25px;color:${C.jam}">${t}</div><span style="font-size:20px;color:${C.soft}">${open ? "⌃" : "⌄"}</span></div><div class="tag" style="color:${C.soft2};font-size:12.5px;letter-spacing:.1em;margin-top:4px;line-height:1.5">${s}</div></div>`;
const ligneProd = (b) => `<div style="display:grid;grid-template-columns:54px 1fr auto;gap:12px;align-items:center;padding:12px 20px;border-top:1px dashed #B5722B44">
  <div style="width:54px;height:54px;border-radius:14px;background:${b.noel ? "#F3E2DF" : "#F4ECDB"};display:grid;place-items:center">${b.vis[0].replace(/width="\d+" height="\d+"/, 'width="40" height="40"')}</div>
  <div><div style="font-weight:700;font-size:16px">${b.nom}${b.noel ? ` <span style="font-size:11px;background:${C.jam};color:#fff;padding:2px 7px;border-radius:99px;vertical-align:2px">NOËL</span>` : ""}</div><div style="font-size:13.5px;color:${C.soft2};line-height:1.35;margin-top:2px">${b.sous}</div></div>
  <div style="text-align:right"><div class="script" style="font-size:20px;color:${C.jam}">${b.prix}</div><button class="btn" style="width:auto;padding:7px 13px;font-size:13px;margin-top:4px;background:${C.jam};color:#fff">+ Ajouter</button></div></div>`;
const saveurs = `<div class="scr" id="b">
  <div class="top"><div class="ic">⌂</div><div><div class="script" style="font-size:21px;color:${C.jam};line-height:1.2">Comme Avant</div><div style="font-size:12px;letter-spacing:.12em;color:${C.soft2};text-transform:uppercase">Confitures &amp; gourmandises</div></div></div>
  <div class="card"><div style="padding:16px 20px 4px;font-size:15px;color:${C.soft2};font-weight:600">‹ Retour</div>
  <div style="text-align:center;padding:4px 0 14px"><div style="font-size:12px;color:${C.caramel}">✦ &nbsp; ✦ &nbsp; ✦</div><div class="script" style="font-size:36px;color:${C.jam}">Nos Saveurs</div><div class="tag" style="color:${C.soft2};font-size:12.5px">Choisissez une catégorie</div></div>
  <div style="position:relative">${cat("Idées cadeaux &amp; fêtes", "Box à offrir · pain d'épices · miel · 7 produits", true)}<span class="note" style="top:6px;right:40px">5 · les 4 box, stock 20</span></div>
  ${BOX.map(ligneProd).join("")}
  ${cat("Confitures", "Fruits frais · locaux · sans traitement · 29 produits")}
  ${cat("Gourmandises", "Fait avec amour · 7 produits")}
  ${cat("Salé", "Fait maison · 10 produits")}
  <div style="height:10px"></div></div></div>`;
const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>${css}</style></head><body><div style="display:flex;gap:24px;padding:24px;align-items:flex-start">${accueil}${saveurs}</div></body></html>`;
(async () => {
  const out = path.join(ROOT, "docs", "maquettes", "propositions");
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, "noel-box.html"), html);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 860, height: 1400 }, deviceScaleFactor: 2 });
  await p.goto("file://" + path.join(out, "noel-box.html"), { waitUntil: "networkidle" }); await p.evaluate(() => document.fonts.ready);
  for (const id of ["a", "b"]) await (await p.$("#" + id)).screenshot({ path: path.join(out, `noel-box-${id === "a" ? "1-accueil" : "2-saveurs"}.png`) });
  await b.close(); console.log("ok");
})();
