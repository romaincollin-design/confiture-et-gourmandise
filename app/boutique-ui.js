"use client";
import { useState, useMemo, useEffect, useRef } from "react";
import {
  ShoppingBag, Plus, Minus, Check, MapPin, Truck, Mail, Tag, Package,
  Users, Settings, ChevronRight, ChevronLeft, ChevronDown, QrCode, Send, CreditCard,
  Smartphone, Power, Store, Sparkles, Trash2, X, MessageCircle, Copy, Lock, Globe,
  Calendar, BarChart3, TrendingUp, Percent, Wallet, Phone, Download, Database,
  Search, Printer, AlertTriangle, Info, ArrowRight, MoreHorizontal, Boxes, LayoutGrid, Heart, Star
} from "lucide-react";
import { supabase } from "../lib/supabase";

const FONT = `
@import url('https://fonts.googleapis.com/css2?family=Pacifico&family=Raleway:wght@400;500;600;700;800;900&display=swap');
* { box-sizing: border-box; -webkit-font-smoothing: antialiased; }
/* Raleway affiche par défaut des chiffres « à l'ancienne » (le 9 descend, le 5 flotte, les colonnes ne s'alignent pas) : on impose des chiffres de même hauteur partout. */
* { font-variant-numeric: lining-nums; }
input, textarea, select { font-family: 'Raleway', sans-serif; }
input::placeholder, textarea::placeholder { color: #A89E89; font-weight: 400; }
input:focus, textarea:focus, select:focus { outline: 2px solid #7A2B3333; outline-offset: 0; }
.ca-scroll::-webkit-scrollbar { width: 8px; }
.ca-scroll::-webkit-scrollbar-thumb { background: #00000018; border-radius: 8px; }
@keyframes caIn { from { opacity: 0; transform: translateY(8px);} to { opacity: 1; transform: none;} }
@keyframes capulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.02); } }
/* fill-mode: on retire le "forwards" (le "both" d'avant). Avec forwards, la derniere image de
   caIn est retenue, et le "transform: none" du keyframe s'y calcule en matrix(1,0,0,1,0,0) --
   une valeur non-none. L'element devient alors pour toujours le bloc conteneur de ses
   descendants en position fixed : chaque fenetre de l'admin (inset: 0) se retrouvait bornee a
   son panneau au lieu de l'ecran. Mesure au navigateur en 390 px : voile de 350x362 au lieu de
   390x900, carte de 393 px de haut qui depassait de 31 px sous son propre voile, et clic
   "a cote" sans effet sur tout le reste de la page. backwards suffit : il n'y a aucun delai,
   et l'image finale (opacite 1, transform none) est deja l'etat naturel de l'element. */
.ca-anim { animation: caIn .35s cubic-bezier(.2,.7,.3,1) backwards; }
/* Coffrets : une grille, des titres de colonnes au bureau ; sur téléphone la ligne s'empile (article en entier, puis qté / achat / total) */
.cof-h, .cof-l { display: grid; grid-template-columns: minmax(0,1fr) 112px 92px 84px 36px; gap: 8px; align-items: end; }
.cof-h { font-size: 13px; letter-spacing: .08em; text-transform: uppercase; color: #8C8068; font-weight: 600; padding: 0 0 6px; }
.cof-h .r { text-align: right; }
.cof-l { padding: 8px 0 2px; border-top: 1px solid #241F1718; }
.cof-l:first-of-type { border-top: none; }
.cof-note { font-size: 11.5px; color: #8C8068; padding: 3px 0 8px; }
.cof-cell { display: block; min-width: 0; }
.cof-lab { display: none; font-size: 13px; letter-spacing: .06em; text-transform: uppercase; color: #8C8068; font-weight: 600; margin-bottom: 3px; }
.np-top { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 14px; }
.np-main { display: grid; grid-template-columns: minmax(0, 1.75fr) minmax(0, 1fr); gap: 16px; align-items: start; }
.np-g2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.np-g2.np-nom { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); }
.np-g3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.np-box { background: #FBF6EA; border: 1px solid #E5DAC0; border-radius: 14px; padding: 10px 12px 12px; min-width: 0; }
@media (max-width: 720px) { .np-top { grid-template-columns: 1fr; gap: 8px; } .np-main { grid-template-columns: 1fr; } .np-g2, .np-g2.np-nom { grid-template-columns: 1fr; } .np-g3 { grid-template-columns: 1fr; } }
.cof-tot { text-align: right; font-weight: 700; font-size: 13.5px; font-variant-numeric: lining-nums tabular-nums; padding-bottom: 10px; white-space: nowrap; }
.cof-c { display: grid; grid-template-columns: minmax(110px,1.5fr) 96px 52px 160px; gap: 8px; align-items: end; padding: 8px 0; border-top: 1px solid #241F1718; }
.cof-c .nom { padding-bottom: 10px; font-size: 13px; }
.cof-stk { font-weight: 700; font-size: 13.5px; text-align: right; padding-bottom: 10px; font-variant-numeric: lining-nums tabular-nums; }
@media (max-width: 720px) {
  .cof-h { display: none; }
  .cof-l { grid-template-columns: minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) 36px; align-items: start; }
  .cof-tot { padding: 10px 0 0; text-align: left; }
  .cof-del { padding-top: 0; }
  .cof-l .cof-art { grid-column: 1 / 4; }
  .cof-l .cof-del { grid-column: 4; grid-row: 1; }
  .cof-lab { display: block; }
  .cof-note { padding-top: 0; }
  .cof-c { grid-template-columns: minmax(0,1fr) 56px minmax(0,1fr); }
  .cof-c .nom { grid-column: 1 / 4; padding-bottom: 0; }
  .cof-h2 { display: none; }
  .cof-stk { text-align: left; }
}
/* Coffrets (maquette v8-17) : catalogue à gauche (>= 1000 px), composition + tuiles à droite. Le tableau et les tuiles
   s'adaptent à LEUR largeur (container queries), pas à celle de l'écran : le même tableau tient à 390 px et à 1280 px. */
.cof2-wrap { display: grid; grid-template-columns: minmax(0,1fr); gap: 16px; align-items: start; }
.cof2-col, .cof2-left { min-width: 0; }
.cof2-col { container-type: inline-size; order: -1; }
@media (min-width: 1000px) { .cof2-wrap { grid-template-columns: clamp(290px, 28vw, 350px) minmax(0,1fr); } .cof2-col { order: 0; } }
.cof2-card { background: #FBF6EA; border: 1px solid #241F1718; border-radius: 16px; padding: 16px; margin-bottom: 12px; }
.cof2-head { display: flex; align-items: center; gap: 14px; margin: 10px 0 16px; }
.cof2-vign { width: 64px; height: 64px; border-radius: 16px; background: #fff; display: grid; place-items: center; flex-shrink: 0; box-shadow: 0 1px 3px #241F1722; }
.cof2-titre { display: block; width: 100%; box-sizing: border-box; font-family: 'Raleway', sans-serif; font-weight: 800; font-size: clamp(26px, 4.2vw, 42px); line-height: 1.2; color: #7A2B33; background: transparent; border: none; border-bottom: 2px dashed transparent; border-radius: 0; padding: 0; outline: none; font-weight: 400; box-shadow: none; }
.cof2-titre:hover, .cof2-titre:focus { border-bottom-color: #7A2B3355; }
.cof2-sub { font-size: 14px; color: #8C8068; margin-top: 2px; }
.cof2-tog { display: flex; width: 100%; align-items: center; justify-content: space-between; background: transparent; border: none; padding: 0; cursor: pointer; text-align: left; }
.cof2-h2t { display: none; margin-bottom: 12px; }
.cof2-catbody.ferme { display: none; }
.cof2-catbody { padding-top: 12px; }
@media (min-width: 1000px) { .cof2-tog { display: none; } .cof2-h2t { display: block; } .cof2-catbody.ferme { display: block; } .cof2-catbody { padding-top: 0; } }
.cof2-addtop { display: flex; width: 100%; align-items: center; justify-content: center; gap: 8px; margin: 0 0 12px; background: #7A2B33; color: #fff; border: none; border-radius: 12px; padding: 13px; font-weight: 700; font-size: 16px; cursor: pointer; }
@media (min-width: 1000px) { .cof2-addtop { display: none; } }
.cof2-seg { display: flex; background: #EFE7D5; border-radius: 12px; padding: 4px; gap: 2px; }
.cof2-seg button { flex: 1 1 0; min-width: 0; border: none; background: transparent; color: #8C8068; font-weight: 700; font-size: 13.5px; padding: 8px 4px; border-radius: 9px; cursor: pointer; white-space: nowrap; }
.cof2-seg button.on { background: #7A2B33; color: #fff; }
.cof2-seg .n { font-size: 11px; opacity: .75; font-variant-numeric: lining-nums tabular-nums; }
.cof2-list { display: grid; gap: 10px; max-height: 420px; overflow-y: auto; padding: 2px; }
@media (min-width: 1000px) { .cof2-list { max-height: min(640px, calc(100vh - 360px)); min-height: 220px; } }
.cof2-prod { display: flex; align-items: center; gap: 10px; background: #FBF6EA; border: 1.5px solid #241F1718; border-radius: 14px; padding: 10px 12px; min-width: 0; }
.cof2-prod.dans { background: #fff; border-color: #7A2B33; }
.cof2-pic { width: 56px; height: 56px; border-radius: 14px; background: #fff; display: grid; place-items: center; flex-shrink: 0; }
.cof2-pt { flex: 1; min-width: 0; font-size: 12.5px; line-height: 1.4; color: #8C8068; }
.cof2-pt b { color: #241F17; font-weight: 700; white-space: nowrap; }
.cof2-pn { font-weight: 700; font-size: 15px; color: #241F17; line-height: 1.25; }
.cof2-ps { color: #8C8068; }
.cof2-plus { width: 42px; height: 42px; border-radius: 21px; border: none; background: #7A2B33; color: #fff; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; padding: 0; }
.cof2-nouv { display: flex; width: 100%; align-items: center; justify-content: center; gap: 6px; margin-top: 12px; background: transparent; color: #7A2B33; border: 1.5px dashed #241F1733; border-radius: 12px; padding: 14px; font-weight: 700; font-size: 15px; cursor: pointer; }
.cof2 { container-type: inline-size; }
.cof2-h, .cof2-r { display: grid; grid-template-columns: minmax(0,1fr) 80px 98px 112px 68px 30px; column-gap: 8px; align-items: center; }
.cof2-h { font-size: 13px; letter-spacing: .1em; text-transform: uppercase; color: #8C8068; font-weight: 600; padding: 4px 0 10px; border-bottom: 1px solid #241F1718; }
.cof2-h .r { text-align: right; } .cof2-h .c { text-align: center; }
.cof2-r { padding: 10px 0; border-top: 1px solid #241F1710; }
.cof2-art { grid-column: 1; grid-row: 1; display: flex; align-items: center; gap: 10px; min-width: 0; }
.cof2-nums { display: contents; }
.cof2-u { grid-column: 2; grid-row: 1; } .cof2-kg { grid-column: 3; grid-row: 1; } .cof2-qte { grid-column: 4; grid-row: 1; } .cof2-cout { grid-column: 5; grid-row: 1; } .cof2-del { grid-column: 6; grid-row: 1; }
.cof2-ap { width: 46px; height: 46px; border-radius: 12px; background: #fff; display: grid; place-items: center; flex-shrink: 0; }
.cof2-an { display: block; min-width: 0; flex: 1; }
.cof2-nm { font-weight: 600; font-size: 15px; line-height: 1.2; color: #241F17; }
.cof2-sel { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; font-size: 16px; }
.cof2-as { display: block; font-size: 12px; color: #8C8068; margin-top: 2px; }
.cof2-lab { display: none; font-size: 10px; letter-spacing: .08em; text-transform: uppercase; color: #8C8068; font-weight: 600; margin-bottom: 3px; }
.cof2-v { display: block; text-align: right; font-size: 14px; font-weight: 600; font-variant-numeric: lining-nums tabular-nums; white-space: nowrap; }
.cof2-uf { position: relative; display: block; }
.cof2-eur { position: absolute; right: 7px; top: 50%; transform: translateY(-50%); font-weight: 700; font-size: 14px; pointer-events: none; color: #241F17; }
.cof2-uf .cof2-in:not(.vide) { padding-right: 22px; }
.cof2-in { width: 100%; box-sizing: border-box; text-align: right; font-weight: 700; font-size: 14px; border: 1px solid transparent; background: transparent; border-radius: 8px; padding: 6px 6px; color: #241F17; font-variant-numeric: lining-nums tabular-nums; outline: none; }
.cof2-in:hover { border-color: #241F1730; } .cof2-in:focus { border-color: #7A2B33; background: #fff; }
.cof2-in.vide { background: #F8DCD6; color: #a6482a; border-radius: 999px; text-align: center; font-size: 12px; padding: 5px 4px; }
.cof2-in.vide::placeholder { color: #a6482a; opacity: 1; font-weight: 600; }
.cof2-in.lib { display: block; resize: none; overflow: hidden; min-height: 0 !important; line-height: 1.2; font-family: inherit; text-align: left; font-weight: 600; font-size: 15px; padding-left: 0; padding-right: 0; border-radius: 0; }
.cof2-ajout { margin-top: 8px; background: #fff; color: #7A2B33; border: 1.5px solid #7A2B33; border-radius: 10px; padding: 9px 14px; font-weight: 600; cursor: pointer; font-size: 13px; }
.cof2-sep { font-size: 13px; letter-spacing: .05em; text-transform: uppercase; color: #B5722B; font-weight: 700; margin: 18px 0 2px; padding-top: 12px; border-top: 1px solid #241F1718; }
.cof2-alerte { margin-top: 14px; background: #F8DCD6; color: #a6482a; border-radius: 12px; padding: 12px 14px; font-size: 14px; font-weight: 500; }
@container (max-width: 600px) {
  .cof2-h { display: none; }
  .cof2-r { grid-template-columns: minmax(0,1fr) 112px 30px; row-gap: 8px; }
  .cof2-art { grid-column: 1; grid-row: 1; } .cof2-qte { grid-column: 2; grid-row: 1; } .cof2-del { grid-column: 3; grid-row: 1; }
  .cof2-nums { display: grid; grid-column: 1 / -1; grid-row: 2; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 8px; align-items: start; }
  .cof2-v { padding-top: 9px; }
  .cof2-u, .cof2-kg, .cof2-cout { grid-column: auto; grid-row: auto; display: block; min-width: 0; }
  .cof2-lab { display: block; }
  .cof2-in { border-color: #241F1722; background: #fff; }
  .cof2-in.vide { background: #F8DCD6; border-color: transparent; }
}
.cof2-tiles { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 12px; margin-top: 12px; }
.cof2-tile { background: #FBF6EA; border: 1px solid #241F1718; border-radius: 16px; padding: 16px; min-height: 168px; display: flex; flex-direction: column; min-width: 0; }
.cof2-tile.noir { background: #16140F; color: #F3ECD6; border-color: #16140F; }
.cof2-tl { font-size: 13px; letter-spacing: .16em; text-transform: uppercase; font-weight: 600; color: #8C8068; min-height: 30px; }
.cof2-tile.noir .cof2-tl { color: #F3ECD6cc; }
.cof2-tv { font-size: 28px; font-weight: 700; line-height: 1.1; margin-top: 4px; }
.cof2-td { font-size: 12.5px; color: #8C8068; margin-top: 8px; }
.cof2-tile.noir .cof2-td { color: #F3ECD6cc; }
.cof2-prix { width: 100%; box-sizing: border-box; font-size: 24px; font-weight: 700; border: 1.5px solid #7A2B3322; border-radius: 10px; background: #fff; padding: 8px 12px; color: #241F17; outline: none; }
.cof2-cons { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; width: 100%; background: transparent; border: none; border-radius: 8px; padding: 4px 2px; cursor: pointer; color: #8C8068; font-size: 15px; }
.cof2-cons b { color: #241F17; } .cof2-cons .v { font-size: 26px; font-weight: 700; color: #241F17; }
.cof2-cons:hover { background: #EFE7D5; }
.cof2-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 16px; }
.cof2-b1, .cof2-b2 { border-radius: 12px; padding: 14px 22px; font-weight: 700; font-size: 16px; display: inline-flex; align-items: center; gap: 7px; }
.cof2-b1 { border: none; }
.cof2-b2 { background: #fff; color: #7A2B33; border: 1.5px solid #7A2B33; cursor: pointer; }
.cof2-leg { flex: 1 1 160px; font-size: 12.5px; color: #8C8068; }
.cof2-extras { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 12px; margin-top: 16px; }
@container (max-width: 560px) { .cof2-tiles { grid-template-columns: minmax(0,1fr); } .cof2-tile { min-height: 0; } .cof2-tl { min-height: 0; margin-bottom: 4px; } .cof2-extras { grid-template-columns: minmax(0,1fr); } .cof2-b1, .cof2-b2 { flex: 1 1 100%; justify-content: center; } }
@media (max-width: 720px) { .cof2-page { padding-bottom: calc(40px + env(safe-area-inset-bottom)); } }
.ca-tap { transition: transform .12s ease, background .15s ease, border-color .15s ease, opacity .15s; }
.ca-tap:active { transform: scale(.97); }
.ca-noscroll { scrollbar-width: none; -webkit-overflow-scrolling: touch; }
.ca-noscroll::-webkit-scrollbar { display: none; }
.pro-shell { display: flex; min-height: 706px; }
.pro-nav { width: 212px; background: #FBF6EA; border-right: 1px solid #241F1718; padding: 12px; flex-shrink: 0; }
.pro-logo { font-family: 'Pacifico', cursive; font-size: 26px; line-height: 1.1; color: #7A2B33; padding: 10px 12px 18px; }
.pro-tab .ic-nav { display: none; }
.pro-tab { width: 100%; display: flex; align-items: center; gap: 10px; border: none; cursor: pointer; padding: 13px 18px; border-radius: 14px; font-size: 16px; font-weight: 500; margin-bottom: 5px; text-align: left; background: transparent; color: #241F17; position: relative; }
.pro-tab.on { background: #16140F; color: #F3ECD6; font-weight: 600; }
.lbl-m, .nav-plus, .pro-plus-wrap { display: none; }
.pro-content { flex: 1; padding: 24px 26px; max-height: 706px; overflow-y: auto; background: #EFE7D5; }
.caisse-mobilebar { display: none; }
.caisse-chip { display: none; }
/* Caisse (maquette 6) : cartes VERTICALES de même hauteur (grand dessin en haut), ticket « Vente en cours » complet à droite. */
.caisse-products { min-width: 0; }
.caisse-seg { display: flex; gap: 4px; padding: 5px; background: #E9E0CB; border-radius: 16px; overflow-x: auto; max-width: 100%; margin-bottom: 14px; -webkit-overflow-scrolling: touch; }
.caisse-seg button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; flex: 1 0 auto; border: none; background: transparent; color: #8C8068; border-radius: 12px; padding: 10px 16px; font-size: 14px; font-weight: 600; cursor: pointer; white-space: nowrap; min-height: 40px; font-family: inherit; }
.caisse-seg button.on { background: #7A2B33; color: #fff; font-weight: 700; }
.caisse-cats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 14px; }
.ccat { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 8px; min-height: 0; padding: 10px 10px 14px; background: #FBF6E9; border: 1px solid #E4D9BF; border-radius: 16px; cursor: pointer; font-family: inherit; color: #3A2A22; }
.ccat:active { transform: scale(.98); }
.ccat-img { width: 100%; height: 148px; background: #fff; border-radius: 14px; display: flex; align-items: center; justify-content: center; }
.ccat-name { font-size: 18px; font-weight: 800; color: #7A2B33; text-align: center; line-height: 1.2; }
.ccat-n { font-size: 12.5px; color: #8C8068; }
.ccat-badge { position: absolute; top: 8px; right: 8px; background: #7A2B33; color: #fff; border-radius: 999px; min-width: 24px; height: 24px; padding: 0 7px; font-size: 12.5px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
.caisse-bar { position: sticky; bottom: 70px; z-index: 5; display: flex; align-items: center; justify-content: space-between; gap: 10px; background: #7A2B33; color: #fff; border: none; border-radius: 14px; padding: 12px 16px; width: 100%; font-size: 15px; font-weight: 700; cursor: pointer; margin-bottom: 14px; box-shadow: 0 6px 18px #7A2B3340; font-family: inherit; }
.caisse-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 1fr; gap: 10px; align-items: stretch; }
.cprod { display: flex; flex-direction: column; align-items: stretch; background: #FBF6EA; border: 1.5px solid #241F1718; border-radius: 16px; padding: 10px 8px 12px; gap: 6px; min-width: 0; }
.cprod-sel { background: #fff; border-color: #7A2B33; }
.cprod-main { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; background: none; border: none; padding: 0; margin: 0; cursor: pointer; font: inherit; color: inherit; }
.cprod-img { width: 100%; max-width: none; aspect-ratio: 1.1 / 1; background: #fff; border-radius: 14px; display: grid; place-items: center; margin-bottom: 4px; }
.cprod-name { font-size: 16px; font-weight: 800; color: #241F17; line-height: 1.25; min-height: 2.5em; display: flex; align-items: center; justify-content: center; }
.cprod-unit { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 2px 6px; font-size: 13px; color: #8C8068; line-height: 1.3; }
.cprod-unit b { font-weight: 700; }
.cprod-price { font-size: 23px; font-weight: 800; color: #7A2B33; font-variant-numeric: lining-nums tabular-nums; margin-top: 2px; }
.cprod-step { height: 46px; display: flex; align-items: center; justify-content: center; }
.cprod-stepper { display: inline-flex; align-items: center; background: #fff; border: 1px solid #241F1726; border-radius: 10px; }
.cprod-stepper button { width: 46px; height: 42px; border: none; background: transparent; color: #7A2B33; cursor: pointer; display: grid; place-items: center; }
.cprod-stepper span { min-width: 26px; text-align: center; font-weight: 700; font-size: 15px; font-variant-numeric: lining-nums tabular-nums; }
.caisse-tkt { background: #FBF6EA; border: 1px solid #241F1718; border-radius: 18px; padding: 16px 16px 18px; box-sizing: border-box; max-width: 100%; }
.caisse-tkt-h { font-size: 13px; letter-spacing: .05em; text-transform: uppercase; color: #8C8068; font-weight: 600; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 8px; border-bottom: 1px solid #241F1718; }
.caisse-tkt-l { padding: 8px 0; border-bottom: 1px solid #241F1718; font-variant-numeric: lining-nums tabular-nums; }
.caisse-tkt-total { font-size: 38px; font-weight: 800; color: #7A2B33; margin: 14px 0 12px; font-variant-numeric: lining-nums tabular-nums; line-height: 1.1; }
.caisse-encaisser { width: 100%; background: #7A2B33; color: #fff; border: none; border-radius: 12px; padding: 16px 14px; font-weight: 700; font-size: 18px; cursor: pointer; font-family: inherit; }
.caisse-encaisser:disabled { opacity: .45; cursor: default; }
@media (min-width: 721px) {
  .caisse-grid { grid-template-columns: repeat(auto-fill, minmax(176px, 1fr)); gap: 12px; }
  .caisse-cats { grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 12px; }
  .caisse-bar { display: none; }
  .cprod { padding: 12px 10px 14px; }
}
@media (min-width: 1000px) {
  .caisse-work { display: grid; grid-template-columns: minmax(0, 1fr) 290px; gap: 20px; align-items: start; }
  .caisse-ticket { position: sticky; top: 0; align-self: start; }
}
/* --- Fiche fournée : une colonne par ingrédient (quantité + son prix dans la même cellule) --- */
/* auto-FILL et non auto-fit : auto-fit ajuste le nombre de colonnes au nombre de cellules,
   donc 7 matieres premieres donnaient 7 colonnes de 132 px et 12 ingredients 8 colonnes de
   114 px — deux grilles qui ne tombaient pas l'une sous l'autre. auto-fill fixe le nombre
   de colonnes sur la LARGEUR disponible : toutes les recettes partagent la meme trame. */
.cmd-wrap { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 16px; align-items: start; }
.cmd-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 14px; align-items: stretch; }
@media (max-width: 1000px) { .cmd-wrap { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 360px) { .cmd-grid { grid-template-columns: minmax(0, 1fr); } }
.pf-ing { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
/* --- Rangées de champs alignées en grille plutôt qu'en flex qui enroule (fin du quinconce) --- */
.pf-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; align-items: end; }
/* Une seule grammaire pour TOUTES les listes de saisie de la fiche fournée : en-tête une
   fois, lignes dessous, colonnes alignées. L'œil n'a pas à réapprendre à lire d'un bloc
   à l'autre. .pf-ing = recette (une cellule par ingrédient), .pf-duo = libellé + montant. */
.pf-duo { display: grid; grid-template-columns: minmax(0, 2fr) 128px 40px; gap: 8px; align-items: end; padding: 5px 0; border-bottom: 1px solid #241F1718; }
.pf-head { border-bottom: none; padding: 6px 0 2px; align-items: end; font-size: 13px; letter-spacing: .05em; text-transform: uppercase; font-weight: 600; color: #8C8068; }
.pf-lbl { display: none; }
/* --- Fiche de fournée : contenu au centre, résumé collant à droite (maquette v8-16) --- */
.fiche-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; align-items: start; }
.fiche-main { min-width: 0; width: 100%; max-width: 780px; }
.pf-ing > div { display: flex; flex-direction: column; min-width: 0; }
.fiche-side { order: -1; min-width: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; align-content: start; }
.fiche-bar { display: none; }
.fiche-nav { display: flex; gap: 4px; position: sticky; top: 0; z-index: 6; background: #E6DCC3; padding: 5px; border-radius: 14px; margin-bottom: 12px; overflow-x: auto; max-width: 100%; }
.fiche-nav-b { flex: 1 0 auto; border: none; background: transparent; color: #241F17; border-radius: 10px; padding: 11px 14px; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap; text-align: center; }
.fiche-nav-b.on { background: #7A2B33; color: #fff; }
.fiche-sec { scroll-margin-top: 72px; max-width: 100%; }
.fiche-tuiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; align-items: stretch; }
.fiche-tuile { display: flex; flex-direction: column; justify-content: flex-start; gap: 4px; min-height: 104px; min-width: 0; background: #fff; border: 1px solid #241F1718; border-radius: 14px; padding: 11px 12px; }
.fiche-tuile .k { font-size: 13px; letter-spacing: .1em; text-transform: uppercase; color: #8C8068; font-weight: 700; line-height: 1.3; min-height: 2.6em; }
.fiche-tuile .v { font-size: 26px; font-weight: 800; color: #241F17; line-height: 1.15; font-variant-numeric: lining-nums tabular-nums; }
.fiche-tuile .s { font-size: 11.5px; color: #8C8068; margin-top: auto; }
.fiche-tuile input { max-width: 100%; }
.fiche-add { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; min-height: 120px; border: 1.5px dashed #7A2B3366; border-radius: 14px; background: transparent; color: #7A2B33; font-weight: 700; font-size: 13.5px; cursor: pointer; }
.fiche-valider-bas { display: block; }
.fiche-fmt-wrap { width: 100%; max-width: 100%; overflow-x: auto; margin-bottom: 14px; }
.fiche-fmt { width: 100%; border-collapse: collapse; font-size: 13px; min-width: 560px; font-variant-numeric: lining-nums tabular-nums; }
.fiche-fmt th { text-align: left; font-size: 13px; letter-spacing: .08em; text-transform: uppercase; color: #8C8068; font-weight: 700; padding: 6px 8px; border-bottom: 1px solid #241F1718; white-space: nowrap; }
.fiche-fmt td { padding: 9px 8px; border-bottom: 1px solid #241F1710; vertical-align: middle; }
@media (min-width: 900px) {
  .fiche-grid { grid-template-columns: minmax(0, 780px) 290px; gap: 20px; }
  .fiche-side { order: 0; position: sticky; top: 16px; grid-template-columns: 1fr; }
  .fiche-valider-bas { display: none !important; }
}
@media (max-width: 719px) {
  .fiche-side { display: none; }
  /* sticky ne colle à l'écran que si .pro-content ne défile pas lui-même (la page défile sur téléphone) */
  .pro-content { overflow: visible; }
  .fiche-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; position: sticky; top: 0; z-index: 8; background: #16140F; color: #fff; border-radius: 12px; padding: 9px 13px; margin-bottom: 8px; }
  .fiche-nav { top: 56px; flex-wrap: wrap; overflow: visible; }
  .fiche-nav-b { flex: 1 1 30%; padding: 9px 6px; font-size: 12.5px; }
  .fiche-sec { scroll-margin-top: 170px; }
}
.pf-prix { display: flex; align-items: center; gap: 5px; margin-top: 3px; }
/* Largeur FIXE : « €/kg », « €/L » et « €/u » n'ont pas la même longueur, sans elle les
   champs de prix n'auraient pas tous la même largeur d'une ligne à l'autre. */
.pf-unit { flex: 0 0 34px; font-size: 10.5px; color: #A89E89; font-weight: 600; white-space: nowrap; }

/* --- Tableaux larges : on laisse glisser le tableau, jamais la page --- */
.pro-tablewrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }

@media (max-width: 720px) {
  /* Le ticket de caisse remonte au-dessus de la barre d'onglets, sinon il la recouvre. */
  .caisse-chip { display: inline-block; }
  .caisse-closebtn, .caisse-lbl, .caisse-hint, .hdr-tag { display: none !important; }
  .caisse-mobilebar { display: flex; position: fixed; left: 14px; right: 14px; bottom: calc(76px + env(safe-area-inset-bottom)); z-index: 60; background: #7A2B33; color: #fff; border: none; border-radius: 14px; padding: 14px 16px; align-items: center; justify-content: space-between; box-shadow: 0 12px 28px -10px #00000070; cursor: pointer; }
  .pro-shell { flex-direction: column; min-height: 0; }
  /* Onglets en BAS sur téléphone : au marché on tient l'appareil d'une main, le haut de
     l'écran n'est pas atteignable. Même liste, même ordre — seule la position change. */
  .pro-nav { position: fixed; left: 0; right: 0; bottom: 0; z-index: 70; width: 100%; box-sizing: border-box; display: flex; gap: 2px; overflow-x: hidden; border-right: none; border-bottom: none; border-top: 1px solid #241F1718; padding: 6px 6px calc(6px + env(safe-area-inset-bottom)); box-shadow: 0 -8px 22px -14px #00000066; }
  /* 4 onglets fixes + « Plus » (les autres sont dans la grille .pro-plus) : cinq colonnes égales, jamais de défilement */
  .pro-nav .nav-extra, .lbl-d, .pro-logo { display: none !important; }
  /* Alignement téléphone : onglets en grille (plus de texte coupé), tableau de marge utile, jours lisibles, cartes de caisse compactes */
  .crm-seg { display: grid !important; grid-template-columns: 1fr 1fr; }
  .crm-seg button { white-space: normal; font-size: 13.5px !important; padding: 10px 6px !important; }
  .caisse-seg { flex-wrap: wrap; overflow: visible; }
  .caisse-seg button { flex: 1 1 28%; padding: 10px 8px; }
  .m-hide { display: none; }
  .st-marge { min-width: 0 !important; }
  .st-marge th { font-size: 12px !important; white-space: nowrap; padding-left: 2px !important; padding-right: 2px !important; }
  .st-marge td { padding-left: 2px !important; padding-right: 2px !important; font-size: 14px; }
  .st-marge td:first-child { max-width: 112px; }
  .st-marge td:first-child > div > span:first-child { width: 30px !important; height: 30px !important; }
  .st-dow { display: none; }
  .vente-l { white-space: normal !important; overflow: visible !important; text-overflow: clip !important; }
  .caisse-grid { grid-auto-rows: auto; }
  .pro-tab .ic-nav { display: inline-block; }
  .lbl-m { display: inline; }
  .nav-plus { display: flex; }
  .pro-nav button { width: auto !important; flex: 1 1 0; min-width: 0; flex-direction: column; gap: 3px !important; white-space: nowrap; margin-bottom: 0 !important; font-size: 10.5px !important; padding: 7px 2px !important; justify-content: center; align-items: center; }
  .pro-tab.on { background: transparent; color: #7A2B33; box-shadow: inset 0 2px 0 #7A2B33; border-radius: 0 0 10px 10px; }
  .pro-plus-wrap { display: block; position: fixed; inset: 0; z-index: 69; background: #16140f66; }
  .pro-plus { position: absolute; left: 0; right: 0; bottom: calc(56px + env(safe-area-inset-bottom)); background: #FBF6EA; border-radius: 18px 18px 0 0; padding: 16px 14px 22px; box-shadow: 0 -12px 30px -16px #00000070; }
  .pro-plus-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  .pro-plus-item { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-height: 66px; padding: 10px 4px; background: #fff; border: 1px solid #e3d9c0; border-radius: 12px; font-size: 12px; font-weight: 600; color: #241F17; cursor: pointer; text-align: center; }
  .pro-plus-item.on { background: #7A2B33; border-color: #7A2B33; color: #fff; }
  .pro-badge { position: absolute; top: 5px; right: 8px; min-width: 18px; height: 18px; border-radius: 9px; background: #B5722B; color: #fff; font-size: 11px; font-style: normal; display: grid; place-items: center; padding: 0 5px; box-sizing: border-box; }
  .pro-content { max-height: none; padding: 16px 14px calc(150px + env(safe-area-inset-bottom)); }
  /* Les grilles à colonnes fixes de l'admin (fiche produit, coordonnées client, promos,
     réglages) tenaient sur 6 colonnes : illisibles sur un téléphone. */
  .pro-cols { grid-template-columns: 1fr !important; }
  .cmd-onglets { display: flex !important; width: 100%; box-sizing: border-box; }
  .cmd-onglets button { flex: 1 1 auto; padding: 10px 6px !important; font-size: 13.5px !important; }
  .pro-cols2 { grid-template-columns: 1fr 1fr !important; }
  .pf-ing { grid-template-columns: repeat(2, 1fr); }
  .pf-row { grid-template-columns: repeat(2, 1fr); }
  /* Cinq colonnes ne tiennent pas sur un téléphone : l'en-tête disparaît et chaque champ
     reprend son propre libellé. Le nom sur toute la largeur, quantité et unité côte à côte. */
  .pf-head { display: none; }
  .pf-duo { grid-template-columns: 1fr 40px; gap: 6px 8px; padding: 9px 0; }
  .pf-duo > :nth-child(1) { grid-column: 1; grid-row: 1; }
  .pf-duo > :nth-child(3) { grid-column: 2; grid-row: 1; align-self: end; }
  .pf-duo > :nth-child(2) { grid-column: 1 / 3; grid-row: 2; }
  .pf-lbl { display: block; }
  .pf-unit { display: none; }
  .pf-prix { margin-top: 0; }
  /* Cibles tactiles : 44 px minimum, sinon on tape à côté sur un stand de marché. */
  .pro-content input, .pro-content select, .pro-content textarea { font-size: 16px; min-height: 42px; }
  .pro-content table { font-size: 12px; }
}
/* Sous 360 px (petits iPhone) deux colonnes deviennent illisibles : on passe à une. */
@media (max-width: 359px) {
  .pf-ing, .pf-row, .pro-cols2 { grid-template-columns: 1fr !important; }
}
/* --- Stock --- */
.stk-tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-bottom: 16px; }
.stk-tuile { border-radius: 16px; padding: 16px 18px; min-height: 142px; box-sizing: border-box; display: flex; flex-direction: column; min-width: 0; }
.stk-tl { font-size: 13px; letter-spacing: .05em; text-transform: uppercase; font-weight: 600; line-height: 1.25; min-height: 2.5em; }
.stk-tv { font-size: 34px; font-weight: 700; line-height: 1.1; margin-top: 4px; font-variant-numeric: lining-nums tabular-nums; }
.stk-td { font-size: 13.5px; margin-top: 6px; line-height: 1.3; }
.stk-filtres { display: inline-flex; max-width: 100%; overflow-x: auto; gap: 4px; padding: 6px; border-radius: 16px; background: #E9E0CB; margin-bottom: 16px; box-sizing: border-box; }
.stk-f { border: none; background: transparent; color: #8C8068; font-weight: 600; font-size: 15px; padding: 11px 22px; border-radius: 12px; cursor: pointer; white-space: nowrap; font-variant-numeric: lining-nums tabular-nums; }
.stk-f.on { background: #7A2B33; color: #fff; }
.stk-liste { background: #FBF6EA; border-radius: 18px; padding: 8px 18px 14px; width: 100%; max-width: 100%; box-sizing: border-box; font-variant-numeric: lining-nums tabular-nums; }
.stk-head, .stk-row { display: grid; grid-template-columns: 56px minmax(0, 1fr) 210px 124px 110px 88px; gap: 14px; align-items: center; }
.stk-head { padding: 14px 0 10px; font-size: 13px; letter-spacing: .05em; text-transform: uppercase; color: #8C8068; font-weight: 600; border-bottom: 1px solid #241F1718; }
.stk-cat { margin: 0 -18px; padding: 12px 18px; background: #F3EBD8; font-size: 16px; letter-spacing: .1em; text-transform: uppercase; color: #8C8068; font-weight: 500; border-bottom: 1px solid #241F1718; }
.stk-row { padding: 14px 0 12px; }
.stk-pic { width: 56px; height: 56px; border-radius: 12px; background: #fff; display: grid; place-items: center; flex-shrink: 0; }
.stk-nom { min-width: 0; }
.stk-stepper { display: inline-flex; align-items: center; background: #fff; border: 1.5px solid #E3D9C0; border-radius: 13px; padding: 2px; }
.stk-sb { width: 38px; height: 38px; border: none; background: transparent; color: #7A2B33; display: grid; place-items: center; cursor: pointer; border-radius: 10px; }
.stk-sb:disabled { opacity: .35; cursor: default; }
.stk-q { min-width: 40px; text-align: center; font-size: 18px; font-weight: 700; color: #241F17; }
.stk-step { justify-self: center; }
.stk-val { text-align: right; }
.stk-pas { justify-self: end; }
@media (max-width: 720px) {
  .stk-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .stk-tuile { min-height: 132px; padding: 14px; }
  .stk-tv { font-size: 28px; }
  .stk-filtres { display: grid; grid-template-columns: 1fr 1fr; width: 100%; overflow: visible; }
  .stk-f { padding: 10px 6px; font-size: 14px; text-align: center; white-space: normal; }
  .stk-head { display: none; }
  .stk-liste { padding: 4px 14px 12px; }
  .stk-cat { margin: 0 -14px; padding: 10px 14px; font-size: 14px; }
  .stk-row { grid-template-columns: 52px minmax(0, 1fr) auto; grid-template-areas: "pic nom pas" "couv couv couv" "step step val"; gap: 8px 12px; padding: 14px 0 12px; }
  .stk-pic { grid-area: pic; width: 52px; height: 52px; }
  .stk-nom { grid-area: nom; }
  .stk-pas { grid-area: pas; align-self: start; }
  .stk-couv { grid-area: couv; }
  .stk-step { grid-area: step; justify-self: start; }
  .stk-val { grid-area: val; }
}
/* --- Tableau de bord / Aujourd'hui : chiffres alignés, puces de période --- */
.pro-content { font-variant-numeric: lining-nums; }
.crm-show-sm { display: none; }
@media (max-width: 899px) { .crm-grid { grid-template-columns: minmax(0, 1fr) !important; } }
@media (max-width: 719px) { .crm-t td, .crm-t th { padding-left: 4px !important; padding-right: 4px !important; } .crm-hide-sm { display: none; } .crm-show-sm { display: block; } }
.stat-chip { display: inline-flex; align-items: center; gap: 4px; border: none; border-radius: 20px; padding: 3px 10px; font-size: 11.5px; font-weight: 600; cursor: pointer; background: #ebe4d2; color: #8C8068; white-space: nowrap; }
.stat-chip.on { background: #16140F; color: #fff; }
.stat-ic { background: transparent; border: none; padding: 0 2px; color: inherit; display: inline-grid; place-items: center; cursor: pointer; }
.stat-ic:disabled { opacity: .35; cursor: default; }
.stat-duo { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 12px; margin-top: 12px; align-items: start; }
.stat-duo.gest-open .stat-gest { grid-column: 1 / -1; }
.stat-h1 { font-size: 30px; }
@media (max-width: 720px) {
  .stat-chip { padding: 8px 12px; font-size: 13px; }
  .stat-ic { padding: 6px; }
  .stat-duo { grid-template-columns: minmax(0, 1fr); }
  .stat-h1 { font-size: 26px; }
  .stat-ligne { padding: 9px 0 !important; font-size: 14px !important; }
}
`;

const C = {
  cream: "#EFE7D5", paper: "#FBF6EA", board: "#16140F", chalk: "#F3ECD6",
  ink: "#241F17", soft: "#8C8068", soft2: "#6E6452", line: "#241F1718",
  jam: "#7A2B33", caramel: "#B5722B", ok: "#3F7A4B",
};
const LOGOFONT = "'Pacifico', cursive";
const TITRE = "'Raleway', system-ui, sans-serif";
const SANS = "'Raleway', system-ui, sans-serif";
const eur = (n) => (Number.isInteger(n) ? n + " €" : n.toFixed(2).replace(".", ",") + " €");
const csvCell = (v) => { const s = String(v ?? ""); return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const downloadCSV = (filename, header, rows) => {
  try {
    const lines = [header, ...rows].map((r) => r.map(csvCell).join(";"));
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; document.body.appendChild(a); a.click();
    document.body.removeChild(a); setTimeout(() => URL.revokeObjectURL(url), 1500);
  } catch (e) {}
};
const copyText = (t) => { try { navigator.clipboard && navigator.clipboard.writeText(t); } catch (e) {} };

const BRAND = { name: "Comme Avant", tag: "Confitures & gourmandises", tel: "06 13 54 52 24", wa: "33613545224", email: "confituresetgourmandise@gmail.com" };
const VCARD = `BEGIN:VCARD
VERSION:3.0
FN:Comme Avant — Confitures & gourmandises
ORG:Comme Avant (association)
TEL;TYPE=CELL:06 13 54 52 24
EMAIL:confituresetgourmandise@gmail.com
NOTE:Des goûts et des saveurs d'antan. Circuit court, fait main.
END:VCARD`;
const VCARD_HREF = "data:text/vcard;charset=utf-8," + encodeURIComponent(VCARD);

const CAT_ORDER = ["Confitures", "Gelées", "Gourmandises", "Coffrets", "Salé", "Miel", "Crème de marron", "Produits locaux", "Bientôt"];
const FETES = "Idées cadeaux & fêtes";
const CAT_SUB = {
  [FETES]: "pain d'épices · miel · coffrets à offrir",
  Coffrets: "prêts à offrir",
  Confitures: "fruits frais · locaux · sans traitement",
  "Gelées": "fruits frais · locaux · sans traitement",
  Gourmandises: "fait avec amour",
  "Salé": "fait maison",
  Miel: "récolte locale",
  "Crème de marron": "fait maison",
  "Produits locaux": "du coin, faits près d'ici",
  "Bientôt": "très bientôt en pot",
};

const SEED_PRODUCTS = [
  { id: "orange-amere", name: "Oranges amères", cat: "Confitures", price: 7, unit: "pot 250g", stock: 12, illu: "orange", col: "#C25E1E" },
  { id: "orange-amere-340", name: "Oranges amères", cat: "Confitures", price: 9, unit: "pot 340g", stock: 12, illu: "orange", col: "#C25E1E" },
  { id: "orange-douce", name: "Oranges douces", cat: "Confitures", price: 7, unit: "pot 250g", stock: 10, illu: "orange", col: "#E07A1F" },
  { id: "orange-douce-340", name: "Oranges douces", cat: "Confitures", price: 9, unit: "pot 340g", stock: 10, illu: "orange", col: "#E07A1F" },
  { id: "quetsche", name: "Quetsche", cat: "Confitures", price: 7, unit: "pot 250g", stock: 9, illu: "plum", col: "#5B2A4A" },
  { id: "quetsche-340", name: "Quetsche", cat: "Confitures", price: 9, unit: "pot 340g", stock: 9, illu: "plum", col: "#5B2A4A" },
  { id: "reine-claude", name: "Reine Claude", cat: "Confitures", price: 7, unit: "pot 250g", stock: 8, illu: "plum", col: "#7E8B3A" },
  { id: "reine-claude-340", name: "Reine Claude", cat: "Confitures", price: 9, unit: "pot 340g", stock: 8, illu: "plum", col: "#7E8B3A" },
  { id: "mure", name: "Mûre", cat: "Confitures", price: 7, unit: "pot 250g", stock: 7, illu: "mure", col: "#5B2150" },
  { id: "mure-340", name: "Mûre", cat: "Confitures", price: 9, unit: "pot 340g", stock: 7, illu: "mure", col: "#5B2150" },
  { id: "pomme", name: "Pomme", cat: "Confitures", price: 7, unit: "pot 250g", stock: 14, illu: "apple", col: "#B23A2E" },
  { id: "pomme-340", name: "Pomme", cat: "Confitures", price: 9, unit: "pot 340g", stock: 14, illu: "apple", col: "#B23A2E" },
  { id: "citron", name: "Citron", cat: "Confitures", price: 7, unit: "pot 250g", stock: 11, illu: "lemon", col: "#E3B100" },
  { id: "citron-340", name: "Citron", cat: "Confitures", price: 9, unit: "pot 340g", stock: 11, illu: "lemon", col: "#E3B100" },
  { id: "citron-bergamotte", name: "Citron Bergamotte", cat: "Confitures", price: 7, unit: "pot 250g", stock: 6, illu: "lemon", col: "#C9D14A" },
  { id: "citron-bergamotte-340", name: "Citron Bergamotte", cat: "Confitures", price: 9, unit: "pot 340g", stock: 6, illu: "lemon", col: "#C9D14A" },
  { id: "citron-gingembre", name: "Citron Gingembre", cat: "Confitures", price: 7, unit: "pot 250g", stock: 6, illu: "lemon", col: "#D8A93A" },
  { id: "citron-gingembre-340", name: "Citron Gingembre", cat: "Confitures", price: 9, unit: "pot 340g", stock: 6, illu: "lemon", col: "#D8A93A" },
  { id: "gelee-citron", name: "Gelée de Citron", cat: "Gelées", price: 7, unit: "pot 250g", stock: 8, illu: "lemon", col: "#E3B100" },
  { id: "gelee-citron-340", name: "Gelée de Citron", cat: "Gelées", price: 9, unit: "pot 340g", stock: 8, illu: "lemon", col: "#E3B100" },
  { id: "gelee-orange", name: "Gelée d'Orange amère", cat: "Gelées", price: 7, unit: "pot 250g", stock: 7, illu: "orange", col: "#C25E1E" },
  { id: "gelee-orange-340", name: "Gelée d'Orange amère", cat: "Gelées", price: 9, unit: "pot 340g", stock: 7, illu: "orange", col: "#C25E1E" },
  { id: "gelee-pomme", name: "Gelée de Pomme", cat: "Gelées", price: 7, unit: "pot 250g", stock: 9, illu: "apple", col: "#B23A2E" },
  { id: "gelee-pomme-340", name: "Gelée de Pomme", cat: "Gelées", price: 9, unit: "pot 340g", stock: 9, illu: "apple", col: "#B23A2E" },
  { id: "gelee-coing", name: "Gelée de Coing", cat: "Gelées", price: 7, unit: "pot 250g", stock: 5, illu: "quince", col: "#D8A93A" },
  { id: "gelee-coing-340", name: "Gelée de Coing", cat: "Gelées", price: 9, unit: "pot 340g", stock: 5, illu: "quince", col: "#D8A93A" },
  { id: "caramels", name: "Caramels au beurre salé", cat: "Gourmandises", price: 4, unit: "sachet 100g", stock: 20, illu: "caramel", col: "#9A5E1F" },
  { id: "cake-13", name: "Cake aux fruits confits", cat: "Gourmandises", price: 13, unit: "part ≈ 340 g · 38 €/kg", stock: 6, illu: "cake", col: "#A9712E" },
  { id: "cake-14", name: "Cake aux fruits confits", cat: "Gourmandises", price: 14, unit: "part ≈ 370 g · 38 €/kg", stock: 6, illu: "cake", col: "#A9712E" },
  { id: "pain-13", name: "Pain d'épices", cat: "Gourmandises", price: 13, unit: "part ≈ 370 g · 35 €/kg", stock: 6, illu: "loaf", col: "#8A5A24" },
  { id: "pain-14", name: "Pain d'épices", cat: "Gourmandises", price: 14, unit: "part 400 g · 35 €/kg", stock: 6, illu: "loaf", col: "#8A5A24" },
  { id: "pissa-part", name: "Pissaladière", cat: "Salé", price: 3, unit: "à la part", stock: 24, illu: "pissa", col: "#7A6A2A" },
  { id: "pissa-1", name: "Pissaladière", cat: "Salé", price: 33, unit: "1 plaque (12 parts)", stock: 4, illu: "pissa", col: "#7A6A2A" },
  { id: "pissa-2", name: "Pissaladière", cat: "Salé", price: 60, unit: "2 plaques · 30 €/plaque", stock: 2, illu: "pissa", col: "#7A6A2A" },
  { id: "miel", name: "Miel", cat: "Miel", price: 12, unit: "pot 500g", stock: 10, illu: "miel", col: "#D9A441" },
  { id: "creme-marron", name: "Crème de marron", cat: "Crème de marron", price: 10, unit: "pot 500g", stock: 10, illu: "marron", col: "#7A4A26" },
  { id: "fraise", name: "Fraise", cat: "Bientôt", price: 7, unit: "pot 250g", stock: 0, soon: true, illu: "berry", col: "#C0392B" },
  { id: "abricot", name: "Abricot", cat: "Bientôt", price: 7, unit: "pot 250g", stock: 0, soon: true, illu: "apricot", col: "#E08A2E" },
  { id: "nefle", name: "Nèfle", cat: "Bientôt", price: 7, unit: "pot 250g", stock: 0, soon: true, illu: "apricot", col: "#C98A3A" },
];
const SEED_ORDERS = [];
const SEED_SALES = [];
const SEED_CLIENTS = [];

/* ---------- Illustrations façon étiquette ---------- */
/* Pictos des ingrédients et emballages (même style que Illu : 46x46, aplats, reflet). Clé choisie par le nom. */
const ING_SVG = {"huile": "<svg width=\"34\" height=\"34\" viewBox=\"0 0 46 46\" style=\"display: block;\"><rect x=\"19\" y=\"4\" width=\"8\" height=\"8\" rx=\"2\" fill=\"#6f8f3a\"></rect><path d=\"M19 12 h8 l5 9 v15 q0 5 -5 5 h-8 q-5 0 -5 -5 v-15 z\" fill=\"#C9A227\"></path><rect x=\"14\" y=\"26\" width=\"18\" height=\"10\" fill=\"#F7F1E2\" opacity=\".85\"></rect><path d=\"M23 28 q-3 4 0 6 q3 -2 0 -6\" fill=\"#6f8f3a\"></path><ellipse cx=\"19\" cy=\"20\" rx=\"1.8\" ry=\"4\" fill=\"rgba(255,255,255,.30)\"></ellipse></svg>", "sel": "<svg width=\"34\" height=\"34\" viewBox=\"0 0 46 46\" style=\"display: block;\"><path d=\"M14 18 h18 l-2 21 q0 3 -3 3 h-8 q-3 0 -3 -3 z\" fill=\"#F4F1EA\" stroke=\"#D9D2C2\" stroke-width=\"1\"></path><path d=\"M15 18 q8 -11 16 0 z\" fill=\"#9AA5AD\"></path><g fill=\"#7a838a\"><circle cx=\"21\" cy=\"12\" r=\"1\"></circle><circle cx=\"25\" cy=\"11\" r=\"1\"></circle><circle cx=\"23\" cy=\"15\" r=\"1\"></circle></g><ellipse cx=\"18\" cy=\"29\" rx=\"1.8\" ry=\"6\" fill=\"rgba(255,255,255,.30)\"></ellipse></svg>", "poivre": "<svg width=\"34\" height=\"34\" viewBox=\"0 0 46 46\" style=\"display: block;\"><path d=\"M16 14 h14 l3 25 q0 3 -3 3 h-14 q-3 0 -3 -3 z\" fill=\"#4A3A32\"></path><rect x=\"19\" y=\"6\" width=\"8\" height=\"8\" rx=\"3\" fill=\"#8a6a4a\"></rect><g fill=\"#241F17\"><circle cx=\"20\" cy=\"26\" r=\"2\"></circle><circle cx=\"26\" cy=\"30\" r=\"2\"></circle><circle cx=\"22\" cy=\"35\" r=\"2\"></circle></g><ellipse cx=\"18\" cy=\"28\" rx=\"1.8\" ry=\"7\" fill=\"rgba(255,255,255,.30)\"></ellipse></svg>", "anchois": "<svg width=\"34\" height=\"34\" viewBox=\"0 0 46 46\" style=\"display: block;\"><ellipse cx=\"23\" cy=\"28\" rx=\"16\" ry=\"9\" fill=\"#C9CED3\"></ellipse><ellipse cx=\"23\" cy=\"26\" rx=\"14\" ry=\"7\" fill=\"#EFEAD9\"></ellipse><path d=\"M10 25 q12 -9 24 0 q-12 5 -24 0 z\" fill=\"#8B5A43\"></path><path d=\"M11 29 q12 -8 24 0 q-12 5 -24 0 z\" fill=\"#A0664D\"></path><circle cx=\"13\" cy=\"24.5\" r=\"1\" fill=\"#241F17\"></circle></svg>", "thym": "<svg width=\"34\" height=\"34\" viewBox=\"0 0 46 46\" style=\"display: block;\"><path d=\"M23 42 q0 -18 4 -34\" stroke=\"#5E7F3A\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"></path><g fill=\"#7d9a46\"><ellipse cx=\"19\" cy=\"30\" rx=\"4\" ry=\"2\" transform=\"rotate(-30 19 30)\"></ellipse><ellipse cx=\"27\" cy=\"26\" rx=\"4\" ry=\"2\" transform=\"rotate(30 27 26)\"></ellipse><ellipse cx=\"19\" cy=\"21\" rx=\"4\" ry=\"2\" transform=\"rotate(-30 19 21)\"></ellipse><ellipse cx=\"28\" cy=\"16\" rx=\"4\" ry=\"2\" transform=\"rotate(30 28 16)\"></ellipse><ellipse cx=\"22\" cy=\"11\" rx=\"3.6\" ry=\"1.8\" transform=\"rotate(-30 22 11)\"></ellipse></g></svg>", "ail": "<svg width=\"34\" height=\"34\" viewBox=\"0 0 46 46\" style=\"display: block;\"><path d=\"M23 8 q-1 -4 2 -5\" stroke=\"#9AA27A\" stroke-width=\"1.7\" fill=\"none\" stroke-linecap=\"round\"></path><path d=\"M23 9 q13 7 13 19 q0 11 -13 11 q-13 0 -13 -11 q0 -12 13 -19 z\" fill=\"#F4EEDF\" stroke=\"#DCD2B8\" stroke-width=\"1\"></path><g stroke=\"#C9B994\" stroke-width=\"1.2\" fill=\"none\"><path d=\"M23 10 q-6 13 -4 28\"></path><path d=\"M23 10 q6 13 4 28\"></path></g><ellipse cx=\"17\" cy=\"26\" rx=\"2.2\" ry=\"4\" fill=\"rgba(255,255,255,.30)\" transform=\"rotate(-15 17 26)\"></ellipse></svg>", "farine": "<svg width=\"34\" height=\"34\" viewBox=\"0 0 46 46\" style=\"display: block;\"><path d=\"M12 12 h22 l2 28 q0 3 -3 3 h-20 q-3 0 -3 -3 z\" fill=\"#F2E8D0\" stroke=\"#DCCFAE\" stroke-width=\"1\"></path><path d=\"M12 12 q11 -7 22 0 z\" fill=\"#E4D6B2\"></path><rect x=\"16\" y=\"22\" width=\"14\" height=\"9\" rx=\"2\" fill=\"#B5722B\" opacity=\".85\"></rect><path d=\"M19 27 h8\" stroke=\"#F2E8D0\" stroke-width=\"1.6\" stroke-linecap=\"round\"></path></svg>", "sucre": "<svg width=\"34\" height=\"34\" viewBox=\"0 0 46 46\" style=\"display: block;\"><rect x=\"9\" y=\"22\" width=\"15\" height=\"15\" rx=\"2\" fill=\"#FBFBF6\" stroke=\"#E1DDD0\" stroke-width=\"1\"></rect><rect x=\"22\" y=\"26\" width=\"15\" height=\"12\" rx=\"2\" fill=\"#F4F1E8\" stroke=\"#E1DDD0\" stroke-width=\"1\"></rect><rect x=\"15\" y=\"9\" width=\"15\" height=\"15\" rx=\"2\" fill=\"#FFFFFF\" stroke=\"#E1DDD0\" stroke-width=\"1\"></rect><ellipse cx=\"19\" cy=\"14\" rx=\"2.4\" ry=\"1.6\" fill=\"rgba(255,255,255,.30)\"></ellipse></svg>", "oeuf": "<svg width=\"34\" height=\"34\" viewBox=\"0 0 46 46\" style=\"display: block;\"><path d=\"M23 6 q11 0 11 18 q0 14 -11 14 q-11 0 -11 -14 q0 -18 11 -18 z\" fill=\"#F3E3C8\" stroke=\"#E0CBA6\" stroke-width=\"1\"></path><ellipse cx=\"18\" cy=\"17\" rx=\"2.4\" ry=\"5\" fill=\"rgba(255,255,255,.30)\" transform=\"rotate(-15 18 17)\"></ellipse></svg>", "vin": "<svg width=\"34\" height=\"34\" viewBox=\"0 0 46 46\" style=\"display: block;\"><path d=\"M20 4 h6 v10 q6 5 6 14 v10 q0 4 -4 4 h-10 q-4 0 -4 -4 v-10 q0 -9 6 -14 z\" fill=\"#C8D77A\"></path><rect x=\"14\" y=\"26\" width=\"18\" height=\"10\" fill=\"#F7F1E2\" opacity=\".9\"></rect><path d=\"M20 30 h6 M21 33 h4\" stroke=\"#B5722B\" stroke-width=\"1.3\" stroke-linecap=\"round\"></path><ellipse cx=\"18\" cy=\"22\" rx=\"1.8\" ry=\"5\" fill=\"rgba(255,255,255,.30)\"></ellipse></svg>", "olive": "<svg width=\"34\" height=\"34\" viewBox=\"0 0 46 46\" style=\"display: block;\"><path d=\"M30 8 q4 -3 7 0\" stroke=\"#5E7F3A\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\"></path><ellipse cx=\"22\" cy=\"27\" rx=\"11\" ry=\"13\" fill=\"#6F8F3A\" transform=\"rotate(25 22 27)\"></ellipse><circle cx=\"24\" cy=\"18\" r=\"3\" fill=\"#C4412B\"></circle><ellipse cx=\"17\" cy=\"23\" rx=\"2.2\" ry=\"4.4\" fill=\"rgba(255,255,255,.30)\" transform=\"rotate(25 17 23)\"></ellipse></svg>", "pot": "<svg width=\"34\" height=\"34\" viewBox=\"0 0 46 46\" style=\"display: block;\"><rect x=\"12\" y=\"14\" width=\"22\" height=\"26\" rx=\"5\" fill=\"#F7F1E2\" stroke=\"#E2D6BC\" stroke-width=\"1\"></rect><rect x=\"11\" y=\"9\" width=\"24\" height=\"7\" rx=\"3\" fill=\"#B5722B\"></rect><rect x=\"15\" y=\"22\" width=\"16\" height=\"12\" rx=\"2\" fill=\"#E9DFC6\"></rect><ellipse cx=\"16\" cy=\"28\" rx=\"1.8\" ry=\"7\" fill=\"rgba(255,255,255,.30)\"></ellipse></svg>", "coffret": "<svg width=\"34\" height=\"34\" viewBox=\"0 0 46 46\" style=\"display: block;\"><rect x=\"7\" y=\"19\" width=\"32\" height=\"20\" rx=\"3\" fill=\"#123A52\"></rect><rect x=\"6\" y=\"14\" width=\"34\" height=\"8\" rx=\"3\" fill=\"#1E5272\"></rect><rect x=\"21\" y=\"14\" width=\"4\" height=\"25\" fill=\"#F4B32C\"></rect><path d=\"M23 14 q-6 -9 -9 -4 q2 5 9 4 q7 1 9 -4 q-3 -5 -9 4\" fill=\"#F4B32C\"></path></svg>"};
const illuIngKey = (label) => {
  const t = String(label || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (/oignon/.test(t)) return "oignon";
  if (/huile/.test(t)) return "huile";
  if (/\bsel\b/.test(t)) return "sel";
  if (/poivre/.test(t)) return "poivre";
  if (/anchois/.test(t)) return "anchois";
  if (/thym/.test(t)) return "thym";
  if (/\bails?\b/.test(t)) return "ail";
  if (/farine/.test(t)) return "farine";
  if (/sucre/.test(t)) return "sucre";
  if (/\bœufs?\b|\boeufs?\b/.test(t)) return "oeuf";
  if (/\bvin\b/.test(t)) return "vin";
  if (/olive/.test(t)) return "olive";
  if (/tapenade|anchoiade/.test(t)) return "pot";
  if (/citron/.test(t)) return "lemon";
  if (/coffret/.test(t)) return "coffret";
  return "";
};
function PictoIng({ label, size = 26, fallback = null }) {
  const k = illuIngKey(label);
  if (!k) return fallback;
  const box = { width: size, height: size, flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center" };
  if (k === "oignon" || k === "lemon") return <span style={box}><Illu k={k} col={k === "lemon" ? "#E3B100" : "#C08A5A"} s={size} /></span>;
  return <span style={box} dangerouslySetInnerHTML={{ __html: ING_SVG[k].replace(/width="34" height="34"/, `width="${size}" height="${size}"`) }} />;
}
// emballage (boîte, fascicule, étiquette…) : pictogramme par nom, sinon le pot générique
function PictoEmb({ label, size = 26 }) {
  if (illuIngKey(label)) return <PictoIng label={label} size={size} />;
  return <span style={{ width: size, height: size, flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center" }} dangerouslySetInnerHTML={{ __html: ING_SVG.pot.replace(/width="34" height="34"/, `width="${size}" height="${size}"`) }} />;
}
function Illu({ k, col, s = 46 }) {
  const hl = "rgba(255,255,255,.30)";
  const leaf = <path d="M23 8 Q21 3 16 4 Q18 9 23 10 Z" fill="#6f8f3a" />;
  const wrap = (kids) => <svg width={s} height={s} viewBox="0 0 46 46" style={{ display: "block" }}>{kids}</svg>;
  if (k === "lemon") return wrap(<>{leaf}<ellipse cx="23" cy="27" rx="14" ry="10" fill={col} /><ellipse cx="18" cy="23" rx="3.4" ry="2.2" fill={hl} /></>);
  if (k === "mure") return wrap(<>{leaf}<g>{[[18, 18], [24, 16], [30, 18], [15, 24], [21, 23], [27, 23], [33, 24], [19, 30], [25, 31], [31, 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.6" fill={i % 2 ? "#7B1FA2" : col} />)}</g></>);
  if (k === "caramel") return wrap(<><path d="M9 20 L14 25 L9 30 Z" fill={col} opacity=".7" /><path d="M37 20 L32 25 L37 30 Z" fill={col} opacity=".7" /><rect x="13" y="16" width="20" height="18" rx="5" fill={col} /><rect x="17" y="20" width="6" height="4" rx="2" fill={hl} /></>);
  if (k === "cake") return wrap(<><path d="M10 30 L23 13 L36 30 Z" fill={col} /><circle cx="21" cy="25" r="2" fill="#5b2150" /><circle cx="27" cy="26" r="2" fill="#C0392B" /><circle cx="24" cy="20" r="1.8" fill="#E3B100" /></>);
  if (k === "coffret") return wrap(<><rect x="8" y="20" width="30" height="18" rx="2.5" fill={col} /><rect x="6" y="15" width="34" height="7" rx="2" fill={col} /><rect x="6" y="15" width="34" height="7" rx="2" fill="#00000014" /><rect x="21" y="15" width="4" height="23" fill="#E9C46A" /><path d="M23 15 q-8 -10 -11 -4 q2 5 11 4 q9 1 11 -4 q-3 -6 -11 4" fill="#E9C46A" /><path d="M11 24 v10" stroke={hl} strokeWidth="2" strokeLinecap="round" /></>);
  if (k === "loaf") return wrap(<><path d="M9 33 V23 q0 -7 14 -7 q14 0 14 7 v10 q0 1.6 -1.6 1.6 H10.6 Q9 34.6 9 33 z" fill={col} /><path d="M9 31 h28 v2 q0 1.6 -1.6 1.6 H10.6 Q9 34.6 9 31 z" fill="#5E3717" /><path d="M12 21 q11 -4 22 0" stroke={hl} strokeWidth="2.2" fill="none" strokeLinecap="round" /><g stroke="#F3ECD6" strokeWidth="1.3" strokeLinecap="round" opacity=".92" fill="none"><path d="M14 22 q1.6 4 -0.5 8" /><path d="M21 20.5 q1.6 5 -0.5 10" /><path d="M28 21 q1.6 4 -0.5 9" /></g><g fill="#3a2410"><circle cx="17" cy="29" r=".7" /><circle cx="25" cy="30" r=".7" /><circle cx="31" cy="28" r=".7" /></g></>);
  if (k === "pissa") return wrap(<><rect x="6" y="15" width="34" height="16" rx="3.5" fill="#E0AE55" /><rect x="8.5" y="17.2" width="29" height="11.6" rx="2.5" fill="#E9CE94" /><g stroke="#CDA663" strokeWidth=".8" strokeLinecap="round" opacity=".8" fill="none"><path d="M10 20 q6 -1.5 13 0 t14 0" /><path d="M10 26 q7 1.5 13 0 t13 0" /></g><g stroke="#9C6B45" strokeWidth="1.7" strokeLinecap="round"><line x1="12" y1="17.5" x2="19" y2="28.5" /><line x1="19" y1="17.5" x2="26" y2="28.5" /><line x1="26" y1="17.5" x2="33" y2="28.5" /><line x1="19" y1="17.5" x2="12" y2="28.5" /><line x1="26" y1="17.5" x2="19" y2="28.5" /><line x1="33" y1="17.5" x2="26" y2="28.5" /></g><g fill="#2B2620"><circle cx="15.5" cy="23" r="1.7" /><circle cx="23" cy="20" r="1.7" /><circle cx="23" cy="26" r="1.7" /><circle cx="30.5" cy="23" r="1.7" /></g></>);
  if (k === "potpissa") return wrap(<>
    <rect x="13" y="6" width="20" height="5" rx="2" fill="#123a52" />
    <rect x="13" y="6" width="20" height="2.2" rx="1.1" fill="#1c516f" />
    <path d="M12 11 h22 v24 q0 5 -5 5 h-12 q-5 0 -5 -5 z" fill="#b9772e" />
    <path d="M15 12 h3 v26 h-1.4 q-1.6 0 -1.6 -2 z" fill="rgba(255,255,255,.22)" />
    <rect x="12" y="17" width="22" height="16" rx="1.5" fill="#f6efdd" />
    <rect x="12" y="17" width="22" height="16" rx="1.5" fill="none" stroke="#123a52" strokeWidth="1.1" />
    <circle cx="16.4" cy="20.4" r="1.5" fill="#f4b32c" />
    <circle cx="29.6" cy="20.4" r="1.5" fill="#f4b32c" />
    <rect x="14.6" y="23.2" width="16.8" height="2.5" rx="1" fill="#123a52" />
    <rect x="16.4" y="26.6" width="13.2" height="1.5" rx=".75" fill="#c65a35" />
    <g fill="#123a52" opacity=".75"><rect x="17.4" y="29.4" width="11.2" height="1" rx=".5" /></g>
  </>);
  if (k === "miel") return wrap(<><g transform="rotate(20 38 14)"><rect x="36.4" y="5" width="2.4" height="20" rx="1.2" fill="#B07E3A" /><ellipse cx="37.6" cy="21.5" rx="3.5" ry="4.2" fill="#C9912F" /><path d="M34.6 18.8 h6 M34.4 21.5 h6.2 M34.8 24.2 h5.4" stroke="#8a5e22" strokeWidth="0.9" strokeLinecap="round" /></g><rect x="12" y="17" width="22" height="23" rx="6" fill="#F7F1E2" stroke="#E2D6BC" strokeWidth="1" /><path d="M13 23 h20 v11 q0 5 -5 5 h-10 q-5 0 -5 -5 z" fill={col} /><rect x="15" y="24" width="3" height="12" rx="1.5" fill={hl} /><rect x="11" y="13" width="24" height="6" rx="2.5" fill="#A9742E" /><rect x="11" y="13" width="24" height="2.4" rx="1.2" fill="#C08A3C" /><path d="M23 27 l3 1.7 v3.4 l-3 1.7 l-3 -1.7 v-3.4 z" fill="none" stroke="#9A6A1E" strokeWidth="1.4" /><g transform="translate(9 12)"><ellipse cx="-2" cy="-3.6" rx="3.3" ry="2" fill="#e6f3f6" stroke="#c4dde2" strokeWidth=".6" transform="rotate(-25 -2 -3.6)" /><ellipse cx="3" cy="-3.6" rx="3.3" ry="2" fill="#e6f3f6" stroke="#c4dde2" strokeWidth=".6" transform="rotate(25 3 -3.6)" /><ellipse cx="0.5" cy="0.6" rx="4.4" ry="3.3" fill="#F2C53D" stroke="#d9a82f" strokeWidth=".5" /><path d="M-1 -2.1 v5.5 M1.7 -2.4 v6" stroke="#3a2a12" strokeWidth="1.4" /><circle cx="-3.7" cy="-0.5" r="2" fill="#2a1f10" /><path d="M-4.8 -2.1 q-1 -1.6 -2.3 -1.7 M-3.6 -2.3 q-0.6 -1.8 -1.5 -2.4" stroke="#2a1f10" strokeWidth=".7" fill="none" strokeLinecap="round" /></g></>);
  if (k === "marron") return wrap(<><rect x="11" y="15" width="24" height="5" rx="2.5" fill="#5A3A22" /><rect x="11" y="15" width="24" height="2" rx="1" fill="#6E4A2E" /><path d="M13 20 h20 v12 q0 4 -4 4 h-12 q-4 0 -4 -4 z" fill={col} /><rect x="16" y="22" width="3" height="11" rx="1.5" fill={hl} /><g transform="translate(15 34)"><path d="M-1 -8 q2 -2 0 -4" stroke="#4a2a12" strokeWidth="1.2" strokeLinecap="round" fill="none" /><path d="M-6 -2 q0 -7 6 -7 q6 0 6 7 q0 5 -6 6 q-6 -1 -6 -6 z" fill="#6B3F1E" /><path d="M-6 -2 q0 -7 6 -7" stroke="#9a6a3e" strokeWidth="1" fill="none" opacity=".55" /><ellipse cx="0" cy="4.4" rx="3.6" ry="1.5" fill="#E7C98F" /></g><g transform="translate(27 36) scale(.82)"><path d="M-1 -8 q2 -2 0 -4" stroke="#4a2a12" strokeWidth="1.4" strokeLinecap="round" fill="none" /><path d="M-6 -2 q0 -7 6 -7 q6 0 6 7 q0 5 -6 6 q-6 -1 -6 -6 z" fill="#7A4A26" /><path d="M-6 -2 q0 -7 6 -7" stroke="#a87a4a" strokeWidth="1" fill="none" opacity=".55" /><ellipse cx="0" cy="4.4" rx="3.6" ry="1.5" fill="#E7C98F" /></g></>);
  if (k === "berry") return wrap(<><path d="M23 9 Q19 6 16 8 M23 9 Q27 6 30 8" stroke="#6f8f3a" strokeWidth="2" fill="none" strokeLinecap="round" /><path d="M14 18 Q23 12 32 18 Q30 34 23 38 Q16 34 14 18 Z" fill={col} /><g fill="#ffe9a8">{[[19, 21], [26, 21], [22, 25], [18, 28], [27, 28], [23, 31]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1" />)}</g></>);
  // Fraise : corps en coeur, collerette verte, akenes clairs.
  if (k === "fraise") return wrap(<>
    <path d="M23 10 L20 6 M23 10 L26 6" stroke="#6f8f3a" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M14 13 L23 10 L32 13 L27 16 L23 14 L19 16 Z" fill="#5d8a33" />
    <path d="M13 19 Q23 13 33 19 Q33 31 23 39 Q13 31 13 19 Z" fill={col} />
    <g fill="#ffe9a8">{[[19, 22], [27, 22], [23, 25], [17, 27], [29, 27], [23, 31], [20, 34], [26, 34]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx=".9" ry="1.3" />)}</g>
  </>);
  // Peche : joue fendue, duvet clair.
  if (k === "peche") return wrap(<>{leaf}<circle cx="23" cy="26" r="13" fill={col} /><path d="M23 14 Q19 26 23 38" stroke="#00000024" strokeWidth="1.8" fill="none" /><ellipse cx="18" cy="21" rx="3.6" ry="2.6" fill={hl} /></>);
  // Abricot : plus petit, sillon marque, pointe de rouge.
  if (k === "apricot") return wrap(<>{leaf}<circle cx="23" cy="27" r="11.5" fill={col} /><path d="M23 16 Q20 27 23 38" stroke="#00000028" strokeWidth="1.6" fill="none" /><circle cx="29" cy="22" r="3.4" fill="#d65a2a" opacity=".35" /><ellipse cx="18.5" cy="22.5" rx="3" ry="2.2" fill={hl} /></>);
  // Figue : goutte renversee, col vert, chair ouverte.
  if (k === "figue") return wrap(<>
    <path d="M23 9 L21 5 M23 9 L26 6" stroke="#6f8f3a" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M23 11 Q17 11 15 15 Q11 22 14 30 Q17 39 23 39 Q29 39 32 30 Q35 22 31 15 Q29 11 23 11 Z" fill={col} />
    <ellipse cx="23" cy="28" rx="6" ry="7" fill="#C2405A" opacity=".5" />
    <g stroke="#ffd9e0" strokeWidth=".8" opacity=".8">{[0, 1, 2, 3, 4].map((i) => <line key={i} x1="23" y1="28" x2={23 + 5 * Math.cos((i * 72 - 90) * Math.PI / 180)} y2={28 + 6 * Math.sin((i * 72 - 90) * Math.PI / 180)} />)}</g>
  </>);
  // Melon : quartier raye, chair et ecorce.
  if (k === "melon") return wrap(<>
    <circle cx="23" cy="26" r="13" fill={col} />
    <g stroke="#00000022" strokeWidth="1.4" fill="none"><path d="M23 13 Q16 26 23 39" /><path d="M23 13 Q30 26 23 39" /><path d="M11 24 q12 -4 24 0" /></g>
    <ellipse cx="18" cy="21" rx="3.4" ry="2.4" fill={hl} />
  </>);
  // Cerises : deux fruits sur une meme queue.
  if (k === "cerise") return wrap(<>
    <path d="M24 9 Q17 14 16 25 M24 9 Q31 15 31 26" stroke="#6f8f3a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <path d="M24 9 Q28 5 33 7" stroke="#6f8f3a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <circle cx="16" cy="30" r="7" fill={col} />
    <circle cx="31" cy="31" r="6" fill={col} />
    <ellipse cx="13.6" cy="27.6" rx="1.9" ry="1.3" fill={hl} />
    <ellipse cx="29" cy="29" rx="1.6" ry="1.1" fill={hl} />
  </>);
  // Oignon : bulbe raye avec tige.
  if (k === "oignon") return wrap(<>
    <path d="M23 13 q-2 -6 -5 -8 M23 13 q2 -6 5 -7" stroke="#7d9a46" strokeWidth="1.7" fill="none" strokeLinecap="round" />
    <path d="M23 12 q11 6 11 16 q0 11 -11 11 q-11 0 -11 -11 q0 -10 11 -16 z" fill={col} />
    <g stroke="#00000020" strokeWidth="1.2" fill="none"><path d="M23 13 q-5 12 -3 25" /><path d="M23 13 q5 12 3 25" /></g>
    <ellipse cx="18" cy="24" rx="2.4" ry="3.4" fill={hl} transform="rotate(-18 18 24)" />
  </>);
  // Prune / quetsche : ovale fendu.
  if (k === "plum") return wrap(<>{leaf}<ellipse cx="23" cy="27" rx="11" ry="12.5" fill={col} /><path d="M23 15 Q19 27 23 39" stroke="#00000030" strokeWidth="1.8" fill="none" /><ellipse cx="18" cy="22" rx="2.8" ry="3.4" fill={hl} transform="rotate(-20 18 22)" /></>);
  // Pomme : creux sur le dessus, deux lobes.
  if (k === "apple") return wrap(<>
    <path d="M23 13 q1 -5 5 -7" stroke="#6b4a26" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <path d="M28 10 q5 -3 8 0 q-3 4 -8 2 z" fill="#6f8f3a" />
    <path d="M23 15 q-5 -3 -9 1 q-4 5 -1 13 q3 9 10 10 q7 -1 10 -10 q3 -8 -1 -13 q-4 -4 -9 -1 z" fill={col} />
    <ellipse cx="17.5" cy="22" rx="2.6" ry="3.6" fill={hl} transform="rotate(-20 17.5 22)" />
  </>);
  // Coing : silhouette de poire, duvet.
  if (k === "quince") return wrap(<>
    <path d="M23 11 q1 -4 4 -6" stroke="#6b4a26" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <path d="M27 7 q5 -2 7 1 q-3 3 -7 1 z" fill="#6f8f3a" />
    <path d="M23 13 q-4 0 -5 5 q-1 4 -4 7 q-3 4 -1 9 q2 5 10 5 q8 0 10 -5 q2 -5 -1 -9 q-3 -3 -4 -7 q-1 -5 -5 -5 z" fill={col} />
    <ellipse cx="18.5" cy="27" rx="2.4" ry="3.4" fill={hl} transform="rotate(-15 18.5 27)" />
  </>);
  // Orange : quartiers visibles.
  if (k === "orange") return wrap(<>{leaf}
    <circle cx="23" cy="26" r="13" fill={col} />
    <g stroke="#ffffff55" strokeWidth="1.1" fill="none">{[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1="23" y1="26" x2={23 + 12 * Math.cos((i * 60 - 90) * Math.PI / 180)} y2={26 + 12 * Math.sin((i * 60 - 90) * Math.PI / 180)} />)}</g>
    <circle cx="23" cy="26" r="2.4" fill="#ffffff44" />
    <ellipse cx="17.5" cy="20.5" rx="3" ry="2.1" fill={hl} />
  </>);
  // fruit rond generique (dernier recours)
  return wrap(<>{leaf}<circle cx="23" cy="26" r="13" fill={col} /><ellipse cx="18" cy="21" rx="3.4" ry="2.4" fill={hl} /></>);
}

// L'icone suit le NOM du produit tant que le commercant n'a pas choisi autre chose.
// 25 produits sur 60 portaient l'illustration "orange" par defaut (valeur de seed, jamais choisie) :
// fraises, peche, figues, prunes, melon, cerises et oignons s'affichaient tous en rond orange identique.
const ILLU_PAR_NOM = [
  [/pissalad|pizza/, "pissa"], [/kit gourmand/, "loaf"], [/duo|coffret|\bbox\b|kit/, "coffret"], [/oignon/, "oignon"],
  [/clafouti|cake/, "cake"], [/pain\s*d.?\s*[ée]pice/, "loaf"],
  [/caramel/, "caramel"], [/miel/, "miel"], [/marron|ch[aâ]taigne/, "marron"],
  [/fraise/, "fraise"], [/m[uû]re/, "mure"], [/framboise|cassis|myrtille/, "berry"],
  [/cerise|griotte/, "cerise"], [/figue/, "figue"], [/melon|past[èe]que/, "melon"],
  [/p[êe]che|brugnon|nectarine/, "peche"], [/abricot|n[èe]fle/, "apricot"],
  [/prune|quetsche|mirabelle|reine.?claude/, "plum"],
  [/orange|clementine|mandarine/, "orange"], [/citron|bergamot|lime/, "lemon"],
  [/pomme/, "apple"], [/coing/, "quince"], [/poire/, "quince"],
];
const illuAuto = (nom) => {
  const n = (nom || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const hit = ILLU_PAR_NOM.find(([re]) => re.test(n));
  return hit ? hit[1] : null;
};
// "orange" et "" sont les valeurs par defaut jamais choisies : le nom prime. Tout autre choix est respecte.
const illuDe = (p) => ((!p || !p.illu || p.illu === "orange") && illuAuto(p && p.name)) || (p && p.illu) || "";

// Le dessin ne suffit pas : rempli de la même couleur, une fraise ressemble à une pêche.
// 25 produits portaient exactement #C25E1E (la couleur de seed), d'où une grille toute orange.
// La teinte suit donc le fruit — sauf si le commerçant en a choisi une lui-même.
const COUL_PAR_ILLU = {
  fraise: "#C0392B", berry: "#8E2749", mure: "#5B2150", cerise: "#A4243B", figue: "#6B3B6E",
  peche: "#E08A5B", apricot: "#E0922E", plum: "#5B2A4A", melon: "#E4A23B", orange: "#E07A1F",
  lemon: "#E3B100", apple: "#B23A2E", quince: "#D8A93A", oignon: "#C08A5A", coffret: "#7A2B33", loaf: "#8A5320",
};
const COUL_SEED = "#c25e1e";
const couleurDe = (p) => {
  const col = (p && p.col) || "";
  if (col && col.toLowerCase() !== COUL_SEED) return col;   // teinte choisie à la main : on la respecte
  return COUL_PAR_ILLU[illuDe(p)] || col || C.caramel;
};

/* ---------------- CLIENT ---------------- */
function ClientView(props) {
  const { step, cust, setStep } = props;
  const coordsOk = cust && cust.prenom && cust.prenom.trim() && cust.nom && cust.nom.trim() && cust.tel && cust.tel.replace(/\D/g, "").length >= 6;
  useEffect(() => {
    if (!coordsOk && ["shop", "cart", "checkout", "done"].includes(step)) setStep("coords");
  }, [step, coordsOk, setStep]);
  return (
    <div style={{ display: "grid", placeItems: "start center", padding: "20px 14px 120px", minHeight: "100%", background: `radial-gradient(120% 70% at 80% -10%, ${C.jam}10, transparent 55%), ${C.cream}` }}>
      <div style={{ width: "100%", maxWidth: 460, background: C.paper, borderRadius: 24, border: `1px solid ${C.line}`, boxShadow: "0 24px 60px -34px #16140f44", overflow: "hidden" }}>
        {step === "welcome" && <Welcome {...props} />}
        {step === "contact" && <Contact {...props} />}
        {step === "coords" && <Coords {...props} />}
        {step === "leadDone" && <LeadDone {...props} />}
        {step === "shop" && <Shop {...props} />}
        {step === "cart" && <Cart {...props} />}
        {step === "checkout" && <Checkout {...props} />}
        {step === "done" && <Done {...props} />}
        {step === "avis" && <Reviews {...props} />}
      </div>
    </div>
  );
}

function Hero() {
  return (
    <svg width="100%" viewBox="0 0 292 104" style={{ display: "block", maxWidth: 290, margin: "8px auto 0" }}>
      {/* Confiture */}
      <g transform="translate(2 6)">
        <path d="M9 22 Q30 8 51 22 L51 27 Q30 19 9 27 Z" fill="#F3ECD6" stroke="#241F1722" strokeWidth="1" />
        <path d="M9 25 Q30 17 51 25" fill="none" stroke="#B5722B" strokeWidth="2" strokeLinecap="round" />
        <rect x="13" y="26" width="34" height="7" rx="3" fill="#DCCFAF" />
        <rect x="11" y="31" width="38" height="55" rx="10" fill="#FBF6EA" stroke="#241F171F" strokeWidth="1.2" />
        <path d="M13 52 H47 V77 Q47 84 40 84 H20 Q13 84 13 77 Z" fill="#7A2B33" />
        <rect x="15" y="35" width="5" height="42" rx="2.5" fill="#FFFFFF40" />
        <rect x="18" y="57" width="24" height="15" rx="3" fill="#FBF6EA" stroke="#7A2B33" strokeWidth="1" />
        <line x1="22" y1="62" x2="38" y2="62" stroke="#7A2B33" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="24" y1="66" x2="36" y2="66" stroke="#7A2B33" strokeOpacity=".5" strokeWidth="1" strokeLinecap="round" />
      </g>
      {/* Miel */}
      <g transform="translate(74 6)">
        <rect x="11" y="31" width="38" height="55" rx="10" fill="#FBF6EA" stroke="#241F171F" strokeWidth="1.2" />
        <path d="M13 44 H47 V77 Q47 84 40 84 H20 Q13 84 13 77 Z" fill="#D8A93A" />
        <rect x="15" y="35" width="5" height="44" rx="2.5" fill="#FFFFFF38" />
        <rect x="18" y="55" width="24" height="16" rx="3" fill="#FBF6EA" stroke="#C6913E" strokeWidth="1" />
        <path d="M30 58 l4 2.3 v4.4 l-4 2.3 l-4 -2.3 v-4.4 z" fill="none" stroke="#C6913E" strokeWidth="1.1" />
        <rect x="12" y="24" width="36" height="10" rx="3" fill="#B5722B" />
        <rect x="12" y="24" width="36" height="3" rx="1.5" fill="#9A5E1F" />
        <line x1="50" y1="18" x2="54" y2="38" stroke="#9A6A2E" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="49" y1="27" x2="55" y2="29" stroke="#9A6A2E" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="50" y1="23" x2="55" y2="25" stroke="#9A6A2E" strokeWidth="1.3" strokeLinecap="round" />
        <g transform="translate(15 15)"><ellipse cx="-4" cy="-5" rx="5" ry="3" fill="#e6f3f6" stroke="#c4dde2" strokeWidth="1" transform="rotate(-22 -4 -5)" /><ellipse cx="5" cy="-5" rx="5" ry="3" fill="#e6f3f6" stroke="#c4dde2" strokeWidth="1" transform="rotate(22 5 -5)" /><ellipse cx="0.5" cy="0.5" rx="6.5" ry="5" fill="#F2C53D" stroke="#d9a82f" strokeWidth="1" /><path d="M-1.5 -3.5 v8 M2.5 -4 v9" stroke="#3a2a12" strokeWidth="2" /><circle cx="-5.5" cy="-0.6" r="3" fill="#2a1f10" /><path d="M-7 -3 q-1.5 -2.5 -3.5 -2.6 M-5.4 -3.4 q-1 -2.8 -2.3 -3.6" stroke="#2a1f10" strokeWidth="1" fill="none" strokeLinecap="round" /></g>
      </g>
      {/* Pissaladière */}
      <g transform="translate(146 6)">
        <ellipse cx="30" cy="86" rx="24" ry="4" fill="#E7DCC4" />
        <rect x="6" y="42" width="48" height="38" rx="7" fill="#D9A441" stroke="#A9742E" strokeWidth="1" />
        <rect x="11" y="47" width="38" height="28" rx="5" fill="#E9CE94" />
        <g stroke="#CDA663" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity=".8"><path d="M14 54 q8 -2 16 0 t15 0" /><path d="M14 63 q9 2 17 0 t14 0" /><path d="M14 71 q8 -2 16 0 t13 0" /></g>
        <g stroke="#9C6B45" strokeWidth="2.4" strokeLinecap="round"><line x1="17" y1="48" x2="29" y2="74" /><line x1="29" y1="48" x2="41" y2="74" /><line x1="40" y1="48" x2="47" y2="64" /><line x1="29" y1="48" x2="17" y2="74" /><line x1="41" y1="48" x2="29" y2="74" /><line x1="47" y1="56" x2="40" y2="74" /></g>
        <g fill="#241F17"><circle cx="22" cy="61" r="2.6" /><circle cx="34" cy="54" r="2.6" /><circle cx="34" cy="68" r="2.6" /><circle cx="45" cy="61" r="2.6" /></g>
      </g>
      {/* Pain d'épices */}
      <g transform="translate(216 6)">
        <ellipse cx="30" cy="86" rx="27" ry="4" fill="#E7DCC4" />
        <path d="M9 80 V56 Q9 42 30 42 Q51 42 51 56 V80 Q51 84 47 84 H13 Q9 84 9 80 Z" fill="#8A5A24" stroke="#6E4519" strokeWidth="1" />
        <path d="M9 74 H51 V80 Q51 84 47 84 H13 Q9 84 9 80 Z" fill="#5E3717" />
        <path d="M14 50 q16 -6 32 0" stroke="#FFFFFF" strokeWidth="3" opacity=".22" fill="none" strokeLinecap="round" />
        <g stroke="#F3ECD6" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity=".92"><path d="M18 52 q2 8 -1 16" /><path d="M30 49 q2 9 -1 18" /><path d="M42 52 q2 8 -1 16" /></g>
        <g fill="#3a2410"><circle cx="22" cy="69" r="1.2" /><circle cx="32" cy="71" r="1.2" /><circle cx="42" cy="67" r="1.2" /></g>
      </g>
    </svg>
  );
}

// Les box à offrir : produits du catalogue de catégorie « Coffrets », visibles et avec un prix.
// Le texte et les dessins viennent du nom (aucune donnée en plus en base).
const BOX_DESC = [
  [/duo|no[eë]l/i, "Kit Pissaladière + Kit Gourmandise", ["pissa", "#E0AE55"], ["loaf", "#8A5320"], true],
  [/pissa/i, "Pot d'oignons, anchois, olives, thym + carnet de recette", ["pissa", "#E0AE55"], ["potpissa", "#b9772e"]],
  [/gourmand/i, "Pain d'épices au miel, oranges confites, caramels", ["loaf", "#8A5320"], ["caramel", "#9A5E1F"]],
  [/ap[eé]ro/i, "Crackers, anchoïade, tapenade, confit d'oignon", ["oignon", "#C08A5A"], ["pissa", "#E0AE55"]],
];
const boxInfo = (p) => { const h = BOX_DESC.find(([re]) => re.test((p && p.name) || "")); return h ? { desc: h[1], vis: [h[2], h[3]], noel: !!h[4] } : null; };
const estBox = (p) => p && p.active !== false && p.cat === "Coffrets" && p.price > 0;
const ordreBox = (a, b) => { const i = (p) => { const k = BOX_DESC.findIndex(([re]) => re.test(p.name || "")); return k < 0 ? 9 : [2, 0, 1, 3][k]; }; return i(a) - i(b); };

function BoxCarousel({ products, onCommander }) {
  const boxes = (products || []).filter(estBox).sort(ordreBox);
  const [idx, setIdx] = useState(0);
  if (!boxes.length) return null;
  const kits = boxes.filter((b) => !(boxInfo(b) || {}).noel && /pissa|gourmand/i.test(b.name));
  return (
    <div style={{ padding: "18px 0 4px 18px", textAlign: "left" }}>
      <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 24, color: C.jam }}>Nos box à offrir</div>
      <div style={{ fontSize: 15, color: C.soft2, marginTop: 2 }}>Faites glisser →</div>
      <div className="ca-noscroll" onScroll={(e) => setIdx(Math.round(e.currentTarget.scrollLeft / 264))} style={{ display: "flex", gap: 12, overflowX: "auto", scrollSnapType: "x mandatory", marginTop: 10, padding: "0 18px 6px 0" }}>
        {boxes.map((b) => {
          const inf = boxInfo(b) || { desc: "", vis: [["coffret", C.caramel]] };
          const barre = inf.noel && kits.length === 2 ? kits[0].price + kits[1].price : 0;
          return (
            <div key={b.id} style={{ flex: "none", width: 252, scrollSnapAlign: "start", background: "#fff", borderRadius: 18, border: `1px solid ${inf.noel ? C.jam : C.line}`, overflow: "hidden", position: "relative" }}>
              {inf.noel && <div style={{ position: "absolute", top: 10, left: 10, background: C.jam, color: "#fff", fontSize: 12.5, fontWeight: 700, letterSpacing: ".08em", padding: "4px 9px", borderRadius: 99 }}>OFFRE DE NOËL</div>}
              <div style={{ height: 104, background: inf.noel ? "#F3E2DF" : "#F4ECDB", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>{inf.vis.map(([k, col], i) => <Illu key={i} k={k} col={col} s={i ? 54 : 62} />)}</div>
              <div style={{ padding: "12px 14px 14px" }}>
                <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 21, color: C.jam, lineHeight: 1.25 }}>{b.name}</div>
                <div style={{ fontSize: 15, color: C.soft2, lineHeight: 1.4, marginTop: 3, minHeight: 38 }}>{inf.desc}</div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10 }}>
                  <div><span style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 22, color: C.jam }}>{eur(b.price)}</span>{barre > b.price && <span style={{ fontSize: 14, color: C.soft2, textDecoration: "line-through", marginLeft: 6 }}>{eur(barre)}</span>}</div>
                  <button onClick={() => onCommander(b.id)} className="ca-tap" style={{ border: "none", borderRadius: 13, padding: "10px 16px", fontSize: 15, fontWeight: 700, background: C.jam, color: "#fff", cursor: "pointer" }}>Commander</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {boxes.length > 1 && <div style={{ display: "flex", gap: 6, justifyContent: "center", margin: "8px 18px 6px 0" }}>{boxes.map((b, i) => <i key={b.id} style={{ width: i === idx ? 18 : 7, height: 7, borderRadius: 9, background: i === idx ? C.jam : "#C9BCA3", transition: "width .2s" }} />)}</div>}
    </div>
  );
}

function NoelVignette({ onCommander }) {
  return (
    <div style={{ margin: "4px 0 6px", borderRadius: 18, background: C.jam, color: "#fff", padding: "16px 16px 14px", position: "relative", overflow: "hidden", textAlign: "left" }}>
      <div style={{ position: "absolute", right: -6, bottom: -4, opacity: .95 }}><Illu k="loaf" col="#C98A4B" s={86} /></div>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 14, fontWeight: 800, color: "#F3D9A8" }}><Sparkles size={16} /> Offre de Noël</div>
      <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 25, lineHeight: 1.25, marginTop: 4, maxWidth: 230 }}>Réservez vos pains d'épices</div>
      <div style={{ fontSize: 15, lineHeight: 1.4, marginTop: 4, maxWidth: 220, opacity: .95 }}>Au miel de nos montagnes.</div>
      <button onClick={onCommander} className="ca-tap" style={{ marginTop: 12, border: "none", borderRadius: 13, padding: "11px 20px", background: "#fff", color: C.jam, fontWeight: 700, fontSize: 16, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}>Commander <ChevronRight size={16} /></button>
    </div>
  );
}

function ActionTile({ icon, label, onClick, href, color }) {
  const st = { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 7, minWidth: 0, minHeight: 84, padding: "12px 2px", background: "#fff", border: `1.5px solid ${C.line}`, borderRadius: 16, color: C.ink, cursor: "pointer", fontFamily: "inherit", textDecoration: "none", fontSize: 12.5, fontWeight: 700, lineHeight: 1.2, textAlign: "center" };
  const inner = (<><span style={{ width: 40, height: 40, borderRadius: "50%", background: (color || C.jam) + "18", color: color || C.jam, display: "grid", placeItems: "center" }}>{icon}</span><span style={{ maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span></>);
  return href ? <a href={href} target="_blank" rel="noreferrer" className="ca-tap" style={st}>{inner}</a> : <button onClick={onClick} className="ca-tap" style={st}>{inner}</button>;
}

function Welcome({ setStep, setIntent, setShopFocus, products, add, profile, returning, cust, reviews }) {
  const versFetes = (id) => { if (id) add(id); setIntent("order"); if (setShopFocus) setShopFocus("fetes:" + Date.now()); setStep("shop"); };
  const avg = reviews && reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) : 0;
  const quick = [[MapPin, "Circuit court"], [Heart, "Fait main"], [Users, "Producteurs locaux"]];
  return (
    <div className="ca-anim">
      <div style={{ background: "#ECE1CC", borderBottom: `1px solid ${C.line}`, padding: "22px 20px 6px", textAlign: "center" }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: C.jam, color: "#fff", display: "grid", placeItems: "center", margin: "0 auto 8px", boxShadow: "0 3px 10px #7A2B3340" }}>
          <span style={{ fontFamily: LOGOFONT, fontSize: 23, lineHeight: 1, whiteSpace: "nowrap", transform: "translate(-1px, -2px)" }}>C&amp;G</span>
        </div>
        <h1 style={{ fontFamily: LOGOFONT, fontSize: 40, lineHeight: 1.2, margin: "4px 0 0", color: C.jam, fontWeight: 400 }}>{profile.name}</h1>
        <div style={{ fontFamily: TITRE, fontWeight: 700, fontSize: 15, lineHeight: 1.3, color: C.soft2, marginTop: 2 }}>{profile.tag}</div>
        <Hero />
      </div>
      <div style={{ padding: "18px 18px 4px", textAlign: "center" }}>
        {returning && cust?.prenom ? (
          <BigBtn onClick={() => { setIntent("order"); setStep("shop"); }}><ShoppingBag size={20} /> Bon retour {cust.prenom}, commander</BigBtn>
        ) : (
          <BigBtn onClick={() => { setIntent("order"); setStep("coords"); }}><ShoppingBag size={20} /> Commander</BigBtn>
        )}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8, margin: "14px 0 16px" }}>
          {quick.map(([Ic, t]) => (<div key={t} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, fontSize: 13, fontWeight: 700, color: C.jam, lineHeight: 1.2 }}><Ic size={22} strokeWidth={2} /><span>{t}</span></div>))}
        </div>
        <NoelVignette onCommander={() => versFetes()} />
      </div>
      <BoxCarousel products={products} onCommander={versFetes} />
      <div style={{ padding: "6px 18px 26px", textAlign: "center" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8 }}>
          <WhatsAppBtn profile={profile} tile />
          <ShareBtn cust={cust} tile />
          <ActionTile icon={<Star size={20} />} label={avg ? avg.toFixed(1) + " · " + reviews.length + " avis" : "Avis"} onClick={() => setStep("avis")} color={C.caramel} />
          <ActionTile icon={<Phone size={20} />} label="Contact" onClick={() => { if (returning && cust && cust.prenom) { setStep("contact"); } else { setIntent("contact"); setStep("coords"); } }} color={C.board} />
        </div>
        <InstallBanner />
      </div>
    </div>
  );
}

function Contact({ setStep, profile }) {
  const site = profile.site || "https://confiture-et-gourmandise.vercel.app";
  const siteShort = site.replace(/^https?:\/\//, "");
  const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${profile.name}\nORG:${profile.name} — ${profile.tag}\nTEL;TYPE=CELL:${profile.tel}\nEMAIL:${profile.email}\nURL:${site}\nNOTE:${profile.tagline}\nEND:VCARD`;
  const saveContact = () => {
    try {
      const blob = new Blob([vcard], { type: "text/vcard;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "comme-avant.vcf";
      document.body.appendChild(a); a.click();
      setTimeout(() => { try { document.body.removeChild(a); URL.revokeObjectURL(url); } catch (e) {} }, 1500);
    } catch (e) {
      window.location.href = "data:text/vcard;charset=utf-8," + encodeURIComponent(vcard);
    }
  };
  return (
    <div className="ca-anim" style={{ padding: "6px 22px 28px" }}>
      <StepHead onBack={() => setStep("welcome")} title="Nos coordonnées" sub="Gardez le stand dans votre poche" />
      <div style={{ background: C.board, color: C.chalk, borderRadius: 16, padding: 22, textAlign: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 15, color: "#d8b46a" }}>✦ &nbsp; ✦ &nbsp; ✦</div>
        <div style={{ fontFamily: LOGOFONT, fontSize: 30, marginTop: 6 }}>{profile.name}</div>
        <div style={{ fontSize: 13.5, letterSpacing: ".05em", textTransform: "uppercase", opacity: .75, marginBottom: 18, padding: "0 8px" }}>{profile.tag}</div>
        {[[Smartphone, profile.tel], [Mail, profile.email], [Globe, siteShort], [MapPin, "Sur le marché · livraison dans la semaine"]].map(([Ic, v], i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", fontSize: 15.5, padding: "6px 0" }}>
            <Ic size={16} color="#d8b46a" /> {v}
          </div>
        ))}
      </div>
      <a href="/api/contact" className="ca-tap"
        style={{ width: "100%", background: C.jam, color: "#fff", borderRadius: 13, padding: "16px 18px", fontWeight: 600, fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, border: "none", boxSizing: "border-box", textDecoration: "none" }}>
        <Smartphone size={17} /> Ajouter à mes contacts
      </a>
      <GhostBtn onClick={() => setStep("coords")}><ShoppingBag size={16} /> Plutôt passer une commande</GhostBtn>
    </div>
  );
}

// Numero francais : 10 chiffres (06 12 34 56 78, +33 6 12 34 56 78, 0033...). Etranger : indicatif + au moins 9 chiffres.
const telValide = (t) => {
  const brut = String(t || "").trim(); const d = brut.replace(/\D/g, "");
  if (/^(\+|00)/.test(brut) && !/^(\+|00)33/.test(brut)) return d.length >= 9;
  const nat = d.startsWith("0033") ? "0" + d.slice(4) : (d.startsWith("33") && brut.startsWith("+")) ? "0" + d.slice(2) : d;
  return /^0\d{9}$/.test(nat);
};
function Coords({ cust, setCust, setStep, upsertClient, intent, profile }) {
  // le consentement part de ce qui est deja enregistre : rouvrir la fiche ne doit pas faire croire qu'on l'a retire
  const [optin, setOptin] = useState(!!cust.optin);
  const [touched, setTouched] = useState({});
  const lead = intent === "lead";
  const set = (k) => (v) => setCust({ ...cust, [k]: v });
  const errs = { prenom: cust.prenom.trim() ? "" : "Votre prénom", nom: cust.nom.trim() ? "" : "Votre nom", tel: telValide(cust.tel) ? "" : "Un numéro à 10 chiffres, par exemple 06 12 34 56 78" };
  const ok = !errs.prenom && !errs.nom && !errs.tel;
  const suite = lead ? "leadDone" : intent === "contact" ? "contact" : "shop";
  const touch = (k) => () => setTouched((t) => ({ ...t, [k]: true }));
  // on garde le consentement dans cust : sinon la commande repartait avec optin absent et écrasait l'accord donné ici.
  // On passe à l'écran suivant tout de suite : l'enregistrement se fait en arrière-plan (et se rejoue s'il échoue).
  const valider = () => {
    if (!ok) { setTouched({ prenom: true, nom: true, tel: true }); return; }
    const c = { ...cust, optin }; setCust(c); setStep(suite); upsertClient(c);
  };
  const libelle = lead ? <>C'est parti <Check size={16} /></> : intent === "contact" ? <>Voir nos coordonnées <ChevronRight size={17} /></> : <>Voir la carte <ChevronRight size={17} /></>;
  return (
    <div className="ca-anim" style={{ padding: "14px 22px 28px" }}>
      <div style={{ textAlign: "center", marginBottom: 12 }}>
        <div style={{ maxWidth: 110, margin: "0 auto" }}><Hero /></div>
        <h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 30, margin: "6px 0 0", color: C.jam }}>Ravis de vous voir&nbsp;!</h2>
        <p style={{ fontSize: 15, color: C.ink, lineHeight: 1.45, margin: "6px 10px 0", fontWeight: 500 }}>Laissez vos coordonnées : commandez et recevez nos fournées en avant-première.</p>
      </div>
      <form autoComplete="on" onSubmit={(e) => { e.preventDefault(); valider(); }}>
        <input type="text" name="name" autoComplete="name" tabIndex={-1} aria-hidden="true" value={`${cust.prenom} ${cust.nom}`.trim()} onChange={(e) => { const parts = e.target.value.trim().split(/\s+/); setCust({ ...cust, prenom: parts[0] || "", nom: parts.slice(1).join(" ") }); }} style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 11 }}>
          <Field label="Prénom" value={cust.prenom} onChange={set("prenom")} name="given-name" autoComplete="given-name" autoFocus enterKeyHint="next" onBlur={touch("prenom")} error={touched.prenom ? errs.prenom : ""} />
          <Field label="Nom" value={cust.nom} onChange={set("nom")} name="family-name" autoComplete="family-name" enterKeyHint="next" onBlur={touch("nom")} error={touched.nom ? errs.nom : ""} />
        </div>
        <Field label="Téléphone" value={cust.tel} onChange={set("tel")} type="tel" name="tel" autoComplete="tel" ph="06 12 34 56 78" enterKeyHint="go" onBlur={touch("tel")} error={touched.tel ? errs.tel : ""} />
        {/* Le consentement était stocké mais jamais demandé : sans cette case, aucun nouveau contact
            n'était joignable pour annoncer une fournée, et l'audience « Consentement » de Publimail restait vide.
            Case décochée au départ : un consentement précoché n'est pas valable. */}
        <button type="button" onClick={() => setOptin((v) => !v)} className="ca-tap" style={{ width: "100%", marginTop: 2, display: "flex", alignItems: "flex-start", gap: 10, background: optin ? "#7A2B330d" : C.cream, border: `1.5px solid ${optin ? C.jam : C.line}`, borderRadius: 13, padding: "12px 13px", cursor: "pointer", textAlign: "left" }}>
          <span style={{ width: 22, height: 22, borderRadius: 7, border: `2px solid ${optin ? C.jam : C.soft2}`, background: optin ? C.jam : "transparent", display: "grid", placeItems: "center", flexShrink: 0, marginTop: 1 }}>{optin && <Check size={14} color="#fff" />}</span>
          <span style={{ fontSize: 15, color: C.ink, lineHeight: 1.45, fontWeight: 600 }}>Prévenez-moi des nouvelles fournées et des idées cadeaux<span style={{ display: "block", fontSize: 12.5, color: C.soft2, fontWeight: 400, marginTop: 2 }}>Par WhatsApp ou SMS, un message par fournée. Désinscription sur simple demande.</span></span>
        </button>
        <button type="submit" className="ca-tap" style={{ width: "100%", marginTop: 12, background: C.jam, color: "#fff", border: "none", borderRadius: 13, padding: "16px 18px", fontWeight: 700, fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 50 }}>{libelle}</button>
      </form>
      <p style={{ fontSize: 12.5, color: C.soft2, textAlign: "center", lineHeight: 1.5, margin: "12px 8px 0" }}><Lock size={12} style={{ verticalAlign: "-1px" }} /> Jamais partagées. Aucun email demandé.</p>
    </div>
  );
}

function LeadDone({ setStep, resetClient, cust }) {
  return (
    <div className="ca-anim" style={{ padding: "32px 24px 34px", textAlign: "center" }}>
      <div style={{ width: 62, height: 62, borderRadius: 20, background: "#3F7A4B18", display: "grid", placeItems: "center", margin: "0 auto 14px" }}><Check size={30} color={C.ok} /></div>
      <h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 26, margin: "0 0 6px", color: C.jam }}>Merci{cust?.prenom ? `, ${cust.prenom}` : ""} !</h2>
      <p style={{ color: C.soft2, fontSize: 15, margin: "0 0 22px", lineHeight: 1.55 }}>Vos coordonnées sont bien enregistrées. On vous préviendra de nos nouvelles fournées et de nos offres.</p>
      <BigBtn onClick={() => setStep("shop")}><ShoppingBag size={16} /> Voir nos saveurs</BigBtn>
      <GhostBtn onClick={() => setStep("contact")}><Smartphone size={16} /> Enregistrer nos coordonnées</GhostBtn>
      <button onClick={resetClient} className="ca-tap" style={{ ...backBtn(), margin: "16px auto 0" }}>Retour à l'accueil</button>
    </div>
  );
}

function Shop({ products, cart, add, sub1, count, total, setStep, reviews, shopFocus }) {
  const extra = [...new Set(products.filter((p) => p.active !== false && !CAT_ORDER.includes(p.cat)).map((p) => p.cat))];
  // sélection dérivée (aucune donnée en plus) : un produit reste dans sa vraie catégorie, on ne le duplique pas en base
  const fetes = products.filter((p) => p.active !== false && (p.cat === "Coffrets" || /pain d.epices|miel|coffret/.test((p.name || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")))).sort((a, b) => (estBox(b) - estBox(a)) || (estBox(a) ? ordreBox(a, b) : 0));
  const cats = [...(fetes.length ? [FETES] : []), ...[...CAT_ORDER, ...extra].filter((c) => products.some((p) => p.active !== false && p.cat === c))];
  const veutFetes = !!shopFocus && String(shopFocus).startsWith("fetes");
  const [open, setOpen] = useState(veutFetes && fetes.length ? { [FETES]: true } : {});
  // l'annonce peut être touchée alors que la carte est déjà affichée : on ouvre la rubrique à chaque demande
  useEffect(() => { if (veutFetes && fetes.length) setOpen({ [FETES]: true }); }, [shopFocus]);
  const toggle = (c) => setOpen((o) => (o[c] ? {} : { [c]: true }));
  return (
    <div className="ca-anim" style={{ padding: "4px 0 92px" }}>
      <div style={{ padding: "0 22px" }}>
        <button onClick={() => setStep("welcome")} className="ca-tap" style={backBtn()}><ChevronLeft size={16} /> Retour</button>
        <div style={{ textAlign: "center", margin: "4px 0 12px" }}>
          <h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 30, margin: "2px 0 0", color: C.jam }}>Nos saveurs</h2>
        </div>
      </div>
      {(() => {
        const itemsDe = (cat) => cat === FETES ? fetes : products.filter((p) => p.active !== false && p.cat === cat);
        const imgDe = (p, sz) => { const bx = p.cat === "Coffrets" ? boxInfo(p) : null; return bx ? <Illu k={bx.vis[0][0]} col={bx.vis[0][1]} s={sz} /> : <Illu k={illuDe(p)} col={couleurDe(p)} s={sz} />; };
        const cur = cats.find((c) => open[c]);
        const nbCat = (cat) => itemsDe(cat).reduce((a, p) => a + (cart[p.id] || 0), 0);
        if (!cur) return (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12, padding: "4px 18px 8px" }}>
            {cats.map((cat) => { const items = itemsDe(cat); const n = nbCat(cat); return (
              <button key={cat} onClick={() => toggle(cat)} className="ca-tap" aria-label={"Ouvrir " + cat} style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: 8, background: "#fff", border: `1.5px solid ${C.line}`, borderRadius: 18, cursor: "pointer", minWidth: 0, fontFamily: "inherit" }}>
                {n > 0 && <span style={{ position: "absolute", top: 8, right: 8, zIndex: 1, background: C.jam, color: "#fff", borderRadius: 99, minWidth: 24, height: 24, padding: "0 7px", display: "grid", placeItems: "center", fontSize: 13, fontWeight: 800 }}>{n}</span>}
                <span style={{ width: "100%", height: 112, background: C.cream, borderRadius: 13, display: "grid", placeItems: "center" }}>{items[0] ? imgDe(items[0], 92) : null}</span>
                <span style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 17, color: C.jam, lineHeight: 1.2, textAlign: "center", padding: "0 2px 6px", overflowWrap: "anywhere" }}>{cat}</span>
              </button>
            ); })}
          </div>
        );
        const items = itemsDe(cur);
        return (
          <div>
            <div className="ca-noscroll" style={{ display: "flex", gap: 8, overflowX: "auto", padding: "2px 18px 12px" }}>
              <button onClick={() => setOpen({})} className="ca-tap" aria-label="Toutes les catégories" style={{ flex: "none", display: "inline-flex", alignItems: "center", gap: 6, border: `1.5px solid ${C.line}`, background: "#fff", color: C.jam, borderRadius: 99, padding: "9px 14px", fontSize: 14, fontWeight: 800, cursor: "pointer" }}><LayoutGrid size={16} /> Tout</button>
              {cats.map((c) => (<button key={c} onClick={() => setOpen({ [c]: true })} className="ca-tap" style={{ flex: "none", display: "inline-flex", alignItems: "center", gap: 6, border: `1.5px solid ${c === cur ? C.jam : C.line}`, background: c === cur ? C.jam : "#fff", color: c === cur ? "#fff" : C.jam, borderRadius: 99, padding: "9px 14px", fontSize: 14, fontWeight: 800, cursor: "pointer", whiteSpace: "nowrap" }}>{c}</button>))}
            </div>
            {CAT_SUB[cur] && <div style={{ padding: "0 22px 10px", fontSize: 14.5, color: C.soft2 }}>{CAT_SUB[cur]}</div>}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12, padding: "0 18px 8px" }}>
              {items.map((p) => {
                const q = cart[p.id] || 0; const out = p.stock === 0 && !p.soon; const bx = p.cat === "Coffrets" ? boxInfo(p) : null;
                return (
                  <div key={p.id} style={{ display: "flex", flexDirection: "column", gap: 6, padding: 8, background: "#fff", border: `1.5px solid ${q ? C.jam : C.line}`, borderRadius: 18, opacity: p.soon ? .6 : 1, minWidth: 0 }}>
                    <div style={{ position: "relative", height: 112, background: C.cream, borderRadius: 13, display: "grid", placeItems: "center" }}>
                      {imgDe(p, 92)}
                      {bx && bx.noel && <span style={{ position: "absolute", top: 6, left: 6, background: C.jam, color: "#fff", fontSize: 12.5, fontWeight: 800, padding: "2px 8px", borderRadius: 99 }}>Noël</span>}
                    </div>
                    <div style={{ fontWeight: 800, fontSize: 15.5, lineHeight: 1.25, minHeight: 38, overflowWrap: "anywhere" }}>{p.name}</div>
                    {bx ? <div style={{ fontSize: 13.5, color: C.soft2, lineHeight: 1.3 }}>{bx.desc}</div> : <div style={{ fontSize: 13.5, color: C.soft2 }}>{p.unit}</div>}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginTop: "auto" }}>
                      <span style={{ fontFamily: TITRE, fontWeight: 800, color: C.jam, fontSize: 20 }}>{eur(p.price)}</span>
                      {out && <span style={{ color: C.caramel, fontWeight: 700, fontSize: 12.5 }}>sur commande</span>}
                    </div>
                    {p.soon ? <Pill>Bientôt</Pill> : q === 0 ? (
                      <button onClick={() => add(p.id)} className="ca-tap" aria-label={"Ajouter " + p.name} style={{ border: `1.5px solid ${out ? C.caramel : C.jam}`, background: out ? C.paper : C.jam, color: out ? C.caramel : "#fff", borderRadius: 12, height: 44, fontSize: 15, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, cursor: "pointer" }}>{out ? <ShoppingBag size={17} /> : <Plus size={18} />} Ajouter</button>
                    ) : (
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: C.jam, borderRadius: 12, height: 44, padding: "0 4px" }}>
                        <Sq onClick={() => sub1(p.id)}><Minus size={17} color="#fff" /></Sq>
                        <span style={{ color: "#fff", fontWeight: 800, fontSize: 17 }}>{q}</span>
                        <Sq onClick={() => add(p.id)}><Plus size={17} color="#fff" /></Sq>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}
      <div style={{ borderTop: `1px solid ${C.line}`, paddingTop: 18, marginTop: 4 }}>
        <ReviewsCarousel reviews={reviews} setStep={setStep} />
      </div>
      {count > 0 && (
        <div style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 60, display: "flex", justifyContent: "center", padding: "0 14px max(14px, env(safe-area-inset-bottom))", pointerEvents: "none" }}>
          <button onClick={() => setStep("cart")} className="ca-tap" style={{ pointerEvents: "auto", width: "100%", maxWidth: 432, background: C.board, color: C.chalk, border: "none", borderRadius: 14, padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", boxShadow: "0 12px 30px -10px #16140faa" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 9, fontWeight: 600, fontSize: 15 }}><ShoppingBag size={17} /> Mon panier · {count}</span>
            <span style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 17, color: "#e9c980" }}>{eur(total)}</span>
          </button>
        </div>
      )}
    </div>
  );
}

function Cart({ cartLines, add, sub1, sub, discount, total, promoInput, setPromoInput, applied, setApplied, promos, setStep }) {
  const tryPromo = () => setApplied(promos.find((p) => p.active && p.code.toLowerCase() === promoInput.trim().toLowerCase()) || null);
  return (
    <div className="ca-anim" style={{ padding: "6px 22px 28px" }}>
      <StepHead onBack={() => setStep("shop")} title="Votre panier" sub={`${cartLines.length} article${cartLines.length > 1 ? "s" : ""}`} />
      {cartLines.map((l) => (
        <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: `1px solid ${C.line}` }}>
          <div style={{ width: 38, height: 38, borderRadius: 9, background: C.cream, display: "grid", placeItems: "center", flexShrink: 0 }}><Illu k={illuDe(l)} col={couleurDe(l)} s={32} /></div>
          <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontWeight: 600, fontSize: 15 }}>{l.name}</div><div style={{ fontSize: 13.5, color: C.soft2 }}>{eur(l.price)} · {l.unit}</div></div>
          <div style={{ display: "flex", alignItems: "center", gap: 4, border: `1px solid ${C.line}`, borderRadius: 9, padding: 2 }}>
            <Sq onClick={() => sub1(l.id)}><Minus size={14} color={C.ink} /></Sq>
            <span style={{ minWidth: 16, textAlign: "center", fontWeight: 700, fontSize: 14 }}>{l.qty}</span>
            <Sq onClick={() => add(l.id)}><Plus size={14} color={C.ink} /></Sq>
          </div>
          <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 15, color: C.jam, minWidth: 52, textAlign: "right" }}>{eur(l.price * l.qty)}</div>
        </div>
      ))}
      <div style={{ display: "flex", gap: 8, margin: "16px 0 12px" }}>
        <input value={promoInput} onChange={(e) => setPromoInput(e.target.value)} placeholder="Code (ex. SAVEURS10)" style={{ ...inp(), flex: 1 }} />
        <button onClick={tryPromo} className="ca-tap" style={{ border: `1px solid ${C.jam}`, background: "transparent", color: C.jam, borderRadius: 11, padding: "0 15px", fontWeight: 600, cursor: "pointer", fontSize: 14 }}>Appliquer</button>
      </div>
      {applied && <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 14, color: C.ok, fontWeight: 600, marginBottom: 10 }}><Check size={15} /> {applied.code} appliqué (−{applied.pct} %)</div>}
      <Totals {...{ sub, discount, total }} />
      <div style={{ marginTop: 16 }}><BigBtn onClick={() => setStep("checkout")}>Finaliser <ChevronRight size={17} /></BigBtn></div>
    </div>
  );
}

function Checkout({ pickupDay, setPickupDay, sub, discount, total, paymentEnabled, placeOrder, placing, setStep }) {
  const [pm, setPm] = useState("cb");
  const [showCal, setShowCal] = useState(false);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const fmt = (d) => cap(d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }));
  const days = (() => { const out = []; const base = new Date(); for (let i = 0; i < 30 && out.length < 6; i++) { const x = new Date(); x.setDate(base.getDate() + i); if (x.getDay() === 0 || x.getDay() === 6) out.push(x); } return out; })();
  useEffect(() => { if (!pickupDay && days.length) setPickupDay(fmt(days[0])); }, []);
  const JJ = ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"];
  const MM = ["janv", "févr", "mars", "avr", "mai", "juin", "juil", "août", "sept", "oct", "nov", "déc"];
  return (
    <div className="ca-anim" style={{ padding: "6px 22px 28px" }}>
      <StepHead onBack={() => setStep("cart")} title="Finaliser" sub="Jour de retrait & règlement" />
      <Section>Jour de retrait au marché</Section>
      <div style={{ fontSize: 13.5, color: C.soft2, margin: "0 0 10px" }}>Marché le <b style={{ color: C.ink }}>samedi et dimanche</b>. Touchez un jour :</div>
      <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 6, marginBottom: 8, WebkitOverflowScrolling: "touch" }}>
        {days.map((d) => { const lbl = fmt(d); const sel = pickupDay === lbl; return (
          <button key={lbl} onClick={() => setPickupDay(lbl)} className="ca-tap" style={{ flexShrink: 0, cursor: "pointer", borderRadius: 13, padding: "9px 4px", width: 64, textAlign: "center", border: `1.5px solid ${sel ? C.jam : C.line}`, background: sel ? C.jam : C.cream, color: sel ? "#fff" : C.ink, transition: "all .15s" }}>
            <div style={{ fontSize: 13.5, textTransform: "uppercase", letterSpacing: ".06em", opacity: sel ? .85 : .55, fontWeight: 700 }}>{JJ[d.getDay()]}</div>
            <div style={{ fontSize: 21, fontWeight: 700, lineHeight: 1.15, margin: "1px 0" }}>{d.getDate()}</div>
            <div style={{ fontSize: 12.5, opacity: sel ? .85 : .55, fontWeight: 600 }}>{MM[d.getMonth()]}</div>
          </button>
        ); })}
      </div>
      <div style={{ fontSize: 13.5, color: C.ink, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
        <Check size={14} color={C.ok} /> Retrait le <b>{pickupDay || "—"}</b>
      </div>
      {!showCal ? (
        <button onClick={() => setShowCal(true)} className="ca-tap" style={{ background: "transparent", border: "none", color: C.jam, fontSize: 13.5, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, padding: 0, marginBottom: 18, textDecoration: "underline", textUnderlineOffset: 3 }}><Calendar size={14} /> Choisir une autre date</button>
      ) : (
        <label style={{ display: "block", marginBottom: 18 }}>
          <span style={{ fontSize: 13.5, color: C.soft2 }}>Autre date</span>
          <input type="date" autoFocus min={new Date().toISOString().slice(0, 10)} onChange={(e) => { if (e.target.value) { const d = new Date(e.target.value + "T12:00:00"); setPickupDay(fmt(d)); } }} style={{ ...inp(), marginTop: 5 }} />
        </label>
      )}
      <Section>Paiement</Section>
      {paymentEnabled ? (
        <div style={{ marginBottom: 16 }}>
          {[["cb", CreditCard, "Carte bancaire"], ["paypal", Mail, "PayPal"], ["lydia", Smartphone, "Lydia"]].map(([k, Ic, t]) => (
            <label key={k} className="ca-tap" style={{ display: "flex", alignItems: "center", gap: 11, padding: "12px 13px", borderRadius: 11, border: `1.5px solid ${pm === k ? C.jam : C.line}`, background: C.cream, marginBottom: 8, cursor: "pointer" }}>
              <input type="radio" checked={pm === k} onChange={() => setPm(k)} style={{ accentColor: C.jam }} />
              <Ic size={16} color={C.jam} /> <span style={{ fontWeight: 600, fontSize: 15 }}>{t}</span>
            </label>
          ))}
          <div style={{ fontSize: 12.5, color: C.soft2 }}>Module démo — branchement réel à la mise en production.</div>
        </div>
      ) : (
        <div style={{ borderRadius: 13, padding: 15, border: `1.5px dashed ${C.line}`, background: C.cream, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600, fontSize: 15, color: C.soft2 }}><Power size={15} /> Paiement en ligne — en veille</div>
          <div style={{ fontSize: 13.5, color: C.soft2, lineHeight: 1.5, marginTop: 6 }}>Vous réglez <b style={{ color: C.ink }}>à l'enlèvement</b> (espèces, Wero, carte…). Le paiement en ligne s'active en un clic côté Pro.</div>
        </div>
      )}
      <Totals {...{ sub, discount, total }} />
      <div style={{ marginTop: 16 }}><BigBtn onClick={placeOrder}>{placing ? "Enregistrement…" : `${paymentEnabled ? "Payer & commander" : "Valider la réservation"} · ${eur(total)}`}</BigBtn></div>
    </div>
  );
}

function Done({ lastOrder, resetClient, paymentEnabled, cust, profile, setStep }) {
  const [copied, setCopied] = useState(false);
  const [ask, setAsk] = useState(false);
  const [sent, setSent] = useState(false);
  useEffect(() => { const t = setTimeout(() => setAsk(true), 1600); return () => clearTimeout(t); }, []);
  const o = lastOrder || { lines: [], total: 0, id: "" };
  const markSent = () => {
    setSent(true);
    if (supabase && o.oid) { try { supabase.rpc("mark_wa_sent", { p_oid: o.oid }).then(() => {}, () => {}); } catch (e) {} }
  };

  const lignes = o.lines.map((l) => `• ${l.qty}x ${l.name} (${l.unit}) — ${eur(l.price * l.qty)}`).join("\n");
  const recap = `COMMANDE ${profile.name} — réf. ${o.id}\n———————————\nClient : ${cust?.prenom || ""} ${cust?.nom || ""}\nTél : ${cust?.tel || ""}\nEmail : ${cust?.email || ""}\n———————————\nBonjour ! Je souhaite passer commande :\n\n${lignes}\n\nTotal : ${eur(o.total)}\nRetrait souhaité : ${o.pickup || "à convenir"}\nAu stand, sur le marché${!paymentEnabled ? "\nRèglement à l'enlèvement" : ""}\n\nMerci de me confirmer la disponibilité.`;
  const wa = `https://wa.me/${profile.wa}?text=${encodeURIComponent(recap)}`;
  const mailto = `mailto:${profile.email}?subject=${encodeURIComponent("Commande " + profile.name + " " + o.id)}&body=${encodeURIComponent(recap)}`;
  // pas d'ouverture automatique de WhatsApp : Safari iOS la bloque, et la commande restait alors marquée "non transmise".
  // Le bouton vert ci-dessous pulse tant que l'envoi n'a pas été fait.
  const copy = () => { try { navigator.clipboard && navigator.clipboard.writeText(recap); } catch (e) {} setCopied(true); setTimeout(() => setCopied(false), 1800); };
  return (
    <div className="ca-anim" style={{ padding: "30px 22px 30px", textAlign: "center" }}>
      <div style={{ width: 58, height: 58, borderRadius: 18, background: "#3F7A4B18", display: "grid", placeItems: "center", margin: "0 auto 12px" }}><Check size={28} color={C.ok} /></div>
      <h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 25, margin: "0 0 6px", color: C.jam }}>Votre commande est prête</h2>
      <p style={{ color: C.soft2, fontSize: 15, margin: "0 0 16px", lineHeight: 1.5 }}>Réf. <b style={{ color: C.ink }}>{o.id}</b> · envoyez-la au stand pour qu'on vous la prépare.</p>
      <div style={{ background: C.cream, borderRadius: 14, padding: 16, textAlign: "left", border: `1px solid ${C.line}`, marginBottom: 18 }}>
        {o.lines.map((l) => (
          <div key={l.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 15, padding: "4px 0" }}><span>{l.qty}× {l.name}</span><span style={{ fontFamily: TITRE, fontWeight: 800, color: C.jam }}>{eur(l.price * l.qty)}</span></div>
        ))}
        <div style={{ borderTop: `1px solid ${C.line}`, marginTop: 8, paddingTop: 8, display: "flex", justifyContent: "space-between", fontWeight: 700 }}><span>Total</span><span style={{ fontFamily: TITRE, fontWeight: 800, color: C.jam }}>{eur(o.total)}</span></div>
        <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13.5, color: C.soft2, marginTop: 10 }}><Calendar size={14} /> Retrait au stand{o.pickup ? ` · ${o.pickup}` : ""}{!paymentEnabled && " · règlement à l'enlèvement"}</div>
      </div>
      <div style={{ background: sent ? "#3F7A4B14" : "#B5722B1f", border: `1.5px solid ${sent ? "#3F7A4B55" : C.caramel}`, borderRadius: 13, padding: "13px 15px", textAlign: "left", marginBottom: 16, display: "flex", gap: 10, alignItems: "flex-start" }}>
        {sent ? <Check size={18} color={C.ok} style={{ marginTop: 1, flexShrink: 0 }} /> : <MessageCircle size={18} color={C.caramel} style={{ marginTop: 1, flexShrink: 0 }} />}
        <div style={{ fontSize: 13.5, color: C.ink, lineHeight: 1.5 }}>
          {sent
            ? <><b>Commande transmise</b> Nous vous recontactons rapidement pour confirmer.</>
            : <><b>Dernière étape obligatoire : envoyez votre commande.</b> Sans cet envoi, nous ne sommes pas prévenus et votre commande ne sera pas préparée.</>}
        </div>
      </div>
      <div style={{ fontSize: 13.5, letterSpacing: ".05em", textTransform: "uppercase", color: C.caramel, fontWeight: 700, textAlign: "left", marginBottom: 10 }}>Envoyer ma commande</div>
      <a href={wa} target="_blank" rel="noreferrer" onClick={markSent} className="ca-tap" style={{ width: "100%", background: "#1FA855", color: "#fff", borderRadius: 13, padding: "18px", fontWeight: 700, fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, textDecoration: "none", boxSizing: "border-box", boxShadow: sent ? "none" : "0 10px 28px -10px #1FA855aa", animation: sent ? "none" : "capulse 1.8s ease-in-out infinite" }}><MessageCircle size={20} /> {sent ? "Renvoyer par WhatsApp" : "Envoyer par WhatsApp"}</a>
      <a href={mailto} className="ca-tap" style={{ width: "100%", marginTop: 10, background: C.board, color: C.chalk, borderRadius: 13, padding: "14px 18px", fontWeight: 600, fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 9, textDecoration: "none", boxSizing: "border-box" }}><Mail size={16} /> Envoyer par email</a>
      <button onClick={copy} className="ca-tap" style={{ width: "100%", marginTop: 10, background: "transparent", border: `1.5px solid ${C.line}`, color: C.jam, borderRadius: 13, padding: "12px 18px", fontWeight: 600, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>{copied ? <><Check size={15} /> Copié</> : <><Copy size={15} /> Copier le récapitulatif</>}</button>
      <button onClick={() => setStep("avis")} className="ca-tap" style={{ width: "100%", marginTop: 10, background: "transparent", border: `1.5px solid ${C.line}`, color: C.ink, borderRadius: 13, padding: "12px 18px", fontWeight: 600, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Stars value={5} size={15} /> Donner mon avis</button>
      <button onClick={resetClient} className="ca-tap" style={{ ...backBtn(), margin: "16px auto 0" }}>Nouvelle commande</button>
      {ask && (
        <div onClick={() => setAsk(false)} style={{ position: "fixed", inset: 0, zIndex: 95, background: "#16140fcc", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px 12px", overflowY: "auto" }}>
          <div className="ca-anim" onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 460, background: C.paper, borderRadius: 20, padding: "22px 18px", textAlign: "center", boxShadow: "0 24px 60px -16px #000" }}>
            <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 25, color: C.jam, marginBottom: 4 }}>Merci {cust?.prenom || ""} !</div>
            <p style={{ fontSize: 15, color: C.ink, lineHeight: 1.5, margin: "0 0 14px" }}>Votre plaisir compte. Donnez une note et un mot — ça aide beaucoup la petite fabrique</p>
            <div style={{ marginBottom: 16 }}><Stars value={0} size={36} onChange={() => { setAsk(false); setStep("avis"); }} /></div>
            <BigBtn onClick={() => { setAsk(false); setStep("avis"); }}>Donner mon avis <ChevronRight size={16} /></BigBtn>
            <button onClick={() => setAsk(false)} className="ca-tap" style={{ width: "100%", marginTop: 10, background: "transparent", border: "none", color: C.soft2, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>Plus tard</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Définition unique du chiffre d'affaires ----------------
   Une SEULE règle, partagée par le Tableau de bord, le bandeau « CA du jour » de la Caisse et
   l'écran « Aujourd'hui » : sinon chaque écran donnait un chiffre différent pour la même journée.
   - une vente en caisse compte à sa clôture (elle n'existe qu'une fois fermée) ;
   - une commande en ligne compte quand l'admin l'a VALIDÉE (« Valider le retrait » → statut « Remise »),
     pas à sa création : un client qui ne vient jamais ne gonfle plus le chiffre d'affaires.
   Statuts d'une commande (STATUSES, ProOrders) : « À préparer » → « Prête » → « Remise ».
   ⚠ La commande n'a pas de date de validation en base (admin_orders ne renvoie que created_at) :
   elle est rattachée au jour où elle a été PASSÉE. Une commande passée samedi et retirée dimanche
   compte donc samedi. */
const STATUT_RETIRE = "Remise";
const fluxCA = (sales, orders) => {
  const out = [];
  (sales || []).forEach((s) => out.push({ kind: "caisse", ts: Number(s.ts), total: Number(s.total) || 0, items: s.items || [], nb: Number(s.count) || 0 }));
  (orders || []).forEach((o) => { if (o.status !== STATUT_RETIRE) return; out.push({ kind: "enLigne", ts: Number(o.ts), total: Number(o.total) || 0, items: o.lines || [], nb: Number(o.items) || 0 }); });
  return out;
};
function caPeriode(sales, orders, t0, t1) {
  const a = +t0, b = +t1;
  const r = { total: 0, caisse: 0, enLigne: 0, nbVentes: 0, nbCaisse: 0, nbEnLigne: 0, articles: 0, articlesEnLigne: 0, panier: 0 };
  fluxCA(sales, orders).forEach((f) => {
    if (!(f.ts >= a && f.ts < b)) return;
    const q = (f.items || []).reduce((s, i) => s + (Number(i.qty) || 0), 0) || f.nb;
    r.total += f.total; r.nbVentes += 1; r.articles += q;
    if (f.kind === "caisse") { r.caisse += f.total; r.nbCaisse += 1; }
    else { r.enLigne += f.total; r.nbEnLigne += 1; r.articlesEnLigne += q; }
  });
  r.panier = r.nbVentes ? r.total / r.nbVentes : 0;
  return r;
}
// Montant à la française, espace des milliers : 1 240 €, 21,4 €. Pas de décimale quand le compte est rond.
const eurF = (n, max = 2) => {
  const k = Math.pow(10, max); const v = Math.round((Number(n) || 0) * k) / k;
  return v.toLocaleString("fr-FR", { minimumFractionDigits: Number.isInteger(v) ? 0 : max, maximumFractionDigits: max }).replace(/ /g, " ") + " €";
};
const NUM = { fontVariantNumeric: "lining-nums tabular-nums" };

/* Tuile de chiffre (maquette 5) : libellé, valeur, ligne de contexte. Module : jamais définie dans un composant. */
function Tuile({ label, value, sub, variante }) {
  const jam = variante === "jam", dk = variante === "dk";
  return (
    <div style={{ flex: "1 1 130px", minWidth: 130, boxSizing: "border-box", background: jam ? C.jam : dk ? C.board : C.paper, color: jam || dk ? "#fff" : C.ink, border: jam || dk ? "none" : "1px solid #e3d9c0", borderRadius: 12, padding: "10px 14px" }}>
      <div style={{ fontSize: 13.5, letterSpacing: "1.5px", textTransform: "uppercase", fontWeight: 600, color: jam ? "#e8c9cd" : dk ? "#cfc6b0" : C.soft }}>{label}</div>
      <div style={{ ...NUM, fontSize: 21, fontWeight: 600, marginTop: 1 }}>{value}</div>
      {sub ? <div style={{ ...NUM, fontSize: 12, lineHeight: 1.4, color: jam ? "#f1dde0" : C.soft }}>{sub}</div> : null}
    </div>
  );
}

/* Ligne repliable du bloc « Gestion ». */
function LigneGestion({ titre, ouvert, onToggle, children }) {
  return (
    <div>
      <button onClick={onToggle} aria-expanded={!!ouvert} className="ca-tap stat-ligne" style={{ display: "flex", width: "100%", alignItems: "center", gap: 6, background: "transparent", border: "none", padding: "5px 0", cursor: "pointer", textAlign: "left", color: C.soft, fontSize: 13, fontWeight: 500 }}>
        <ChevronRight size={14} style={{ flexShrink: 0, transform: ouvert ? "rotate(90deg)" : "none", transition: "transform .2s" }} /> <span>{titre}</span>
      </button>
      {ouvert && <div style={{ padding: "6px 0 12px" }}>{children}</div>}
    </div>
  );
}

/* Courbe SVG inline du CA cumulé : période en cours (trait plein) contre période précédente (pointillé).
   Largeur mesurée : en viewBox fixe, la police tombait à 5 px sur un téléphone.
   cur / prev : CA par sous-période (heure, jour, mois…). nowIdx : dernière sous-période écoulée (null = période finie). */
const lissage = (pts) => {
  const n = pts.length;
  if (n < 3) return pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const dx = [], m = [], t = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i]; }
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
    const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
    if (s > 9) { const tau = 3 / Math.sqrt(s); t[i] = tau * a * m[i]; t[i + 1] = tau * b * m[i]; }
  }
  let d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
  for (let i = 0; i < n - 1; i++) {
    d += " C" + (pts[i][0] + dx[i] / 3).toFixed(1) + " " + (pts[i][1] + t[i] * dx[i] / 3).toFixed(1) + " " + (pts[i + 1][0] - dx[i] / 3).toFixed(1) + " " + (pts[i + 1][1] - t[i + 1] * dx[i] / 3).toFixed(1) + " " + pts[i + 1][0].toFixed(1) + " " + pts[i + 1][1].toFixed(1);
  }
  return d;
};
const maxJoli = (v) => {
  if (!(v > 0)) return 3;
  const brut = v / 3, mag = Math.pow(10, Math.floor(Math.log10(brut)));
  const pas = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((k) => k * mag).find((x) => x >= brut - 1e-9) || 10 * mag;
  return pas * 3;
};
function GraphiqueCA({ cur, prev, nowIdx, ticks, legende, titres, onPick }) {
  const ref = useRef(null);
  const [w, setW] = useState(720);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const set = () => setW(Math.max(260, Math.round(el.getBoundingClientRect().width)));
    set();
    let ro = null;
    if (typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(set); ro.observe(el); } else window.addEventListener("resize", set);
    return () => { if (ro) ro.disconnect(); else window.removeEventListener("resize", set); };
  }, []);
  const n = cur.length;
  const cumul = (arr, k) => { const out = [0]; let s = 0; for (let i = 0; i < k; i++) { s += Number(arr[i]) || 0; out.push(s); } return out; };
  const kCur = nowIdx == null ? n : Math.max(0, Math.min(n, nowIdx + 1));
  const C1 = cumul(cur, kCur);
  const P1 = prev ? cumul(prev, Math.min(prev.length, n)) : null;
  const vmax = Math.max(0, ...C1, ...(P1 || []));
  const H = w < 480 ? 176 : 200, padL = 46, padR = 12, padT = 12, padB = 26;
  const ymax = maxJoli(vmax);
  const X = (i) => padL + (i / n) * (w - padL - padR);
  const Y = (v) => padT + (1 - v / ymax) * (H - padT - padB);
  const ptsCur = C1.map((v, i) => [X(i), Y(v)]);
  const ptsPrev = P1 ? P1.map((v, i) => [X(i), Y(v)]) : null;
  const last = ptsCur[ptsCur.length - 1];
  const grille = [0, 1, 2, 3].map((k) => (ymax * k) / 3);
  // étiquettes d'axe : on écarte celles qui se chevauchent (38 px mini entre deux)
  const etiq = []; let dernierX = -1e9;
  ticks.forEach((t) => { const x = X(t.pos); if (x - dernierX >= 38) { etiq.push({ ...t, x }); dernierX = x; } });
  const fmtY = (v) => Math.round(v).toLocaleString("fr-FR").replace(/ /g, " ");
  if (vmax <= 0) return <div style={{ fontSize: 13, color: C.soft, padding: "14px 0" }}>Aucune vente sur cette période.</div>;
  return (
    <div ref={ref} style={{ width: "100%", maxWidth: "100%" }}>
      <div style={{ display: "flex", justifyContent: "flex-end", flexWrap: "wrap", gap: "4px 18px", fontSize: 12, color: C.ink, margin: "0 0 2px" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><svg width="26" height="8" aria-hidden="true"><line x1="0" y1="4" x2="26" y2="4" stroke={C.jam} strokeWidth="3.5" /></svg>{legende[0]}</span>
        {P1 && <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><svg width="26" height="8" aria-hidden="true"><line x1="0" y1="4" x2="26" y2="4" stroke={C.caramel} strokeWidth="2.5" strokeDasharray="6 6" /></svg>{legende[1]}</span>}
      </div>
      <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} role="img" aria-label="Chiffre d'affaires cumulé" style={{ display: "block", maxWidth: "100%", overflow: "hidden" }}>
        {grille.map((v, k) => (
          <g key={k}>
            <line x1={padL} x2={w - padR} y1={Y(v)} y2={Y(v)} stroke="#e3d9c0" />
            <text x={padL - 8} y={Y(v) + 4} textAnchor="end" fontSize="11" fill={C.soft} style={NUM}>{fmtY(v)}</text>
          </g>
        ))}
        {etiq.map((t, k) => (
          <text key={k} x={t.x} y={H - 7} textAnchor={t.x < padL + 8 ? "start" : t.x > w - padR - 14 ? "end" : "middle"} fontSize="11" fill={C.soft} style={NUM}>{t.lab}</text>
        ))}
        {ptsPrev && <path d={lissage(ptsPrev)} fill="none" stroke={C.caramel} strokeWidth="2.5" strokeDasharray="6 6" strokeLinecap="round" />}
        <path d={lissage(ptsCur)} fill="none" stroke={C.jam} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={last[0]} cy={last[1]} r="5" fill={C.jam} />
        {onPick && cur.map((v, i) => v > 0 ? (
          <rect key={i} x={X(i)} y={padT} width={Math.max(2, X(i + 1) - X(i))} height={H - padT - padB} fill="transparent" style={{ cursor: "pointer" }} onClick={() => onPick(i)}><title>{(titres && titres[i]) || ""}</title></rect>
        ) : null)}
      </svg>
    </div>
  );
}

/* ---------------- Écran d'accueil « Aujourd'hui » ----------------
   Tout ce qui compte à l'ouverture, sans fouiller : composé uniquement de données déjà chargées par ProView. */
function ProAujourdhui({ sales, orders, products, onGo }) {
  const now = new Date();
  const j0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const j1 = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const p0 = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
  const ecoule = now - j0;
  const auj = caPeriode(sales, orders, j0, j1);
  // même jour de la semaine dernière, mesuré sur la MÊME durée écoulée : comparer une matinée à une journée entière fausserait l'écart
  const prec = caPeriode(sales, orders, p0, new Date(+p0 + ecoule));
  const jourNom = j0.toLocaleDateString("fr-FR", { weekday: "long" });
  const ecart = prec.total > 0 ? Math.round(((auj.total - prec.total) / prec.total) * 100) : null;
  const dateTxt = now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const enCours = (orders || []).filter((o) => o.status !== STATUT_RETIRE).sort((a, b) => ((a.status === "Prête") - (b.status === "Prête")) || (a.ts - b.ts));
  const nbPretes = enCours.filter((o) => o.status === "Prête").length;
  const nbAPreparer = enCours.length - nbPretes;
  const aRefaire = (products || []).filter((p) => p.active !== false && !p.soon && (Number(p.stock) || 0) <= 5).sort((a, b) => (Number(a.stock) || 0) - (Number(b.stock) || 0));
  const dernieres = [...(sales || [])].sort((a, b) => b.ts - a.ts).slice(0, 5);
  const heure = (ts) => {
    const d = new Date(ts); const hm = d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    return d >= j0 ? hm : d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }) + " " + hm;
  };
  const lbl = { fontSize: 13.5, letterSpacing: "1.3px", fontWeight: 600, color: C.soft, textTransform: "uppercase" };
  const carte = { background: C.paper, borderRadius: 14, padding: "14px 16px", border: "none", textAlign: "left", font: "inherit", color: C.ink, minWidth: 0 };
  return (
    <div className="ca-anim" style={{ maxWidth: 820, paddingBottom: 24, ...NUM }}>
      <div style={{ fontSize: 12.5, color: C.soft, fontWeight: 600 }}>Aujourd&apos;hui · {dateTxt}</div>
      <div style={{ background: C.jam, color: "#fff", borderRadius: 14, padding: "14px 16px", marginTop: 8 }}>
        <div style={{ fontSize: 12.5, letterSpacing: "1.5px", fontWeight: 600, color: "#e8c9cd" }}>CHIFFRE D&apos;AFFAIRES DU JOUR</div>
        <div style={{ fontSize: 34, fontWeight: 600, lineHeight: 1.2 }}>{eurF(auj.total)}</div>
        <div style={{ fontSize: 12.5, color: "#f1dde0", lineHeight: 1.45 }}>
          Caisse {eurF(auj.caisse)} + commandes retirées {eurF(auj.enLigne)}<br />
          {auj.nbVentes} vente{auj.nbVentes > 1 ? "s" : ""} · panier moyen {auj.nbVentes ? eurF(auj.panier) : "—"}
          {ecart != null ? <> · <b>{ecart >= 0 ? "▲ +" : "▼ −"}{Math.abs(ecart)} %</b> vs {jourNom} dernier à la même heure</> : (auj.total > 0 ? <> · aucune vente {jourNom} dernier à cette heure</> : null)}
        </div>
      </div>
      <button onClick={() => onGo("caisse")} className="ca-tap" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", boxSizing: "border-box", background: C.jam, color: "#fff", border: "none", borderRadius: 10, padding: 13, fontSize: 15, fontWeight: 600, cursor: "pointer", margin: "10px 0" }}>Encaisser <ArrowRight size={17} /></button>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 10 }}>
        <button onClick={() => onGo("commandes")} className="ca-tap" style={{ ...carte, cursor: "pointer" }}>
          <div style={lbl}>À préparer</div>
          <div><b style={{ fontSize: 22, fontWeight: 600 }}>{enCours.length}</b> en cours</div>
          <div style={{ fontSize: 12, color: C.soft, marginTop: 2 }}>{nbAPreparer} à préparer · {nbPretes} prête{nbPretes > 1 ? "s" : ""} à remettre</div>
          <div style={{ fontSize: 12, color: C.soft, marginTop: 4, lineHeight: 1.5 }}>
            {enCours.length === 0 ? "Rien en attente" : enCours.slice(0, 3).map((o) => <div key={o.id} style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{capNom(o.name) || "Client"} · {o.pickup || o.date}{o.status === "Prête" ? " · prête" : ""}</div>)}
            {enCours.length > 3 && <div>+ {enCours.length - 3} autre{enCours.length - 3 > 1 ? "s" : ""}{nbPretes > 0 ? ` (dont ${nbPretes} prête${nbPretes > 1 ? "s" : ""} à remettre)` : ""}</div>}
          </div>
        </button>
        <button onClick={() => onGo("produits")} className="ca-tap" style={{ ...carte, cursor: "pointer" }}>
          <div style={lbl}>À refaire</div>
          <div><b style={{ fontSize: 22, fontWeight: 600 }}>{aRefaire.length}</b> produit{aRefaire.length > 1 ? "s" : ""}</div>
          <div style={{ fontSize: 12, color: C.soft, marginTop: 4, lineHeight: 1.5 }}>
            {aRefaire.length === 0 ? "Stocks suffisants" : aRefaire.slice(0, 3).map((p) => <div key={p.id} style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name} · {Number(p.stock) || 0}</div>)}
            {aRefaire.length > 3 && <div>+ {aRefaire.length - 3} autre{aRefaire.length - 3 > 1 ? "s" : ""}</div>}
          </div>
        </button>
      </div>
      <div style={{ ...carte, marginTop: 10 }}>
        <div style={lbl}>Dernières ventes</div>
        {dernieres.length === 0 ? <div style={{ fontSize: 13, color: C.soft, paddingTop: 8 }}>Aucune vente enregistrée.</div> : dernieres.map((s, i) => {
          const txt = (s.items || []).map((x) => `${x.qty} × ${x.name}`).join(", ");
          return (
            <div key={s.id || i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderTop: `1px solid ${C.line}`, marginTop: i === 0 ? 6 : 0, fontSize: 13 }}>
              <span style={{ color: C.soft, flexShrink: 0 }}>{heure(s.ts)}</span>
              <span title={txt} className="vente-l" style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{txt || `${s.count || 0} article(s)`}</span>
              <b style={{ flexShrink: 0, fontWeight: 600 }}>{eurF(s.total)}</b>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- PRO ---------------- */
function ProView({ sales, setSales, orders, setOrders, products, setProducts, clients, promos, setPromos, paymentEnabled, setPaymentEnabled, profile, setProfile, onLogout, onRefresh, loading, pass, visits, batches, rendement }) {
  // l'accueil est « Aujourd'hui » : la Caisse est à un toucher (gros bouton « Encaisser » + onglet)
  const [tab, setTab] = useState("aujourdhui");
  const [plusOpen, setPlusOpen] = useState(false);
  const [ouvrirFournee, setOuvrirFournee] = useState(null); // id d'une fournée à ouvrir dans Production
  const go = (k) => { setTab(k); setPlusOpen(false); };
  // [clé, libellé bureau, libellé mobile, icône, fixe sur mobile]. Sur téléphone : 4 onglets fixes + « Plus ».
  // Le composant Coffrets est ajouté par une autre branche : l'entrée n'apparaît que s'il existe.
  const aCoffrets = true;
  const NAV = [
    ["aujourdhui", "Aujourd'hui", "Aujourd'hui", Calendar, true],
    ["caisse", "Caisse", "Caisse", CreditCard, true],
    ["commandes", "Commandes", "Commandes", ShoppingBag, false],
    ["produits", "Produits", "Produits", Package, true],
    ["stock", "Stock", "Stock", Boxes, false],
    ...(aCoffrets ? [["coffrets", "Coffrets", "Coffrets", Sparkles, false]] : []),
    ["stats", "Tableau de bord", "Chiffres", TrendingUp, true],
    ["gestion", "Production", "Production", Percent, false],
    ["clients", "Clients (CRM)", "Clients", Users, false],
    ["fournisseurs", "Fournisseurs", "Fournisseurs", Truck, false],
    ["publimail", "Publimail", "Publimail", Mail, false],
    ["promos", "Promos", "Promos", Tag, false],
    ["profil", "Enseigne", "Enseigne", Store, false],
    ["reglages", "Réglages", "Réglages", Settings, false],
  ];
  const extras = NAV.filter((n) => !n[4]);
  const nbAPreparer = (orders || []).filter((o) => o.status !== STATUT_RETIRE).length;
  const plusActif = extras.some((n) => n[0] === tab);
  return (
    <div className="pro-shell">
      <div className="pro-nav">
        <div className="pro-logo">{(profile && profile.name) || "Comme Avant"}</div>
        {NAV.map(([k, lbl, lblM, Ic, fixe]) => (
          <button key={k} onClick={() => go(k)} className={`ca-tap pro-tab${tab === k && !plusOpen ? " on" : ""}${fixe ? "" : " nav-extra"}`} aria-current={tab === k ? "page" : undefined}><Ic size={16} className="ic-nav" /> <span className="lbl-d">{lbl}</span><span className="lbl-m">{lblM}</span></button>
        ))}
        <button onClick={() => setPlusOpen((v) => !v)} className={`ca-tap pro-tab nav-plus${plusActif || plusOpen ? " on" : ""}`} aria-expanded={plusOpen} aria-label="Plus d'onglets"><MoreHorizontal size={16} /> <span className="lbl-m">Plus</span></button>
      </div>
      {plusOpen && (
        <div className="pro-plus-wrap" onClick={() => setPlusOpen(false)}>
          <div className="pro-plus ca-anim" onClick={(e) => e.stopPropagation()}>
            <div className="pro-plus-grid">
              {extras.map(([k, lbl, , Ic]) => (
                <button key={k} onClick={() => go(k)} className={`ca-tap pro-plus-item${tab === k ? " on" : ""}`}><Ic size={20} /><span>{lbl}</span>{k === "commandes" && nbAPreparer > 0 && <i className="pro-badge">{nbAPreparer}</i>}</button>
              ))}
            </div>
          </div>
        </div>
      )}
      <div className="ca-scroll pro-content">
        {tab === "aujourdhui" && <ProAujourdhui {...{ sales, orders, products, onGo: go }} />}
        {tab === "caisse" && <ProCaisse {...{ products, setProducts, sales, setSales, pass, orders, setOrders }} />}
        {tab === "stats" && <ProStats {...{ sales, orders, visits, clients, products, batches, rendement, onRefresh, loading }} onCaisse={() => go("caisse")} />}
        {/* Onglet Matières retiré de la navigation : la fournée EST déjà la déclaration d'achat
            (quantité + prix au kilo saisis dans la recette). Faire ressaisir les achats à part
            doublonnait la saisie. Les achats cumulés et le prévisionnel doivent se déduire des
            fournées, dans l'onglet Production. Composant et tables conservés le temps de la refonte. */}
        {tab === "fournisseurs" && <ProFournisseurs {...{ pass }} />}
        {tab === "gestion" && <ProProduction {...{ pass, products, setProducts, sales, clients, profile }} ouvrirId={ouvrirFournee} onOuvert={() => setOuvrirFournee(null)} />}
        {tab === "commandes" && <ProOrders {...{ orders, setOrders, onRefresh, loading, pass, products, setProducts }} />}
        {tab === "stock" && <ProStock {...{ pass, products, setProducts, batches, sales, orders }} />}
        {tab === "coffrets" && <ProCoffrets {...{ pass, products, setProducts, batches }} />}
        {tab === "produits" && <ProProducts {...{ products, setProducts, pass, batches, rendement, sales }} onOuvrirFiche={(id) => { setOuvrirFournee(id); setTab("gestion"); }} onOuvrirCoffrets={() => setTab("coffrets")} />}
        {tab === "clients" && <ProClients {...{ clients, orders, pass }} />}
        {tab === "publimail" && <ProMail {...{ clients }} />}
        {tab === "promos" && <ProPromos {...{ promos, setPromos }} />}
        {tab === "profil" && <ProProfile {...{ profile, setProfile, onLogout, pass }} />}
        {tab === "reglages" && <ProSettings {...{ paymentEnabled, setPaymentEnabled, pass }} />}
      </div>
    </div>
  );
}
function CalGrid({ sales, selected, onPick }) {
  const [cur, setCur] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const todayIso = iso(new Date());
  const byDay = {};
  (sales || []).forEach((s) => { const k = iso(new Date(s.ts)); byDay[k] = (byDay[k] || 0) + (Number(s.total) || 0); });
  const y = cur.getFullYear(), m = cur.getMonth();
  const first = new Date(y, m, 1);
  const startPad = (first.getDay() + 6) % 7; // lundi = 0
  const nbDays = new Date(y, m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startPad; i++) cells.push(null);
  for (let d = 1; d <= nbDays; d++) cells.push(new Date(y, m, d));
  const maxCa = Math.max(1, ...Object.values(byDay));
  const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const nav = (delta) => setCur(new Date(y, m + delta, 1));
  return (
    <div style={{ maxWidth: 420, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <button onClick={() => nav(-1)} className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 8, width: 30, height: 30, cursor: "pointer", display: "grid", placeItems: "center", color: C.jam }}><ChevronLeft size={16} /></button>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: C.ink, textTransform: "capitalize" }}>{MOIS[m]} {y}</div>
        <button onClick={() => nav(1)} className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 8, width: 30, height: 30, cursor: "pointer", display: "grid", placeItems: "center", color: C.jam }}><ChevronRight size={16} /></button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 3, marginBottom: 3 }}>
        {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => <div key={i} style={{ textAlign: "center", fontSize: 12, color: C.soft, fontWeight: 700 }}>{d}</div>)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "clamp(3px, 0.8vw, 6px)" }}>
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const k = iso(d);
          const ca = byDay[k] || 0;
          const isSel = selected === k || (!selected && k === todayIso);
          const isFuture = k > todayIso;
          const isToday = k === todayIso;
          return (
            <button key={i} onClick={() => !isFuture && onPick(k)} disabled={isFuture} className="ca-tap"
              style={{ position: "relative", aspectRatio: "1", minHeight: 38, borderRadius: "clamp(8px, 1.4vw, 11px)", cursor: isFuture ? "default" : "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1, padding: 2,
                border: `1.5px solid ${isSel ? C.jam : (isToday ? C.caramel : "transparent")}`,
                background: isSel ? C.jam : (ca ? `rgba(122,43,51,${0.08 + 0.32 * (ca / maxCa)})` : "#fff"),
                color: isSel ? "#fff" : (isFuture ? "#C9C0AE" : C.ink), opacity: isFuture ? .45 : 1 }}>
              <span style={{ fontSize: "clamp(12px, 1.6vw, 15px)", fontWeight: ca || isSel ? 700 : 500, lineHeight: 1 }}>{d.getDate()}</span>
              {ca > 0 && <span style={{ fontSize: "clamp(8px, 1vw, 10px)", fontWeight: 700, color: isSel ? "#ffffffcc" : C.jam, lineHeight: 1 }}>{Math.round(ca)}€</span>}
            </button>
          );
        })}
      </div>
      <div style={{ fontSize: 12, color: C.soft, marginTop: 8, lineHeight: 1.4 }}>Touchez un jour pour y enregistrer une vente. L'intensité indique le chiffre d'affaires.</div>
    </div>
  );
}
/* ---------------- Matières premières ----------------
   Ce qui SORT était déjà connu : chaque fournée porte ses ingrédients et leurs prix.
   Ce qui manquait, c'est ce qui ENTRE. Stock = achats saisis ici − consommé par les fournées. */
function ProMatieres({ pass }) {
  const [data, setData] = useState({ materials: [], orphelins: [] });
  const [busy, setBusy] = useState(false);
  const [filtre, setFiltre] = useState("acheter");   // acheter | toutes | inactives
  const [achat, setAchat] = useState(null);          // formulaire d'achat en cours
  const [edit, setEdit] = useState(null);            // fiche matière en cours
  const [fournisseurs, setFournisseurs] = useState([]);

  const load = async () => {
    if (!supabase || !pass) return;
    setBusy(true);
    try {
      const { data: d } = await supabase.rpc("admin_materials", { pass });
      if (d) setData({ materials: d.materials || [], orphelins: d.orphelins || [] });
      const { data: f } = await supabase.rpc("admin_suppliers", { pass });
      if (Array.isArray(f)) setFournisseurs(f);
    } catch (e) {}
    setBusy(false);
  };
  useEffect(() => { load(); }, []);

  const nb = (x) => Number(x) || 0;
  const fmtQ = (q, u) => `${nb(q).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} ${u === "piece" ? (Math.abs(nb(q)) > 1 ? "pièces" : "pièce") : u}`;
  // une matière est "à acheter" si son stock est sous le seuil, ou s'il est négatif
  // (négatif = elle a servi en fournée sans qu'aucun achat ait été enregistré)
  const aAcheter = (m) => m.actif && (nb(m.stock) < nb(m.seuil) || nb(m.stock) < 0);
  const listeBase = (data.materials || []).filter((m) => filtre === "inactives" ? !m.actif : m.actif);
  const liste = filtre === "acheter" ? listeBase.filter(aAcheter) : listeBase;
  const nbAcheter = (data.materials || []).filter(aAcheter).length;
  const jamaisAchetee = (data.materials || []).filter((m) => m.actif && nb(m.achete) === 0 && nb(m.consomme) > 0).length;

  const saveAchat = async () => {
    if (!achat || !achat.material_id) return;
    setBusy(true);
    try {
      await supabase.rpc("admin_save_purchase", { pass, p_id: achat.id || null, p_material: achat.material_id,
        p_date: achat.date || null, p_qte: pfNum(achat.qte), p_prix: pfNum(achat.prix),
        p_supplier: achat.supplier_id || null, p_notes: achat.notes || null });
      setAchat(null); await load();
    } catch (e) {}
    setBusy(false);
  };
  const delAchat = async (id, nomMat) => {
    if (!window.confirm(`Supprimer cet achat de ${nomMat} ?\n\nLe stock sera recalculé.`)) return;
    try { await supabase.rpc("admin_delete_purchase", { pass, p_id: id }); await load(); } catch (e) {}
  };
  const saveMat = async () => {
    if (!edit || !edit.nom) return;
    setBusy(true);
    try {
      await supabase.rpc("admin_save_material", { pass, p_id: edit.id || null, p_nom: edit.nom,
        p_unite: edit.unite || "kg", p_categorie: edit.categorie || "ingredient",
        p_seuil: pfNum(edit.seuil), p_actif: edit.actif !== false,
        p_alias: edit.alias || [], p_notes: edit.notes || null });
      setEdit(null); await load();
    } catch (e) {}
    setBusy(false);
  };

  const CATS = [["fruit", "Fruit"], ["sucre", "Sucre & miel"], ["ingredient", "Ingrédient"], ["emballage", "Emballage"], ["autre", "Autre"]];
  const UNITES = [["kg", "kilos"], ["L", "litres"], ["piece", "pièces"]];

  return (
    <div className="ca-anim">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
        <div>
          <h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 24, margin: 0, color: C.jam }}>Matières & achats</h2>
          <div style={{ fontSize: 13, color: C.soft, marginTop: 3, lineHeight: 1.45 }}>Ce qui est parti en fournée est déjà compté. Saisissez ce que vous achetez : le reste se déduit.</div>
        </div>
        <button onClick={() => setEdit({ id: null, nom: "", unite: "kg", categorie: "ingredient", seuil: "", actif: true, alias: [] })} className="ca-tap" style={{ background: C.jam, color: "#fff", border: "none", borderRadius: 10, padding: "10px 14px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}><Plus size={14} /> Matière</button>
      </div>

      <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 14 }}>
        {[["acheter", `À acheter${nbAcheter ? ` (${nbAcheter})` : ""}`], ["toutes", "Toutes"], ["inactives", "Masquées"]].map(([k, l]) => (
          <button key={k} onClick={() => setFiltre(k)} className="ca-tap" style={{ border: `1.5px solid ${filtre === k ? C.jam : C.line}`, background: filtre === k ? C.jam : "#fff", color: filtre === k ? "#fff" : C.ink, borderRadius: 999, padding: "8px 14px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}>{l}</button>
        ))}
      </div>

      {jamaisAchetee > 0 && filtre === "acheter" && (
        <div style={{ ...card(), background: "#f6efdd", borderColor: PF.yellow + "66", fontSize: 12.5, color: C.ink, lineHeight: 1.55 }}>
          <b>{jamaisAchetee} matière(s) ont servi en fournée sans achat enregistré.</b> Leur stock s'affiche en négatif : c'est la quantité déjà utilisée. Saisissez vos achats (même approximatifs, même anciens) pour repartir d'un stock juste.
        </div>
      )}

      {liste.length === 0 ? (
        <div style={{ ...card(), fontSize: 13, color: C.soft }}>{busy ? "Chargement…" : filtre === "acheter" ? "Rien à racheter : tous les stocks sont au-dessus de leur seuil." : "Aucune matière."}</div>
      ) : liste.map((m) => {
        const stock = nb(m.stock), seuil = nb(m.seuil);
        const alerte = stock < 0 ? "vide" : stock < seuil ? "bas" : "ok";
        const col = alerte === "vide" ? C.jam : alerte === "bas" ? C.caramel : PF.good;
        return (
          <div key={m.id} style={{ ...card(), background: "#fff" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div style={{ minWidth: 0, flex: "1 1 180px" }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.ink }}>{m.nom}</div>
                <div style={{ fontSize: 12.5, color: C.soft, marginTop: 2 }}>{(CATS.find((c) => c[0] === m.categorie) || ["", m.categorie])[1]} · en {(UNITES.find((u) => u[0] === m.unite) || ["", m.unite])[1]}</div>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: col, lineHeight: 1.1 }}>{fmtQ(stock, m.unite)}</div>
                <div style={{ fontSize: 12, color: C.soft }}>{alerte === "vide" ? "déjà utilisé, aucun achat saisi" : alerte === "bas" ? `sous le seuil de ${fmtQ(seuil, m.unite)}` : "en stock"}</div>
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 10, fontSize: 12, fontWeight: 700 }}>
              <span style={{ background: "#f6efdd", borderRadius: 7, padding: "5px 9px", color: C.ink }}>Acheté <span style={{ color: PF.navy }}>{fmtQ(m.achete, m.unite)}</span></span>
              <span style={{ background: "#f6efdd", borderRadius: 7, padding: "5px 9px", color: C.ink }}>Utilisé <span style={{ color: PF.navy }}>{fmtQ(m.consomme, m.unite)}</span></span>
              {m.prix_moyen != null && <span style={{ background: "#f6efdd", borderRadius: 7, padding: "5px 9px", color: C.ink }}>Prix moyen <span style={{ color: PF.navy }}>{eur2(nb(m.prix_moyen))}/{m.unite}</span></span>}
              {m.dernier_achat && <span style={{ background: "#f6efdd", borderRadius: 7, padding: "5px 9px", color: C.soft }}>Dernier achat {new Date(m.dernier_achat).toLocaleDateString("fr-FR")}</span>}
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 11, flexWrap: "wrap" }}>
              <button onClick={() => setAchat({ id: null, material_id: m.id, nom: m.nom, unite: m.unite, date: new Date().toISOString().slice(0, 10), qte: "", prix: "", supplier_id: "", notes: "" })} className="ca-tap" style={{ background: C.jam, color: "#fff", border: "none", borderRadius: 10, padding: "9px 14px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><Plus size={14} /> J'ai acheté</button>
              <button onClick={() => setEdit({ ...m, seuil: m.seuil })} className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.line}`, color: C.jam, borderRadius: 10, padding: "9px 14px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><Settings size={13} /> Réglages</button>
            </div>
            {(m.achats || []).length > 0 && (
              <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${C.line}` }}>
                {(m.achats || []).slice(0, 4).map((a) => (
                  <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0", fontSize: 12.5 }}>
                    <span style={{ color: C.soft, width: 74, flexShrink: 0 }}>{new Date(a.date).toLocaleDateString("fr-FR")}</span>
                    <span style={{ flex: 1, color: C.ink, fontWeight: 600 }}>{fmtQ(a.qte, m.unite)}</span>
                    <span style={{ color: C.jam, fontWeight: 700 }}>{eur2(nb(a.prix))}</span>
                    <button onClick={() => setAchat({ id: a.id, material_id: m.id, nom: m.nom, unite: m.unite, date: a.date, qte: a.qte, prix: a.prix, supplier_id: a.supplier_id || "", notes: a.notes || "" })} className="ca-tap" style={{ background: "transparent", border: "none", color: C.soft, cursor: "pointer", lineHeight: 0, padding: 4 }}><Settings size={13} /></button>
                    <button onClick={() => delAchat(a.id, m.nom)} className="ca-tap" style={{ background: "transparent", border: "none", color: C.soft, cursor: "pointer", lineHeight: 0, padding: 4 }}><Trash2 size={13} /></button>
                  </div>
                ))}
                {(m.achats || []).length > 4 && <div style={{ fontSize: 12.5, color: C.soft, paddingTop: 4 }}>+ {(m.achats || []).length - 4} achat(s) plus ancien(s)</div>}
              </div>
            )}
          </div>
        );
      })}

      {(data.orphelins || []).length > 0 && (
        <div style={{ ...card(), background: "#faece5", borderColor: PF.warn + "55" }}>
          <div style={{ ...h2, color: PF.warn }}>Ingrédients de fournée non rattachés</div>
          <div style={{ fontSize: 12.5, color: C.ink, lineHeight: 1.5, marginBottom: 10 }}>Ces ingrédients apparaissent dans vos fournées mais ne correspondent à aucune matière suivie — souvent une unité différente (pièce au lieu de kilos) ou un libellé écrit autrement. Créez la matière, ou ajoutez le libellé en « autre nom » sur une matière existante.</div>
          {(data.orphelins || []).map((o, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0", borderTop: i ? `1px solid ${C.line}` : "none", fontSize: 12.5 }}>
              <span style={{ flex: 1, minWidth: 0, color: C.ink, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis" }}>{o.libelle}</span>
              <span style={{ color: C.soft, flexShrink: 0 }}>{fmtQ(o.qte_totale, o.unite)}</span>
              <button onClick={() => setEdit({ id: null, nom: o.libelle, unite: o.unite, categorie: "ingredient", seuil: "", actif: true, alias: [] })} className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.jam}`, color: C.jam, borderRadius: 8, padding: "5px 10px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", flexShrink: 0 }}>Créer</button>
            </div>
          ))}
        </div>
      )}

      {achat && (
        <div onClick={() => !busy && setAchat(null)} style={{ position: "fixed", inset: 0, zIndex: 120, background: "#16140fcc", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px 12px", overflowY: "auto" }}>
          <div className="ca-anim" onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 420, background: C.paper, borderRadius: 20, padding: "20px 18px", margin: "auto", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 23, color: C.jam, marginBottom: 2 }}>{achat.id ? "Modifier l'achat" : "Nouvel achat"}</div>
            <div style={{ fontSize: 13, color: C.soft, marginBottom: 14 }}>{achat.nom}</div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <div style={{ flex: "1 1 130px" }}><Lbl>Date</Lbl><input type="date" value={achat.date || ""} onChange={(e) => setAchat({ ...achat, date: e.target.value })} style={{ ...inp(), marginTop: 4 }} /></div>
              <div style={{ flex: "1 1 110px" }}><Lbl>Quantité ({achat.unite === "piece" ? "pièces" : achat.unite})</Lbl><input inputMode="decimal" value={achat.qte == null ? "" : String(achat.qte).replace(".", ",")} placeholder="0" onChange={(e) => setAchat({ ...achat, qte: e.target.value.replace(",", ".") })} style={{ ...inp(), marginTop: 4, fontSize: 17, fontWeight: 700 }} /></div>
              <div style={{ flex: "1 1 110px" }}><Lbl>Prix payé (€)</Lbl><input inputMode="decimal" value={achat.prix == null ? "" : String(achat.prix).replace(".", ",")} placeholder="0" onChange={(e) => setAchat({ ...achat, prix: e.target.value.replace(",", ".") })} style={{ ...inp(), marginTop: 4, fontSize: 17, fontWeight: 700 }} /></div>
            </div>
            {pfNum(achat.qte) > 0 && pfNum(achat.prix) > 0 && (
              <div style={{ marginTop: 10, background: "#f6efdd", borderRadius: 9, padding: "9px 12px", fontSize: 13, fontWeight: 700, color: C.ink }}>Soit <span style={{ color: PF.navy }}>{eur2(pfNum(achat.prix) / pfNum(achat.qte))}</span> par {achat.unite === "piece" ? "pièce" : achat.unite}</div>
            )}
            <div style={{ marginTop: 12 }}>
              <Lbl>Fournisseur (facultatif)</Lbl>
              <select value={achat.supplier_id || ""} onChange={(e) => setAchat({ ...achat, supplier_id: e.target.value })} style={{ ...inp(), marginTop: 4, cursor: "pointer" }}>
                <option value="">— non précisé —</option>
                {fournisseurs.map((f) => <option key={f.id} value={f.id}>{f.societe}</option>)}
              </select>
              {fournisseurs.length === 0 && <div style={{ fontSize: 12.5, color: C.soft, marginTop: 5 }}>Aucun fournisseur enregistré pour l'instant — l'onglet Fournisseurs permet d'en créer.</div>}
            </div>
            <div style={{ marginTop: 12 }}><Lbl>Note (facultatif)</Lbl><input value={achat.notes || ""} placeholder="ex. marché de gros, promo" onChange={(e) => setAchat({ ...achat, notes: e.target.value })} style={{ ...inp(), marginTop: 4 }} /></div>
            <button onClick={saveAchat} disabled={busy || !pfNum(achat.qte)} className="ca-tap" style={{ width: "100%", marginTop: 16, background: pfNum(achat.qte) ? C.jam : C.line, color: "#fff", border: "none", borderRadius: 13, padding: "15px", fontWeight: 700, fontSize: 15, cursor: pfNum(achat.qte) ? "pointer" : "default" }}>{busy ? "Enregistrement…" : "Enregistrer l'achat"}</button>
            <button onClick={() => setAchat(null)} className="ca-tap" style={{ width: "100%", marginTop: 8, background: "transparent", color: C.soft, border: `1px solid ${C.line}`, borderRadius: 13, padding: "12px", fontWeight: 600, fontSize: 13.5, cursor: "pointer" }}>Annuler</button>
          </div>
        </div>
      )}

      {edit && (
        <div onClick={() => !busy && setEdit(null)} style={{ position: "fixed", inset: 0, zIndex: 120, background: "#16140fcc", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px 12px", overflowY: "auto" }}>
          <div className="ca-anim" onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 420, background: C.paper, borderRadius: 20, padding: "20px 18px", margin: "auto", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 23, color: C.jam, marginBottom: 14 }}>{edit.id ? "Réglages de la matière" : "Nouvelle matière"}</div>
            <div><Lbl>Nom</Lbl><input value={edit.nom || ""} placeholder="ex. Oignons" onChange={(e) => setEdit({ ...edit, nom: e.target.value })} style={{ ...inp(), marginTop: 4 }} /></div>
            <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
              <div style={{ flex: "1 1 120px" }}><Lbl>S'achète en</Lbl><select value={edit.unite || "kg"} onChange={(e) => setEdit({ ...edit, unite: e.target.value })} style={{ ...inp(), marginTop: 4, cursor: "pointer" }}>{UNITES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
              <div style={{ flex: "1 1 120px" }}><Lbl>Famille</Lbl><select value={edit.categorie || "ingredient"} onChange={(e) => setEdit({ ...edit, categorie: e.target.value })} style={{ ...inp(), marginTop: 4, cursor: "pointer" }}>{CATS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
            </div>
            <div style={{ marginTop: 12 }}>
              <Lbl>Me prévenir sous ({edit.unite === "piece" ? "pièces" : edit.unite || "kg"})</Lbl>
              <input inputMode="decimal" value={edit.seuil == null ? "" : String(edit.seuil).replace(".", ",")} placeholder="0" onChange={(e) => setEdit({ ...edit, seuil: e.target.value.replace(",", ".") })} style={{ ...inp(), marginTop: 4, fontSize: 17, fontWeight: 700, maxWidth: 140 }} />
              <div style={{ fontSize: 12.5, color: C.soft, marginTop: 5 }}>La matière remonte dans « À acheter » dès que le stock passe sous ce chiffre.</div>
            </div>
            <div style={{ marginTop: 12 }}>
              <Lbl>Autres noms utilisés dans les fournées</Lbl>
              <input value={(edit.alias || []).join(", ")} placeholder="ex. sel fin, gros sel" onChange={(e) => setEdit({ ...edit, alias: e.target.value.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean) })} style={{ ...inp(), marginTop: 4 }} />
              <div style={{ fontSize: 12.5, color: C.soft, marginTop: 5 }}>Séparés par des virgules. Sert à rattacher un ingrédient écrit autrement dans une recette.</div>
            </div>
            {edit.id && (
              <button onClick={() => setEdit({ ...edit, actif: edit.actif === false })} className="ca-tap" style={{ width: "100%", marginTop: 14, display: "flex", alignItems: "center", gap: 10, background: edit.actif === false ? "#faece5" : C.cream, border: `1.5px solid ${edit.actif === false ? PF.warn : C.line}`, borderRadius: 12, padding: "11px 13px", cursor: "pointer", textAlign: "left" }}>
                <span style={{ width: 20, height: 20, borderRadius: 6, border: `2px solid ${edit.actif === false ? PF.warn : C.soft}`, background: edit.actif === false ? PF.warn : "transparent", display: "grid", placeItems: "center", flexShrink: 0 }}>{edit.actif === false && <Check size={13} color="#fff" />}</span>
                <span style={{ fontSize: 13, color: C.ink, fontWeight: 600 }}>Masquer cette matière<span style={{ display: "block", fontSize: 12.5, color: C.soft, fontWeight: 400 }}>Elle reste en base avec son historique, mais sort des listes.</span></span>
              </button>
            )}
            <button onClick={saveMat} disabled={busy || !edit.nom} className="ca-tap" style={{ width: "100%", marginTop: 16, background: edit.nom ? C.jam : C.line, color: "#fff", border: "none", borderRadius: 13, padding: "15px", fontWeight: 700, fontSize: 15, cursor: edit.nom ? "pointer" : "default" }}>{busy ? "Enregistrement…" : "Enregistrer"}</button>
            <button onClick={() => setEdit(null)} className="ca-tap" style={{ width: "100%", marginTop: 8, background: "transparent", color: C.soft, border: `1px solid ${C.line}`, borderRadius: 13, padding: "12px", fontWeight: 600, fontSize: 13.5, cursor: "pointer" }}>Annuler</button>
          </div>
        </div>
      )}
    </div>
  );
}

function ProFournisseurs({ pass }) {
  const [list, setList] = useState([]);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState({ k: "societe", dir: 1 });
  const [sel, setSel] = useState(null);
  const [edit, setEdit] = useState(null);
  const [inv, setInv] = useState(null);
  const blank = { id: null, societe: "", contact_prenom: "", contact_nom: "", tel: "", email: "", adresse: "", cp: "", ville: "", siret: "", categorie: "", notes: "" };

  const load = async () => {
    if (!supabase || !pass) return;
    setBusy(true);
    try { const { data } = await supabase.rpc("admin_suppliers", { pass }); if (Array.isArray(data)) setList(data); } catch (e) {}
    setBusy(false);
  };
  useEffect(() => { load(); }, []);
  const save = async () => {
    if (!edit || !edit.societe) return;
    setBusy(true);
    try { await supabase.rpc("admin_save_supplier", { pass, p_id: edit.id, p_societe: edit.societe, p_prenom: edit.contact_prenom || "", p_nom: edit.contact_nom || "", p_tel: edit.tel || "", p_email: edit.email || "", p_adresse: edit.adresse || "", p_cp: edit.cp || "", p_ville: edit.ville || "", p_siret: edit.siret || "", p_categorie: edit.categorie || "", p_notes: edit.notes || "" }); setEdit(null); await load(); } catch (e) {}
    setBusy(false);
  };
  const remove = async (id) => {
    if (!window.confirm("Supprimer ce fournisseur et ses factures ?")) return;
    try { await supabase.rpc("admin_delete_supplier", { pass, p_id: id }); setSel(null); await load(); } catch (e) {}
  };
  const saveInv = async () => {
    if (!inv || !inv.supplier_id) return;
    setBusy(true);
    try { await supabase.rpc("admin_save_invoice", { pass, p_id: inv.id || null, p_supplier: inv.supplier_id, p_numero: inv.numero || "", p_date: inv.date_facture || null, p_ht: Number(inv.montant_ht) || 0, p_ttc: Number(inv.montant_ttc) || 0, p_payee: !!inv.payee, p_notes: inv.notes || "" }); setInv(null); await load(); } catch (e) {}
    setBusy(false);
  };
  const tot = (s2) => (s2.factures || []).reduce((a, f) => a + (Number(f.montant_ttc) || 0), 0);
  const impayes = (s2) => (s2.factures || []).filter((f) => !f.payee).length;

  const base = list.filter((s2) => ((s2.societe || "") + " " + (s2.contact_nom || "") + " " + (s2.ville || "") + " " + (s2.categorie || "") + " " + (s2.siret || "")).toLowerCase().includes(q.toLowerCase().trim()));
  const rows = [...base].sort((a, b) => {
    const k = sort.k;
    if (k === "total") return (tot(a) - tot(b)) * sort.dir;
    if (k === "nb") return (((a.factures || []).length) - ((b.factures || []).length)) * sort.dir;
    return String(a[k] || "").toLowerCase().localeCompare(String(b[k] || "").toLowerCase()) * sort.dir;
  });
  const selS = rows.find((s2) => s2.id === sel) || null;
  const th = (k, label) => (
    <th onClick={() => setSort((s2) => ({ k, dir: s2.k === k ? -s2.dir : 1 }))}
      style={{ padding: "9px 8px", textAlign: (k === "total" || k === "nb") ? "right" : "left", fontSize: 13, textTransform: "uppercase", letterSpacing: ".07em", color: sort.k === k ? C.jam : C.soft, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", borderBottom: `2px solid ${C.line}`, background: C.paper, position: "sticky", top: 0, userSelect: "none" }}>
      {label} <span style={{ opacity: sort.k === k ? 1 : .3 }}>{sort.k === k ? (sort.dir === 1 ? "▲" : "▼") : "↕"}</span>
    </th>
  );
  const F = ({ l, v, on, type }) => (<div style={{ flex: 1, minWidth: 130 }}><Lbl>{l}</Lbl><input type={type || "text"} value={v || ""} onChange={(e) => on(e.target.value)} style={{ ...inp(), marginTop: 4 }} /></div>);
  const exportCsv = () => downloadCSV(`fournisseurs-${new Date().toISOString().slice(0, 10)}.csv`,
    ["Société", "Contact", "Téléphone", "Email", "Adresse", "CP", "Ville", "SIRET", "Catégorie", "Factures", "Total TTC"],
    rows.map((s2) => [s2.societe, [s2.contact_prenom, s2.contact_nom].filter(Boolean).join(" "), s2.tel || "", s2.email || "", s2.adresse || "", s2.cp || "", s2.ville || "", s2.siret || "", s2.categorie || "", (s2.factures || []).length, tot(s2) + " €"]));

  return (
    <div className="ca-anim">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
        <div><h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 24, margin: 0, color: C.jam }}>Fournisseurs</h2><div style={{ fontSize: 13, color: C.soft, marginTop: 3 }}>{list.length} professionnel(s) · triez en cliquant sur les colonnes</div></div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => setEdit({ ...blank })} className="ca-tap" style={{ background: C.jam, color: "#fff", border: "none", borderRadius: 10, padding: "10px 14px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}><Plus size={14} /> Nouveau</button>
          <button onClick={exportCsv} disabled={!rows.length} className="ca-tap" style={{ background: rows.length ? C.board : C.line, color: C.chalk, border: "none", borderRadius: 10, padding: "10px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><Send size={14} /> CSV</button>
        </div>
      </div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrer : société, contact, ville, SIRET…" style={{ ...inp(), marginBottom: 12 }} />

      <div style={{ border: `1px solid ${C.line}`, borderRadius: 12, overflow: "hidden", background: C.paper }}>
        <div style={{ overflowX: "auto", maxHeight: "60vh", overflowY: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 660 }}>
            <thead><tr>
              {th("societe", "Société")}{th("contact_nom", "Contact")}{th("tel", "Téléphone")}{th("ville", "Ville")}{th("categorie", "Catégorie")}{th("nb", "Fact.")}{th("total", "Total TTC")}
            </tr></thead>
            <tbody>
              {rows.length === 0 ? <tr><td colSpan={7} style={{ padding: 18, textAlign: "center", color: C.soft, fontSize: 13 }}>{busy ? "Chargement…" : "Aucun fournisseur. Créez le premier avec « Nouveau »."}</td></tr>
                : rows.map((s2, i) => (
                  <tr key={s2.id} onClick={() => setSel(s2.id)} className="ca-tap" style={{ cursor: "pointer", background: sel === s2.id ? "#7A2B3312" : (i % 2 ? "#ffffff66" : "transparent"), borderBottom: `1px solid ${C.line}` }}>
                    <td style={{ padding: "10px 8px", fontWeight: 700, color: C.ink }}>{s2.societe}{impayes(s2) > 0 && <span style={{ marginLeft: 6, fontSize: 9.5, fontWeight: 700, color: "#fff", background: C.caramel, borderRadius: 4, padding: "2px 5px" }}>{impayes(s2)} À PAYER</span>}</td>
                    <td style={{ padding: "10px 8px", color: C.ink }}>{[s2.contact_prenom, s2.contact_nom].filter(Boolean).join(" ") || "—"}</td>
                    <td style={{ padding: "10px 8px", color: C.ink, whiteSpace: "nowrap" }}>{s2.tel || "—"}</td>
                    <td style={{ padding: "10px 8px", color: s2.ville ? C.ink : "#C9C0AE" }}>{s2.ville || "—"}</td>
                    <td style={{ padding: "10px 8px", color: C.soft }}>{s2.categorie || "—"}</td>
                    <td style={{ padding: "10px 8px", textAlign: "right", fontWeight: 600 }}>{(s2.factures || []).length}</td>
                    <td style={{ padding: "10px 8px", textAlign: "right", fontWeight: 700, color: C.jam, whiteSpace: "nowrap" }}>{eur(tot(s2))}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
      <div style={{ fontSize: 12.5, color: C.soft, marginTop: 8 }}>Touchez une ligne pour ouvrir la fiche fournisseur et ses achats.</div>

      {selS && (() => {
        const fs = (selS.factures || []).slice().sort((a, b) => String(b.date_facture || "").localeCompare(String(a.date_facture || "")));
        const totalTtc = tot(selS);
        const impaye = fs.filter((f) => !f.payee).reduce((a, f) => a + (Number(f.montant_ttc) || 0), 0);
        return (
          <div onClick={() => setSel(null)} style={{ position: "fixed", inset: 0, zIndex: 100, background: "#16140fcc", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px 12px", overflowY: "auto" }}>
            <div className="ca-anim" onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 520, background: C.paper, borderRadius: 20, padding: "18px 16px", maxHeight: "min(90vh, 880px)", margin: "auto", overflowY: "auto" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: C.board, color: C.chalk, display: "grid", placeItems: "center", fontFamily: TITRE, fontWeight: 800, fontSize: 19, flexShrink: 0, paddingTop: 3 }}>{(selS.societe || "?")[0].toUpperCase()}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 22, color: C.jam, lineHeight: 1.15 }}>{selS.societe}</div>
                  <div style={{ fontSize: 12, color: C.soft }}>{selS.categorie || "Fournisseur"}</div>
                </div>
                <button onClick={() => setSel(null)} style={{ background: "transparent", border: "none", color: C.soft, cursor: "pointer", lineHeight: 0 }}><X size={20} /></button>
              </div>

              <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                <div style={{ flex: 1, background: C.jam, color: "#fff", borderRadius: 12, padding: "11px 12px" }}><div style={{ fontSize: 13, opacity: .75, textTransform: "uppercase", letterSpacing: ".05em" }}>Total achats</div><div style={{ fontSize: 21, fontWeight: 700 }}>{eur(totalTtc)}</div></div>
                <div style={{ flex: 1, background: C.board, color: C.chalk, borderRadius: 12, padding: "11px 12px" }}><div style={{ fontSize: 13, opacity: .7, textTransform: "uppercase", letterSpacing: ".05em" }}>Factures</div><div style={{ fontSize: 21, fontWeight: 700 }}>{fs.length}</div></div>
                <div style={{ flex: 1, background: impaye ? C.caramel : C.board, color: impaye ? "#fff" : C.chalk, borderRadius: 12, padding: "11px 12px" }}><div style={{ fontSize: 13, opacity: .75, textTransform: "uppercase", letterSpacing: ".05em" }}>Impayé</div><div style={{ fontSize: 21, fontWeight: 700 }}>{eur(impaye)}</div></div>
              </div>

              <div style={{ ...h2 }}>Coordonnées</div>
              <div className="pro-cols2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 14px", fontSize: 13, marginBottom: 14 }}>
                <div><span style={{ color: C.soft, fontSize: 12.5 }}>Contact</span><br /><b>{[selS.contact_prenom, selS.contact_nom].filter(Boolean).join(" ") || "—"}</b></div>
                <div><span style={{ color: C.soft, fontSize: 12.5 }}>Téléphone</span><br /><b>{selS.tel || "—"}</b></div>
                <div><span style={{ color: C.soft, fontSize: 12.5 }}>Email</span><br /><b style={{ wordBreak: "break-all", fontSize: 12.5 }}>{selS.email || "—"}</b></div>
                <div><span style={{ color: C.soft, fontSize: 12.5 }}>SIRET</span><br /><b>{selS.siret || "—"}</b></div>
                <div style={{ gridColumn: "1 / -1" }}><span style={{ color: C.soft, fontSize: 12.5 }}>Adresse</span><br /><b>{[selS.adresse, selS.cp, selS.ville].filter(Boolean).join(", ") || "—"}</b></div>
                {selS.notes && <div style={{ gridColumn: "1 / -1" }}><span style={{ color: C.soft, fontSize: 12.5 }}>Notes</span><br />{selS.notes}</div>}
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ ...h2, marginBottom: 0 }}>Achats / factures ({fs.length})</span>
                <button onClick={() => setInv({ id: null, supplier_id: selS.id, numero: "", date_facture: new Date().toISOString().slice(0, 10), montant_ht: "", montant_ttc: "", payee: false })} className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.line}`, color: C.jam, borderRadius: 8, padding: "6px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}><Plus size={12} /> Ajouter</button>
              </div>
              {fs.length === 0 ? <div style={{ fontSize: 13, color: C.soft, marginBottom: 10 }}>Aucun achat enregistré.</div>
                : fs.map((f) => (
                  <div key={f.id} onClick={() => setInv({ ...f, supplier_id: selS.id })} style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 0", borderBottom: `1px solid ${C.line}`, cursor: "pointer" }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: C.ink }}>{f.numero || "sans n°"}</div>
                      <div style={{ fontSize: 12.5, color: C.soft }}>{f.date_facture ? new Date(f.date_facture).toLocaleDateString("fr-FR") : "—"} · HT {eur(f.montant_ht)}</div>
                    </div>
                    <span style={{ fontSize: 14, fontWeight: 700, color: C.ink, flexShrink: 0 }}>{eur(f.montant_ttc)}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#fff", background: f.payee ? C.ok : C.caramel, borderRadius: 5, padding: "2px 6px", flexShrink: 0 }}>{f.payee ? "PAYÉE" : "À PAYER"}</span>
                  </div>
                ))}

              <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                <button onClick={() => setEdit({ ...selS })} className="ca-tap" style={{ flex: 1, background: "#fff", border: `1.5px solid ${C.jam}`, color: C.jam, borderRadius: 13, padding: "13px", fontWeight: 700, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}><Settings size={16} style={{ flexShrink: 0 }} /> Modifier</button>
                <button onClick={() => remove(selS.id)} className="ca-tap" style={{ background: "transparent", border: `1px solid ${C.line}`, color: C.soft, borderRadius: 13, padding: "13px 15px", fontWeight: 600, fontSize: 14, cursor: "pointer" }}><Trash2 size={16} /></button>
              </div>
            </div>
          </div>
        );
      })()}

      {edit && (
        <div onClick={() => !busy && setEdit(null)} style={{ position: "fixed", inset: 0, zIndex: 101, background: "#16140fcc", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px 12px", overflowY: "auto" }}>
          <div className="ca-anim" onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 500, background: C.paper, borderRadius: 20, padding: "18px 16px", maxHeight: "min(90vh, 880px)", margin: "auto", overflowY: "auto" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 21, color: C.jam }}>{edit.id ? "Modifier" : "Nouveau fournisseur"}</div>
              <button onClick={() => setEdit(null)} style={{ background: "transparent", border: "none", color: C.soft, cursor: "pointer", lineHeight: 0 }}><X size={20} /></button>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <F l="Société *" v={edit.societe} on={(v) => setEdit({ ...edit, societe: v })} />
              <F l="Catégorie" v={edit.categorie} on={(v) => setEdit({ ...edit, categorie: v })} />
              <F l="Prénom contact" v={edit.contact_prenom} on={(v) => setEdit({ ...edit, contact_prenom: v })} />
              <F l="Nom contact" v={edit.contact_nom} on={(v) => setEdit({ ...edit, contact_nom: v })} />
              <F l="Téléphone" v={edit.tel} on={(v) => setEdit({ ...edit, tel: v })} />
              <F l="Email" v={edit.email} on={(v) => setEdit({ ...edit, email: v })} type="email" />
              <div style={{ flexBasis: "100%" }}><F l="Adresse" v={edit.adresse} on={(v) => setEdit({ ...edit, adresse: v })} /></div>
              <F l="Code postal" v={edit.cp} on={(v) => setEdit({ ...edit, cp: v })} />
              <F l="Ville" v={edit.ville} on={(v) => setEdit({ ...edit, ville: v })} />
              <F l="SIRET" v={edit.siret} on={(v) => setEdit({ ...edit, siret: v })} />
              <div style={{ flexBasis: "100%" }}><Lbl>Notes</Lbl><textarea value={edit.notes || ""} onChange={(e) => setEdit({ ...edit, notes: e.target.value })} rows={2} style={{ ...inp(), marginTop: 4, resize: "vertical" }} /></div>
            </div>
            <button onClick={save} disabled={busy || !edit.societe} className="ca-tap" style={{ width: "100%", marginTop: 14, background: edit.societe ? C.ok : C.soft, color: "#fff", border: "none", borderRadius: 13, padding: "14px", fontWeight: 700, fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Check size={18} /> {busy ? "…" : "Enregistrer"}</button>
          </div>
        </div>
      )}

      {inv && (
        <div onClick={() => !busy && setInv(null)} style={{ position: "fixed", inset: 0, zIndex: 102, background: "#16140fcc", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px 12px", overflowY: "auto" }}>
          <div className="ca-anim" onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 460, background: C.paper, borderRadius: 20, padding: "18px 16px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 21, color: C.jam }}>{inv.id ? "Modifier la facture" : "Nouvel achat"}</div>
              <button onClick={() => setInv(null)} style={{ background: "transparent", border: "none", color: C.soft, cursor: "pointer", lineHeight: 0 }}><X size={20} /></button>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <F l="N° facture" v={inv.numero} on={(v) => setInv({ ...inv, numero: v })} />
              <F l="Date" v={inv.date_facture} on={(v) => setInv({ ...inv, date_facture: v })} type="date" />
              <F l="Montant HT (€)" v={inv.montant_ht} on={(v) => setInv({ ...inv, montant_ht: v })} type="number" />
              <F l="Montant TTC (€)" v={inv.montant_ttc} on={(v) => setInv({ ...inv, montant_ttc: v })} type="number" />
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: 9, marginTop: 12, cursor: "pointer", fontSize: 13.5, fontWeight: 600 }}>
              <input type="checkbox" checked={!!inv.payee} onChange={(e) => setInv({ ...inv, payee: e.target.checked })} style={{ width: 18, height: 18, accentColor: C.ok }} /> Facture payée
            </label>
            <button onClick={saveInv} disabled={busy} className="ca-tap" style={{ width: "100%", marginTop: 14, background: C.ok, color: "#fff", border: "none", borderRadius: 13, padding: "14px", fontWeight: 700, fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Check size={18} /> {busy ? "…" : "Enregistrer"}</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============ MODULE PILOTAGE DE PRODUCTION (fournées) ============
const PF = { navy: "#123A52", ochre: "#C65A35", yellow: "#F4B32C", good: "#4b7a57", warn: "#a6482a" };
const PF_ING = [
  { key: "oignon", label: "Oignon", unit: "kg", qf: "oignon_kg", pf: "px_oignon", pu: "€/kg", div: 1, color: "#123A52", family: "weight" },
  { key: "huile", label: "Huile d'olive", unit: "cl", qf: "huile_cl", pf: "px_huile", pu: "€/L", div: 100, color: "#C65A35", family: "volume" },
  { key: "sel", label: "Sel", unit: "g", qf: "sel_g", pf: "px_sel", pu: "€/kg", div: 1000, color: "#F4B32C", family: "weight" },
  { key: "poivre", label: "Poivre", unit: "g", qf: "poivre_g", pf: "px_poivre", pu: "€/kg", div: 1000, color: "#4b7a57", family: "weight" },
  { key: "anchois", label: "Anchois", unit: "g", qf: "anchois_g", pf: "px_anchois", pu: "€/kg", div: 1000, color: "#8B3A3A", family: "weight" },
  { key: "thym", label: "Thym", unit: "g", qf: "thym_g", pf: "px_thym", pu: "€/kg", div: 1000, color: "#6b4d8f", family: "weight" },
  { key: "ail", label: "Ail", unit: "g", qf: "ail_g", pf: "px_ail", pu: "€/kg", div: 1000, color: "#8a6d3f", family: "weight" },
];
// options d'unité disponibles par famille, et facteur de conversion vers l'unité de base (kg pour le poids, L pour le volume)
const PF_UNIT_OPTS = { weight: { g: 1000, kg: 1 }, volume: { ml: 1000, cl: 100, L: 1 } };
// quantités de référence par défaut (fournée du 09/08, 7,7 kg d'oignons), exprimées en unité de base (kg ou L)
const PF_REF_BASE = { oignon: 7.7, huile: 0.5, sel: 0.005, poivre: 0.003, anchois: 0.15, thym: 0.003, ail: 0.05 };
const pfNum = (x) => { const n = parseFloat(String(x == null ? "" : x).replace(",", ".")); return isNaN(n) ? 0 : n; };
// convertit une quantité en unité de base (kg/L) vers l'unité fixe historique de l'ingrédient
const pfFromBase = (baseQty, ing) => baseQty * PF_UNIT_OPTS[ing.family][ing.unit];
// proportion de référence pour 1 kg d'oignon, dans l'unité native de l'ingrédient : valeur personnalisée de LA FOURNÉE si saisie, sinon le défaut du 09/08
const pfRefRatio = (f, ing) => {
  const custom = f[ing.key + "_ref"];
  if (custom != null && custom !== "") return pfNum(custom);
  return pfFromBase(PF_REF_BASE[ing.key] / PF_REF_BASE.oignon, ing);
};
// calcule les 6 ingrédients (hors oignon) proportionnellement à une quantité d'oignon (en kg), selon la référence (personnalisée ou par défaut) de CETTE fournée
const pfSuggestRecipe = (f, oignonBaseKg) => {
  const patch = {};
  PF_ING.forEach((ing) => {
    if (ing.key === "oignon") return;
    patch[ing.qf] = Math.round(pfRefRatio(f, ing) * oignonBaseKg * 1000) / 1000;
  });
  return patch;
};

// affichage : convertit la valeur stockée (toujours dans ing.unit) vers l'unité actuellement choisie pour l'AFFICHAGE uniquement
const pfDisplayUnit = (f, ing) => f[ing.key + "_unit"] || ing.unit;
const pfDisplayVal = (f, ing) => {
  const chosen = pfDisplayUnit(f, ing);
  const baseQty = pfNum(f[ing.qf]) / PF_UNIT_OPTS[ing.family][ing.unit]; // vers kg/L
  return baseQty * PF_UNIT_OPTS[ing.family][chosen];
};
// convertit une saisie faite dans l'unité choisie vers l'unité de STOCKAGE fixe (ing.unit) — le champ stocké ne change jamais de signification
const pfParseToStorage = (typedVal, ing, chosenUnit) => {
  const baseQty = pfNum(typedVal) / PF_UNIT_OPTS[ing.family][chosenUnit];
  return baseQty * PF_UNIT_OPTS[ing.family][ing.unit];
};
// packLabels = intitulés des 3 champs de contenant/emballage (null = champ masqué pour cette famille)
// illu/col : le dessin de la vignette de choix. Deux familles voisines (caramel pot/bonbon,
// pain d'épices/biscuit) partagent un dessin : la couleur les distingue, sinon les vignettes
// sont indiscernables. Toutes ces clés ont un dessin propre (CLAUDE.md §7).
const FAMILLES = [
  { key: "pissaladiere", label: "Pissaladière", ingLabel: "Matières premières", packLabels: ["Bocal", "Capuchon", "Étiquette"], unitWord: "pot", illu: "pissa", col: "#7A6A2A", dlc: 3 },
  { key: "grande_fournee", label: "Grande fournée", ingLabel: "Matières premières", packLabels: ["Bocal", "Capuchon", "Étiquette"], unitWord: "pot", illu: "oignon", col: "#C25E1E", dlc: 3 },
  { key: "confiture", label: "Confiture", ingLabel: "Ingrédients", packLabels: ["Bocal", "Capuchon", "Étiquette"], unitWord: "pot", illu: "fraise", col: "#C0392B", dlc: 365 },
  { key: "caramel_pot", label: "Caramel (pot)", ingLabel: "Ingrédients", packLabels: ["Pot (couvercle + étiquette)", "Sachet non tissé", null], unitWord: "pot", illu: "caramel", col: "#9A5E1F", dlc: 180 },
  { key: "caramel_bonbon", label: "Caramel (bonbon)", ingLabel: "Ingrédients", packLabels: ["Sachet", "Fermoir", "Papier (emballage indiv.)"], unitWord: "sachet", illu: "caramel", col: "#B5722B", dlc: 90 },
  { key: "biscuit", label: "Biscuit sablé", ingLabel: "Ingrédients", packLabels: ["Sachet + fermoir", null, null], unitWord: "sachet", illu: "loaf", col: "#C9A14A", dlc: 30 },
  { key: "pain_epices", label: "Pain d'épices", ingLabel: "Ingrédients", packLabels: ["Moule / barquette", null, "Emballage"], unitWord: "barquette", illu: "loaf", col: "#8A5A24", dlc: 30 },
  // Le cake aux fruits confits du 17/09/2026 etait classe « Pissaladiere » faute de rubrique :
  // le formulaire lui demandait oignons, anchois et thym. On ne peut pas reclasser vers un
  // choix qui n'existe pas.
  { key: "cake", label: "Cake / Gâteau", ingLabel: "Ingrédients", packLabels: ["Moule / barquette", null, "Emballage"], unitWord: "cake", illu: "cake", col: "#A9712E", dlc: 7 },
  { key: "kit_farine", label: "Kit Farine", ingLabel: "Composition du kit", packLabels: ["Sac", null, null], unitWord: "kit", illu: "potpissa", col: "#123A52", dlc: 180 },
];
const famOf = (key) => FAMILLES.find((x) => x.key === key) || FAMILLES[0];
const isPissaFam = (famille) => famille === "pissaladiere" || famille === "grande_fournee";
// Une fournée ne doit pas nourrir les statistiques (recettes, stock d'oignons cuits) si :
//  - elle est explicitement exclue à la main (case « Ne pas compter dans les statistiques »),
//  - elle est marquée « estimation » (simulation, pas une vraie production),
//  - son rendement est impossible : la cuisson fait perdre du poids, un poids fini supérieur
//    au poids cru signale une fournée d'exemple ou une saisie erronée.
const fourneeComptee = (d) => {
  if (!d) return false;
  if (d.exclu_stats) return false;
  if (d.estimation) return false;
  const cru = Number(d.oignon_kg) || 0;
  const fini = Number(d.poids_fini_kg) || 0;
  if (isPissaFam(d.famille || "") && cru > 0 && fini > cru) return false;
  return true;
};
// pour une fournée Pissaladière, chaque format de contenant peut être un "pot" classique ou un "kit" (pot + sac + accompagnements groupés)
const POT_TYPE_LABELS = { pot: ["Bocal", "Capuchon", "Étiquette"], kit: ["Pot", "Sac", "Accompagnements (huile+anchois+olive)"] };
// unités disponibles pour les ingrédients libres : g/kg/ml/cl/L convertis automatiquement vers un prix au kg ou au litre, "pièce" = prix direct
const EXTRA_UNITS = { g: { div: 1000, pu: "€/kg" }, kg: { div: 1, pu: "€/kg" }, ml: { div: 1000, pu: "€/L" }, cl: { div: 100, pu: "€/L" }, L: { div: 1, pu: "€/L" }, piece: { div: 1, pu: "€/unité" } };

// valeurs de départ par famille (chiffres transmis par Romain le 14/08/2026 — certaines lignes restent à confirmer)
const FAM_DEFAULTS = {
  pissaladiere: { extra: [], pots: [{ type: "pot", format_g: 250, px_bocal: 0.85, px_capuchon: 0.20, px_etiquette: 0.30, nb: "", px_vente: "" }] },
  grande_fournee: { extra: [], pots: [{ type: "pot", format_g: 250, px_bocal: 0.85, px_capuchon: 0.20, px_etiquette: 0.30, nb: "", px_vente: "" }], kg_par_feu: 3, temps_cycle_min: 40, epluchage_kg_par_min: 0.5 },
  confiture: {
    extra: [
      { label: "Fruit (à préciser)", qty: "", unit: "g", price: "" },
      { label: "Sucre", qty: "", unit: "g", price: "" },
      { label: "Citron", qty: "", unit: "g", price: "" },
    ],
    pots: [{ format_g: 250, px_bocal: 0.85, px_capuchon: 0, px_etiquette: 0, nb: "", px_vente: "" }],
    px_vente_kg: 23.50,
  },
  caramel_pot: {
    extra: [
      { label: "Crème fleurette", qty: 500, unit: "ml", price: 3.44 },
      { label: "Sucre vergeoise", qty: 400, unit: "g", price: 3.16 },
      { label: "Corn syrup", qty: 200, unit: "g", price: 15.16 },
      { label: "Beurre salé", qty: 100, unit: "g", price: 10.16 },
      { label: "Vanille", qty: 5, unit: "g", price: 10.96 },
      { label: "Fleur de sel", qty: "", unit: "g", price: "" },
    ],
    pots: [{ format_g: 106, px_bocal: "", px_capuchon: 0.20, px_etiquette: "", nb: "", px_vente: 4.24 }],
    poids_fini_kg: 0.866,
    px_vente_kg: 40,
  },
  caramel_bonbon: {
    extra: [
      { label: "Crème fleurette", qty: 500, unit: "ml", price: 3.44 },
      { label: "Sucre vergeoise", qty: 400, unit: "g", price: 3.16 },
      { label: "Corn syrup", qty: 200, unit: "g", price: 15.16 },
      { label: "Beurre salé", qty: 100, unit: "g", price: 10.16 },
      { label: "Vanille", qty: 5, unit: "g", price: 10.96 },
      { label: "Fleur de sel", qty: "", unit: "g", price: "" },
    ],
    pots: [{ format_g: "", px_bocal: "", px_capuchon: "", px_etiquette: "", nb: "", px_vente: "" }],
    poids_fini_kg: 0.866,
    px_vente_kg: 40,
  },
  biscuit: {
    extra: [
      { label: "Farine de sarrasin bio", qty: 250, unit: "g", price: 5.85 },
      { label: "Beurre", qty: 125, unit: "g", price: 10.88 },
      { label: "Sucre glace", qty: 90, unit: "g", price: 3.98 },
      { label: "Œuf", qty: 1, unit: "piece", price: 0.58 },
      { label: "Sel (pincée)", qty: 1, unit: "g", price: 0 },
    ],
    pots: [{ format_g: 100, px_bocal: 0.10, px_capuchon: "", px_etiquette: "", nb: "", px_vente: "" }],
  },
  pain_epices: {
    extra: [
      { label: "Farine petit épeautre", qty: 280, unit: "g", price: 6.29 },
      { label: "Beurre", qty: 125, unit: "g", price: 10.88 },
      { label: "Œufs", qty: 2, unit: "piece", price: 0.58 },
      { label: "Crème de coco", qty: 200, unit: "ml", price: 8.05 },
      { label: "Bicarbonate", qty: 5, unit: "g", price: 2.88 },
      { label: "Miel", qty: 300, unit: "g", price: 10 },
      { label: "Épices mélangées", qty: 7, unit: "g", price: 132 },
      { label: "Orangettes", qty: "", unit: "g", price: "" },
    ],
    pots: [{ format_g: 270, px_bocal: 0.33, px_capuchon: "", px_etiquette: 0.03, nb: 4, px_vente: 9.45 }],
    poids_fini_kg: 1.08,
    px_vente_kg: 35,
  },
  kit_farine: {
    extra: [
      { label: "Farine bio", qty: 200, unit: "g", price: 1.99 },
      { label: "Huile", qty: 1, unit: "piece", price: 3 },
      { label: "Anchois", qty: 1, unit: "piece", price: 5 },
      { label: "Olives", qty: 1, unit: "piece", price: 2.5 },
    ],
    // même astuce que Kit Pissaladière : format = poids fini (200 g) pour que le coût "produit" = exactement la somme des ingrédients
    pots: [{ format_g: 200, px_bocal: 1.5, px_capuchon: "", px_etiquette: "", nb: "", px_vente: "" }],
    poids_fini_kg: 0.2,
  },
};

const pfBlank = (famille = "pissaladiere") => {
  const d = FAM_DEFAULTS[famille] || FAM_DEFAULTS.pissaladiere;
  const isPissa = isPissaFam(famille);
  return {
    id: null, titre: "", date: new Date().toISOString().slice(0, 10), lieu: "Casa Mama", famille, estimation: false,
    oignon_kg: "", temps_h: isPissa ? 2 : "", temps_min: isPissa ? 10 : "",
    // La fabrication se fait chez Mama : ni salaire ni loyer réels. Une fournée neuve part donc à 0
    // sur les deux. On les remet à la main pour SIMULER un atelier (cf. CLAUDE.md 5.1 bis).
    personnel: [{ nom: "", taux: 0 }], part_temps: 100, taux_local: 0, transport: 0,
    huile_cl: isPissa ? 50 : 0, sel_g: isPissa ? 5 : 0, poivre_g: isPissa ? 3 : 0, anchois_g: isPissa ? 150 : 0, thym_g: isPissa ? 3 : 0, ail_g: isPissa ? 50 : 0,
    px_oignon: 1.39, px_huile: 8, px_sel: 1.5, px_poivre: 55, px_anchois: 22, px_thym: 65, px_ail: 12,
    poids_fini_kg: d.poids_fini_kg != null ? d.poids_fini_kg : "",
    extra: d.extra ? JSON.parse(JSON.stringify(d.extra)) : [],
    frais_extra: [],
    pissa_poids_plaque: "", pissa_nb_plaques: "", pissa_px_vente: "", px_vente_kg: d.px_vente_kg != null ? d.px_vente_kg : "",
    nb_feux: "", kg_par_feu: d.kg_par_feu != null ? d.kg_par_feu : "", temps_cycle_min: d.temps_cycle_min != null ? d.temps_cycle_min : "",
    epluchage_kg_par_min: d.epluchage_kg_par_min != null ? d.epluchage_kg_par_min : "",
    rounds_extra: [], temps_par_ronde_min: isPissa ? 40 : "",
    autres_du: "", autres_au: "",
    pots: d.pots ? JSON.parse(JSON.stringify(d.pots)) : [{ type: "pot", format_g: 250, px_bocal: 0.85, px_capuchon: 0.20, px_etiquette: 0.30, nb: "", px_vente: "" }],
  };
};

function pfCalc(f, rendementEstime, poidsExtraDispo = 0) {
  const tempsTotal = pfNum(f.temps_h) + pfNum(f.temps_min) / 60;
  let totalMatieres = 0;
  PF_ING.forEach((ing) => { totalMatieres += (pfNum(f[ing.qf]) / ing.div) * pfNum(f[ing.pf]); });
  // fournées supplémentaires du même jour (mêmes prix/unités que la fournée principale, quantités propres à chacune)
  const rondesExtra = f.rounds_extra || [];
  let oignonTotalRondes = pfNum(f.oignon_kg);
  const poidsCuitDe = (oignonCru, poidsFini) => (poidsFini !== "" && poidsFini != null) ? pfNum(poidsFini) : pfNum(oignonCru) * 0.9; // estimé à 90% si non pesé
  let poidsCuitTotalRondes = poidsCuitDe(f.oignon_kg, f.poids_fini_kg);
  let uneEstimationRondes = f.poids_fini_kg === "" || f.poids_fini_kg == null;
  rondesExtra.forEach((r) => {
    PF_ING.forEach((ing) => { totalMatieres += (pfNum(r[ing.qf]) / ing.div) * pfNum(f[ing.pf]); });
    oignonTotalRondes += pfNum(r.oignon_kg);
    poidsCuitTotalRondes += poidsCuitDe(r.oignon_kg, r.poids_fini_kg);
    if (r.poids_fini_kg === "" || r.poids_fini_kg == null) uneEstimationRondes = true;
  });
  const ratioMoyenJour = oignonTotalRondes > 0 ? poidsCuitTotalRondes / oignonTotalRondes : 0;
  const nbRondesTotal = 1 + rondesExtra.length;
  // ingrédients libres (ex. vin blanc) : utilisés à chaque fournée/tournée du jour, donc comptés une fois par fournée
  (f.extra || []).forEach((e) => { const div = (EXTRA_UNITS[e.unit] || EXTRA_UNITS.piece).div; totalMatieres += (pfNum(e.qty) / div) * pfNum(e.price) * nbRondesTotal; });
  const tempsCuissonRondesMin = nbRondesTotal * pfNum(f.temps_par_ronde_min);
  const tauxSum = (f.personnel || []).reduce((s, p) => s + pfNum(p.taux), 0);
  // Une heure en cuisine ne fabrique pas qu'un seul produit. `part_temps` (0-100, 100 par défaut)
  // dit quelle part du temps saisi revient A CETTE fournée ; le reste appartient aux autres
  // produits faits dans la même heure. Sans ça, 1 h entière tombait sur 866 g de caramel.
  const partTemps = (f.part_temps === "" || f.part_temps == null) ? 100 : Math.max(0, Math.min(100, pfNum(f.part_temps)));
  const facteurTemps = partTemps / 100;
  const coutMO = tempsTotal * tauxSum * facteurTemps;
  const coutLocal = tempsTotal * pfNum(f.taux_local) * facteurTemps;
  const coutTransport = pfNum(f.transport);
  const coutFraisExtra = (f.frais_extra || []).reduce((sum, x) => sum + pfNum(x.montant), 0);
  const revientHE = totalMatieres + coutMO + coutLocal + coutTransport + coutFraisExtra;
  const hasRondes = rondesExtra.length > 0;
  let poidsFini = hasRondes ? poidsCuitTotalRondes : (f.poids_fini_kg !== "" && f.poids_fini_kg != null ? pfNum(f.poids_fini_kg) : null);
  let isEstimated = hasRondes ? uneEstimationRondes : false;
  if (!hasRondes && !poidsFini && pfNum(f.oignon_kg) && rendementEstime) { poidsFini = pfNum(f.oignon_kg) * (rendementEstime / 100); isEstimated = true; }
  const oignonBaseRendement = hasRondes ? oignonTotalRondes : pfNum(f.oignon_kg);
  const rendement = (poidsFini && oignonBaseRendement) ? poidsFini / oignonBaseRendement : null;
  const coutKg = poidsFini ? revientHE / poidsFini : null;
  // Deux lectures du coût : ce qui sort de la caisse (matières) et ce que la fournée coûte
  // vraiment une fois le temps compté. Les afficher séparément évite le « 48 €/kg ?! ».
  const coutMatieresKg = poidsFini ? totalMatieres / poidsFini : null;
  const coutTempsKg = poidsFini ? (coutMO + coutLocal + coutTransport + coutFraisExtra) / poidsFini : null;
  // rendement générique (hors pissaladière) : poids brut = somme des ingrédients pesables (g/kg/ml/cl/L), les ingrédients "à la pièce" (œufs, citrons…) sont exclus faute de poids connu
  let poidsBrut = 0;
  (f.extra || []).forEach((e) => { if (e.unit !== "piece") { const div = (EXTRA_UNITS[e.unit] || EXTRA_UNITS.piece).div; poidsBrut += pfNum(e.qty) / div; } });
  const rendementGeneric = (poidsFini && poidsBrut) ? poidsFini / poidsBrut : null;
  // process de fabrication (production grand volume) : nb de feux x kg par feu x cycles de cuisson sur la durée de prod
  const nbFeux = pfNum(f.nb_feux);
  const tempsCycleMin = pfNum(f.temps_cycle_min);
  const kgParFeu = pfNum(f.kg_par_feu);
  const cyclesParFeu = tempsCycleMin > 0 ? Math.floor((tempsTotal * 60) / tempsCycleMin) : 0;
  const cyclesTotal = cyclesParFeu * nbFeux;
  const tempsCuissonUtiliseMin = cyclesParFeu * tempsCycleMin; // par feu (les feux tournent en parallèle)
  // combien de tournées faut-il pour traiter la quantité d'oignons DEJA SAISIE dans la fournée (sens inverse du calcul ci-dessus)
  const capaciteParTournee = nbFeux * kgParFeu; // kg traités par tournée, tous feux confondus
  const oignonSaisi = pfNum(f.oignon_kg);
  const tourneesNecessaires = capaciteParTournee > 0 && oignonSaisi > 0 ? Math.ceil(oignonSaisi / capaciteParTournee) : 0;
  const tempsNecessaireMin = tourneesNecessaires * tempsCycleMin;
  const quantiteBruteProcess = cyclesTotal * kgParFeu;
  // temps d'épluchage : réparti sur le nombre de personnes déclarées en Main d'œuvre
  const epluchageKgParMin = pfNum(f.epluchage_kg_par_min);
  const nbPersonnelEpluchage = Math.max(1, (f.personnel || []).filter((p) => pfNum(p.taux) > 0 || (p.nom || "").trim() !== "").length || (f.personnel || []).length);
  const tempsEpluchageTotalMin = epluchageKgParMin > 0 ? quantiteBruteProcess / epluchageKgParMin : 0;
  const tempsEpluchageParPersonneMin = nbPersonnelEpluchage > 0 ? tempsEpluchageTotalMin / nbPersonnelEpluchage : tempsEpluchageTotalMin;
  const poidsPissa = pfNum(f.pissa_poids_plaque) * pfNum(f.pissa_nb_plaques);
  const poidsDispoBase = poidsFini != null ? Math.max(0, poidsFini - poidsPissa) : 0;
  const poidsDispoPots = (poidsFini != null || poidsExtraDispo > 0) ? poidsDispoBase + poidsExtraDispo : null;
  const pots = f.pots || [];
  let poidsAlloue = 0, coutEmballageTotal = 0, nbPotsTotal = 0, coutProduitTotal = 0, margeTotale = 0, revenuTotal = 0, nbPotsPrix = 0, coutProduitAvecPrix = 0;
  let poidsCumulAvant = 0; // poids déjà alloué aux formats précédents (cumul séquentiel)
  let coefSum = 0, coefCount = 0, margeSumParUnite = 0, prixSumParUnite = 0; // moyenne non pondérée (par ligne), utilisée si aucune quantité n'est encore saisie
  const potLines = pots.map((p) => {
    const formatKg = pfNum(p.format_g) / 1000;
    const poidsRestantAvant = poidsDispoPots != null ? poidsDispoPots - poidsCumulAvant : null;
    const isAutoNb = p.nb === "" || p.nb == null;
    const nbAutoCalc = (isAutoNb && formatKg > 0 && poidsRestantAvant != null && poidsRestantAvant > 0) ? Math.floor(poidsRestantAvant / formatKg) : 0;
    const nb = isAutoNb ? nbAutoCalc : pfNum(p.nb);
    const coutAccomp = p.type === "kit"
      ? (p.accompagnements || []).reduce((s, a) => { const div = (EXTRA_UNITS[a.unit] || EXTRA_UNITS.piece).div; return s + (pfNum(a.qty) / div) * pfNum(a.price); }, 0)
      : pfNum(p.px_etiquette);
    const cEmb = pfNum(p.px_bocal) + pfNum(p.px_capuchon) + coutAccomp;
    const cProd = coutKg !== null ? coutKg * formatKg : null;
    const cTot = cProd !== null ? cProd + cEmb : null;
    const pxKgRef = pfNum(f.px_vente_kg);
    const pxVenteSuggere = (pxKgRef && formatKg) ? Math.ceil(pxKgRef * formatKg) : null;
    const pxv = (p.px_vente === "" || p.px_vente == null) ? pxVenteSuggere : pfNum(p.px_vente);
    const mU = (pxv != null && cTot !== null) ? pxv - cTot : null;
    const coefU = (pxv != null && cTot) ? pxv / cTot : null;
    poidsCumulAvant += formatKg * nb;
    const poidsRestantApres = poidsDispoPots != null ? poidsDispoPots - poidsCumulAvant : null;
    poidsAlloue += formatKg * nb; coutEmballageTotal += cEmb * nb; nbPotsTotal += nb;
    if (cTot !== null) coutProduitTotal += cTot * nb;
    if (pxv != null) { margeTotale += (mU || 0) * nb; revenuTotal += pxv * nb; nbPotsPrix += nb; if (cTot !== null) coutProduitAvecPrix += cTot * nb; }
    if (coefU != null) { coefSum += coefU; coefCount++; margeSumParUnite += mU || 0; prixSumParUnite += pxv; }
    return { ...p, nb, isAutoNb, coutUnitaireProduit: cProd, coutUnitaireEmballage: cEmb, coutUnitaireTotal: cTot, margeUnitaire: mU, coefUnitaire: coefU, pxVenteEffectif: pxv, pxVenteSuggere, poidsRestantAvant, poidsRestantApres };
  });
  const ecartPoids = poidsDispoPots !== null ? poidsDispoPots - poidsAlloue : null;
  const coutPotMoyen = nbPotsTotal ? coutProduitTotal / nbPotsTotal : null;
  // priorité au calcul pondéré par quantité (nb) s'il existe (reflète le vrai mix de ventes prévu) ; sinon, moyenne simple par format (utile même sans quantité renseignée)
  const margeMoyenne = nbPotsPrix ? margeTotale / nbPotsPrix : (coefCount ? margeSumParUnite / coefCount : null);
  const coefMoyen = coutProduitAvecPrix ? revenuTotal / coutProduitAvecPrix : (coefCount ? coefSum / coefCount : null);
  const prixVenteMoyen = nbPotsPrix ? revenuTotal / nbPotsPrix : (coefCount ? prixSumParUnite / coefCount : null);
  // vente des plaques (pissaladière uniquement) — déclinaison séparée des pots
  const nbPlaques = pfNum(f.pissa_nb_plaques);
  const coutPlaque = (coutKg != null && pfNum(f.pissa_poids_plaque)) ? coutKg * pfNum(f.pissa_poids_plaque) : null;
  const pxVentePlaque = (f.pissa_px_vente === "" || f.pissa_px_vente == null) ? null : pfNum(f.pissa_px_vente);
  const margePlaqueUnit = (pxVentePlaque != null && coutPlaque != null) ? pxVentePlaque - coutPlaque : null;
  const revenuPlaques = pxVentePlaque != null ? pxVentePlaque * nbPlaques : 0;
  const margePlaquesTotal = margePlaqueUnit != null ? margePlaqueUnit * nbPlaques : 0;
  const revenuTotalGlobal = revenuTotal + revenuPlaques;
  const margeTotaleGlobal = margeTotale + margePlaquesTotal;
  return { tempsTotal, totalMatieres, coutMO, coutLocal, coutTransport, coutFraisExtra, revientHE, poidsFini, partTemps, coutMatieresKg, coutTempsKg, poidsBrut, rendementGeneric, poidsPissa, poidsDispoPots, isEstimated, rendement, coutKg, potLines, poidsAlloue, ecartPoids, coutEmballageTotal, nbPotsTotal, coutProduitTotal, margeTotale, revenuTotal, coutPotMoyen, margeMoyenne, coefMoyen, prixVenteMoyen, nbPlaques, coutPlaque, pxVentePlaque, margePlaqueUnit, revenuPlaques, margePlaquesTotal, revenuTotalGlobal, margeTotaleGlobal, nbFeux, kgParFeu, tempsCycleMin, cyclesParFeu, cyclesTotal, tempsCuissonUtiliseMin, quantiteBruteProcess, tempsEpluchageTotalMin, tempsEpluchageParPersonneMin, nbPersonnelEpluchage, capaciteParTournee, tourneesNecessaires, tempsNecessaireMin, nbRondesTotal, tempsCuissonRondesMin, oignonTotalRondes, poidsCuitTotalRondes, ratioMoyenJour };
}
// Nom réduit à son noyau comparable : minuscules, sans accents, sans "confiture/de/la/les",
// singulier et pluriel confondus. Sert à relier une vente, une fournée et une fiche produit.
const normNom = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\bconfitures?\b/g, "").replace(/\bde\b|\bd'|\bla\b|\ble\b|\bles\b|\baux?\b/g, "").replace(/s\b/g, "").replace(/[^a-z0-9]/g, "");

// Une RUBRIQUE de production = UN produit fabriqué, pas une famille. La famille « Confiture »
// mélangeait 10 confitures différentes dans un seul tableau, et le cake aux fruits confits —
// rangé par erreur en famille pissaladière — arrivait au milieu des fournées d'oignons, avec
// une colonne OIGNON à côté de lui. D'une ligne à l'autre les chiffres ne parlaient plus du
// même produit : plus rien n'était lisible.
// La clé est le titre réduit à son noyau (normNom), donc « CONFITURE DE MELON »,
// « confiture de melon » et « CONFITURE MELONS » sont bien le même produit (5 fournées).
// Sans titre, on retombe sur la famille : les fournées de pissaladière sans titre restent
// ensemble au lieu de se disperser en autant de rubriques vides.
// ATTENTION : rattachement EXACT uniquement, jamais par préfixe (même piège que §5.5) : la fournée au
// titre « C » reste sa propre rubrique, visible et corrigeable, au lieu de happer Caramel,
// Citron et Crème de marron.
const rubriqueDe = (b) => {
  const cle = normNom(b && b.titre);
  if (!cle) { const fam = famOf((b && b.famille) || "pissaladiere"); return { cle: "fam:" + fam.key, label: fam.label, sansTitre: true }; }
  return { cle, label: String(b.titre).trim(), sansTitre: false };
};

// Grammage de produit fini contenu dans UNE unité de vente, déduit du conditionnement.
// On lit le premier nombre réellement suivi d'une unité de poids : "part ≈ 272 g · 35 €/kg" = 272 g
// (et non 27235 comme le donnerait une simple extraction de tous les chiffres).
const G_PAR_PLAQUE = 750;      // CLAUDE.md 5.1 : ~750 g d'oignons cuits par plaque
const PARTS_PAR_PLAQUE = 12;   // une plaque se découpe en 12 parts

// Un ingrédient libellé en CONTENANT ("Pissaladière (pot 300 g)") n'est pas une matière première :
// c'est un produit déjà fabriqué, réintroduit dans une fournée de type kit. Le compter comme une
// matière double la marchandise (on compterait les oignons ET la pissaladière faite avec).
// Aucune matière première réelle du fichier ne porte un de ces mots.
const estProduitFini = (label) => /\b(pots?|bocal|bocaux|plaques?|barquettes?|sachets?|bo[iî]tes?)\b/i.test(String(label || ""));

// Les libellés d'ingrédient varient d'une fournée à l'autre : « Melon » et « MELONS », « vin blanc »
// et « vin blanc » (espace finale), « Citron » et « Citron ». Sans regroupement, la même matière
// apparaît deux fois dans la consommation. On regroupe sur un libellé normalisé et on affiche
// l'orthographe la plus fréquente.
// Un seul alias explicite : une fournée porte `huile_cl: 75` ET un ingrédient « huile 10 cl » —
// dans une pissaladière c'est la même huile d'olive, comptée sur deux lignes.
const cleMatiere = (label) => {
  const n = String(label || "").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/s\b/g, "").replace(/\s+/g, " ").trim();
  return n === "huile" ? "huile d'olive" : n;
};
const grammesUnite = (unit, estPissa) => {
  const u = String(unit || "").toLowerCase().replace(",", ".");
  const m = u.match(/(\d+(?:\.\d+)?)\s*(kg|g)\b/);
  if (m) return parseFloat(m[1]) * (m[2] === "kg" ? 1000 : 1);
  if (!estPissa) return 0;
  // pissaladière : elle se vend aussi en plaques entières ou à la part, sans grammage écrit
  const pl = u.match(/(\d+(?:\.\d+)?)\s*plaque/);
  if (pl) return parseFloat(pl[1]) * G_PAR_PLAQUE;
  if (/\bparts?\b/.test(u)) return G_PAR_PLAQUE / PARTS_PAR_PLAQUE;
  return G_PAR_PLAQUE;
};
// Les numéros sont saisis comme ils viennent : "0609908489", "+33660871748", "06 16 94 44 70",
// "+393348101516". Empilés dans une colonne, c'est illisible. On les affiche tous de la même façon.
// L'affichage seul est normalisé — la valeur saisie n'est jamais réécrite en base.
const formatTel = (tel) => {
  const brut = String(tel || "").trim();
  if (!brut) return "";
  const plus = brut.startsWith("+") || brut.startsWith("00");
  let d = brut.replace(/\D/g, "");
  if (brut.startsWith("00")) d = d.slice(2);
  const paires = (s) => s.replace(/(\d{2})(?=\d)/g, "$1 ").trim();
  // un numéro français, écrit +33 / 0033 ou 0, se lit en 0X XX XX XX XX
  if (d.startsWith("33") && (plus || d.length === 11)) { const n = d.slice(2); if (n.length === 9) return paires("0" + n); }
  if (!plus && d.length === 10 && d.startsWith("0")) return paires(d);
  if (plus) { const ind = d.startsWith("1") ? 1 : 2; return "+" + d.slice(0, ind) + " " + paires(d.slice(ind)); }
  return paires(d) || brut;
};
// "michele croci" et "Dettori-campus" à côté de "Robert Acouri" : on uniformise l'affichage.
const capNom = (s) => String(s || "").trim().toLowerCase()
  .replace(/(^|[\s'’-])([a-zà-ÿ])/g, (m, sep, c) => sep + c.toUpperCase());

const eur2 = (x) => (x == null || isNaN(x)) ? "—" : (Math.round(x * 100) / 100).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
const eur3 = (x) => (x == null || isNaN(x)) ? "—" : (Math.round(x * 1000) / 1000).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 3 }) + " €";

/* ---------------- Contrôle hygiène (fiche séparée de la fournée) ---------------- */
// Seuils par défaut : arrêté du 21 décembre 2009 (refroidissement rapide +63 °C → +10 °C en moins
// de 2 h) et règlement CE 852/2004 (traçabilité du lot). Ce sont des VALEURS PAR DÉFAUT, modifiables :
// c'est le guide de bonnes pratiques de l'atelier et la DDPP qui font foi, pas cette application.
const HYG = { cuissonMin: 63, refroidMaxMin: 120, refroidCible: 10, conservMax: 4, dlcJours: 3 };
// DLC indicative par famille, en jours. Une pissaladière fraîche se garde 3 jours, un pot de
// confiture appertisé des mois : proposer 3 jours partout faisait saisir une date fausse, ou
// renoncer à la saisir. C'est une PROPOSITION, modifiable sur la fiche — le guide de bonnes
// pratiques de l'atelier et la DDPP font foi, pas l'application (§5.8).
const dlcDefaut = (famille) => { const f = famOf(famille || "pissaladiere"); return f.dlc != null ? f.dlc : HYG.dlcJours; };

const hMin = (h) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(h || "").trim()); return m ? (+m[1]) * 60 + (+m[2]) : null; };
const dureeMin = (a, b) => { const x = hMin(a), y = hMin(b); if (x == null || y == null) return null; return y >= x ? y - x : y + 1440 - x; };
const fmtDuree = (min) => min == null ? "—" : (min >= 60 ? `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")}` : `${min} min`);
const jourPlus = (iso, n) => { const d = new Date(iso || Date.now()); d.setDate(d.getDate() + (Number(n) || 0)); return d.toISOString().slice(0, 10); };
const frDate = (iso) => { if (!iso) return "—"; const [y, m, j] = String(iso).split("-"); return `${j}/${m}/${y}`; };

// Les trois contrôles que l'inspection regarde. Chacun dit OUI/NON et pourquoi, en français simple.
function controlesHygiene(h) {
  const t = Number(h.temp_cuisson);
  const dRefroid = dureeMin(h.h_fin_cuisson, h.h_refroidi);
  const tc = Number(h.temp_conservation);
  return [
    { cle: "cuisson", titre: "Cuisson à cœur", ok: t >= HYG.cuissonMin, rempli: h.temp_cuisson !== "" && h.temp_cuisson != null,
      valeur: h.temp_cuisson === "" || h.temp_cuisson == null ? "—" : `${t} °C`, regle: `${HYG.cuissonMin} °C minimum` },
    { cle: "refroid", titre: "Refroidissement", ok: dRefroid != null && dRefroid <= HYG.refroidMaxMin, rempli: dRefroid != null,
      valeur: fmtDuree(dRefroid), regle: `${HYG.refroidCible} °C en moins de ${fmtDuree(HYG.refroidMaxMin)}` },
    { cle: "conserv", titre: "Conservation", ok: tc <= HYG.conservMax, rempli: h.temp_conservation !== "" && h.temp_conservation != null,
      valeur: h.temp_conservation === "" || h.temp_conservation == null ? "—" : `${tc} °C`, regle: `${HYG.conservMax} °C maximum` },
  ];
}

// Impression : on ouvre une fenêtre autonome. Pas de feuille print sur l'app — le poste du marché
// imprime une étiquette, pas la page entière.
function imprimer(titre, corps, largeurMm) {
  const w = window.open("", "_blank", "width=520,height=640");
  if (!w) { alert("Le navigateur a bloqué la fenêtre d'impression. Autorisez les pop-ups pour ce site."); return; }
  w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${titre}</title><style>
    @page { size: ${largeurMm ? `${largeurMm}mm auto` : "A4"}; margin: ${largeurMm ? "4mm" : "14mm"}; }
    * { box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #241F17; margin: 0; ${largeurMm ? `width:${largeurMm}mm;` : ""} }
    h1 { font-size: ${largeurMm ? "15pt" : "20pt"}; margin: 0 0 2mm; }
    .sous { font-size: 8pt; color: #6b6355; margin-bottom: 3mm; }
    .bloc { border: 1.4pt solid #241F17; border-radius: 2mm; padding: 3mm; margin-bottom: 3mm; }
    .l { display: flex; justify-content: space-between; gap: 4mm; padding: 1.2mm 0; font-size: ${largeurMm ? "9pt" : "10.5pt"}; border-bottom: .4pt solid #ddd6c6; }
    .l:last-child { border-bottom: none; }
    .l b { text-align: right; }
    .gros { font-size: ${largeurMm ? "17pt" : "22pt"}; font-weight: 800; line-height: 1.1; }
    .cap { font-size: 7.5pt; letter-spacing: .09em; text-transform: uppercase; color: #6b6355; }
    table { width: 100%; border-collapse: collapse; font-size: 10pt; }
    td, th { border: .5pt solid #bdb5a3; padding: 2mm; text-align: left; }
    th { background: #f2ece0; }
    .ko { color: #a6482a; font-weight: 700; }
    .ok { color: #3F7A4B; font-weight: 700; }
    .sign { margin-top: 8mm; font-size: 9pt; color: #6b6355; }
  </style></head><body>${corps}</body></html>`);
  w.document.close(); w.focus();
  setTimeout(() => { w.print(); }, 250);
}

/* ---------------- N° de lot : unique, retrouvable, réimprimable ---------------- */
const esc = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const dlcDe = (h) => jourPlus(h.date_fab, h.dlc_jours == null || h.dlc_jours === "" ? HYG.dlcJours : h.dlc_jours);
// « 2026-0922-02 », « 20260922 02 » et « 20260922-02 » désignent le même lot.
const normLot = (s) => String(s || "").toLowerCase().replace(/[\s\-_./]/g, "");
const fiche = (b) => (b && b.data) || b || {};
const lotDe = (b) => String((fiche(b).hygiene || {}).lot || "").trim();

// Les lots du même jour sont déjà en mémoire (admin_batches renvoie tout) : le suffixe est
// 1 + le nombre de lots du jour. On ne RENUMÉROTE jamais un lot existant ; si un trou ou un
// numéro saisi à la main dépasse le compte, on prend le plus grand + 1 pour rester unique.
function prochainLot(batches, dateIso, exceptId) {
  const pref = String(dateIso || new Date().toISOString().slice(0, 10)).replace(/-/g, "") + "-";
  const du = (batches || []).filter((b) => !exceptId || fiche(b).id !== exceptId).map(lotDe).filter((l) => l.startsWith(pref));
  let max = 0;
  du.forEach((l) => { const n = parseInt(l.slice(pref.length), 10); if (n > max) max = n; });
  return pref + String(Math.max(du.length, max) + 1).padStart(2, "0");
}
// Autres fournées portant déjà ce numéro (doublon = traçabilité impossible).
const fourneesDuLot = (batches, lot, exceptId) => {
  const n = normLot(lot);
  if (!n) return [];
  return (batches || []).filter((b) => (!exceptId || fiche(b).id !== exceptId) && normLot(lotDe(b)) === n);
};

// Ce que la fournée sait déjà : on ne le redemande pas.
function hygieneInitiale(f, batches) {
  const auj = new Date().toISOString().slice(0, 10);
  const d = f.date || auj;
  const fam = famOf(f.famille || "pissaladiere");
  const qte = pfNum(f.oignon_kg) > 0 ? f.oignon_kg : (pfNum(f.poids_fini_kg) > 0 ? f.poids_fini_kg : "");
  return {
    initialise: true, date_fab: d,
    lot: prochainLot(batches, d, f.id),
    produit: (f.titre || "").trim() || fam.label,
    qte_kg: qte,
    origine: "", h_debut_cuisson: "", h_fin_cuisson: "", temp_cuisson: "",
    h_refroidi: "", temp_conservation: "", dlc_jours: dlcDefaut(f.famille), nb_bacs: "",
    responsable: (f.personnel || []).map((x) => (x.nom || "").trim()).filter(Boolean)[0] || "",
    correctif: "",
  };
}

// Statut de la fiche d'une fournée, pour la liste et « Fiches du jour ».
// complète = cuisson et conservation relevées (et le refroidissement pour une pissaladière).
function statutFiche(f) {
  const h = f.hygiene;
  if (!h || !h.initialise) return { cle: "absente", label: "sans fiche", lot: "" };
  const ctrl = controlesHygiene(h);
  const lot = String(h.lot || "").trim();
  if (ctrl.some((c) => c.rempli && !c.ok)) return { cle: "ko", label: "non conforme", lot };
  const refroidRequis = isPissaFam(f.famille || "pissaladiere");
  const ok = ctrl.every((c) => c.rempli || (c.cle === "refroid" && !refroidRequis));
  return ok ? { cle: "ok", label: "complète", lot } : { cle: "todo", label: "à remplir", lot };
}
const STATUT_STYLE = {
  ok: { bg: "#3F7A4B1c", fg: "#3F7A4B" }, todo: { bg: "#B5722B22", fg: "#B5722B" },
  ko: { bg: "#a6482a22", fg: "#a6482a" }, absente: { bg: "#8C806822", fg: "#8C8068" },
};
function PastilleFiche({ f }) {
  const st = statutFiche(f), c = STATUT_STYLE[st.cle];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: c.bg, color: c.fg, borderRadius: 999, padding: "3px 10px", fontSize: 12, fontWeight: 600, whiteSpace: "nowrap" }}>
      {st.cle === "ok" && <Check size={12} strokeWidth={3} />}{st.cle === "ko" && <AlertTriangle size={12} />}{st.label}
    </span>
  );
}

// Impressions (extraites de FicheHygiene : on réimprime aussi depuis la recherche de lot).
const ticketHTML = (h, enseigne) => `
    <h1>${esc(enseigne)}</h1>
    <div class="sous">${esc(h.produit)}</div>
    <div class="bloc">
      <div class="cap">Lot</div><div class="gros">${esc(h.lot) || "—"}</div>
    </div>
    <div class="bloc">
      <div class="l"><span>Fabriqué le</span><b>${frDate(h.date_fab)}</b></div>
      <div class="l"><span>À consommer avant le</span><b>${frDate(dlcDe(h))}</b></div>
      <div class="l"><span>À conserver à</span><b>${h.temp_conservation !== "" && h.temp_conservation != null ? `+${esc(h.temp_conservation)} °C` : `+${HYG.conservMax} °C max`}</b></div>
      ${h.qte_kg ? `<div class="l"><span>Quantité</span><b>${esc(h.qte_kg)} kg</b></div>` : ""}
      ${h.nb_bacs ? `<div class="l"><span>Bacs</span><b>${esc(h.nb_bacs)}</b></div>` : ""}
    </div>`;

const ficheHTML = (h, enseigne) => `
    <h1>Fiche de fabrication — ${esc(h.produit)}</h1>
    <div class="sous">${esc(enseigne)} · lot ${esc(h.lot) || "—"} · éditée le ${frDate(new Date().toISOString().slice(0, 10))}</div>
    <table>
      <tr><th style="width:42%">Date de fabrication</th><td>${frDate(h.date_fab)}</td></tr>
      <tr><th>Produit</th><td>${esc(h.produit) || "—"}</td></tr>
      <tr><th>Quantité mise en œuvre</th><td>${h.qte_kg ? `${esc(h.qte_kg)} kg` : "—"}</td></tr>
      <tr><th>Origine de la matière première</th><td>${esc(h.origine) || "—"}</td></tr>
      <tr><th>Début de cuisson</th><td>${esc(h.h_debut_cuisson) || "—"}</td></tr>
      <tr><th>Fin de cuisson</th><td>${esc(h.h_fin_cuisson) || "—"}</td></tr>
      <tr><th>Température à cœur</th><td>${h.temp_cuisson !== "" && h.temp_cuisson != null ? `${esc(h.temp_cuisson)} °C` : "—"} <span class="${Number(h.temp_cuisson) >= HYG.cuissonMin ? "ok" : "ko"}">(mini ${HYG.cuissonMin} °C)</span></td></tr>
      <tr><th>Refroidi à ${HYG.refroidCible} °C à</th><td>${esc(h.h_refroidi) || "—"}</td></tr>
      <tr><th>Durée de refroidissement</th><td>${fmtDuree(dureeMin(h.h_fin_cuisson, h.h_refroidi))} <span class="${(dureeMin(h.h_fin_cuisson, h.h_refroidi) || 999) <= HYG.refroidMaxMin ? "ok" : "ko"}">(maxi ${fmtDuree(HYG.refroidMaxMin)})</span></td></tr>
      <tr><th>Température de conservation</th><td>${h.temp_conservation !== "" && h.temp_conservation != null ? `+${esc(h.temp_conservation)} °C` : "—"} <span class="${Number(h.temp_conservation) <= HYG.conservMax ? "ok" : "ko"}">(maxi +${HYG.conservMax} °C)</span></td></tr>
      <tr><th>À consommer avant le</th><td>${frDate(dlcDe(h))}</td></tr>
      <tr><th>Nombre de bacs</th><td>${esc(h.nb_bacs) || "—"}</td></tr>
      ${h.correctif ? `<tr><th>Action corrective</th><td>${esc(h.correctif)}</td></tr>` : ""}
      <tr><th>Responsable</th><td>${esc(h.responsable) || "—"}</td></tr>
    </table>
    <div class="sign">Seuils de référence : arrêté du 21 décembre 2009 et règlement CE 852/2004.
    Document interne d'autocontrôle — à conserver avec le plan de maîtrise sanitaire.<br><br>
    Signature : ____________________</div>`;

// Recherche par n° de lot. Pure : tout est déjà en mémoire (admin_batches renvoie les fournées
// avec leur `hygiene`), aucune requête. Exact d'abord, sous-chaîne sinon (« 0922-02 » trouve
// 20260922-02). `sales` est facultatif : sans lui on n'annonce pas de reste.
function chercherLot(batches, products, q, sales) {
  const nq = normLot(q);
  if (!nq) return [];
  const avecLot = (batches || []).map(fiche).filter((f) => normLot(lotDe(f)));
  const exacts = avecLot.filter((f) => normLot(lotDe(f)) === nq);
  const trouves = (exacts.length ? exacts : avecLot.filter((f) => normLot(lotDe(f)).includes(nq)))
    .sort((a, b) => String((b.hygiene || {}).date_fab || b.date || "").localeCompare(String((a.hygiene || {}).date_fab || a.date || "")));
  if (!trouves.length) return [];
  const registre = sales ? lotsDeStock(batches, products, sales) : null;
  return trouves.map((f) => {
    const h = f.hygiene || {};
    const alimente = Object.keys(f.stock_applique || {}).filter((pid) => pfNum(f.stock_applique[pid]) > 0).map((pid) => {
      const p = (products || []).find((x) => x.id === pid);
      const l = registre && registre[pid] ? registre[pid].lots.find((x) => x.fourneeId === f.id) : null;
      return { pid, nom: p ? p.name : "produit introuvable", unit: p ? p.unit : "", entre: pfNum(f.stock_applique[pid]), restant: l ? l.restant : null };
    });
    return {
      f, h, lot: lotDe(f), produit: (h.produit || f.titre || "").trim() || famOf(f.famille || "pissaladiere").label,
      dateFab: h.date_fab || f.date || "", dlc: h.date_fab || f.date ? dlcDe({ ...h, date_fab: h.date_fab || f.date }) : "",
      responsable: String(h.responsable || "").trim(), ctrl: controlesHygiene(h), statut: statutFiche(f), alimente,
      doublons: fourneesDuLot(batches, lotDe(f), f.id).length,
    };
  });
}

// Champ « N° de lot » en haut de Production. Module-level : il garde sa saisie.
function RechercheLot({ batches, products, sales, profile, onOuvrir }) {
  const [q, setQ] = useState("");
  const res = useMemo(() => chercherLot(batches, products, q, sales), [batches, products, q, sales]);
  const enseigne = (profile && profile.name) || "Comme Avant";
  const btn = { borderRadius: 12, padding: "11px 16px", fontSize: 14, fontWeight: 700, cursor: "pointer" };
  return (
    <div style={{ marginBottom: 16, background: "#f6efdd", borderRadius: 16, padding: "12px 14px" }}>
      <form onSubmit={(e) => { e.preventDefault(); if (res.length) onOuvrir(res[0].f); }} style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <span style={{ fontSize: 13, letterSpacing: ".05em", textTransform: "uppercase", color: C.soft, fontWeight: 600, whiteSpace: "nowrap" }}>Retrouver un lot</span>
        <label style={{ flex: "1 1 200px", minWidth: 0, display: "flex", alignItems: "center", gap: 9, background: "#fff", border: `1px solid ${C.line}`, borderRadius: 12, padding: "0 13px" }}>
          <Search size={18} color={C.soft} style={{ flexShrink: 0 }} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="20261122-01" aria-label="N° de lot" style={{ ...inp(), border: "none", background: "transparent", padding: "13px 0", fontSize: 16, boxShadow: "none", outline: "none", minWidth: 0, ...NUM }} />
        </label>
        <button type="submit" className="ca-tap" style={{ ...btn, background: C.jam, color: "#fff", border: "none", flexShrink: 0 }} title="Rechercher">Ouvrir la fiche sanitaire</button>
      </form>
      {normLot(q) && res.length === 0 && (
        <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: C.soft, background: "#fff", border: `1px solid ${C.line}`, borderRadius: 12, padding: "12px 14px" }}>
          <AlertTriangle size={16} color={C.caramel} style={{ flexShrink: 0 }} /> Aucun résultat — format AAAAMMJJ-NN
        </div>
      )}
      {res.map((r) => {
        const pill = (ok, label, na) => {
          const col = !ok.rempli ? { bg: "#8C806822", fg: C.soft } : ok.ok ? { bg: "#3F7A4B1c", fg: C.ok } : { bg: "#a6482a22", fg: PF.warn };
          return (
            <span key={label} style={{ display: "inline-flex", alignItems: "center", gap: 4, background: col.bg, color: col.fg, borderRadius: 999, padding: "4px 11px", fontSize: 12.5, fontWeight: 600 }}>
              {label}{!ok.rempli ? ` ${na}` : ok.ok ? <Check size={13} strokeWidth={3} /> : <AlertTriangle size={13} />}
            </span>
          );
        };
        return (
          <div key={r.f.id || r.lot} style={{ marginTop: 10, background: C.paper, border: `2px solid ${C.jam}`, borderRadius: 16, padding: "16px 18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, flexWrap: "wrap" }}>
              <div style={{ fontSize: 19, color: C.ink, minWidth: 0, fontVariantNumeric: "lining-nums tabular-nums" }}><b>Lot {r.lot}</b> · {r.produit}</div>
              <PastilleFiche f={r.f} />
            </div>
            <div style={{ fontSize: 13, color: C.soft, marginTop: 4, lineHeight: 1.5 }}>
              Fabriqué le {frDate(r.dateFab)} · DLC {r.dlc ? frDate(r.dlc) : "—"} · responsable : {r.responsable || "non renseigné"}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 10 }}>
              {pill(r.ctrl[0], "Cuisson", "à remplir")}{pill(r.ctrl[1], "Refroidissement", "n/a")}{pill(r.ctrl[2], "Conservation", "à remplir")}
              {r.alimente.length > 0
                ? r.alimente.map((a) => <span key={a.pid} style={{ background: "#8C806822", color: C.soft, borderRadius: 999, padding: "4px 11px", fontSize: 12.5, fontWeight: 600 }}>Alimente : {a.nom}{a.unit ? ` ${a.unit}` : ""}</span>)
                : <span style={{ background: "#8C806822", color: C.soft, borderRadius: 999, padding: "4px 11px", fontSize: 12.5, fontWeight: 600 }}>Alimente : aucun produit (fournée non validée)</span>}
            </div>
            {r.doublons > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, fontSize: 12.5, color: PF.warn, fontWeight: 600 }}>
                <AlertTriangle size={15} style={{ flexShrink: 0 }} /> Ce n° de lot est aussi porté par {r.doublons} autre{r.doublons > 1 ? "s" : ""} fournée{r.doublons > 1 ? "s" : ""} : traçabilité ambiguë.
              </div>
            )}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 9, marginTop: 14 }}>
              <button onClick={() => onOuvrir(r.f)} className="ca-tap" style={{ ...btn, background: C.jam, color: "#fff", border: `1.5px solid ${C.jam}` }}>Ouvrir la fiche</button>
              <button disabled={!r.h.initialise} onClick={() => imprimer(`Fiche ${r.lot}`, ficheHTML(r.h, enseigne))} className="ca-tap" style={{ ...btn, background: "#fff", color: C.jam, border: `1.5px solid ${C.jam}`, opacity: r.h.initialise ? 1 : .5, display: "inline-flex", alignItems: "center", gap: 7 }}><Printer size={16} /> Imprimer la fiche A4</button>
              <button disabled={!r.h.initialise} onClick={() => imprimer(`Etiquette ${r.lot}`, ticketHTML(r.h, enseigne), 62)} className="ca-tap" style={{ ...btn, background: "#fff", color: C.jam, border: `1.5px solid ${C.jam}`, opacity: r.h.initialise ? 1 : .5, display: "inline-flex", alignItems: "center", gap: 7 }}><Printer size={16} /> Réimprimer l&apos;étiquette</button>
            </div>
            {r.alimente.length > 0 && (
              <div style={{ fontSize: 12, color: C.soft, marginTop: 10, lineHeight: 1.5, fontVariantNumeric: "lining-nums tabular-nums" }}>
                {r.alimente.map((a) => <span key={a.pid} style={{ marginRight: 12 }}>{a.nom} : {a.entre} entré{a.entre > 1 ? "s" : ""}{a.restant != null ? `, reste ${a.restant}` : ""}</span>)}
                <br />Reste en stock selon l&apos;ordre « premier entré, premier sorti » : estimation de valorisation, pas un suivi physique par lot.
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// « Fiches du jour » : où en est le contrôle hygiène de ce qui a été fabriqué aujourd'hui.
function FichesDuJour({ batches, onOuvrir }) {
  const auj = new Date().toISOString().slice(0, 10);
  const du = (batches || []).map(fiche).filter((f) => f.date === auj || (f.hygiene || {}).date_fab === auj);
  return (
    <div style={{ ...card(), background: C.paper, margin: 0, minWidth: 0 }}>
      <div style={{ fontSize: 18, fontWeight: 500, color: C.ink, marginBottom: 10 }}>Fiches du jour</div>
      {du.length === 0 && <div style={{ fontSize: 13, color: C.soft }}>Aucune fournée aujourd&apos;hui.</div>}
      {du.map((f, i) => {
        const st = statutFiche(f);
        return (
          <button key={f.id || i} onClick={() => onOuvrir(f)} className="ca-tap" style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, background: "transparent", border: "none", padding: "6px 0", cursor: "pointer", textAlign: "left", flexWrap: "wrap" }}>
            <PastilleFiche f={f} />
            <span style={{ fontSize: 14, color: C.ink, minWidth: 0, fontVariantNumeric: "lining-nums tabular-nums" }}>{(f.titre || "").trim() || famOf(f.famille || "pissaladiere").label}{st.lot ? ` · ${st.lot}` : ""}</span>
          </button>
        );
      })}
    </div>
  );
}

// Nouvelle fournée à partir de la dernière du même produit : recette, prix, formats, emballages et
// liaisons produit sont repris ; tout ce qui est propre à UNE production repart à zéro.
// ⚠️ `stock_applique` et `hygiene` ne sont JAMAIS copiés : le premier fait l'idempotence du stock
// (§5.2), le second porte le lot, qui est unique (§5.11).
function nouvelleDepuis(src) {
  const f = JSON.parse(JSON.stringify(fiche(src)));
  ["id", "stock_applique", "hygiene", "created_at", "updated_at"].forEach((k) => { delete f[k]; });
  f.id = null;
  f.date = new Date().toISOString().slice(0, 10);
  f.poids_fini_kg = "";
  f.pissa_nb_plaques = "";
  f.rounds_extra = [];
  f.estimation = false; f.exclu_stats = false;
  f.autres_du = ""; f.autres_au = "";
  f.pots = (f.pots || []).map((p) => ({ ...p, nb: "" }));
  return f;
}
// Les onglets de l'entrée de Production : 6 pastilles comme la maquette, SANS perdre aucune famille.
// Caramels = pot + bonbon ; Autres = biscuit, pain d'épices, kit farine, et les fournées « non classées ».
const ONGLETS = [
  { key: "pissaladiere", label: "Pissaladière", fams: ["pissaladiere"] },
  { key: "grande_fournee", label: "Grande fournée", fams: ["grande_fournee"] },
  { key: "confiture", label: "Confitures", fams: ["confiture"] },
  { key: "caramel", label: "Caramels", fams: ["caramel_pot", "caramel_bonbon"] },
  { key: "cake", label: "Cakes", fams: ["cake"] },
  { key: "autres", label: "Autres", fams: ["biscuit", "pain_epices", "kit_farine"] },
];
// toute clé inconnue (« pissaladiere_volume »…) tombe dans le dernier onglet : elle reste accessible
const ongletDe = (famKey) => ONGLETS.find((o) => o.fams.includes(famKey)) || ONGLETS[ONGLETS.length - 1];

const derniereFournee = (arr) => [...arr].filter((b) => (b.titre || "").trim()).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))[0] || null;

// Stock d'oignons cuits (CLAUDE.md §5.6) : produit par les fournées pissaladière − consommé par les ventes.
function stockOignonsCuitsDe(batches, sales, products, rendement) {
  const produits = (batches || []).filter((b) => isPissaFam(b.famille || "pissaladiere") && fourneeComptee(b)).reduce((s, b) => s + (pfCalc(b, rendement).poidsFini || 0), 0);
  const consommes = (sales || []).reduce((s, v) => s + (v.items || []).reduce((si, it) => {
    const n = (it.name || "").toLowerCase();
    if (!n.includes("pissalad") && !n.includes("oignon")) return si;
    // même lecture du conditionnement que le tableau de bord (plaque = 750 g, part = 1/12 de plaque)
    const prod = (it.pid ? (products || []).find((p) => p.id === it.pid) : null) || (products || []).find((p) => p.name === it.name);
    const g = grammesUnite((prod && prod.unit) || it.unit || n, true);
    return si + (it.qty || 0) * (g / 1000);
  }, 0), 0);
  return { produits, consommes, stock: produits - consommes };
}
// Taux de transformation MESURÉ : oignons cuits pesés ÷ oignons crus, sur les fournées comptées.
function tauxTransfoDe(batches, rendement) {
  let cru = 0, cuit = 0, n = 0;
  (batches || []).forEach((b) => {
    if (!fourneeComptee(b) || !(pfNum(b.oignon_kg) > 0)) return;
    const r = pfCalc(b, rendement);
    if (r.isEstimated || !(r.poidsFini > 0)) return;
    cru += r.oignonTotalRondes || pfNum(b.oignon_kg); cuit += r.poidsFini; n++;
  });
  return { cru, cuit, n, taux: cru > 0 ? (cuit / cru) * 100 : null };
}

const fmtKg = (x, d = 1) => (Number(x) || 0).toLocaleString("fr-FR", { maximumFractionDigits: d });

// Tuile de suivi : MÊME gabarit partout (libellé sur 2 lignes réservées, valeur, jauge, détail), pour
// qu'une valeur ne tombe jamais à une hauteur différente d'une tuile à l'autre.
function TuileSuivi({ libelle, valeur, pct, couleur, detail, onClick }) {
  const p = Math.max(0, Math.min(100, Number(pct) || 0));
  const sansJauge = pct === null;
  const corps = (
    <>
      <span style={{ display: "block", minHeight: 32, fontSize: 13, lineHeight: "16px", letterSpacing: ".05em", textTransform: "uppercase", color: C.soft, fontWeight: 600 }}>{libelle}</span>
      <span style={{ display: "block", fontSize: "clamp(20px, 6vw, 26px)", lineHeight: "34px", fontWeight: 700, color: C.ink, marginTop: 4, whiteSpace: "nowrap", ...NUM }}>{valeur}</span>
      <span style={{ display: "block", height: 8, borderRadius: 4, background: sansJauge ? "transparent" : "#e6dec9", marginTop: 8, overflow: "hidden" }}><span style={{ display: "block", width: p + "%", height: "100%", background: couleur, borderRadius: 4 }} /></span>
      <span style={{ display: "block", minHeight: 36, fontSize: 12, lineHeight: "18px", color: C.soft, marginTop: 8, ...NUM }}>{detail}</span>
    </>
  );
  const st = { background: C.paper, border: `1px solid ${C.line}`, borderRadius: 14, padding: "12px 14px", textAlign: "left", minWidth: 0, display: "block", width: "100%", font: "inherit" };
  return onClick
    ? <button type="button" onClick={onClick} className="ca-tap" style={{ ...st, cursor: "pointer" }}>{corps}</button>
    : <div style={st}>{corps}</div>;
}

// Carte-pictogramme d'un produit fabriqué (comme la Caisse) : toutes de même hauteur, nom et détail
// sur 2 lignes réservées pour que les pictos restent alignés d'une carte à l'autre.
function TuileProduit({ g, fam, onClick }) {
  const ik = illuIngKey(g.label), ia = illuAuto(g.label) || fam.illu;
  return (
    <button type="button" onClick={onClick} className="ca-tap tuile-prod" style={{ background: C.paper, border: `1.5px solid ${C.line}`, borderRadius: 16, padding: "14px 10px 12px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, textAlign: "center", cursor: "pointer", minWidth: 0 }}>
      <span style={{ width: 112, height: 112, maxWidth: "100%", borderRadius: 16, background: "#fff", display: "grid", placeItems: "center", flexShrink: 0 }}>
        {ik && ik !== "oignon" ? <PictoIng label={g.label} size={84} /> : <Illu k={ia} col={COUL_PAR_ILLU[ia] || fam.col} s={84} />}
      </span>
      <span style={{ minHeight: 40, display: "flex", alignItems: "flex-start", justifyContent: "center", fontWeight: 600, fontSize: 15.5, lineHeight: "20px", color: C.ink, overflowWrap: "anywhere" }}>{g.sansTitre ? "sans titre" : g.label}</span>
      <span style={{ minHeight: 36, fontSize: 12, lineHeight: "18px", color: C.soft, ...NUM }}>{g.batches.length} fournée{g.batches.length > 1 ? "s" : ""}{g.derniere ? <> · dernière<br /><b style={{ color: C.soft }}>{frDate(g.derniere).slice(0, 5)}</b></> : null}</span>
    </button>
  );
}
function TuileNouvelle({ onClick }) {
  return (
    <button type="button" onClick={onClick} className="ca-tap" style={{ background: "transparent", border: `1.5px dashed ${C.jam}66`, borderRadius: 16, padding: "14px 10px 12px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, textAlign: "center", color: C.jam, cursor: "pointer", minWidth: 0 }}>
      <span style={{ width: 112, height: 112, maxWidth: "100%", display: "grid", placeItems: "center", flexShrink: 0 }}><Plus size={44} strokeWidth={2.6} /></span>
      <span style={{ minHeight: 40, display: "flex", alignItems: "flex-start", justifyContent: "center", fontWeight: 600, fontSize: 15.5, lineHeight: "20px" }}>Nouvelle fournée</span>
      <span style={{ minHeight: 36, fontSize: 12, lineHeight: "18px", color: C.soft }}>dernière ou vide</span>
    </button>
  );
}

// Résumé lisible de ce qu'une fournée (copiée ou vierge) prérempliera : recette, formats.
function resumeRecette(f) {
  const q = (lib, v, u) => (pfNum(v) > 0 ? <span key={lib}> · {lib} <b>{fmtKg(v, 2)}</b> {u}</span> : null);
  const pot = [...(f.pots || []).map((p) => `${p.type === "kit" ? "kit" : "pot"} ${pfNum(p.format_g)} g`), ...(isPissaFam(f.famille || "pissaladiere") && pfNum(f.pissa_poids_plaque) > 0 ? ["plaque"] : [])];
  return (
    <>
      {isPissaFam(f.famille || "pissaladiere")
        ? <>Oignons{q("huile", f.huile_cl, "cl")}{q("sel", f.sel_g, "g")}{q("poivre", f.poivre_g, "g")}{q("anchois", f.anchois_g, "g")}{q("thym", f.thym_g, "g")}{q("ail", f.ail_g, "g")}</>
        : ((f.extra || []).length ? <>{(f.extra || []).slice(0, 6).map((e, i) => <span key={i}>{i ? " · " : ""}{e.label || "ingrédient"}{pfNum(e.qty) > 0 ? <> <b>{fmtKg(e.qty, 2)}</b> {e.unit === "piece" ? "" : e.unit || ""}</> : null}</span>)}{(f.extra || []).length > 6 ? " …" : ""}</> : "Recette à saisir")}
      {pot.length > 0 && <> · <b>{pot.length}</b> format{pot.length > 1 ? "s" : ""} ({pot.join(", ")})</>}
    </>
  );
}

// « Nouvelle fournée » : FENÊTRE centrée sur fond assombri, trois choix, rien de présélectionné
// (départ, type de produit, intitulé). Module-level : elle garde ses saisies sans perdre le focus.
const TYPES_NOUVELLE = ["pissaladiere", "confiture", "cake", "caramel_pot", "pain_epices", "grande_fournee", "caramel_bonbon", "biscuit", "kit_farine"];
const NOM_TYPE = { pissaladiere: "Pissaladière", confiture: "Confiture", cake: "Cake", caramel_pot: "Caramel", pain_epices: "Pain d'épices", grande_fournee: "Pot d'oignons", caramel_bonbon: "Caramel (bonbon)", biscuit: "Biscuit sablé", kit_farine: "Kit Farine" };
function PanneauNouvelle({ batches, famDefaut, titreDefaut, onCreer, onAnnuler }) {
  const [mode, setMode] = useState(null);
  const [fam, setFam] = useState(TYPES_NOUVELLE.includes(famDefaut) ? famDefaut : null);
  const [titre, setTitre] = useState(null); // null = pas encore tapé : on propose
  const [plusTypes, setPlusTypes] = useState(false); // « Autres types » : caramel bonbon, biscuit, kit farine…
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") onAnnuler(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  const duType = fam ? (batches || []).filter((b) => (b.famille || "pissaladiere") === fam) : [];
  const derniere = derniereFournee(duType);
  const proposition = mode === "copie" && derniere ? String(derniere.titre || "").trim() : (titreDefaut || "");
  const valTitre = titre == null ? proposition : titre;
  // produits déjà fabriqués dans ce type (liste d'aide à l'intitulé)
  const existants = useMemo(() => {
    const m = new Map();
    duType.forEach((b) => { const r = rubriqueDe(b); if (r.sansTitre) return; const e = m.get(r.cle) || { label: r.label, n: 0 }; e.n++; m.set(r.cle, e); });
    // on ne filtre que sur une vraie frappe : l'intitulé prérempli ne doit pas masquer les autres produits du type
    const nq = titre == null ? "" : normNom(titre);
    return [...m.values()].filter((e) => !nq || normNom(e.label).includes(nq)).sort((a, b) => b.n - a.n).slice(0, 6);
  }, [fam, batches, titre]);
  const complet = !!mode && !!fam && !!valTitre.trim() && (mode !== "copie" || !!derniere);
  const apercu = fam ? (mode === "copie" && derniere ? nouvelleDepuis(derniere) : pfBlank(fam)) : null;
  const lot = apercu ? prochainLot(batches, apercu.date) : "";

  const carteDepart = (k, titreC, sous, off) => {
    const on = mode === k;
    return (
      <button type="button" disabled={off} onClick={() => setMode(k)} aria-pressed={on} className="ca-tap" style={{ textAlign: "left", background: "#fff", border: `${on ? 2 : 1}px solid ${on ? C.jam : C.line}`, boxShadow: on ? `0 0 0 3px ${C.jam}22` : "none", borderRadius: 14, padding: on ? "11px 13px" : "12px 14px", cursor: off ? "default" : "pointer", opacity: off ? .5 : 1, display: "flex", gap: 11, alignItems: "flex-start", minWidth: 0, font: "inherit" }}>
        <span style={{ width: 20, height: 20, borderRadius: 10, border: `2px solid ${on ? C.jam : C.soft}`, display: "grid", placeItems: "center", flexShrink: 0, marginTop: 2 }}>{on && <span style={{ width: 10, height: 10, borderRadius: 5, background: C.jam }} />}</span>
        <span style={{ minWidth: 0 }}><span style={{ display: "block", fontSize: 17, color: C.ink, fontWeight: 500 }}>{titreC}</span><span style={{ display: "block", fontSize: 12.5, color: C.soft, marginTop: 3, lineHeight: 1.45, ...NUM }}>{sous}</span></span>
      </button>
    );
  };
  const etiq = (n, t) => <div style={{ fontSize: 13.5, letterSpacing: ".05em", textTransform: "uppercase", color: C.soft, fontWeight: 600, margin: "18px 0 8px" }}>{n} · {t}</div>;
  return (
    <div onClick={onAnnuler} style={{ position: "fixed", inset: 0, zIndex: 130, background: "#16140f99", display: "flex", alignItems: "center", justifyContent: "center", padding: "14px 10px", overflowY: "auto" }}>
      <div role="dialog" aria-modal="true" aria-label="Nouvelle fournée" className="ca-anim" onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 1000, background: C.paper, borderRadius: 22, padding: "20px 22px 0", maxHeight: "min(92vh, 980px)", margin: "auto", overflowY: "auto", boxShadow: "0 24px 60px -20px #000a" }}>
        <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 34, color: C.jam, lineHeight: 1.2 }}>Nouvelle fournée</div>

        {etiq(1, "Départ")}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }}>
          {carteDepart("copie", "À partir de la dernière",
            mode === "copie" && fam && derniere
              ? <>{String(derniere.titre || "").trim()}, <b>{frDate(derniere.date).slice(0, 5)}</b> : recette, prix, formats, emballages copiés. Pas le lot, ni le stock, ni les poids.</>
              : "Recette, prix, formats, emballages copiés. Pas le lot, ni le stock, ni les poids.",
            !!fam && !derniere)}
          {carteDepart("vide", "Fournée vide", "Recette type de la famille choisie.")}
        </div>

        {etiq(2, "Type de produit")}
        {!fam && <div style={{ fontSize: 12.5, color: C.soft, margin: "-4px 0 8px" }}>{"Choisir d'abord le type de produit"}</div>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(118px, 1fr))", gap: 10 }}>
          {TYPES_NOUVELLE.filter((k, i) => i < 6 || plusTypes || fam === k).map((k) => {
            const fm = famOf(k), on = fam === k;
            return (
              <button key={k} type="button" onClick={() => { setFam(k); if (mode === "copie" && !derniereFournee((batches || []).filter((b) => (b.famille || "pissaladiere") === k))) setMode(null); setTitre(null); }} aria-pressed={on} className="ca-tap" style={{ background: on ? "#fff" : C.paper, border: `${on ? 2 : 1}px solid ${on ? C.jam : C.line}`, boxShadow: on ? `0 0 0 3px ${C.jam}22` : "none", borderRadius: 14, padding: "10px 6px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, cursor: "pointer", minWidth: 0, font: "inherit" }}>
                <span style={{ width: 64, height: 64, borderRadius: 12, background: "#fff", display: "grid", placeItems: "center" }}><Illu k={fm.illu} col={COUL_PAR_ILLU[fm.illu] || fm.col} s={46} /></span>
                <span style={{ minHeight: 38, fontSize: 14, lineHeight: "19px", color: C.ink, fontWeight: 500, display: "flex", alignItems: "flex-start", textAlign: "center", flexDirection: "column", alignItems: "center" }}>{NOM_TYPE[k]}{k === "grande_fournee" && <span style={{ fontSize: 12.5, color: C.soft, lineHeight: "14px" }}>(grande fournée)</span>}</span>
              </button>
            );
          })}
        </div>
        {!plusTypes && TYPES_NOUVELLE.some((k, i) => i >= 6 && k !== fam) && (
          <button type="button" onClick={() => setPlusTypes(true)} className="ca-tap" style={{ marginTop: 8, background: "transparent", border: "none", color: C.jam, fontWeight: 600, fontSize: 14, cursor: "pointer", padding: "6px 0", textDecoration: "underline" }}>Autres types</button>
        )}

        {etiq(3, "Intitulé")}
        <input value={valTitre} onChange={(e) => setTitre(e.target.value)} placeholder="Nom du produit fabriqué" aria-label="Intitulé de la fournée" style={{ ...inp(), fontSize: 17, padding: "13px 14px", borderRadius: 12 }} />
        {fam && existants.length > 0 && (
          <div style={{ marginTop: 6, background: "#fff", border: `1px solid ${C.line}`, borderRadius: 12, overflow: "hidden" }}>
            {existants.map((e, i) => (
              <button key={e.label} type="button" onClick={() => setTitre(e.label)} className="ca-tap" style={{ width: "100%", textAlign: "left", background: normNom(valTitre) === normNom(e.label) ? "#f6efdd" : "transparent", border: "none", borderTop: i ? `1px solid ${C.line}` : "none", padding: "10px 14px", fontSize: 15, color: C.ink, cursor: "pointer", font: "inherit", ...NUM }}>
                {e.label} <span style={{ fontSize: 12.5, color: C.soft }}>· <b>{e.n}</b> fournée{e.n > 1 ? "s" : ""}</span>
              </button>
            ))}
          </div>
        )}

        {apercu && (
          <div style={{ marginTop: 14, background: "#fff", borderRadius: 14, padding: "13px 16px", fontSize: 14, lineHeight: 1.65, color: C.ink, ...NUM }}>
            <div style={{ fontSize: 13.5, letterSpacing: ".05em", textTransform: "uppercase", color: C.soft, fontWeight: 600, marginBottom: 4 }}>Préremplissage proposé</div>
            {resumeRecette(apercu)}
            <br /><b>{frDate(apercu.date)}</b> · {apercu.lieu || "Casa Mama"} · lot proposé <b>{lot}</b> · fiche sanitaire préremplie à son ouverture
          </div>
        )}

        <div style={{ position: "sticky", bottom: 0, background: C.paper, display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 14, padding: "12px 0 calc(14px + env(safe-area-inset-bottom))", borderTop: `1px solid ${C.line}`, flexWrap: "wrap" }}>
          <button type="button" onClick={onAnnuler} className="ca-tap" style={{ background: "#fff", color: C.jam, border: `1.5px solid ${C.jam}`, borderRadius: 12, padding: "12px 22px", fontSize: 15.5, fontWeight: 600, cursor: "pointer" }}>Annuler</button>
          <button type="button" disabled={!complet} onClick={() => onCreer(mode === "copie" ? derniere : null, fam, valTitre.trim())} className="ca-tap" style={{ background: C.jam, color: "#fff", border: "none", borderRadius: 12, padding: "12px 24px", fontSize: 15.5, fontWeight: 600, cursor: complet ? "pointer" : "not-allowed", opacity: complet ? 1 : .4 }}>Créer la fournée</button>
        </div>
      </div>
    </div>
  );
}

function FicheHygiene({ f, change, onClose, profile, batches }) {
  const h = f.hygiene || {};
  const set = (k, v) => change({ hygiene: { ...h, [k]: v } });
  const [etape, setEtape] = useState(0);

  // Pré-remplissage : tout ce que la fournée sait déjà, on ne le redemande pas.
  useEffect(() => {
    if (h.initialise) return;
    // Tout ce que la fournée sait déjà est repris ; le lot est unique (suffixe -NN libre ce jour-là).
    change({ hygiene: hygieneInitiale(f, batches) });
    // volontairement sur la seule bascule "initialise" : on pré-remplit une fois, pas à chaque frappe
  }, [h.initialise]);

  const doublonsLot = fourneesDuLot(batches, h.lot, f.id);
  const ctrl = controlesHygiene(h);
  const remplis = ctrl.filter((c) => c.rempli);
  const nonConformes = remplis.filter((c) => !c.ok);
  const dlc = jourPlus(h.date_fab, h.dlc_jours == null || h.dlc_jours === "" ? HYG.dlcJours : h.dlc_jours);
  const enseigne = (profile && profile.name) || "Comme Avant";

  const champ = (label, aide, contenu) => (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 14.5, fontWeight: 700, color: C.ink, marginBottom: aide ? 2 : 7 }}>{label}</div>
      {aide && <div style={{ fontSize: 12, color: C.soft, marginBottom: 7, lineHeight: 1.4 }}>{aide}</div>}
      {contenu}
    </div>
  );
  const txt = (k, ph, type) => (
    <input value={h[k] == null ? "" : h[k]} placeholder={ph} type={type || "text"}
      inputMode={type === "number" ? "decimal" : undefined}
      onChange={(e) => set(k, e.target.value)}
      style={{ ...inp(), fontSize: 17, padding: "13px 14px" }} />
  );
  // Une heure se saisit d'un geste : le bouton « maintenant » évite de taper 4 chiffres en cuisine.
  const heure = (k) => (
    <div style={{ display: "flex", gap: 8 }}>
      <input type="time" value={h[k] || ""} onChange={(e) => set(k, e.target.value)} style={{ ...inp(), fontSize: 18, padding: "12px 14px", flex: 1 }} />
      <button onClick={() => set(k, new Date().toTimeString().slice(0, 5))} className="ca-tap" style={{ background: "#fff", border: `1.5px solid ${C.jam}`, color: C.jam, borderRadius: 10, padding: "0 15px", fontSize: 13, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>maintenant</button>
    </div>
  );

  const ETAPES = [
    { t: "Le lot", s: "Ce qu'on fabrique, et avec quoi" },
    { t: "La cuisson", s: "Début, fin, température" },
    { t: "Le refroidissement", s: "Le point le plus surveillé" },
    { t: "La conservation", s: "Froid, DLC, nombre de bacs" },
    { t: "Vérification", s: "Relecture et impression" },
  ];

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 120, background: "#16140fdd", display: "flex", alignItems: "center", justifyContent: "center", padding: "14px 10px", overflowY: "auto" }}>
      <div className="ca-anim" onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 520, background: C.paper, borderRadius: 20, padding: "18px 16px 20px", maxHeight: "min(94vh, 900px)", margin: "auto", overflowY: "auto" }}>

        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10, marginBottom: 14 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 23, color: C.jam, lineHeight: 1.15 }}>Contrôle hygiène</div>
            <div style={{ fontSize: 12.5, color: C.soft, marginTop: 2 }}>Étape {Math.min(etape + 1, 5)} sur 5 · {ETAPES[etape].t}</div>
          </div>
          <button onClick={onClose} style={{ background: "transparent", border: "none", color: C.soft, cursor: "pointer", lineHeight: 0, flexShrink: 0 }}><X size={21} /></button>
        </div>

        <div style={{ display: "flex", gap: 4, marginBottom: 18 }}>
          {ETAPES.map((e, i) => (
            <div key={i} style={{ flex: 1, height: 5, borderRadius: 3, background: i <= etape ? C.jam : C.line }} />
          ))}
        </div>

        <div style={{ fontSize: 13, color: C.soft, marginBottom: 16 }}>{ETAPES[etape].s}</div>

        {etape === 0 && (<>
          {champ("Date de fabrication", null, txt("date_fab", "", "date"))}
          {champ("Numéro de lot", "Proposé automatiquement. Ce numéro relie le bac au registre.", txt("lot", "20260919-01"))}
          {doublonsLot.length > 0 && (
            <div style={{ marginTop: -8, marginBottom: 16, background: "#faece5", border: `1px solid ${PF.warn}55`, borderRadius: 11, padding: "10px 12px", fontSize: 12.5, color: C.ink, lineHeight: 1.5 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 7, color: PF.warn, fontWeight: 700 }}><AlertTriangle size={15} style={{ flexShrink: 0 }} /> Ce numéro est déjà utilisé par {doublonsLot.length} autre{doublonsLot.length > 1 ? "s" : ""} fournée{doublonsLot.length > 1 ? "s" : ""}.</span>
              Deux lots identiques rendent la traçabilité impossible.
              <button onClick={() => set("lot", prochainLot(batches, h.date_fab, f.id))} className="ca-tap" style={{ display: "block", marginTop: 8, background: "#fff", border: `1.5px solid ${C.jam}`, color: C.jam, borderRadius: 9, padding: "8px 12px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}>Proposer le prochain numéro libre</button>
            </div>
          )}
          {champ("Produit", null, txt("produit", "Oignons confits"))}
          {champ("Quantité mise en œuvre (kg)", "Reprise de la fournée, modifiable.", txt("qte_kg", "0", "number"))}
          {champ("Origine des oignons", "Nom du producteur ou du fournisseur. C'est ce qui permet de remonter la filière.", txt("origine", "ex. Ferme des Collines, Vence"))}
        </>)}

        {etape === 1 && (<>
          {champ("Heure de début de cuisson", null, heure("h_debut_cuisson"))}
          {champ("Heure de fin de cuisson", null, heure("h_fin_cuisson"))}
          {champ(`Température à cœur (°C)`, `Au thermomètre sonde, au centre de la masse. Minimum ${HYG.cuissonMin} °C.`, txt("temp_cuisson", "65", "number"))}
          {h.h_debut_cuisson && h.h_fin_cuisson && (
            <div style={{ background: "#f7f4ec", borderRadius: 10, padding: "10px 12px", fontSize: 13, color: C.ink }}>
              Temps de cuisson : <b>{fmtDuree(dureeMin(h.h_debut_cuisson, h.h_fin_cuisson))}</b>
            </div>
          )}
        </>)}

        {etape === 2 && (<>
          <div style={{ background: "#faece5", border: `1px solid ${PF.warn}44`, borderRadius: 11, padding: "11px 13px", fontSize: 12.5, color: C.ink, marginBottom: 16, lineHeight: 1.5 }}>
            C&apos;est le point que l&apos;inspection regarde en premier : le produit doit passer de <b>{HYG.cuissonMin} °C à {HYG.refroidCible} °C en moins de {fmtDuree(HYG.refroidMaxMin)}</b>. Étalez en bacs peu profonds, sans couvrir.
          </div>
          <div style={{ fontSize: 13, color: C.soft, marginBottom: 14 }}>Le chrono démarre à la fin de cuisson{h.h_fin_cuisson ? <> : <b style={{ color: C.ink }}>{h.h_fin_cuisson}</b></> : " (à renseigner à l'étape précédente)"}.</div>
          {champ(`Heure où le produit atteint ${HYG.refroidCible} °C`, null, heure("h_refroidi"))}
          {dureeMin(h.h_fin_cuisson, h.h_refroidi) != null && (() => {
            const d = dureeMin(h.h_fin_cuisson, h.h_refroidi), ok = d <= HYG.refroidMaxMin;
            return (
              <div style={{ background: ok ? "#eaf3ec" : "#faece5", border: `1.5px solid ${ok ? C.ok : PF.warn}`, borderRadius: 11, padding: "12px 14px", fontSize: 14, fontWeight: 700, color: ok ? C.ok : PF.warn }}>
                {ok ? <Ok /> : <Warn />} {fmtDuree(d)} — {ok ? "conforme" : `dépassement de ${fmtDuree(d - HYG.refroidMaxMin)}`}
              </div>
            );
          })()}
        </>)}

        {etape === 3 && (<>
          {champ("Température de conservation (°C)", `Relevé du frigo ou de la chambre froide. Maximum +${HYG.conservMax} °C.`, txt("temp_conservation", "3", "number"))}
          {champ("Durée de conservation (jours)", `À consommer avant le ${frDate(dlc)}.`, txt("dlc_jours", String(HYG.dlcJours), "number"))}
          {champ("Nombre de bacs", "Combien de contenants sortent de cette production.", txt("nb_bacs", "2", "number"))}
          {champ("Qui a fait la production", null, txt("responsable", "Prénom"))}
        </>)}

        {etape === 4 && (<>
          {ctrl.map((c) => (
            <div key={c.cle} style={{ display: "flex", alignItems: "center", gap: 11, padding: "11px 0", borderBottom: `1px solid ${C.line}` }}>
              <span style={{ width: 26, height: 26, borderRadius: 8, flexShrink: 0, display: "grid", placeItems: "center", background: !c.rempli ? C.line : c.ok ? C.ok : PF.warn, color: "#fff", fontWeight: 800, fontSize: 14 }}>{!c.rempli ? "?" : c.ok ? <Check size={15} /> : <AlertTriangle size={15} />}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: "block", fontSize: 14, fontWeight: 700, color: C.ink }}>{c.titre}</span>
                <span style={{ display: "block", fontSize: 12, color: C.soft }}>{c.regle}</span>
              </span>
              <b style={{ fontSize: 15, color: !c.rempli ? C.soft : c.ok ? C.ok : PF.warn, flexShrink: 0 }}>{c.valeur}</b>
            </div>
          ))}

          {nonConformes.length > 0 && (
            <div style={{ marginTop: 16 }}>
              {champ("Qu'avez-vous fait ?", "Un point est hors norme. Notez la décision prise — c'est obligatoire, et ça vous protège.", txt("correctif", "ex. lot écarté / remis au froid immédiatement"))}
            </div>
          )}

          <div style={{ background: "#f7f4ec", borderRadius: 11, padding: "12px 14px", fontSize: 13, color: C.ink, margin: "16px 0", lineHeight: 1.55 }}>
            <b>Lot {h.lot || "—"}</b> · {h.produit || "—"}<br />
            Fabriqué le {frDate(h.date_fab)} · à consommer avant le <b>{frDate(dlc)}</b>
          </div>

          <button onClick={() => imprimer(`Etiquette ${h.lot || ""}`, ticketHTML(h, enseigne), 62)} className="ca-tap" style={{ width: "100%", background: C.jam, color: "#fff", border: "none", borderRadius: 13, padding: "15px", fontWeight: 700, fontSize: 15, cursor: "pointer", marginBottom: 9 }}>
            Imprimer l&apos;étiquette du bac
          </button>
          <button onClick={() => imprimer(`Fiche ${h.lot || ""}`, ficheHTML(h, enseigne))} className="ca-tap" style={{ width: "100%", background: "#fff", color: C.jam, border: `1.5px solid ${C.jam}`, borderRadius: 13, padding: "14px", fontWeight: 700, fontSize: 14.5, cursor: "pointer" }}>
            Imprimer la fiche de fabrication
          </button>
          <div style={{ fontSize: 12.5, color: C.soft, marginTop: 12, lineHeight: 1.5 }}>
            Seuils par défaut : arrêté du 21 décembre 2009 et règlement CE 852/2004. Vérifiez-les avec votre guide de bonnes pratiques — c&apos;est lui qui fait foi, pas cette application.
          </div>
        </>)}

        <div style={{ display: "flex", gap: 9, marginTop: 20 }}>
          {etape > 0 && <button onClick={() => setEtape(etape - 1)} className="ca-tap" style={{ flex: "0 0 auto", background: "transparent", border: `1px solid ${C.line}`, color: C.soft, borderRadius: 12, padding: "14px 18px", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>Retour</button>}
          {etape < 4
            ? <button onClick={() => setEtape(etape + 1)} className="ca-tap" style={{ flex: 1, background: C.jam, color: "#fff", border: "none", borderRadius: 12, padding: "14px", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>Continuer</button>
            : <button onClick={onClose} className="ca-tap" style={{ flex: 1, background: C.ok, color: "#fff", border: "none", borderRadius: 12, padding: "14px", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>Terminé</button>}
        </div>
        <div style={{ fontSize: 12.5, color: C.soft, textAlign: "center", marginTop: 10 }}>Tout est enregistré au fur et à mesure.</div>
      </div>
    </div>
  );
}

/* En-tête d'étape de la fiche fournée. AU NIVEAU MODULE : défini à l'intérieur de
   ProProduction, chaque frappe au clavier en recréerait le type et React démonterait
   tout le sous-arbre — le champ en cours de saisie perdrait le focus. */
function PastilleCtrl({ rempli, ok, texte }) {
  if (!rempli) return <span style={{ fontSize: 12, color: C.soft, marginTop: 5, display: "inline-block" }}>à relever</span>;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 5, fontSize: 12.5, fontWeight: 700, borderRadius: 999, padding: "3px 9px", background: ok ? "#3F7A4B1c" : "#a6482a22", color: ok ? C.ok : PF.warn, alignSelf: "flex-start" }}>
      {ok ? <Ok size={12} /> : <Warn size={12} />}{texte}
    </span>
  );
}
/* Section 6 de la fiche fournée : la fiche sanitaire se saisit DANS la page (données dans
   data.hygiene, aucune migration). La fenêtre FicheHygiene reste disponible pour le détail
   (origine, nombre de bacs, responsable). AU NIVEAU MODULE : elle porte des champs de saisie. */
function FicheSanitaire({ f, change, batches, profile, onOuvrir }) {
  const h = f.hygiene || {};
  const cree = !!h.initialise;
  // Aucune écriture à l'ouverture : la fiche (data.hygiene) naît à la première saisie, ou au clic
  // « proposer le n° de lot ». Sans clic, le lot reste vide plutôt que deviné.
  const base = () => (cree ? h : { ...hygieneInitiale(f, batches), lot: "" });
  const set = (k, v) => change({ hygiene: { ...base(), [k]: v } });
  const proposer = () => change({ hygiene: { ...(cree ? h : hygieneInitiale(f, batches)), lot: prochainLot(batches, (cree ? h.date_fab : null) || f.date, f.id) } });
  const enseigne = (profile && profile.name) || "Comme Avant";
  const ctrl = controlesHygiene(h);
  const cu = ctrl[0], re = ctrl[1], co = ctrl[2];
  const dRef = dureeMin(h.h_fin_cuisson, h.h_refroidi);
  const doublons = fourneesDuLot(batches, h.lot, f.id);
  const horsSeuil = ctrl.some((c) => c.rempli && !c.ok);
  const champT = (k, ph) => <input inputMode="decimal" value={h[k] == null ? "" : String(h[k]).replace(".", ",")} placeholder={ph} onChange={(e) => set(k, e.target.value.replace(",", "."))} style={{ ...inp(), padding: "7px 9px", fontSize: 15, fontWeight: 700, maxWidth: 110 }} />;
  const heure = (k, lab) => (
    <label style={{ display: "block", fontSize: 12, color: C.soft }}>{lab}
      <input type="time" value={h[k] || ""} onChange={(e) => set(k, e.target.value)} style={{ ...inp(), padding: "6px 8px", fontSize: 14, fontWeight: 700, marginTop: 2, maxWidth: 130 }} />
    </label>
  );
  return (
    <div>
      <div className="fiche-tuiles">
        <div className="fiche-tuile">
          <span className="k">Lot</span>
          <input value={h.lot || ""} onChange={(e) => set("lot", e.target.value)} placeholder="20261124-01" style={{ ...inp(), padding: "7px 9px", fontSize: 17, fontWeight: 800 }} />
          {!h.lot && <button onClick={proposer} className="ca-tap" style={{ alignSelf: "flex-start", background: "none", border: "none", padding: 0, color: C.jam, fontSize: 12, fontWeight: 700, textDecoration: "underline", cursor: "pointer" }}>{"Utiliser le n° de lot " + prochainLot(batches, f.date, f.id)}</button>}
          <span className="s">{h.date_fab ? `fabriqué le ${frDate(h.date_fab)} · DLC ${frDate(dlcDe(h))}` : ""}</span>
        </div>
        <div className="fiche-tuile">
          <span className="k">Cuisson ≥ {HYG.cuissonMin} °C</span>
          {champT("temp_cuisson", "°C")}
          <PastilleCtrl rempli={cu.rempli} ok={cu.ok} texte={cu.ok ? "conforme" : `hors seuil (${HYG.cuissonMin} °C mini)`} />
        </div>
        <div className="fiche-tuile">
          <span className="k">Refroid. &lt; {HYG.refroidMaxMin / 60} h</span>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{heure("h_fin_cuisson", "fin cuisson")}{heure("h_refroidi", `à ${HYG.refroidCible} °C`)}</div>
          <PastilleCtrl rempli={re.rempli} ok={re.ok} texte={re.ok ? `${fmtDuree(dRef)} · conforme` : `${fmtDuree(dRef)} · dépassement de ${fmtDuree((dRef || 0) - HYG.refroidMaxMin)}`} />
        </div>
        <div className="fiche-tuile">
          <span className="k">Conservation ≤ {HYG.conservMax} °C</span>
          {champT("temp_conservation", "°C")}
          <PastilleCtrl rempli={co.rempli} ok={co.ok} texte={co.ok ? "conforme" : `hors seuil (${HYG.conservMax} °C maxi)`} />
        </div>
      </div>
      {doublons.length > 0 && (
        <div style={{ marginTop: 10, background: "#faece5", border: `1px solid ${PF.warn}55`, borderRadius: 11, padding: "9px 12px", fontSize: 12.5, color: C.ink, display: "flex", gap: 7, alignItems: "flex-start" }}>
          <Warn size={15} /> <span>Ce n° de lot est déjà utilisé par {doublons.length} autre{doublons.length > 1 ? "s" : ""} fournée{doublons.length > 1 ? "s" : ""} : la traçabilité serait impossible.{" "}
            <button onClick={() => set("lot", prochainLot(batches, h.date_fab, f.id))} className="ca-tap" style={{ background: "#fff", border: `1.5px solid ${C.jam}`, color: C.jam, borderRadius: 8, padding: "3px 9px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Prendre {prochainLot(batches, h.date_fab, f.id)}</button></span>
        </div>
      )}
      {horsSeuil && (
        <div style={{ marginTop: 10 }}>
          <Lbl>Action corrective — obligatoire quand un point sort des seuils</Lbl>
          <input value={h.correctif || ""} onChange={(e) => set("correctif", e.target.value)} placeholder="ex. lot écarté / remis au froid immédiatement" style={{ ...inp(), marginTop: 3 }} />
        </div>
      )}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12, alignItems: "center" }}>
        <button disabled={!cree} title={cree ? "" : "Saisissez ou proposez un lot d'abord"} onClick={() => imprimer(`Fiche ${h.lot || ""}`, ficheHTML(h, enseigne))} className="ca-tap" style={{ background: "#fff", color: C.jam, border: `1.5px solid ${C.jam}`, borderRadius: 11, padding: "10px 16px", fontSize: 13.5, fontWeight: 700, cursor: "pointer", opacity: cree ? 1 : .5 }}>Imprimer la fiche A4</button>
        <button disabled={!cree} title={cree ? "" : "Saisissez ou proposez un lot d'abord"} onClick={() => imprimer(`Etiquette ${h.lot || ""}`, ticketHTML(h, enseigne), 62)} className="ca-tap" style={{ background: "#fff", color: C.jam, border: `1.5px solid ${C.jam}`, borderRadius: 11, padding: "10px 16px", fontSize: 13.5, fontWeight: 700, cursor: "pointer", opacity: cree ? 1 : .5 }}>Étiquette du bac</button>
        <button onClick={onOuvrir} className="ca-tap" style={{ background: "transparent", border: "none", color: C.soft, fontSize: 12.5, fontWeight: 600, cursor: "pointer", textDecoration: "underline", padding: "6px 4px" }}>ouvrir la fiche complète</button>
      </div>
      <div style={{ fontSize: 12.5, color: C.soft, marginTop: 10, lineHeight: 1.5 }}>Seuils par défaut (arrêté du 21 décembre 2009, règlement CE 852/2004). Le guide de bonnes pratiques de l&apos;atelier et la DDPP font foi, pas cette application.</div>
    </div>
  );
}
function EtapeFournee({ n, titre, sous }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 14 }}>
      <span style={{ width: 30, height: 30, borderRadius: 10, background: PF.navy, color: "#fff", display: "grid", placeItems: "center", fontSize: 15, fontWeight: 800, flexShrink: 0 }}>{n}</span>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: "block", fontFamily: TITRE, fontWeight: 800, fontSize: 20, color: PF.navy, lineHeight: 1.15 }}>{titre}</span>
        {sous && <span style={{ display: "block", fontSize: 12.5, color: C.soft, marginTop: 2 }}>{sous}</span>}
      </span>
    </div>
  );
}
function ProProduction({ pass, products, setProducts, sales, clients, profile, ouvrirId, onOuvert }) {
  const [batches, setBatches] = useState([]);
  const [rendementEstime, setRendementEstime] = useState(64.3);
  const [famille, setFamille] = useState("pissaladiere");
  const [sousProduit, setSousProduit] = useState(null); // rubrique ouverte : null = la liste des produits
  const [blocsProd, setBlocsProd] = useState({});       // blocs dépliés de la vue liste (fermés au départ)
  const [view, setView] = useState("list"); // list (entrée : produits en pictogrammes) | familles (vue d'ensemble) | edit | dash
  const [cur, setCur] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirmValide, setConfirmValide] = useState(null); // lignes du pop-up de validation
  const [annonce, setAnnonce] = useState(null);             // message prêt à envoyer après une fournée validée
  const [annonceCopiee, setAnnonceCopiee] = useState(false);
  const [saved, setSaved] = useState(false);
  const [modifie, setModifie] = useState(false); // saisie pas encore partie vers la base
  const [echecSauvegarde, setEchecSauvegarde] = useState(false);
  const [etab, setEtab] = useState("prep");
  const [hygieneOuverte, setHygieneOuverte] = useState(false);
  const [validEnCours, setValidEnCours] = useState(false); // « Confirmer » pendant les await : bouton figé
  const [validErreur, setValidErreur] = useState(null);    // échecs de la validation, à afficher dans le pop-up
  const [panneauNouvelle, setPanneauNouvelle] = useState(false);
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [cumulFormat, setCumulFormat] = useState("");
  const [selectionManuelle, setSelectionManuelle] = useState(null); // null = pas de selection manuelle (utilise les dates) ; Set d'ids sinon
  const timer = useRef(null);
  // Menu de saut : l'onglet actif suit la section visible (défilement de .pro-content ou de la page).
  useEffect(() => {
    if (view !== "edit") return;
    const onScroll = () => {
      let cur = null;
      ["prep", "cuis", "res", "mo", "pot", "san"].forEach((k) => { const el = document.getElementById("et-" + k); if (el && el.getBoundingClientRect().top < 170) cur = k; });
      if (cur) setEtab(cur);
    };
    document.addEventListener("scroll", onScroll, true);
    return () => document.removeEventListener("scroll", onScroll, true);
  }, [view]);

  const load = async () => {
    if (!supabase || !pass) return;
    setBusy(true);
    try { const { data } = await supabase.rpc("admin_batches", { pass }); if (data) { setBatches(Array.isArray(data.batches) ? data.batches : []); if (data.rendement != null) setRendementEstime(Number(data.rendement) || 64.3); } } catch (e) {}
    setBusy(false);
  };
  useEffect(() => { load(); }, []);
  // Ouverture demandée depuis l'onglet Produits (ligne de lot cliquable) : on attend le chargement.
  useEffect(() => {
    if (!ouvrirId || busy) return;
    const b = batches.find((x) => x.id === ouvrirId);
    if (b) openEdit(b);
    if (b || batches.length > 0) onOuvert && onOuvert();
  }, [ouvrirId, batches, busy]);

  const NUM_KEYS = ["oignon_kg", "temps_h", "temps_min", "part_temps", "taux_local", "transport", "poids_fini_kg", "pissa_poids_plaque", "pissa_nb_plaques", "huile_cl", "sel_g", "poivre_g", "anchois_g", "thym_g", "ail_g", "px_oignon", "px_huile", "px_sel", "px_poivre", "px_anchois", "px_thym", "px_ail"];
  const pfNorm = (f) => {
    const o = { ...f };
    NUM_KEYS.forEach((k) => { if (o[k] === "" || o[k] == null) { if (k === "poids_fini_kg") o[k] = ""; else o[k] = 0; } else o[k] = pfNum(o[k]); });
    o.personnel = (o.personnel || []).map((p) => ({ nom: p.nom || "", taux: p.taux === "" || p.taux == null ? 0 : pfNum(p.taux) }));
    o.pots = (o.pots || []).map((p) => ({ format_g: p.format_g === "" || p.format_g == null ? 0 : pfNum(p.format_g), px_bocal: pfNum(p.px_bocal), px_capuchon: pfNum(p.px_capuchon), px_etiquette: pfNum(p.px_etiquette), nb: p.nb === "" || p.nb == null ? "" : pfNum(p.nb), px_vente: p.px_vente === "" || p.px_vente == null ? "" : pfNum(p.px_vente), coef_vente: p.coef_vente === "" || p.coef_vente == null ? "" : pfNum(p.coef_vente), type: p.type || "pot", pid: p.pid || null, accompagnements: (p.accompagnements || []).map((a) => ({ label: a.label || "", qty: pfNum(a.qty), price: pfNum(a.price), unit: a.unit || "piece" })) }));
    o.extra = (o.extra || []).map((e) => ({ label: e.label || "", qty: pfNum(e.qty), price: pfNum(e.price), unit: e.unit || "piece" }));
    o.frais_extra = (o.frais_extra || []).map((x) => ({ label: x.label || "", montant: pfNum(x.montant) }));
    o.famille = f.famille || "pissaladiere";
    return o;
  };
  // Trouve le produit du catalogue qui correspond à un format de fournée : même nom
  // (une fois réduit à son noyau) et même grammage. Sans cette liaison, la fournée ne
  // pousse ni prix d'achat ni stock — c'est ce qui manquait sur la totalité des fournées.
  const produitPourFormat = (f, formatG) => {
    const estPissa = isPissaFam(f.famille || "pissaladiere");
    const cle = estPissa ? "pissaladiere" : normNom(f.titre || "");
    if (!cle) return null;
    const memeNom = (products || []).filter((p) => {
      const n = normNom(p.name);
      return n === cle || (estPissa && ((p.name || "").toLowerCase().includes("pissalad") || (p.name || "").toLowerCase().includes("oignon")));
    });
    if (!memeNom.length) return null;
    const g = pfNum(formatG);
    if (g > 0) {
      // plusieurs produits au même grammage = ambigu, on ne devine pas
      const exacts = memeNom.filter((p) => Math.abs(grammesUnite(p.unit, estPissa) - g) <= Math.max(2, g * 0.02));
      if (exacts.length === 1) return exacts[0];
      if (exacts.length > 1) return null;
    }
    return memeNom.length === 1 ? memeNom[0] : null;
  };
  const suggestionsLiaison = (f) => {
    const out = [];
    (f.pots || []).forEach((p, i) => {
      if (p.pid) return;
      const prod = produitPourFormat(f, p.format_g);
      if (prod) out.push({ i, pid: prod.id, nom: prod.name, unit: prod.unit, format_g: p.format_g });
    });
    return out;
  };

  // Écrit UN produit : prix d'achat / unité / coef par `admin_patch_product` (liste blanche, ne
  // touche jamais au stock), puis le stock en RELATIF par `admin_adjust_stock` (jamais d'écrasement
  // par une valeur périmée). Renvoie { ok, erreur } : l'échec n'est plus avalé, sinon `stock_applique`
  // mémorisait comme « poussé » un stock qui ne l'avait jamais été.
  const pousserVersStock = async (pid, deltaStock, nouveauCout, extra = {}) => {
    if (!pid || !supabase || !pass) return { ok: false, erreur: "connexion indisponible" };
    const prod = (products || []).find((x) => x.id === pid);
    if (!prod) return { ok: false, erreur: "produit introuvable dans le catalogue visible (masqué ?)" };
    const cost = nouveauCout != null ? Math.round(nouveauCout * 1000) / 1000 : prod.cost;
    // prix de vente FIGE : on ne le remplace que si le produit n'en a pas encore (CLAUDE.md 5.2 / 5.4)
    const price = (Number(prod.price) > 0) ? prod.price : (extra.price != null ? extra.price : prod.price);
    const coef = (Number(cost) > 0 && Number(price) > 0) ? Math.round((Number(price) / Number(cost)) * 100) / 100 : prod.coef;
    const unit = extra.unit != null && extra.unit !== "" ? extra.unit : prod.unit;
    try {
      const r1 = await supabase.rpc("admin_patch_product", { pass, p_id: pid, p_patch: { unit: unit || "", price: Number(price) || 0, cost: Number(cost) || 0, coef: Number(coef) || 0 } });
      if (r1.error) return { ok: false, erreur: r1.error.message || "écriture refusée" };
      const r2 = await supabase.rpc("admin_adjust_stock", { pass, p_id: pid, p_delta: Math.round(deltaStock) });
      if (r2.error) return { ok: false, erreur: r2.error.message || "écriture du stock refusée" };
      const nouveauStock = typeof r2.data === "number" ? r2.data : (Number(prod.stock) || 0) + deltaStock;
      setProducts((list) => list.map((x) => x.id === pid ? { ...prod, stock: nouveauStock, cost, price, coef, unit } : x));
      return { ok: true };
    } catch (e) {
      return { ok: false, erreur: (e && e.message) || "connexion perdue" };
    }
  };

  // Renvoie le snapshot à mémoriser et la liste des échecs. Un produit dont l'écriture a échoué
  // GARDE son ancien `stock_applique` : on pourra réessayer sans double comptage ni trou.
  const validerEtPousserStock = async (f, R) => {
    const dejaApplique = f.stock_applique || {};
    const voulu = {};
    if (isPissaFam(f.famille || "pissaladiere") && f.pissa_plaque_pid && R.nbPlaques > 0) {
      voulu[f.pissa_plaque_pid] = (voulu[f.pissa_plaque_pid] || 0) + R.nbPlaques;
    }
    (f.pots || []).forEach((p, i) => {
      const pl = R.potLines[i];
      if (p.pid && pl && pl.nb > 0) voulu[p.pid] = (voulu[p.pid] || 0) + pl.nb;
    });
    const snapshot = {}, echecs = [];
    const pids = new Set([...Object.keys(dejaApplique), ...Object.keys(voulu)]);
    for (const pid of pids) {
      const avant = dejaApplique[pid] || 0;
      const apres = voulu[pid] || 0;
      const delta = apres - avant;
      let ok = true;
      if (delta !== 0) {
        let cout = null, extra = {};
        if (pid === f.pissa_plaque_pid) { cout = R.coutPlaque; if (R.pxVentePlaque != null) extra.price = R.pxVentePlaque; }
        const idx = (f.pots || []).findIndex((p) => p.pid === pid);
        if (idx >= 0 && R.potLines[idx]) {
          const pl = R.potLines[idx];
          cout = pl.coutUnitaireTotal;
          if (pl.pxVenteEffectif != null) extra.price = pl.pxVenteEffectif;
          if (pl.format_g) extra.unit = `pot ${pfNum(pl.format_g)}g`;
        }
        const res = await pousserVersStock(pid, delta, cout, extra);
        if (!res.ok) { ok = false; const prod = (products || []).find((x) => x.id === pid); echecs.push({ pid, nom: prod ? prod.name : pid, erreur: res.erreur }); }
      }
      const retenu = ok ? apres : avant;
      if (retenu > 0) snapshot[pid] = retenu;
    }
    return { snapshot, echecs };
  };

  // Un enregistrement sans id est un INSERT. Si un second part avant que le premier ait renvoyé
  // son id, on crée DEUX fournées au lieu d'en modifier une — et la suite de la saisie part dans
  // une fiche que l'écran n'affiche pas. Prouvé en base : deux « pain d'épices » identiques nés
  // le 17/09/2026 à 171 µs d'écart, et la fournée fantôme titrée « C » (§8) née 0,6 s — la durée
  // exacte de l'anti-rebond — avant « CARAMEL POT ». On attend donc l'insert en vol.
  const insertEnVol = useRef(null);
  const persist = async (fRaw) => {
    if (!supabase || !pass) return;
    const f = pfNorm(fRaw);
    if (!f.id && insertEnVol.current) {
      try { const id = await insertEnVol.current; if (id) f.id = id; } catch (e) {}
    }
    const envoi = (async () => {
      const { data, error } = await supabase.rpc("admin_save_batch", { pass, p_id: f.id || null, p_data: f, p_date: f.date || null });
      if (error) throw error;
      return data;
    })();
    if (!f.id) insertEnVol.current = envoi;
    try {
      const data = await envoi;
      if (data && !f.id) { setCur((c) => c ? { ...c, id: data } : c); f.id = data; }
      setBatches((list) => { const id = f.id || data; const nf = { ...f, id }; const i = list.findIndex((x) => x.id === id); if (i >= 0) { const cp = [...list]; cp[i] = nf; return cp; } return [nf, ...list]; });
      setEchecSauvegarde(false);
      if (aEnregistrer.current === fRaw) setModifie(false);
      setSaved(true); setTimeout(() => setSaved(false), 1200);
      return true;
    } catch (e) {
      // Un échec avalé en silence, sous un bandeau « enregistrement automatique », fait perdre
      // la saisie sans que personne ne le voie. On le dit à l'écran.
      setEchecSauvegarde(true);
      return false;
    } finally {
      if (insertEnVol.current === envoi) insertEnVol.current = null;
    }
  };
  // L'anti-rebond est posé HORS de l'updater : React peut réinvoquer une fonction de mise à jour,
  // et un clearTimeout/setTimeout qui s'y trouve se rejoue alors avec une valeur périmée.
  const aEnregistrer = useRef(null);
  const change = (patch) => {
    setCur((c) => { const nf = { ...c, ...patch }; aEnregistrer.current = nf; return nf; });
    setModifie(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { if (aEnregistrer.current) persist(aEnregistrer.current); }, 600);
  };
  const ouvrirFicheHygiene = (f) => { openEdit(f); setHygieneOuverte(true); };
  const rechercheLot = <RechercheLot batches={batches} products={products} sales={sales} profile={profile} onOuvrir={ouvrirFicheHygiene} />;
  const openNew = (k) => { setModifie(false); setCur(pfBlank(k || famOf(famille).key)); setEtab("prep"); setView("edit"); };
  const openEdit = (f) => { setModifie(false); setCur(JSON.parse(JSON.stringify(f))); setEtab("prep"); setValidErreur(null); setView("edit"); };
  // src = fournée à copier (voir nouvelleDepuis), sinon fournée vide de la famille courante
  const creerFournee = (src, fam, titre) => {
    setPanneauNouvelle(false);
    const t = (titre || "").trim();
    const f = src ? nouvelleDepuis(src) : pfBlank(fam || famOf(famille).key);
    if (t) f.titre = t;
    setCur(f); setEtab("prep"); setValidErreur(null); setView("edit");
  };
  const modalNouvelle = (famDefaut, titreDefaut) => panneauNouvelle ? <PanneauNouvelle batches={batches} famDefaut={famDefaut} titreDefaut={titreDefaut} onCreer={creerFournee} onAnnuler={() => setPanneauNouvelle(false)} /> : null;
  const del = async (id) => { if (!window.confirm("Supprimer cette fournée ?")) return; try { await supabase.rpc("admin_delete_batch", { pass, p_id: id }); } catch (e) {} setBatches((l) => l.filter((x) => x.id !== id)); setView("list"); };
  const setRendement = async (v) => { setRendementEstime(v); try { await supabase.rpc("admin_set_rendement", { pass, p_val: v }); } catch (e) {} };

  const autresFourneesSelectionnees = (cur && cur.autres_du && cur.autres_au) ? batches.filter((b) => b.id !== cur.id && (b.famille || "pissaladiere") === (cur.famille || "pissaladiere") && b.date && b.date >= cur.autres_du && b.date <= cur.autres_au) : [];
  const poidsAutresFournees = autresFourneesSelectionnees.reduce((s, b) => s + (pfCalc(b, rendementEstime).poidsFini || 0), 0);
  const R = cur ? pfCalc(cur, rendementEstime, poidsAutresFournees) : null;

  // -------- champ numérique --------
  const NF = (l, key, unit, ph, obj, on) => (
    <div style={{ flex: "0 1 100px", minWidth: 80, maxWidth: 140 }}>
      <Lbl>{l}{unit ? <span style={{ color: C.soft, fontWeight: 400 }}> ({unit})</span> : null}</Lbl>
      <input inputMode="decimal" value={obj[key] == null ? "" : String(obj[key]).replace(".", ",")} placeholder={ph || "0"} onChange={(e) => on(key, e.target.value.replace(",", "."))} style={{ ...inp(), marginTop: 3, padding: "7px 9px", fontSize: 15, fontWeight: 700, color: C.ink }} />
    </div>
  );

  // -------- jauge de rendement --------
  const Gauge = ({ pct, tag, big }) => {
    const p = Math.max(0, Math.min(100, pct || 0));
    return (
      <div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span style={{ fontSize: big ? 30 : 22, fontWeight: 800, color: PF.navy }}>{pct ? p.toFixed(0) : "—"}<span style={{ fontSize: 14 }}>%</span></span>
          {tag && <span style={{ fontSize: 12.5, fontWeight: 700, color: "#fff", background: tag === "Mesuré" ? PF.good : PF.ochre, borderRadius: 5, padding: "2px 7px" }}>{tag}</span>}
        </div>
        <div style={{ height: 9, background: "#ebdcb8", borderRadius: 5, overflow: "hidden", marginTop: 6 }}>
          <div style={{ width: p + "%", height: "100%", background: `linear-gradient(90deg, ${PF.ochre}, ${PF.yellow})`, borderRadius: 5, transition: "width .3s" }} />
        </div>
      </div>
    );
  };

  const heroCards = (r, fam) => {
    const sgn = r.margeMoyenne != null && r.margeMoyenne < 0 ? "−" : "+";
    const tuile = { background: "#fff", border: `1px solid ${C.line}`, borderRadius: 14, padding: "13px 15px" };
    const cap = { fontSize: 13.5, textTransform: "uppercase", letterSpacing: ".05em", fontWeight: 700 };
    const h = cur && cur.hygiene ? cur.hygiene : {};
    return (
      <>
        <div style={{ ...tuile, background: C.board, color: "#fff", border: "none" }}>
          <div style={{ ...cap, opacity: .75 }}>Coût de revient</div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 3, fontVariantNumeric: "lining-nums tabular-nums" }}>{eur2(r.coutKg)}<span style={{ fontSize: 14, opacity: .8 }}>/kg</span></div>
          {r.coutMatieresKg != null && r.coutTempsKg != null ? (
            <div style={{ fontSize: 12.5, opacity: .85, marginTop: 3 }}>matières <b>{(Math.round(r.coutMatieresKg * 100) / 100).toLocaleString("fr-FR", { minimumFractionDigits: 2 })}</b> · temps et frais <b>{(Math.round(r.coutTempsKg * 100) / 100).toLocaleString("fr-FR", { minimumFractionDigits: 2 })}</b></div>
          ) : null}
          <div style={{ fontSize: 12.5, opacity: .7, marginTop: 2 }}>coût total fournée {eur2(r.revientHE)}</div>
        </div>
        <div style={{ ...tuile, background: r.margeMoyenne >= 0 ? "#fff" : "#faece5" }}>
          <div style={{ ...cap, color: C.soft }}>Marge / unité</div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 3, color: r.margeMoyenne >= 0 ? PF.good : PF.warn, fontVariantNumeric: "lining-nums tabular-nums" }}>{r.margeMoyenne != null ? sgn + " " + eur2(Math.abs(r.margeMoyenne)) : "—"}</div>
          <div style={{ fontSize: 12.5, color: C.soft, marginTop: 3 }}>vendu <b style={{ color: C.ink }}>{eur2(r.prixVenteMoyen)}</b> · coef <b style={{ color: C.ink }}>{r.coefMoyen ? r.coefMoyen.toFixed(1).replace(".", ",") : "—"}</b></div>
          <div style={{ fontSize: 12.5, color: C.soft, marginTop: 2 }}>marge totale {eur2(r.margeTotale)}</div>
        </div>
        <div style={{ ...tuile }}>
          <div style={{ ...cap, color: C.soft, marginBottom: 7 }}>Cette fournée</div>
          <div style={{ fontSize: 13.5, lineHeight: 1.9, color: C.soft }}>
            <div>Lot <b style={{ color: C.ink }}>{h.lot || "—"}</b></div>
            <div>Date <b style={{ color: C.ink }}>{cur && cur.date ? frDate(cur.date) : "—"}</b></div>
            <div>Lieu <span style={{ color: C.ink }}>{(cur && cur.lieu) || "—"}</span></div>
          </div>
        </div>
        <details style={{ ...tuile, padding: "10px 14px" }}>
          <summary style={{ cursor: "pointer", fontSize: 12.5, fontWeight: 700, color: C.soft, listStyle: "none" }}>Autres indicateurs</summary>
          <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
      {fam.key === "pissaladiere" ? (
        <div style={{ ...card(), background: "#fff", margin: 0 }}>
          <div style={{ ...h2, marginBottom: 8 }}>Transformation</div>
          <Gauge pct={r.rendement ? r.rendement * 100 : 0} tag={r.rendement ? (r.isEstimated ? "Estimé" : "Mesuré") : null} big />
          <div style={{ fontSize: 12.5, color: C.soft, marginTop: 7 }}>{r.poidsFini ? `${r.poidsFini.toFixed(2)} kg cuits` : "poids à peser"}</div>
        </div>
      ) : (
        <div style={{ ...card(), background: "#fff", margin: 0 }}>
          <div style={{ ...h2, marginBottom: 8 }}>Transformation</div>
          {(() => {
            const pct = r.rendementGeneric != null ? r.rendementGeneric * 100 : null;
            return (
              <div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                  <span style={{ fontSize: 30, fontWeight: 800, color: PF.navy }}>{pct != null ? pct.toFixed(0) : "—"}<span style={{ fontSize: 14 }}>%</span></span>
                  {pct != null && <span style={{ fontSize: 12.5, fontWeight: 700, color: "#fff", background: PF.good, borderRadius: 5, padding: "2px 7px" }}>Mesuré</span>}
                </div>
                <div style={{ height: 9, background: "#ebdcb8", borderRadius: 5, overflow: "hidden", marginTop: 6 }}>
                  <div style={{ width: Math.max(0, Math.min(100, pct || 0)) + "%", height: "100%", background: `linear-gradient(90deg, ${PF.ochre}, ${PF.yellow})`, borderRadius: 5, transition: "width .3s" }} />
                </div>
              </div>
            );
          })()}
          <div style={{ fontSize: 12.5, color: C.soft, marginTop: 7 }}>{(r.poidsFini && r.poidsBrut) ? `${r.poidsFini.toFixed(2)} kg cuit / ${r.poidsBrut.toFixed(2)} kg cru` : "poids cru (ingrédients) et cuit à renseigner"}</div>
        </div>
      )}
      <div style={{ ...card(), background: "#fff", margin: 0 }}>
        <div style={{ fontSize: 13.5, textTransform: "uppercase", letterSpacing: ".05em", color: C.soft }}>Coût / {fam.unitWord} moyen</div>
        <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4, color: PF.navy }}>{eur3(r.coutPotMoyen)}</div>
        {/* produits finis : les plaques comptent autant que les pots, elles sortent aussi de la fournée */}
        <div style={{ fontSize: 12.5, color: C.soft, marginTop: 3 }}>{r.nbPotsTotal || 0} {fam.unitWord}(s){isPissaFam(fam.key) && r.nbPlaques > 0 ? ` + ${r.nbPlaques} plaque(s)` : ""}</div>
      </div>
      <div style={{ ...card(), background: "#fff", margin: 0 }}>
        <div style={{ fontSize: 13.5, textTransform: "uppercase", letterSpacing: ".05em", color: C.soft }}>Coefficient moyen</div>
        <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4, color: PF.ochre }}>{r.coefMoyen ? "×" + r.coefMoyen.toFixed(2) : "—"}</div>
        <div style={{ fontSize: 12.5, color: C.soft, marginTop: 3 }}>PV moyen {eur2(r.prixVenteMoyen)}</div>
      </div>
          </div>
        </details>
        <button onClick={() => { setValidErreur(null); setConfirmValide({}); }} className="ca-tap" style={{ width: "100%", background: C.jam, color: "#fff", border: "none", borderRadius: 13, padding: "15px", fontWeight: 700, fontSize: 15.5, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Check size={18} /> Valider la fournée</button>
      </>
    );
  };

  // ================= VUE CHOIX DU PRODUIT (vignettes) =================
  // On entrait dans Production directement sur la pissaladière, avec une rangée de pastilles
  // de familles au milieu de la page : les champs oignons/anchois d'une pissaladière et les
  // ingrédients d'un cake se mélangeaient à l'œil. On choisit d'abord le produit, on entre
  // dedans, et on retrouve ensuite exactement la même fiche quel que soit le produit.
  const estConnueFam = (b) => FAMILLES.some((fm) => fm.key === (b.famille || "pissaladiere"));
  if (view === "familles") {
    const statsFam = (key) => {
      const arr = batches.filter((b) => (b.famille || "pissaladiere") === key);
      const comptees = arr.filter(fourneeComptee);
      let revient = 0, fini = 0, finis = 0;
      comptees.forEach((b) => { const r = pfCalc(b, rendementEstime); revient += r.revientHE || 0; fini += r.poidsFini || 0; finis += (r.nbPotsTotal || 0) + (r.nbPlaques || 0); });
      const dates = arr.map((b) => b.date).filter(Boolean).sort();
      // nb de produits réellement fabriqués dans la famille : « Confiture » en compte 10
      const nbProduits = new Set(arr.map((b) => rubriqueDe(b).cle)).size;
      return { n: arr.length, derniere: dates.length ? dates[dates.length - 1] : null, coutKg: fini > 0 ? revient / fini : null, finis, nbProduits };
    };
    const nonClassees = batches.filter((b) => !estConnueFam(b));
    const entrer = (key) => { setFamille(key); setSousProduit(null); setView("list"); };
    return (
      <div className="ca-anim">
        <div style={{ marginBottom: 12 }}>
          <h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 24, margin: 0, color: C.jam }}>Production</h2>
          <div style={{ fontSize: 13, color: C.soft, marginTop: 3 }}>Retrouvez un lot, ou choisissez la rubrique puis le produit fabriqué</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 11, marginBottom: 16 }}>
          <FichesDuJour batches={batches} onOuvrir={openEdit} />
          <div style={{ ...card(), background: C.paper, margin: 0, minWidth: 0 }}>
            <div style={{ fontSize: 18, fontWeight: 500, color: C.ink, marginBottom: 10, display: "flex", alignItems: "center", gap: 7 }}><Plus size={17} /> Nouvelle fournée</div>
            <button onClick={() => setPanneauNouvelle(true)} className="ca-tap" style={{ background: C.jam, color: "#fff", border: "none", borderRadius: 11, padding: "10px 16px", fontSize: 13.5, fontWeight: 700, cursor: "pointer" }}>Choisir départ, type et intitulé</button>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(132px, 1fr))", gap: 8 }}>
          {FAMILLES.map((fm) => {
            const s = statsFam(fm.key);
            return (
              <button key={fm.key} onClick={() => entrer(fm.key)} className="ca-tap"
                style={{ textAlign: "left", background: C.paper, border: `1px solid ${C.line}`, borderRadius: 13, padding: 11, cursor: "pointer", display: "flex", flexDirection: "column", gap: 7, minHeight: 112 }}>
                <span style={{ width: 40, height: 40, borderRadius: 11, background: C.cream, display: "grid", placeItems: "center", flexShrink: 0 }}><Illu k={fm.illu} col={fm.col} s={31} /></span>
                <span style={{ fontSize: 13.5, fontWeight: 700, color: C.ink, lineHeight: 1.2 }}>{fm.label}</span>
                <span style={{ marginTop: "auto", fontSize: 12.5, color: C.soft, lineHeight: 1.45, fontVariantNumeric: "lining-nums tabular-nums" }}>
                  {s.n === 0 ? "aucune fournée" : <>{s.nbProduits} produit{s.nbProduits > 1 ? "s" : ""} · {s.n} fournée{s.n > 1 ? "s" : ""}{s.derniere ? ` · ${new Date(s.derniere).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" })}` : ""}</>}
                  {s.coutKg != null && <span style={{ display: "block", color: PF.navy, fontWeight: 700 }}>{eur2(s.coutKg)}/kg</span>}
                  {s.finis > 0 && <span style={{ display: "block", color: PF.good, fontWeight: 700 }}>{s.finis} produit{s.finis > 1 ? "s" : ""} fini{s.finis > 1 ? "s" : ""}</span>}
                </span>
              </button>
            );
          })}
          {nonClassees.length > 0 && (
            <button onClick={() => entrer("__autres__")} className="ca-tap"
              style={{ textAlign: "left", background: "#faece5", border: `1px solid ${PF.warn}55`, borderRadius: 13, padding: 11, cursor: "pointer", display: "flex", flexDirection: "column", gap: 7, minHeight: 112 }}>
              <span style={{ width: 40, height: 40, borderRadius: 11, background: "#fff", display: "grid", placeItems: "center", flexShrink: 0, color: PF.warn }}><Package size={21} /></span>
              <span style={{ fontSize: 13.5, fontWeight: 700, color: PF.warn, lineHeight: 1.2 }}>Non classées</span>
              <span style={{ marginTop: "auto", fontSize: 12.5, color: C.soft, lineHeight: 1.45 }}>{nonClassees.length} fournée{nonClassees.length > 1 ? "s" : ""} à reclasser</span>
            </button>
          )}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
          <button onClick={() => setView("dash")} className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.line}`, color: C.jam, borderRadius: 10, padding: "10px 14px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><BarChart3 size={15} /> Analyse</button>
          <button onClick={() => openNew()} className="ca-tap" style={{ background: C.jam, color: "#fff", border: "none", borderRadius: 10, padding: "10px 14px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><Plus size={15} /> Fournée « {famOf(famille).label} »</button>
        </div>
        <div style={{ fontSize: 12.5, color: C.soft, marginTop: 8 }}>{busy ? "Chargement…" : "Touchez une rubrique pour voir ses produits fabriqués."}</div>
        <div style={{ marginTop: 16 }}>{rechercheLot}</div>
        {modalNouvelle(null, "")}
      </div>
    );
  }

  // ================= VUE LISTE =================
  if (view === "list") {
    // fournées dont la clé de famille n'existe plus (ex. « pissaladiere_volume ») : sans cet onglet
    // elles restaient invisibles et impossibles à rouvrir dans l'app
    const estConnue = (b) => FAMILLES.some((fm) => fm.key === (b.famille || "pissaladiere"));
    const nbNonClassees = batches.filter((b) => !estConnue(b)).length;
    // L'onglet regroupe plusieurs familles (Caramels = pot + bonbon ; Autres = biscuit, pain d'épices, kit
    // farine, non classées) : le filtre se fait sur l'onglet, la famille choisie reste une vraie famille.
    const onglet = ongletDe(famille);
    const famBatches = batches.filter((b) => ongletDe(b.famille || "pissaladiere").key === onglet.key);
    const famLabel = onglet.label;

    // ---- RUBRIQUES : un groupe = UN produit fabriqué, pas une famille (CLAUDE.md §5.9) ----
    const gmap = new Map();
    famBatches.forEach((b) => {
      const rb = rubriqueDe(b);
      if (!gmap.has(rb.cle)) gmap.set(rb.cle, { cle: rb.cle, sansTitre: rb.sansTitre, labels: {}, batches: [] });
      const g = gmap.get(rb.cle);
      g.batches.push(b);
      g.labels[rb.label] = (g.labels[rb.label] || 0) + 1;
    });
    const groupes = [...gmap.values()].map((g) => {
      // l'orthographe la plus fréquente représente le groupe (« CONFITURE DE MELON » / « confiture de melon »)
      const label = Object.keys(g.labels).sort((a, b) => (g.labels[b] - g.labels[a]) || (b.length - a.length))[0] || "—";
      const utiliseOignon = g.batches.some((b) => pfNum(b.oignon_kg) > 0);
      const dates = g.batches.map((b) => b.date).filter(Boolean).sort();
      let finis = 0, revient = 0, fini = 0, comptees = 0;
      g.batches.forEach((b) => {
        if (!fourneeComptee(b)) return;
        comptees++;
        const r = pfCalc(b, rendementEstime);
        finis += (r.nbPotsTotal || 0) + (r.nbPlaques || 0);
        revient += r.revientHE || 0;
        fini += r.poidsFini || 0;
      });
      // conditionnement réel : celui du produit du catalogue si le format y est relié, sinon le grammage saisi
      const units = [...new Set(g.batches.flatMap((b) => (b.pots || []).map((p) => p.pid)).filter(Boolean)
        .map((pid) => { const pr = (products || []).find((x) => x.id === pid); return pr && pr.unit; }).filter(Boolean))];
      const grammes = [...new Set(g.batches.flatMap((b) => (b.pots || []).map((p) => pfNum(p.format_g))).filter((x) => x > 0))].sort((a, b) => a - b);
      const cond = units.length ? units.join(" · ") : (grammes.length ? grammes.map((x) => pfNum(x) + " g").join(" · ") : "");
      return { ...g, label, utiliseOignon, derniere: dates.length ? dates[dates.length - 1] : null, finis, comptees, fini, coutKg: fini > 0 ? revient / fini : null, cond };
    }).sort((a, b) => String(b.derniere || "").localeCompare(String(a.derniere || "")));
    const groupe = groupes.find((g) => g.cle === sousProduit) || null;

    // En-tête commun aux deux niveaux. Les pastilles de familles tiennent sur UNE ligne qui défile :
    // enroulées, elles prenaient trois lignes sur un téléphone et repoussaient le tableau hors écran.
    const barreFamilles = (
      <div role="tablist" style={{ display: "flex", gap: 4, marginBottom: 12, flexWrap: "nowrap", overflowX: "auto", padding: 6, background: "#e9dfc8", borderRadius: 16, width: "100%", maxWidth: "100%", boxSizing: "border-box" }}>
        {ONGLETS.map((o) => { const on = onglet.key === o.key; return (
          <button key={o.key} role="tab" aria-selected={on} onClick={(e) => { setFamille(o.fams[0]); setSousProduit(null); try { e.currentTarget.scrollIntoView({ inline: "center", block: "nearest" }); } catch (x) {} }} className="ca-tap" style={{ flex: "1 0 auto", border: "none", background: on ? C.jam : "transparent", color: on ? "#fff" : C.soft, borderRadius: 12, padding: "11px 14px", fontSize: 14.5, fontWeight: on ? 600 : 500, cursor: "pointer", whiteSpace: "nowrap" }}>{o.label}{o.key === "autres" && nbNonClassees > 0 ? <span title={`${nbNonClassees} fournée(s) non classée(s)`} style={{ marginLeft: 6, background: PF.warn, color: "#fff", borderRadius: 999, padding: "1px 7px", fontSize: 12.5, fontWeight: 700 }}>{nbNonClassees}</span> : null}</button>
        ); })}
      </div>
    );
    const enTete = (titre, soustitre, retour) => (
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <button onClick={retour.on} title={retour.titre} className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 9, width: 36, height: 36, cursor: "pointer", display: "grid", placeItems: "center", color: C.jam, flexShrink: 0 }}><ChevronLeft size={18} /></button>
          <div style={{ minWidth: 0 }}>
            <h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 24, margin: 0, color: C.jam }}>{titre}</h2>
            <div style={{ fontSize: 13, color: C.soft, marginTop: 3 }}>{soustitre}</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => setView("dash")} className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.line}`, color: C.jam, borderRadius: 10, padding: "10px 14px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><BarChart3 size={15} /> Analyse</button>
          <button onClick={() => setPanneauNouvelle(true)} className="ca-tap" style={{ background: C.jam, color: "#fff", border: "none", borderRadius: 10, padding: "10px 14px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><Plus size={15} /> Fournée</button>
        </div>
      </div>
    );

    // ============ NIVEAU 1 : les produits de la rubrique ============
    // Avant, les 23 fournées de confiture (10 produits différents) et le cake tombé dans la famille
    // pissaladière arrivaient dans un seul tableau : une colonne OIGNON à côté d'un cake, et des
    // chiffres qui ne parlaient pas du même produit d'une ligne à l'autre.
    if (!groupe) {
      // ---- 4 tuiles de suivi, visibles dès l'entrée (même gabarit) : tout est déjà calculé ailleurs ----
      const auj = new Date().toISOString().slice(0, 10);
      const tx = tauxTransfoDe(batches, rendementEstime);
      const so = stockOignonsCuitsDe(batches, sales, products, rendementEstime);
      const duJour = batches.filter((b) => b.date === auj);
      let jCru = 0, jCuit = 0;
      duJour.forEach((b) => { if (!(pfNum(b.oignon_kg) > 0)) return; const r = pfCalc(b, rendementEstime); jCru += r.oignonTotalRondes || pfNum(b.oignon_kg); jCuit += r.poidsFini || 0; });
      const fichesCtl = batches.map((b) => ({ b, st: statutFiche(b) }));
      const aCompleter = fichesCtl.filter((x) => x.st.cle === "todo" || x.st.cle === "ko")
        .sort((a, b) => String((b.b.hygiene || {}).date_fab || b.b.date || "").localeCompare(String((a.b.hygiene || {}).date_fab || a.b.date || "")));
      const concernee = aCompleter[0] || null;
      const nbKo = fichesCtl.filter((x) => x.st.cle === "ko").length;
      const ouvertes = fichesCtl.filter((x) => x.st.cle !== "absente").length;
      const remplis = concernee ? controlesHygiene(concernee.b.hygiene || {}).filter((c) => c.rempli).length : 0;
      const nbNonCl = famBatches.filter((b) => !estConnue(b)).length;
      return (
        <div className="ca-anim">
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
            <div style={{ minWidth: 0 }}>
              <h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 30, margin: 0, color: C.jam, lineHeight: 1.2 }}>Production</h2>
              <div style={{ fontSize: 14, color: C.soft, marginTop: 3 }}>Touchez un produit pour sa fiche recette, ou créez une nouvelle fournée.</div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button onClick={() => setView("familles")} title="Changer de rubrique" className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.line}`, color: C.jam, borderRadius: 10, padding: "10px 14px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><Package size={15} /> Vue d&apos;ensemble</button>
              <button onClick={() => setView("dash")} className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.line}`, color: C.jam, borderRadius: 10, padding: "10px 14px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><BarChart3 size={15} /> Analyse</button>
            </div>
          </div>
          {barreFamilles}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10, marginBottom: 14 }}>
            <TuileSuivi libelle="Taux de transformation" couleur={PF.good}
              valeur={tx.taux != null ? `${fmtKg(tx.taux, 0)} %` : `${fmtKg(rendementEstime, 0)} %`} pct={tx.taux != null ? tx.taux : rendementEstime}
              detail={tx.taux != null ? <><b>{fmtKg(tx.cru)}</b> kg crus → <b>{fmtKg(tx.cuit)}</b> kg cuits</> : "estimé : aucun poids cuit pesé"} />
            <TuileSuivi libelle="Stock d'oignons cuits" couleur={PF.navy}
              valeur={`${fmtKg(so.stock)} kg`} pct={so.produits > 0 ? (so.stock / so.produits) * 100 : 0}
              detail={<>produit <b>{fmtKg(so.produits)}</b> · conso. <b>{fmtKg(so.consommes)}</b> kg</>} />
            <TuileSuivi libelle="Cumul des fournées du jour" couleur={PF.good}
              valeur={`${duJour.length} fournée${duJour.length > 1 ? "s" : ""}`} pct={jCru > 0 ? (jCuit / jCru) * 100 : 0}
              detail={duJour.length === 0 ? "aucune fournée aujourd'hui" : (jCru > 0 ? <><b>{fmtKg(jCru)}</b> kg crus · <b>{fmtKg(jCuit)}</b> kg cuits</> : "sans oignons")} />
            <TuileSuivi libelle="Fiches de contrôle" couleur={C.caramel}
              onClick={concernee ? () => ouvrirFicheHygiene(concernee.b) : undefined}
              valeur={aCompleter.length > 0 ? `${aCompleter.length} à compléter` : (ouvertes > 0 ? "à jour" : "aucune")} pct={concernee ? (remplis / 3) * 100 : (ouvertes > 0 ? 100 : 0)}
              detail={concernee ? <><b>{remplis}</b> sur <b>3</b> · lot <b>{concernee.st.lot || "—"}</b>{nbKo > 0 ? ` · ${nbKo} non conforme${nbKo > 1 ? "s" : ""}` : ""}</> : (ouvertes > 0 ? "toutes les fiches ouvertes sont complètes" : "aucune fiche sanitaire ouverte")} />
          </div>
          {nbNonCl > 0 && (
            <div style={{ ...card(), background: "#faece5", borderColor: PF.warn + "55", fontSize: 12.5, color: C.ink, lineHeight: 1.5 }}>
              {nbNonCl} fournée{nbNonCl > 1 ? "s" : ""} non classée{nbNonCl > 1 ? "s" : ""} (famille qui n&apos;existe plus dans l&apos;app). Elles sont conservées telles quelles et n&apos;entrent dans aucune statistique. Ouvrez-en une et choisissez sa famille pour la reclasser.
            </div>
          )}
          <style>{`.tuile-prod:hover,.tuile-prod:focus-visible,.tuile-prod:active{background:#fff !important;border-color:#7A2B33 !important;outline:none}`}</style>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 10, marginBottom: 14 }}>
            {groupes.map((g) => <TuileProduit key={g.cle} g={g} fam={famOf((g.batches[0] && g.batches[0].famille) || famille)} onClick={() => setSousProduit(g.cle)} />)}
            <TuileNouvelle onClick={() => setPanneauNouvelle(true)} />
          </div>
          {groupes.length === 0 && (
            <div style={{ ...card(), fontSize: 13, color: C.soft }}>{busy ? "Chargement…" : `Aucune fournée « ${famLabel} ». Créez la première avec la tuile « Nouvelle fournée ».`}</div>
          )}

          <BlocPliant ouvert={!!blocsProd.rdt} onToggle={() => setBlocsProd((b) => ({ ...b, rdt: !b.rdt }))} titre="Taux de transformation estimé" resume={`${rendementEstime} % — utilisé tant que le poids cuit n'est pas pesé`}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input inputMode="decimal" value={rendementEstime} onChange={(e) => setRendement(pfNum(e.target.value))} style={{ ...inp(), width: 90, textAlign: "center" }} />
              <span style={{ fontWeight: 700, color: PF.navy }}>%</span>
            </div>
          </BlocPliant>
          {groupes.length > 0 && (
            <BlocPliant ouvert={!!blocsProd.tableau} onToggle={() => setBlocsProd((b) => ({ ...b, tableau: !b.tableau }))} titre="Détail des produits fabriqués" resume={`${groupes.length} produit${groupes.length > 1 ? "s" : ""} · ${famBatches.length} fournée${famBatches.length > 1 ? "s" : ""} — coûts, poids, produits finis`}>
              <div style={{ border: `1px solid ${C.line}`, borderRadius: 12, overflow: "hidden", background: C.paper, width: "100%", maxWidth: "100%" }}>
                <div style={{ overflowX: "auto", width: "100%", maxWidth: "100%" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 560 }}>
                    <thead><tr>
                      {["Produit fabriqué", "Fournées", "Dernière", "Poids fini", "Coût/kg", "Produits finis"].map((t, i) => (
                        <th key={i} style={{ padding: "9px 8px", textAlign: i > 0 ? "right" : "left", fontSize: 13, textTransform: "uppercase", letterSpacing: ".06em", color: C.soft, fontWeight: 700, borderBottom: `2px solid ${C.line}`, whiteSpace: "nowrap" }}>{t}</th>
                      ))}
                    </tr></thead>
                    <tbody>
                      {groupes.map((g, i) => (
                        <tr key={g.cle} onClick={() => setSousProduit(g.cle)} className="ca-tap" style={{ cursor: "pointer", background: i % 2 ? "#ffffff66" : "transparent", borderBottom: `1px solid ${C.line}` }}>
                          <td style={{ padding: "11px 8px", maxWidth: 240 }}>
                            <div style={{ fontWeight: 700, color: C.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{g.sansTitre ? `${g.label} · sans titre` : g.label}</div>
                            {g.cond && <div style={{ fontSize: 12, color: C.soft, marginTop: 2 }}>unité : {g.cond}</div>}
                          </td>
                          <td style={{ padding: "11px 8px", textAlign: "right", ...NUM }}>{g.batches.length}</td>
                          <td style={{ padding: "11px 8px", textAlign: "right", whiteSpace: "nowrap", ...NUM }}>{g.derniere ? new Date(g.derniere).toLocaleDateString("fr-FR") : <span style={{ color: "#C9C0AE" }}>—</span>}</td>
                          <td style={{ padding: "11px 8px", textAlign: "right", whiteSpace: "nowrap", ...NUM }}>{g.fini > 0 ? g.fini.toFixed(2) + " kg" : <span style={{ color: "#C9C0AE" }}>—</span>}</td>
                          <td style={{ padding: "11px 8px", textAlign: "right", fontWeight: 700, color: PF.navy, whiteSpace: "nowrap", ...NUM }}>{g.coutKg != null ? eur2(g.coutKg) : <span style={{ color: "#C9C0AE", fontWeight: 400 }}>—</span>}</td>
                          <td style={{ padding: "11px 8px", textAlign: "right", fontWeight: 700, color: g.finis > 0 ? PF.good : "#C9C0AE", ...NUM }}>{g.finis > 0 ? g.finis : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div style={{ fontSize: 12.5, color: C.soft, marginTop: 8 }}>Touchez un produit pour voir ses fournées. Les fournées sans titre sont regroupées sous le nom de la rubrique.</div>
            </BlocPliant>
          )}

          {/* Retrouver un lot : en bas de page, avec « Ouvrir la fiche sanitaire » */}
          <div style={{ marginTop: 16 }}>{rechercheLot}</div>
          {modalNouvelle(null, "")}
        </div>
      );
    }
    // ============ NIVEAU 2 : les fournées d'UN produit ============
    // Les colonnes suivent ce que le produit utilise réellement : la colonne OIGNON et le rendement
    // de cuisson ne s'affichent que si la recette porte des oignons (un cake n'en a pas).
    const grpBatches = groupe.batches;
    const avecOignon = groupe.utiliseOignon;
    // « pot » ne vaut que pour les confitures et les pots d'oignons : on ne vend pas un cake au pot.
    // L'unité de compte est donc « unité », et le conditionnement réel est rappelé sous le titre.
    const cols = avecOignon
      ? ["", "Date", "Titre", "Oignon", "Cuit", "Rdt", "Coût/unité", "PV/unité", "Marge/unité", "Coef", "Lot / fiche"]
      : ["Date", "Titre", "Poids fini", "Coût/kg", "Coût/unité", "PV/unité", "Marge/unité", "Coef", "Lot / fiche"];
    // cumul : soit une selection manuelle (cases cochees), soit une plage de dates Du/Au
    const batchesPeriode = avecOignon ? grpBatches.filter((b) => {
      if (selectionManuelle) return selectionManuelle.has(b.id);
      if (!b.date) return false;
      if (dateDebut && b.date < dateDebut) return false;
      if (dateFin && b.date > dateFin) return false;
      return true;
    }) : [];
    let cumulOignon = 0, cumulCuit = 0, cumulRevient = 0, cumulEstime = false;
    batchesPeriode.forEach((b) => {
      const rb = pfCalc(b, rendementEstime);
      cumulOignon += rb.oignonTotalRondes || 0;
      cumulCuit += rb.poidsFini || 0;
      cumulRevient += rb.revientHE || 0;
      if (rb.isEstimated) cumulEstime = true;
    });
    const cumulCoutKg = cumulCuit > 0 ? cumulRevient / cumulCuit : null;
    const cumulNbFormat = (cumulCuit > 0 && pfNum(cumulFormat) > 0) ? Math.floor((cumulCuit * 1000) / pfNum(cumulFormat)) : null;
    const toggleSelection = (id) => setSelectionManuelle((s) => { const n = new Set(s || []); n.has(id) ? n.delete(id) : n.add(id); return n; });
    // stock oignons cuits = produit par toutes les fournées pissaladière - consommé par les ventes de pissaladière
    const { produits: oignonsCuitsProduits, consommes: oignonsCuitsConsommes, stock: stockOignonsCuits } = stockOignonsCuitsDe(batches, sales, products, rendementEstime);
    const fourneesExclues = grpBatches.filter((b) => !fourneeComptee(b)).length;
    const sousTitre = `${grpBatches.length} fournée${grpBatches.length > 1 ? "s" : ""} · ${famLabel}${groupe.cond ? ` · unité : ${groupe.cond}` : ""}`;
    return (
      <div className="ca-anim">
        {enTete(groupe.sansTitre ? `${groupe.label} · sans titre` : groupe.label, sousTitre, { on: () => setSousProduit(null), titre: "Retour aux produits" })}
        {groupes.length > 1 && (
          <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "nowrap", overflowX: "auto", paddingBottom: 2 }}>
            <button onClick={() => setSousProduit(null)} className="ca-tap" style={{ flex: "0 0 auto", border: `1px solid ${C.line}`, background: "#fff", color: C.soft, borderRadius: 999, padding: "8px 12px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>Tous ({groupes.length})</button>
            {groupes.map((g) => (
              <button key={g.cle} onClick={() => setSousProduit(g.cle)} className="ca-tap" style={{ flex: "0 0 auto", border: `1px solid ${g.cle === groupe.cle ? C.jam : C.line}`, background: g.cle === groupe.cle ? C.jam : "#fff", color: g.cle === groupe.cle ? "#fff" : C.ink, borderRadius: 999, padding: "8px 12px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>{g.sansTitre ? `${g.label} · sans titre` : g.label} ({g.batches.length})</button>
            ))}
          </div>
        )}
        {avecOignon && oignonsCuitsProduits > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            <div style={{ flex: "1 1 140px", background: C.jam, color: "#fff", borderRadius: 12, padding: "12px 14px" }}>
              <div style={{ fontSize: 13, opacity: .85, textTransform: "uppercase", letterSpacing: ".07em" }}>Stock oignons cuits</div>
              <div style={{ fontSize: 24, fontWeight: 800, marginTop: 2, fontVariantNumeric: "lining-nums tabular-nums" }}>{stockOignonsCuits.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} kg</div>
            </div>
            <div style={{ flex: "1 1 120px", background: "#f6efdd", borderRadius: 12, padding: "12px 14px" }}>
              <div style={{ fontSize: 13, color: C.soft, textTransform: "uppercase", letterSpacing: ".07em" }}>Produit</div>
              <div style={{ fontSize: 21, fontWeight: 700, color: PF.good, marginTop: 2, fontVariantNumeric: "lining-nums tabular-nums" }}>{oignonsCuitsProduits.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} kg</div>
            </div>
            <div style={{ flex: "1 1 120px", background: "#f6efdd", borderRadius: 12, padding: "12px 14px" }}>
              <div style={{ fontSize: 13, color: C.soft, textTransform: "uppercase", letterSpacing: ".07em" }}>Consommé (ventes)</div>
              <div style={{ fontSize: 21, fontWeight: 700, color: PF.navy, marginTop: 2, fontVariantNumeric: "lining-nums tabular-nums" }}>{oignonsCuitsConsommes.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} kg</div>
            </div>
          </div>
        )}

        {grpBatches.length === 0 ? <div style={{ ...card(), fontSize: 13, color: C.soft }}>Aucune fournée.</div> : (
          <div style={{ border: `1px solid ${C.line}`, borderRadius: 12, overflow: "hidden", background: C.paper }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: avecOignon ? 780 : 700 }}>
                <thead><tr>
                  {cols.map((t, i) => <th key={i} style={{ padding: "9px 8px", textAlign: (avecOignon ? i > 2 : i > 1) && t !== "Lot / fiche" ? "right" : "left", fontSize: 13, textTransform: "uppercase", letterSpacing: ".06em", color: C.soft, fontWeight: 700, borderBottom: `2px solid ${C.line}`, whiteSpace: "nowrap" }}>{t}</th>)}
                </tr></thead>
                <tbody>
                  {grpBatches.map((f, i) => { const r = pfCalc(f, rendementEstime); const checked = selectionManuelle && selectionManuelle.has(f.id); return (
                    <tr key={f.id} onClick={() => selectionManuelle ? toggleSelection(f.id) : openEdit(f)} className="ca-tap" style={{ cursor: "pointer", background: checked ? "#e8f0ec" : (f.estimation ? "#fff7e0" : (i % 2 ? "#ffffff66" : "transparent")), borderBottom: `1px solid ${C.line}` }}>
                      {avecOignon && <td style={{ padding: "10px 8px" }} onClick={(e) => { if (selectionManuelle) e.stopPropagation(); }}>{selectionManuelle && <input type="checkbox" checked={!!checked} onChange={() => toggleSelection(f.id)} style={{ width: 17, height: 17, cursor: "pointer" }} />}</td>}
                      <td style={{ padding: "10px 8px", fontWeight: 600, whiteSpace: "nowrap", fontVariantNumeric: "lining-nums tabular-nums" }}>{f.date ? new Date(f.date).toLocaleDateString("fr-FR") : "—"}</td>
                      <td style={{ padding: "10px 8px", maxWidth: 180 }}>
                        <div style={{ color: f.titre ? C.ink : C.soft, fontWeight: f.titre ? 600 : 400, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {f.titre || "sans titre"}
                          {f.estimation && <span style={{ marginLeft: 6, fontSize: 9, fontWeight: 800, color: "#fff", background: PF.ochre, borderRadius: 5, padding: "1px 5px" }}>EST.</span>}
                          {!f.estimation && !fourneeComptee(f) && <span title="Non comptée dans la consommation matières et le stock d'oignons cuits" style={{ marginLeft: 6, fontSize: 9, fontWeight: 800, color: "#fff", background: PF.warn, borderRadius: 5, padding: "1px 5px" }}>HORS STATS</span>}
                        </div>
                        {/* le lieu n'est pas un nom de produit : affiché tel quel il faisait passer « casa mama » pour une recette */}
                        {!f.titre && f.lieu && <div style={{ fontSize: 12.5, color: C.soft, fontStyle: "italic", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>chez {f.lieu}</div>}
                      </td>
                      {avecOignon && <td style={{ padding: "10px 8px", textAlign: "right", fontVariantNumeric: "lining-nums tabular-nums" }}>{r.oignonTotalRondes ? r.oignonTotalRondes.toLocaleString("fr-FR", { maximumFractionDigits: 2 }) + " kg" : <span style={{ color: "#C9C0AE" }}>—</span>}{(f.rounds_extra || []).length > 0 && <span style={{ marginLeft: 4, fontSize: 9.5, color: C.soft }}>({1 + (f.rounds_extra || []).length} fournées)</span>}</td>}
                      <td style={{ padding: "10px 8px", textAlign: "right", fontVariantNumeric: "lining-nums tabular-nums" }}>{r.poidsFini ? r.poidsFini.toFixed(2) + " kg" : <span style={{ color: "#C9C0AE" }}>—</span>}{r.poidsFini && r.isEstimated ? "*" : ""}</td>
                      {avecOignon && <td style={{ padding: "10px 8px", textAlign: "right", fontWeight: 700, fontVariantNumeric: "lining-nums tabular-nums", color: !r.rendement ? PF.navy : (r.rendement < 0.6 ? PF.warn : (r.rendement < 0.8 ? PF.ochre : PF.good)) }}>{r.rendement ? (r.rendement * 100).toFixed(0) + "%" : "—"}</td>}
                      {!avecOignon && <td style={{ padding: "10px 8px", textAlign: "right", whiteSpace: "nowrap", fontVariantNumeric: "lining-nums tabular-nums" }}>{eur2(r.coutKg)}</td>}
                      <td style={{ padding: "10px 8px", textAlign: "right", whiteSpace: "nowrap", fontVariantNumeric: "lining-nums tabular-nums" }}>{eur2(r.coutPotMoyen)}</td>
                      <td style={{ padding: "10px 8px", textAlign: "right", fontWeight: 700, color: PF.navy, whiteSpace: "nowrap", fontVariantNumeric: "lining-nums tabular-nums" }}>{eur2(r.prixVenteMoyen)}</td>
                      <td style={{ padding: "10px 8px", textAlign: "right", fontWeight: 700, color: r.margeMoyenne >= 0 ? PF.good : PF.warn, whiteSpace: "nowrap", fontVariantNumeric: "lining-nums tabular-nums" }}>{eur2(r.margeMoyenne)}</td>
                      <td style={{ padding: "10px 8px", textAlign: "right", fontWeight: 700, fontVariantNumeric: "lining-nums tabular-nums", color: !r.coefMoyen ? PF.ochre : (r.coefMoyen < 1.5 ? PF.warn : (r.coefMoyen < 2.5 ? PF.ochre : PF.good)) }}>{r.coefMoyen ? "×" + r.coefMoyen.toFixed(2) : "—"}</td>
                      <td style={{ padding: "10px 8px", whiteSpace: "nowrap", fontVariantNumeric: "lining-nums tabular-nums" }}>
                        <PastilleFiche f={f} />
                        {f.hygiene && f.hygiene.lot ? <div style={{ fontSize: 12, color: C.soft, marginTop: 3 }}>{f.hygiene.lot}</div> : null}
                      </td>
                    </tr>
                  ); })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {avecOignon && (
          <BlocPliant ouvert={!!blocsProd.rdt} onToggle={() => setBlocsProd((b) => ({ ...b, rdt: !b.rdt }))} titre="Taux de transformation estimé" resume={`${rendementEstime} % — utilisé tant que le poids cuit n'est pas pesé`}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input inputMode="decimal" value={rendementEstime} onChange={(e) => setRendement(pfNum(e.target.value))} style={{ ...inp(), width: 90, textAlign: "center" }} />
              <span style={{ fontWeight: 700, color: PF.navy }}>%</span>
            </div>
          </BlocPliant>
        )}

        {avecOignon && grpBatches.length > 0 && (
          <BlocPliant ouvert={!!blocsProd.cumul} onToggle={() => setBlocsProd((b) => ({ ...b, cumul: !b.cumul }))} titre="Cumul de plusieurs fournées" resume={batchesPeriode.length ? `${batchesPeriode.length} fournée(s) · ${cumulCuit.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} kg cuit` : "aucune fournée retenue"}>
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
              {selectionManuelle ? (
                <button onClick={() => setSelectionManuelle(null)} className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.line}`, color: C.soft, borderRadius: 9, padding: "6px 11px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}>← Revenir aux dates</button>
              ) : (
                <button onClick={() => setSelectionManuelle(new Set())} className="ca-tap" style={{ background: "#fff", border: `1px solid ${PF.navy}`, color: PF.navy, borderRadius: 9, padding: "6px 11px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}>Sélectionner des fournées à la main</button>
              )}
            </div>
            {selectionManuelle ? (
              <div style={{ fontSize: 12.5, color: C.soft }}>Coche les fournées voulues dans le tableau ci-dessus (colonne de gauche) — {selectionManuelle.size} sélectionnée{selectionManuelle.size > 1 ? "s" : ""}.</div>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-end" }}>
                <div style={{ flex: "1 1 140px", minWidth: 130 }}>
                  <Lbl>Du</Lbl>
                  <input type="date" value={dateDebut} onChange={(e) => setDateDebut(e.target.value)} style={{ ...inp(), marginTop: 4 }} />
                </div>
                <div style={{ flex: "1 1 140px", minWidth: 130 }}>
                  <Lbl>Au</Lbl>
                  <input type="date" value={dateFin} onChange={(e) => setDateFin(e.target.value)} style={{ ...inp(), marginTop: 4 }} />
                </div>
                {(dateDebut || dateFin) && <button onClick={() => { setDateDebut(""); setDateFin(""); }} className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.line}`, color: C.soft, borderRadius: 9, padding: "9px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Réinitialiser</button>}
              </div>
            )}
            {batchesPeriode.length > 0 ? (
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 13, color: C.ink, lineHeight: 1.7 }}>
                  <b>{batchesPeriode.length} fournée{batchesPeriode.length > 1 ? "s" : ""}</b>{selectionManuelle ? " sélectionnée(s)" : ((dateDebut || dateFin) ? ` (${dateDebut ? new Date(dateDebut).toLocaleDateString("fr-FR") : "…"} → ${dateFin ? new Date(dateFin).toLocaleDateString("fr-FR") : "…"})` : " (toutes)")} :
                  <b style={{ color: PF.navy, marginLeft: 6 }}>{cumulOignon.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} kg cru</b> → <b style={{ color: PF.good }}>{cumulCuit.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} kg cuit</b>{cumulEstime ? "*" : ""}
                  {cumulCoutKg != null && <> · coût de revient <b style={{ color: PF.navy }}>{eur2(cumulCoutKg)}/kg</b> (total {eur2(cumulRevient)})</>}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-end", marginTop: 10 }}>
                  <div style={{ flex: "1 1 140px", minWidth: 130 }}>
                    <Lbl>Format à tester (g)</Lbl>
                    <input inputMode="decimal" value={cumulFormat} placeholder="ex. 250" onChange={(e) => setCumulFormat(e.target.value.replace(",", "."))} style={{ ...inp(), marginTop: 4 }} />
                  </div>
                  {cumulNbFormat != null && (
                    <div style={{ fontSize: 13, color: C.ink, paddingBottom: 10 }}>→ <b style={{ color: PF.navy }}>{cumulNbFormat} unité(s)</b> de {pfNum(cumulFormat)} g possibles avec ce cumul</div>
                  )}
                </div>
                {cumulEstime && <div style={{ fontSize: 12, color: C.soft, marginTop: 6, fontStyle: "italic" }}>* au moins une fournée de la période a un poids cuit estimé (non pesé)</div>}
              </div>
            ) : (
              <div style={{ fontSize: 12.5, color: C.soft, marginTop: 10 }}>Aucune fournée {selectionManuelle ? "sélectionnée" : "dans cette période"}.</div>
            )}
          </BlocPliant>
        )}

        <div style={{ fontSize: 12.5, color: C.soft, marginTop: 8 }}>{avecOignon ? "* rendement estimé (poids non pesé). " : ""}Touchez une ligne pour ouvrir la fournée.{fourneesExclues > 0 ? ` ${fourneesExclues} fournée(s) marquée(s) « hors stats » ou « estimation » ne sont pas comptées dans la consommation matières ni dans le stock d'oignons cuits.` : ""}</div>
        <div style={{ marginTop: 16 }}>{rechercheLot}</div>
        {modalNouvelle((grpBatches[0] && grpBatches[0].famille) || null, groupe.sansTitre ? "" : groupe.label)}
      </div>
    );
  }

  // ================= VUE ANALYSE (dashboard) =================
  if (view === "dash") {
    const isPissa = isPissaFam(famille);
    const rows = batches.filter((b) => (b.famille || "pissaladiere") === famille).map((f) => ({ f, r: pfCalc(f, rendementEstime) })).filter((x) => x.r.coutKg != null).reverse();

    // ---- Ce qui est entré : les ingrédients d'une fournée, ramenés en kg / L / pièce ----
    const ingredientsDe = (b) => {
      const out = [];
      PF_ING.forEach((ing) => {
        const q = pfNum(b[ing.qf]);
        if (q > 0) out.push({ label: ing.label, qte: q / ing.div, unite: ing.family === "volume" ? "L" : "kg", px: pfNum(b[ing.pf]) });
      });
      (b.extra || []).forEach((e) => {
        const q = pfNum(e.qty);
        if (!(q > 0) || !e.label) return;
        const u = EXTRA_UNITS[e.unit] || EXTRA_UNITS.piece;
        out.push({ label: String(e.label).trim(), qte: q / u.div, unite: e.unit === "piece" ? "piece" : (["ml", "cl", "L"].includes(e.unit) ? "L" : "kg"), px: pfNum(e.price) });
      });
      return out;
    };
    // on descend d'unité sous le kilo ou le litre : « 4 g » se lit, « 0,004 kg » non
    const qte = (q, u) => {
      const n = (v, d) => v.toLocaleString("fr-FR", { maximumFractionDigits: d });
      if (u === "piece") return `${n(q, 1)} ${q > 1 ? "pièces" : "pièce"}`;
      if (u === "kg") return q < 1 ? `${n(q * 1000, 0)} g` : `${n(q, 1)} kg`;
      return q < 1 ? `${n(q * 100, 1)} cl` : `${n(q, 2)} L`;
    };

    // ---- Cumul de la famille affichée : entrées par matière, sorties en poids fini et en pots ----
    const comptees = batches.filter((b) => (b.famille || "pissaladiere") === famille && fourneeComptee(b));
    const cumul = {};
    let finiTotal = 0, potsTotal = 0, coutTotal = 0;
    comptees.forEach((b) => {
      const r = pfCalc(b, rendementEstime);
      finiTotal += r.poidsFini || 0; potsTotal += r.nbPotsTotal || 0; coutTotal += r.revientHE || 0;
      ingredientsDe(b).forEach((x) => {
        const k = normNom(x.label) + "|" + x.unite;
        if (!cumul[k]) cumul[k] = { label: x.label, unite: x.unite, qte: 0, euros: 0, n: 0 };
        cumul[k].qte += x.qte; cumul[k].euros += x.qte * x.px; cumul[k].n++;
      });
    });
    const matieres = Object.values(cumul).sort((a, b) => b.euros - a.euros);

    // ---- Rythme de vente : unités écoulées par semaine sur 8 semaines glissantes ----
    const depuis = Date.now() - 56 * 86400000;
    const rythme = {};
    (sales || []).forEach((s) => { if (s.ts < depuis) return; (s.items || []).forEach((i) => { const k = i.pid || i.name; rythme[k] = (rythme[k] || 0) + (i.qty || 0); }); });
    Object.keys(rythme).forEach((k) => { rythme[k] = rythme[k] / 8; });

    // ---- Prévisionnel : par recette, ce qu'il reste en rayon et ce qu'il faudrait racheter ----
    const derniereParRecette = {};
    comptees.forEach((b) => {
      const cle = isPissa ? "pissaladiere" : normNom(b.titre || "");
      if (!cle) return;
      if (!derniereParRecette[cle] || String(b.date || "") > String(derniereParRecette[cle].date || "")) derniereParRecette[cle] = b;
    });
    const SEM_CIBLE = 8;   // on vise deux mois de stock : le temps d'une saison de marché
    const prev = Object.values(derniereParRecette).map((b) => {
      const r = pfCalc(b, rendementEstime);
      const nbProduits = r.nbPotsTotal || 0;
      if (!nbProduits) return null;
      // on suit le format le plus produit de cette fournée : c'est lui qui porte la recette
      let meilleur = null;
      (b.pots || []).forEach((p, i) => { const pl = r.potLines[i]; if (pl && pl.nb > 0 && (!meilleur || pl.nb > meilleur.pl.nb)) meilleur = { p, pl }; });
      if (!meilleur) return null;
      const prod = (meilleur.p.pid && (products || []).find((x) => x.id === meilleur.p.pid)) || produitPourFormat(b, meilleur.p.format_g);
      const stock = prod ? Number(prod.stock) || 0 : null;
      const parSem = prod ? (rythme[prod.id] || rythme[prod.name] || 0) : 0;
      const semaines = (stock != null && parSem > 0) ? stock / parSem : null;
      const cible = parSem > 0 ? Math.ceil(parSem * SEM_CIBLE) : nbProduits;
      const aRefaire = Math.max(0, cible - (stock || 0));
      const ratio = aRefaire / nbProduits;   // la recette de la dernière fournée, mise à l'échelle
      return {
        b, r, prod, stock, parSem, semaines, aRefaire, nbProduits,
        titre: b.titre || famOf(famille).label,
        besoins: ingredientsDe(b).map((x) => ({ ...x, qte: x.qte * ratio, cout: x.qte * ratio * x.px })),
      };
    }).filter(Boolean).sort((a, b) => (a.semaines == null ? 99 : a.semaines) - (b.semaines == null ? 99 : b.semaines));
    const urgents = prev.filter((x) => x.aRefaire > 0 && (x.semaines == null || x.semaines < SEM_CIBLE));
    const bar = (title, get, fmt, col) => {
      const vals = rows.map((x) => get(x)).filter((v) => v != null && !isNaN(v));
      const mx = Math.max(1, ...vals);
      return (
        <div style={card()}>
          <div style={{ ...h2 }}>{title}</div>
          {rows.length === 0 ? <div style={{ fontSize: 13, color: C.soft }}>Pas assez de données.</div> : (
            <div style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 130 }}>
              {rows.map((x, i) => { const v = get(x); return (
                <div key={i} title={`${x.f.date} · ${fmt(v)}`} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: "100%", minWidth: 0 }}>
                  <div style={{ fontSize: 8.5, color: C.soft, marginBottom: 2, whiteSpace: "nowrap" }}>{v != null ? fmt(v) : ""}</div>
                  <div style={{ width: "100%", height: `${Math.max(v ? 4 : 1, (v / mx) * 80)}%`, background: col, borderRadius: "4px 4px 0 0" }} />
                  <div style={{ fontSize: 8, color: C.soft, marginTop: 3, whiteSpace: "nowrap" }}>{x.f.date ? new Date(x.f.date).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }) : ""}</div>
                </div>
              ); })}
            </div>
          )}
        </div>
      );
    };
    return (
      <div className="ca-anim">
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
          <button onClick={() => setView("list")} className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 9, width: 36, height: 36, cursor: "pointer", display: "grid", placeItems: "center", color: C.jam }}><ChevronLeft size={18} /></button>
          <div><h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 23, margin: 0, color: C.jam }}>Analyse — {famOf(famille).label}</h2><div style={{ fontSize: 12.5, color: C.soft }}>{rows.length} fournée(s) exploitable(s)</div></div>
        </div>

        {/* CE QU'IL FAUT RACHETER — on part du besoin de production, pas d'un inventaire :
            rythme de vente → autonomie → nb à refaire → quantités, via la recette de la dernière fournée. */}
        {urgents.length > 0 && (
          <div style={{ ...card(), background: "#fff", borderColor: C.jam + "44" }}>
            <div style={{ ...h2, color: C.jam }}>À refaire — et ce qu'il faut acheter</div>
            <div style={{ fontSize: 12.5, color: C.soft, marginTop: -6, marginBottom: 12, lineHeight: 1.5 }}>
              Calculé sur la recette de votre dernière fournée, pour tenir {SEM_CIBLE} semaines au rythme de vente actuel.
            </div>
            {urgents.map((x, i) => (
              <div key={i} style={{ padding: "12px 0", borderTop: i ? `1px solid ${C.line}` : "none" }}>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 15, fontWeight: 700, color: C.ink, textTransform: "capitalize" }}>{x.titre}</span>
                  <span style={{ fontSize: 12.5, color: C.soft }}>
                    {x.stock != null ? <>reste <b style={{ color: C.ink }}>{x.stock}</b></> : "produit non relié"}
                    {x.parSem > 0 && <> · ~{x.parSem.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}/sem · tient <b style={{ color: x.semaines < 2 ? C.jam : x.semaines < 4 ? C.caramel : PF.good }}>{x.semaines < 1 ? "moins d'une semaine" : `~${x.semaines.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} sem.`}</b></>}
                    {x.parSem === 0 && x.stock != null && " · pas encore de ventes"}
                  </span>
                </div>
                <div style={{ marginTop: 8, background: "#f6efdd", borderRadius: 10, padding: "10px 12px" }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: C.ink, marginBottom: 6 }}>
                    Refaire <span style={{ color: C.jam }}>{x.aRefaire} {famOf(famille).unitWord}{x.aRefaire > 1 ? "s" : ""}</span> — il faut :
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                    {x.besoins.filter((b2) => b2.qte > 0).map((b2, k) => (
                      <span key={k} style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 7, padding: "5px 9px", fontSize: 12.5, fontWeight: 700, color: C.ink }}>
                        {b2.label} <span style={{ color: PF.navy }}>{qte(b2.qte, b2.unite)}</span>
                      </span>
                    ))}
                  </div>
                  <div style={{ fontSize: 12.5, color: C.soft, marginTop: 8, fontWeight: 700 }}>
                    Matières ≈ <span style={{ color: PF.navy }}>{eur2(x.besoins.reduce((s, b2) => s + b2.cout, 0))}</span>
                    {x.r.coutPotMoyen != null && <> · coût de revient estimé <span style={{ color: PF.navy }}>{eur2(x.r.coutPotMoyen * x.aRefaire)}</span> pour les {x.aRefaire}</>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CE QUI EST ENTRÉ / CE QUI EST SORTI — cumul lu directement dans les fournées */}
        {matieres.length > 0 && (
          <div style={card()}>
            <div style={{ ...h2 }}>Achats cumulés — {famOf(famille).label}</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: -4, marginBottom: 12 }}>
              <span style={{ background: "#f6efdd", borderRadius: 7, padding: "6px 10px", fontSize: 12.5, fontWeight: 700, color: C.ink }}>{comptees.length} fournée{comptees.length > 1 ? "s" : ""}</span>
              <span style={{ background: "#f6efdd", borderRadius: 7, padding: "6px 10px", fontSize: 12.5, fontWeight: 700, color: C.ink }}>Produit <span style={{ color: PF.navy }}>{finiTotal.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} kg</span></span>
              <span style={{ background: "#f6efdd", borderRadius: 7, padding: "6px 10px", fontSize: 12.5, fontWeight: 700, color: C.ink }}>Soit <span style={{ color: PF.navy }}>{potsTotal} {famOf(famille).unitWord}(s)</span></span>
              <span style={{ background: "#f6efdd", borderRadius: 7, padding: "6px 10px", fontSize: 12.5, fontWeight: 700, color: C.ink }}>Coût total <span style={{ color: PF.navy }}>{eur2(coutTotal)}</span></span>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 380 }}>
                <thead><tr>
                  {["Matière", "Quantité", "Prix moyen", "Dépensé"].map((t, i) => <th key={i} style={{ padding: "8px", textAlign: i ? "right" : "left", fontSize: 13, textTransform: "uppercase", letterSpacing: ".06em", color: C.soft, fontWeight: 700, borderBottom: `2px solid ${C.line}`, whiteSpace: "nowrap" }}>{t}</th>)}
                </tr></thead>
                <tbody>
                  {matieres.map((m, i) => (
                    <tr key={i} style={{ borderBottom: `1px solid ${C.line}`, background: i % 2 ? "#ffffff66" : "transparent" }}>
                      <td style={{ padding: "9px 8px", fontWeight: 600, color: C.ink }}>{m.label}</td>
                      <td style={{ padding: "9px 8px", textAlign: "right", whiteSpace: "nowrap" }}>{qte(m.qte, m.unite)}</td>
                      <td style={{ padding: "9px 8px", textAlign: "right", whiteSpace: "nowrap", color: C.soft }}>{m.qte > 0 && m.euros > 0 ? eur2(m.euros / m.qte) + "/" + m.unite : "—"}</td>
                      <td style={{ padding: "9px 8px", textAlign: "right", fontWeight: 700, color: PF.navy, whiteSpace: "nowrap" }}>{eur2(m.euros)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ fontSize: 12.5, color: C.soft, marginTop: 8 }}>Lu directement dans les recettes de vos fournées — rien à ressaisir.</div>
          </div>
        )}
        {bar("Transformation par fournée — cru → cuit (%)", (x) => isPissa ? (x.r.rendement ? x.r.rendement * 100 : null) : (x.r.rendementGeneric != null ? x.r.rendementGeneric * 100 : null), (v) => v.toFixed(0) + "%", PF.navy)}
        {bar("Coût de revient / kg", (x) => x.r.coutKg, (v) => eur2(v), PF.ochre)}
        {bar("Coefficient multiplicateur moyen", (x) => x.r.coefMoyen, (v) => "×" + v.toFixed(2), PF.good)}
        {bar(`Coût des contenants / ${famOf(famille).unitWord}`, (x) => x.r.nbPotsTotal ? x.r.coutEmballageTotal / x.r.nbPotsTotal : null, (v) => eur3(v), PF.yellow)}
      </div>
    );
  }

  // ================= VUE ÉDITEUR =================
  const f = cur;
  const FAM = famOf(f.famille || "pissaladiere");
  const isPissa = isPissaFam(FAM.key);
  // Une étape = un écran. Avant, Préparation + Cuisson + Résultat étaient empilés dans le
  // seul onglet « Matières » : la fiche se lisait en déroulant la page, et les blocs d'un
  // produit se confondaient avec ceux d'un autre. Les confitures et les cakes n'ont pas
  // d'étape Cuisson (ni feux ni cycles) : on renumérote plutôt que d'afficher une étape
  // vide (CLAUDE.md §5.1 ter).
  const ETAPES = [
    { k: "prep", label: "Recette" },
    ...(isPissa ? [{ k: "cuis", label: "Cuisson" }] : []),
    { k: "res", label: "Résultat" },
    { k: "mo", label: "Temps & frais" },
    { k: "pot", label: "Formats & vente" },
    { k: "san", label: "Fiche sanitaire" },
  ];
  // Changer la famille depuis l'étape Cuisson (pissaladière → confiture) faisait disparaître
  // l'étape affichée : plus aucun panneau ne correspondait et l'écran restait vide.
  const etabOk = ETAPES.some((e) => e.k === etab) ? etab : "prep";
  const numEtape = (k) => ETAPES.findIndex((e) => e.k === k) + 1;
  // Produits finis : ce qui sort réellement de la fournée, tous conditionnements confondus.
  const nbFinisTotal = (R.nbPotsTotal || 0) + (isPissa ? (R.nbPlaques || 0) : 0);
  // Lignes du pop-up de validation, recalculées à chaque rendu : relier un format depuis le pop-up
  // les met à jour sans le fermer. On n'annonce que ce qui va RÉELLEMENT bouger (idempotence stock_applique).
  const construireLignes = () => {
    const deja = cur.stock_applique || {};
    const lignes = [];
    if (isPissaFam(cur.famille || "pissaladiere") && cur.pissa_plaque_pid && R.nbPlaques > 0) {
      const prod = (products || []).find((x) => x.id === cur.pissa_plaque_pid);
      lignes.push({ pid: cur.pissa_plaque_pid, nom: prod?.name || "Plaque", unit: prod?.unit || "plaque", nb: R.nbPlaques, dejaApplique: deja[cur.pissa_plaque_pid] || 0, cout: R.coutPlaque, prix: R.pxVentePlaque, prixFige: Number(prod?.price) > 0, stockAvant: Number(prod?.stock) || 0 });
    }
    (cur.pots || []).forEach((p, i) => {
      const pl = R.potLines[i]; if (!p.pid || !pl || !(pl.nb > 0)) return;
      const prod = (products || []).find((x) => x.id === p.pid);
      lignes.push({ pid: p.pid, nom: prod?.name || "Pot", unit: pl.format_g ? `pot ${pfNum(pl.format_g)}g` : (prod?.unit || "pot"), nb: pl.nb, dejaApplique: deja[p.pid] || 0, cout: pl.coutUnitaireTotal, prix: pl.pxVenteEffectif, prixFige: Number(prod?.price) > 0, stockAvant: Number(prod?.stock) || 0 });
    });
    return lignes;
  };
  const lignesV = confirmValide ? construireLignes() : [];
  const suggLiaison = confirmValide ? suggestionsLiaison(cur) : [];
  const lotDoublons = confirmValide && cur.hygiene && cur.hygiene.lot ? fourneesDuLot(batches, cur.hygiene.lot, cur.id) : [];
  const creerLot = () => {
    const h = cur.hygiene;
    if (!h || !h.initialise) change({ hygiene: hygieneInitiale(cur, batches) });
    else change({ hygiene: { ...h, lot: prochainLot(batches, h.date_fab || cur.date, cur.id) } });
  };
  const relierFormat = (sg) => change({ pots: (cur.pots || []).map((p, i) => i === sg.i ? { ...p, pid: sg.pid } : p) });
  return (
    <div className="ca-anim">
      {(() => {
        const prodLie = (products || []).find((x) => x.id === ((f.pots || []).find((q) => q.pid) || {}).pid) || (products || []).find((x) => x.id === f.pissa_plaque_pid);
        const pIllu = prodLie || { name: f.titre || FAM.label, illu: "", col: "" };
        const kIllu = illuDe(pIllu) || (isPissa ? "pissa" : "");
        const etat = echecSauvegarde ? { t: "non enregistré — vérifiez la connexion", bg: "#a6482a22", fg: PF.warn } : modifie ? { t: "enregistrement automatique…", bg: "#8C806822", fg: C.soft } : f.id ? { t: "enregistré", bg: "#d7ebdb", fg: "#2f6b3c" } : { t: "enregistrement automatique", bg: "#8C806822", fg: C.soft };
        return (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", fontSize: 13, color: C.soft, marginBottom: 8 }}>
              <button onClick={() => setView("list")} title="Retour à la liste" className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 9, width: 32, height: 32, cursor: "pointer", display: "grid", placeItems: "center", color: C.jam, flexShrink: 0, marginRight: 4 }}><ChevronLeft size={17} /></button>
              <button onClick={() => setView("list")} style={{ background: "none", border: "none", padding: 0, color: C.soft, fontSize: 13, cursor: "pointer" }}>Production</button>
              <span>›</span>
              <span>{f.titre || FAM.label}</span>
              <span>›</span>
              <b style={{ color: C.jam }}>Fournée du {frDate(f.date)}</b>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
              <div style={{ width: 64, height: 64, borderRadius: 18, background: "#fff", border: `1px solid ${C.line}`, display: "grid", placeItems: "center", flexShrink: 0 }}>
                {kIllu ? <Illu k={kIllu} col={couleurDe(pIllu)} s={46} /> : <PictoIng label={f.titre || ""} size={40} />}
              </div>
              <div style={{ flex: "1 1 190px", minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: "clamp(25px, 6.5vw, 32px)", lineHeight: 1.15, margin: 0, color: C.jam, overflowWrap: "anywhere" }}>{f.titre ? f.titre : `Fournée · ${FAM.label}`}</h2>
                  {f.estimation && <span style={{ fontSize: 12, fontWeight: 800, color: "#fff", background: PF.ochre, borderRadius: 6, padding: "3px 8px", flexShrink: 0, letterSpacing: ".03em" }}>ESTIMATION</span>}
                </div>
                <div style={{ fontSize: 12, color: C.soft, marginTop: 2 }}>{f.titre ? FAM.label : ""}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto" }}>
              <span style={{ fontSize: 12, fontWeight: 700, borderRadius: 999, padding: "4px 12px", background: etat.bg, color: etat.fg, flexShrink: 0, textAlign: "center", maxWidth: 200 }}>{etat.t}</span>
              {f.id && <button onClick={() => del(f.id)} className="ca-tap" style={{ background: "transparent", border: `1px solid ${C.line}`, color: C.soft, borderRadius: 9, padding: "9px 12px", fontSize: 12.5, cursor: "pointer", flexShrink: 0 }}><Trash2 size={15} /></button>}
              </div>
            </div>
          </>
        );
      })()}

      {/* Mobile : le résumé se replie en barre collante (coût + marge). */}
      <div className="fiche-bar">
        <span style={{ fontSize: 12.5 }}>Coût <b style={{ fontSize: 16 }}>{eur2(R.coutKg)}</b>/kg</span>
        <span style={{ fontSize: 12.5 }}>Marge / {FAM.unitWord} <b style={{ fontSize: 16, color: R.margeMoyenne >= 0 ? "#9BD3A6" : "#F4B3A0" }}>{R.margeMoyenne != null ? (R.margeMoyenne < 0 ? "−" : "+") + eur2(Math.abs(R.margeMoyenne)) : "—"}</b></span>
      </div>

      <div className="fiche-grid">
      <div className="fiche-main">
      <nav className="fiche-nav" aria-label="Aller à une section">
        {ETAPES.map((e) => (
          <button key={e.k} onClick={() => { setEtab(e.k); const el = document.getElementById("et-" + e.k); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }} className={"fiche-nav-b" + (etabOk === e.k ? " on" : "")}>{e.label}</button>
        ))}
      </nav>

      {(
        /* Le parcours suit le travail réel : on prépare, on cuit, on pèse. Le mode de
           préparation (feux, durée de cycle) arrivait APRÈS le poids cuit — on décrivait
           la cuisson une fois le résultat déjà saisi. */
        <div id="et-prep" className="fiche-sec" style={{ ...card() }}>
          <EtapeFournee n={numEtape("prep")} titre="Recette" sous={isPissa ? `Préremplie avec la recette type de la famille ${FAM.label} : tout se modifie` : "Préparation : ce qui entre dans la fournée"} />
          {isPissa && (
            <div style={{ background: "#e3efe5", color: "#2f5f3b", borderRadius: 10, padding: "10px 13px", fontSize: 13, fontWeight: 600, lineHeight: 1.45, marginBottom: 12 }}>
              Recette type chargée : {PF_ING.length} matières premières. Changez une quantité ou un prix, le coût se met à jour.
            </div>
          )}
          <div style={{ marginBottom: 10 }}>
            <Lbl>Titre de la fournée</Lbl>
            <input value={f.titre || ""} placeholder={`ex. ${FAM.label === "Confiture" ? "Confiture fraise, Confiture citron…" : FAM.label + " — variante…"}`} onChange={(e) => change({ titre: e.target.value })} list="titres-fournees" autoComplete="off" style={{ ...inp(), marginTop: 4, fontSize: 15, fontWeight: 600 }} />
            {/* Titres déjà utilisés : choisir plutôt que retaper évite les fournées fantômes (« C ») et rattache la fournée au bon produit. */}
            <datalist id="titres-fournees">{[...new Set(batches.map((b) => (b.titre || "").trim()).filter(Boolean))].sort().map((t) => <option key={t} value={t} />)}</datalist>
          </div>
          <div className="pf-row" style={{ marginBottom: 14 }}>
            <div style={{ flex: "1 1 140px" }}><Lbl>Date</Lbl><input type="date" value={f.date || ""} onChange={(e) => change({ date: e.target.value })} style={{ ...inp(), marginTop: 4 }} /></div>
            <div style={{ flex: "2 1 200px" }}><Lbl>Lieu de production</Lbl><input value={f.lieu || ""} placeholder="ex. Casa Mama" onChange={(e) => change({ lieu: e.target.value })} style={{ ...inp(), marginTop: 4 }} /></div>
            <div style={{ flex: "1 1 160px" }}>
              <Lbl>Famille</Lbl>
              <select value={FAMILLES.some((x) => x.key === f.famille) ? f.famille : ""} onChange={(e) => { if (e.target.value) change({ famille: e.target.value }); }} style={{ ...inp(), marginTop: 4, cursor: "pointer" }}>
                {!FAMILLES.some((x) => x.key === f.famille) && <option value="">Non classée ({f.famille || "—"})</option>}
                {FAMILLES.map((fm) => <option key={fm.key} value={fm.key}>{fm.label}</option>)}
              </select>
            </div>
          </div>
          <div style={{ ...h2 }}>{FAM.ingLabel}</div>
          {FAM.key === "confiture" && (
            <div style={{ background: "#fff7e0", border: `1px solid ${PF.yellow}66`, borderRadius: 10, padding: "9px 12px", marginBottom: 12, fontSize: 12, color: C.ink, lineHeight: 1.5 }}>
              <b>Principe :</b> 1 kg de fruit · 500 g de sucre · 1 citron (sauf agrumes : oranges amères/douces) · un peu de vanille selon le fruit.
            </div>
          )}
          {isPissa && (
            <div style={{ padding: "6px 0 10px", borderBottom: `1px solid ${C.line}` }}>
              {/* Une colonne par ingrédient, quantité et prix dans LA MÊME cellule. Deux rangées
                  séparées enroulaient chacune de leur côté : « Prix anchois » ne tombait pas sous
                  « Anchois ». En grille, un décalage est impossible. */}
              <div className="pf-ing">
                {PF_ING.map((ing) => {
                  const chosenUnit = pfDisplayUnit(f, ing);
                  const opts = Object.keys(PF_UNIT_OPTS[ing.family]);
                  const sameUnit = chosenUnit === ing.unit;
                  const isEmpty = f[ing.qf] == null || f[ing.qf] === "";
                  const displayVal = sameUnit ? f[ing.qf] : (isEmpty ? "" : Math.round(pfDisplayVal(f, ing) * 1000) / 1000);
                  return (
                    <div key={ing.key}>
                      <Lbl><span style={{ display: "flex", alignItems: "center", gap: 4, minWidth: 0, whiteSpace: "nowrap" }}><PictoIng label={ing.label} size={26} fallback={<span style={{ width: 8, height: 8, borderRadius: 3, background: ing.color, display: "inline-block", flexShrink: 0 }} />} /><span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{ing.label}</span></span></Lbl>
                      <div style={{ display: "flex", gap: 3, marginTop: 3 }}>
                        <input inputMode="decimal" value={displayVal == null || displayVal === "" ? "" : String(displayVal).replace(".", ",")} placeholder="0" onChange={(e) => {
                          const raw = e.target.value.replace(",", ".");
                          const stored = sameUnit ? raw : (raw === "" ? "" : Math.round(pfParseToStorage(raw, ing, chosenUnit) * 1000) / 1000);
                          if (ing.key === "oignon" && raw !== "" && !isNaN(parseFloat(raw))) {
                            const baseKg = pfNum(raw) / PF_UNIT_OPTS.weight[chosenUnit];
                            change({ [ing.qf]: stored, ...pfSuggestRecipe(f, baseKg) });
                          } else {
                            change({ [ing.qf]: stored });
                          }
                        }} style={{ ...inp(), padding: "8px 8px", fontSize: 14, fontWeight: 700, flex: 1, minWidth: 0 }} />
                        <select value={chosenUnit} onChange={(e) => change({ [ing.key + "_unit"]: e.target.value })} style={{ ...inp(), padding: "8px 1px", fontSize: 12.5, width: 38, flexShrink: 0 }}>
                          {opts.map((o) => <option key={o} value={o}>{o}</option>)}
                        </select>
                      </div>
                      <div style={{ marginTop: 7 }}>
                        <Lbl>Prix <span style={{ fontWeight: 400, color: C.soft }}>({ing.pu})</span></Lbl>
                        <div style={{ display: "flex", gap: 4, marginTop: 3 }}>
                          {ing.key !== "oignon" && (
                            <input inputMode="decimal" title="Réf. /kg oignon" value={String(Math.round(pfRefRatio(f, ing) * 1000) / 1000).replace(".", ",")} onChange={(e) => change({ [ing.key + "_ref"]: e.target.value.replace(",", ".") })} style={{ ...inp(), padding: "8px 4px", fontSize: 12.5, color: PF.navy, fontWeight: 700, width: 44, flexShrink: 0 }} />
                          )}
                          <input inputMode="decimal" value={f[ing.pf] == null ? "" : String(f[ing.pf]).replace(".", ",")} placeholder="0" onChange={(e) => change({ [ing.pf]: e.target.value.replace(",", ".") })} style={{ ...inp(), padding: "8px 7px", fontSize: 13.5, fontWeight: 700, flex: 1, minWidth: 0 }} />
                        </div>
                      </div>
                      <div style={{ textAlign: "right", marginTop: "auto", paddingTop: 6, fontSize: 14.5, fontWeight: 800, color: PF.navy, fontVariantNumeric: "lining-nums tabular-nums" }}>{eur2((pfNum(f[ing.qf]) / ing.div) * pfNum(f[ing.pf]))}</div>
                    </div>
                  );
                })}
                <button onClick={() => change({ extra: [...(f.extra || []), { label: "", qty: "", price: "", unit: "g" }] })} className="ca-tap fiche-add"><span>+ Ajouter</span><span style={{ fontSize: 12, fontWeight: 500, color: C.soft }}>un ingrédient</span></button>
              </div>
            </div>
          )}

          {/* MÊME présentation que les deux autres blocs de recette : une cellule par ingrédient.
              Ce rappel en lecture seule donne le coût de chaque ingrédient libre pour la fournée. */}
          {isPissa && (f.extra || []).length > 0 && (
            <div className="pf-ing" style={{ marginTop: 10 }}>
              {(f.extra || []).map((e, i) => {
                const div = (EXTRA_UNITS[e.unit] || EXTRA_UNITS.piece).div;
                const cost = (pfNum(e.qty) / div) * pfNum(e.price);
                return (
                  <div key={"exf" + i}>
                    <Lbl><span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><span style={{ width: 9, height: 9, borderRadius: 3, background: PF.navy, display: "inline-block" }} />{e.label || "Ingrédient libre"}</span></Lbl>
                    <div style={{ display: "flex", gap: 3, marginTop: 3 }}>
                      <div style={{ ...inp(), marginTop: 3, padding: "7px 9px", fontSize: 15, fontWeight: 700, color: C.ink, background: "#f3f0e8" }}>{e.qty || 0}</div>
                      <div style={{ ...inp(), marginTop: 3, padding: "7px 6px", fontSize: 12.5, color: C.ink, background: "#f3f0e8", textAlign: "center" }}>{e.unit === "piece" ? "u" : e.unit}</div>
                    </div>
                    <div style={{ marginTop: 7 }}>
                      <Lbl>Coût{R.nbRondesTotal > 1 ? " /fournée" : ""}</Lbl>
                      <div style={{ ...inp(), marginTop: 3, padding: "7px 9px", fontSize: 15, fontWeight: 700, color: PF.navy, background: "#f3f0e8" }}>{eur2(cost)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ marginTop: 18, ...h2 }}>Ingrédients libres <span style={{ fontWeight: 400, fontSize: 12.5, color: C.soft }}>(ex. vin blanc)</span></div>
          {isPissa && R.nbRondesTotal > 1 && (f.extra || []).length > 0 && (
            <div style={{ fontSize: 12.5, color: PF.navy, marginBottom: 8, lineHeight: 1.4, background: "#f6efdd", borderRadius: 8, padding: "6px 10px" }}>
              Comptés une fois <b>par fournée</b> — {R.nbRondesTotal} fournées ce jour → détail visible dans chaque bloc « Fournée N » ci-dessous.
            </div>
          )}
          {/* MÊME présentation que les matières premières juste au-dessus : une cellule par
              ingrédient, son nom en tête, sa quantité et son prix dessous. La forme en lignes
              qui existait ici lisait autrement que le bloc oignons — deux grammaires dans une
              seule recette. Les cellules s'alignent en grille, jamais en quinconce. */}
          <div className="pf-ing">
            {(f.extra || []).map((e, i) => (
              <div key={"x" + i}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}><PictoIng label={e.label} size={26} /><input value={e.label || ""} placeholder="ex. Fraises" onChange={(ev) => { const ex = [...f.extra]; ex[i] = { ...ex[i], label: ev.target.value }; change({ extra: ex }); }} style={{ ...inp(), flex: 1, minWidth: 0, fontSize: 12.5, padding: "7px 9px", fontWeight: 700 }} /></div>
                <div style={{ display: "flex", gap: 3, marginTop: 3 }}>
                  <input inputMode="decimal" value={e.qty == null ? "" : String(e.qty).replace(".", ",")} placeholder="0" onChange={(ev) => { const ex = [...f.extra]; ex[i] = { ...ex[i], qty: ev.target.value.replace(",", ".") }; change({ extra: ex }); }} style={{ ...inp(), marginTop: 3, fontSize: 14, fontWeight: 700, padding: "7px 9px" }} />
                  <select value={e.unit || "piece"} onChange={(ev) => { const ex = [...f.extra]; ex[i] = { ...ex[i], unit: ev.target.value }; change({ extra: ex }); }} style={{ ...inp(), marginTop: 3, fontSize: 12, padding: "7px 4px" }}>
                  <option value="g">g</option>
                  <option value="kg">kg</option>
                  <option value="ml">ml</option>
                  <option value="cl">cl</option>
                  <option value="L">L</option>
                  <option value="piece">pièce</option>
                  </select>
                  <button onClick={() => change({ extra: f.extra.filter((_, j) => j !== i) })} className="ca-tap" style={{ background: "transparent", border: `1px solid ${C.line}`, color: C.soft, borderRadius: 8, width: 34, height: 34, cursor: "pointer", flexShrink: 0 }}><Trash2 size={13} /></button>
                </div>
                <div style={{ marginTop: 7 }}>
                  <Lbl>Prix <span style={{ fontWeight: 400, color: C.soft }}>({(EXTRA_UNITS[e.unit] || EXTRA_UNITS.piece).pu})</span></Lbl>
                  <span className="pf-prix"><input inputMode="decimal" value={e.price == null ? "" : String(e.price).replace(".", ",")} placeholder="0" onChange={(ev) => { const ex = [...f.extra]; ex[i] = { ...ex[i], price: ev.target.value.replace(",", ".") }; change({ extra: ex }); }} style={{ ...inp(), marginTop: 3, fontSize: 14, fontWeight: 700, padding: "7px 9px" }} /><span className="pf-unit">{(EXTRA_UNITS[e.unit] || EXTRA_UNITS.piece).pu}</span></span>
                </div>
              </div>
            ))}
          </div>
          {isPissa
            ? <button onClick={() => change({ extra: [...(f.extra || []), { label: "", qty: "", price: "", unit: "g" }] })} className="ca-tap" style={{ marginTop: 10, background: "#fff", border: `1px dashed ${C.jam}`, color: C.jam, borderRadius: 10, padding: "9px 13px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><Plus size={14} /> Ajouter un ingrédient</button>
            : <button onClick={() => change({ extra: [...(f.extra || []), { label: "", qty: "", price: "", unit: "g" }] })} className="ca-tap fiche-add" style={{ marginTop: 10, width: "100%", maxWidth: 240 }}><span>+ Ajouter un ingrédient</span></button>}
          <div style={{ marginTop: 14, background: PF.navy, color: "#fff", borderRadius: 14, padding: "16px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: ".05em", opacity: .8 }}>Total matières</span>
            <b style={{ fontSize: 30, fontWeight: 800 }}>{eur2(R.totalMatieres)}</b>
          </div>
          <div style={{ marginTop: 16, paddingTop: 12, borderTop: `1px solid ${C.line}` }}>
            <Lbl>Options de la fournée</Lbl>
          <button onClick={() => change({ estimation: !f.estimation })} className="ca-tap" style={{ width: "100%", marginBottom: 14, display: "flex", alignItems: "center", gap: 10, background: f.estimation ? "#fff7e0" : "#f7f4ec", border: `1.5px solid ${f.estimation ? PF.yellow : C.line}`, borderRadius: 12, padding: "11px 13px", cursor: "pointer", textAlign: "left" }}>
            <span style={{ width: 20, height: 20, borderRadius: 6, border: `2px solid ${f.estimation ? PF.ochre : C.soft}`, background: f.estimation ? PF.ochre : "transparent", display: "grid", placeItems: "center", flexShrink: 0 }}>{f.estimation && <Check size={13} color="#fff" />}</span>
            <span style={{ flex: 1 }}>
              <span style={{ fontSize: 13.5, fontWeight: 700, color: C.ink }}>Estimation / pronostic</span>
              <span style={{ display: "block", fontSize: 12.5, color: C.soft, marginTop: 1 }}>Fournée hypothétique (ex. simulation grande capacité) — n'affecte pas tes vraies statistiques de production.</span>
            </span>
          </button>
          <button onClick={() => change({ exclu_stats: !f.exclu_stats })} className="ca-tap" style={{ width: "100%", marginBottom: 14, display: "flex", alignItems: "center", gap: 10, background: f.exclu_stats ? "#faece5" : "#f7f4ec", border: `1.5px solid ${f.exclu_stats ? PF.warn : C.line}`, borderRadius: 12, padding: "11px 13px", cursor: "pointer", textAlign: "left" }}>
            <span style={{ width: 20, height: 20, borderRadius: 6, border: `2px solid ${f.exclu_stats ? PF.warn : C.soft}`, background: f.exclu_stats ? PF.warn : "transparent", display: "grid", placeItems: "center", flexShrink: 0 }}>{f.exclu_stats && <Check size={13} color="#fff" />}</span>
            <span style={{ flex: 1 }}>
              <span style={{ fontSize: 13.5, fontWeight: 700, color: C.ink }}>Ne pas compter dans les statistiques</span>
              <span style={{ display: "block", fontSize: 12.5, color: C.soft, marginTop: 1 }}>Fournée d'essai ou de démonstration : conservée ici, mais retirée de la consommation matières et du stock d'oignons cuits.</span>
            </span>
          </button>
          </div>
        </div>
      )}

      {isPissa && (
          <div id="et-cuis" className="fiche-sec" style={{ ...card() }}>
            <EtapeFournee n={numEtape("cuis")} titre="Cuisson" sous="Feux, cycles et durée" />
            <div>
              <div style={{ ...h2 }}>Mode de préparation</div>
              <div style={{ fontSize: 12.5, color: C.soft, marginBottom: 10, lineHeight: 1.4 }}>Combien de feux, combien de kilos par feu, combien de temps par cycle. Le temps de production saisi dans &laquo;&nbsp;Main d&apos;&#339;uvre &amp; frais&nbsp;&raquo; dit combien de cycles rentrent dans la journée.</div>
              <div className="pf-row" >
                {NF("Nombre de feux", "nb_feux", "", "0", f, (k, v) => change({ [k]: v }))}
                {NF("Kg d'oignons par feu", "kg_par_feu", "kg", "0", f, (k, v) => change({ [k]: v }))}
                {NF("Temps de cuisson / cycle", "temps_cycle_min", "min", "0", f, (k, v) => change({ [k]: v }))}
              </div>
              {R.cyclesTotal > 0 && (
                <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap", background: "#f6efdd", borderRadius: 8, padding: "7px 11px", fontSize: 13, fontWeight: 700, color: C.ink }}>
                    Capacité max en {R.tempsTotal.toLocaleString("fr-FR")} h : <span style={{ color: PF.navy }}>{R.quantiteBruteProcess.toLocaleString("fr-FR")} kg crus</span> → <span style={{ color: PF.good }}>{(R.quantiteBruteProcess * 0.9).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} kg cuits</span>
                  </span>
                  <button onClick={() => {
                    const q = R.quantiteBruteProcess; // kg
                    change({
                      oignon_kg: Math.round(q * 1000) / 1000,
                      ...pfSuggestRecipe(f, q),
                      poids_fini_kg: Math.round(q * 0.9 * 100) / 100,
                    });
                  }} className="ca-tap" style={{ background: PF.navy, color: "#fff", border: "none", borderRadius: 6, padding: "7px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Appliquer à toute la recette</button>
                </div>
              )}
              {pfNum(f.oignon_kg) > 0 && R.capaciteParTournee > 0 && (
                <div style={{ marginTop: 8 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap", background: "#eef3f6", border: `1px solid ${PF.navy}33`, borderRadius: 8, padding: "7px 11px", fontSize: 13, fontWeight: 700, color: C.ink }}>
                    {pfNum(f.oignon_kg).toLocaleString("fr-FR")} kg saisis → <span style={{ color: PF.navy }}>{Math.round(R.tempsNecessaireMin)} min</span> nécessaires ({R.tourneesNecessaires} tournée{R.tourneesNecessaires > 1 ? "s" : ""}) — {(R.tempsNecessaireMin / 60) <= R.tempsTotal ? <span style={{ color: PF.good }}><Ok /> ça rentre dans les {R.tempsTotal.toLocaleString("fr-FR")} h prévues</span> : <span style={{ color: PF.warn }}><Warn /> il manque {((R.tempsNecessaireMin / 60) - R.tempsTotal).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} h</span>}
                  </span>
                </div>
              )}
              {FAM.key === "grande_fournee" && (
                <div style={{ marginTop: 14 }}>
                  <div style={{ ...h2 }}>Temps d'épluchage</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-end" }}>
                    {NF("Kg épluchés / min / personne", "epluchage_kg_par_min", "kg", "0,5", f, (k, v) => change({ [k]: v }))}
                    <div style={{ fontSize: 12.5, color: C.soft, paddingBottom: 10 }}>ex. 5 kg épluchés en 10 min par une personne → 0,5 kg/min</div>
                  </div>
                  {R.tempsEpluchageTotalMin > 0 && (
                    <div style={{ marginTop: 8, background: "#f6efdd", borderRadius: 10, padding: "10px 12px", fontSize: 12.5, color: C.ink, lineHeight: 1.6 }}>
                      {R.quantiteBruteProcess.toLocaleString("fr-FR")} kg ÷ {pfNum(f.epluchage_kg_par_min)} kg/min = <b style={{ color: PF.navy }}>{Math.round(R.tempsEpluchageTotalMin)} min</b> d'épluchage au total, soit <b style={{ color: PF.navy }}>{Math.round(R.tempsEpluchageParPersonneMin)} min</b> par personne (réparti sur {R.nbPersonnelEpluchage} personne{R.nbPersonnelEpluchage > 1 ? "s" : ""} déclarée{R.nbPersonnelEpluchage > 1 ? "s" : ""} en Main d'œuvre)
                    </div>
                  )}
                </div>
              )}
            </div>

          {isPissa && (() => {
            const rondes = f.rounds_extra || [];
            const updateRonde = (idx, patch) => { const arr = [...rondes]; arr[idx] = { ...arr[idx], ...patch }; change({ rounds_extra: arr }); };
            const cloneFrom = (source) => {
              const clone = {};
              PF_ING.forEach((ing) => { clone[ing.qf] = source[ing.qf]; });
              clone.nb_feux = source.nb_feux != null ? source.nb_feux : f.nb_feux;
              clone.temps_cuisson_min = source.temps_cuisson_min != null ? source.temps_cuisson_min : f.temps_cycle_min;
              change({ rounds_extra: [...rondes, clone] });
            };
            const removeRonde = (idx) => change({ rounds_extra: rondes.filter((_, j) => j !== idx) });
            return (
              <div style={{ marginTop: 18 }}>
                <div style={{ ...h2 }}>Fournées supplémentaires (même jour)</div>
                <div style={{ fontSize: 12.5, color: C.soft, marginBottom: 10, lineHeight: 1.4 }}>Pour saisir plusieurs cuissons distinctes faites le même jour, avec des quantités différentes à chaque fois. « Dupliquer » recopie les unités déjà choisies — modifie juste les chiffres.</div>
                <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
                  <button onClick={() => cloneFrom(f)} className="ca-tap" style={{ background: "#fff", border: `1px dashed ${C.jam}`, color: C.jam, borderRadius: 8, padding: "7px 12px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}>+ Dupliquer la fournée ci-dessus</button>
                </div>
                {rondes.map((r, idx) => {
                  const rNbFeux = pfNum(r.nb_feux);
                  const rKgParFeu = pfNum(f.kg_par_feu);
                  const rOignon = pfNum(r.oignon_kg);
                  const rTournees = rNbFeux > 0 && rKgParFeu > 0 && rOignon > 0 ? Math.ceil(rOignon / (rNbFeux * rKgParFeu)) : 0;
                  const rTempsTotal = rTournees * pfNum(r.temps_cuisson_min);
                  return (
                  <div key={idx} style={{ border: `1px solid ${C.line}`, borderRadius: 10, padding: 10, marginBottom: 8, background: "#fff" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                      <b style={{ fontSize: 12.5, color: PF.navy }}>Fournée {idx + 2}</b>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={() => cloneFrom(r)} className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.line}`, color: C.soft, borderRadius: 6, padding: "4px 9px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}>Dupliquer</button>
                        <button onClick={() => removeRonde(idx)} className="ca-tap" style={{ background: "transparent", border: "none", color: C.soft, cursor: "pointer", lineHeight: 0 }}><Trash2 size={14} /></button>
                      </div>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {PF_ING.filter((ing) => ing.key === "oignon").map((ing) => {
                        const chosenUnit = pfDisplayUnit(f, ing);
                        const sameUnit = chosenUnit === ing.unit;
                        const isEmpty = r[ing.qf] == null || r[ing.qf] === "";
                        const dv = sameUnit ? r[ing.qf] : (isEmpty ? "" : Math.round((pfNum(r[ing.qf]) / PF_UNIT_OPTS[ing.family][ing.unit]) * PF_UNIT_OPTS[ing.family][chosenUnit] * 1000) / 1000);
                        return (
                          <div key={ing.key} style={{ flex: "1 1 80px", minWidth: 72 }}>
                            <Lbl>{ing.label} cru ({chosenUnit})</Lbl>
                            <input inputMode="decimal" value={dv == null || dv === "" ? "" : String(dv).replace(".", ",")} placeholder="0" onChange={(e) => {
                              const raw = e.target.value.replace(",", ".");
                              const stored = sameUnit ? raw : (raw === "" ? "" : Math.round((pfNum(raw) / PF_UNIT_OPTS[ing.family][chosenUnit]) * PF_UNIT_OPTS[ing.family][ing.unit] * 1000) / 1000);
                              if (raw !== "" && !isNaN(parseFloat(raw))) {
                                const baseKg = pfNum(raw) / PF_UNIT_OPTS.weight[chosenUnit];
                                updateRonde(idx, { [ing.qf]: stored, ...pfSuggestRecipe(f, baseKg) });
                              } else {
                                updateRonde(idx, { [ing.qf]: stored });
                              }
                            }} style={{ ...inp(), marginTop: 4, fontSize: 14, fontWeight: 700, padding: "8px 8px" }} />
                          </div>
                        );
                      })}
                      <div style={{ flex: "1 1 80px", minWidth: 72 }}>
                        <Lbl>Oignons cuits (kg)</Lbl>
                        <input inputMode="decimal" value={r.poids_fini_kg == null || r.poids_fini_kg === "" ? "" : String(r.poids_fini_kg).replace(".", ",")} placeholder={rOignon > 0 ? String(Math.round(rOignon * 0.9 * 100) / 100).replace(".", ",") : "0"} onChange={(e) => updateRonde(idx, { poids_fini_kg: e.target.value.replace(",", ".") })} style={{ ...inp(), marginTop: 4, fontSize: 14, fontWeight: 700, padding: "8px 8px" }} />
                      </div>
                      {rOignon > 0 && (() => {
                        const rEstime = r.poids_fini_kg === "" || r.poids_fini_kg == null;
                        const rRatio = Math.round((((rEstime ? rOignon * 0.9 : pfNum(r.poids_fini_kg))) / rOignon) * 1000) / 10;
                        return (
                          <div style={{ flex: "0 1 110px", minWidth: 100, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                            <Lbl>Ratio</Lbl>
                            <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 4 }}>
                              <span style={{ fontSize: 22, fontWeight: 800, color: PF.navy }}>{rRatio}<span style={{ fontSize: 12 }}>%</span></span>
                              <span style={{ fontSize: 12, fontWeight: 700, color: "#fff", background: rEstime ? PF.ochre : PF.good, borderRadius: 5, padding: "2px 6px" }}>{rEstime ? "Estimé" : "Mesuré"}</span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8, background: "#f7f4ec", borderRadius: 8, padding: 8 }}>
                      <div style={{ flex: "1 1 80px", minWidth: 72 }}>
                        <Lbl>Nombre de feux</Lbl>
                        <input inputMode="decimal" value={r.nb_feux == null ? "" : String(r.nb_feux).replace(".", ",")} placeholder="0" onChange={(e) => updateRonde(idx, { nb_feux: e.target.value.replace(",", ".") })} style={{ ...inp(), marginTop: 4, fontSize: 14, fontWeight: 700, padding: "8px 8px" }} />
                      </div>
                      <div style={{ flex: "1 1 80px", minWidth: 72 }}>
                        <Lbl>Temps de cuisson (min)</Lbl>
                        <input inputMode="decimal" value={r.temps_cuisson_min == null ? "" : String(r.temps_cuisson_min).replace(".", ",")} placeholder="40" onChange={(e) => updateRonde(idx, { temps_cuisson_min: e.target.value.replace(",", ".") })} style={{ ...inp(), marginTop: 4, fontSize: 14, fontWeight: 700, padding: "8px 8px" }} />
                      </div>
                      {rTournees > 0 && (
                        <div style={{ flex: "2 1 200px", minWidth: 180, display: "flex", alignItems: "center", fontSize: 12.5, color: C.ink }}>
                          {rOignon} kg ÷ ({rNbFeux} feux × {rKgParFeu} kg/feu réf.) = <b style={{ margin: "0 4px", color: PF.navy }}>{rTournees} rotation{rTournees > 1 ? "s" : ""}</b> × {pfNum(r.temps_cuisson_min)} min = <b style={{ marginLeft: 4, color: PF.navy }}>{Math.round(rTempsTotal)} min</b>
                        </div>
                      )}
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
                      {PF_ING.filter((ing) => ing.key !== "oignon").map((ing) => {
                        const chosenUnit = pfDisplayUnit(f, ing);
                        const sameUnit = chosenUnit === ing.unit;
                        const isEmpty = r[ing.qf] == null || r[ing.qf] === "";
                        const dv = sameUnit ? r[ing.qf] : (isEmpty ? "" : Math.round((pfNum(r[ing.qf]) / PF_UNIT_OPTS[ing.family][ing.unit]) * PF_UNIT_OPTS[ing.family][chosenUnit] * 1000) / 1000);
                        return (
                          <div key={ing.key} style={{ flex: "1 1 80px", minWidth: 72 }}>
                            <Lbl>{ing.label} ({chosenUnit})</Lbl>
                            <input inputMode="decimal" value={dv == null || dv === "" ? "" : String(dv).replace(".", ",")} placeholder="0" onChange={(e) => {
                              const raw = e.target.value.replace(",", ".");
                              const stored = sameUnit ? raw : (raw === "" ? "" : Math.round((pfNum(raw) / PF_UNIT_OPTS[ing.family][chosenUnit]) * PF_UNIT_OPTS[ing.family][ing.unit] * 1000) / 1000);
                              updateRonde(idx, { [ing.qf]: stored });
                            }} style={{ ...inp(), marginTop: 4, fontSize: 14, fontWeight: 700, padding: "8px 8px" }} />
                          </div>
                        );
                      })}
                      {(f.extra || []).map((e, i) => (
                        <div key={"exr" + i} style={{ flex: "1 1 80px", minWidth: 72 }}>
                          <Lbl>{e.label || "Ingrédient libre"} ({e.unit === "piece" ? "u" : e.unit})</Lbl>
                          <div style={{ ...inp(), marginTop: 4, fontSize: 14, fontWeight: 700, padding: "8px 8px", background: "#f3f0e8", color: C.ink }}>{e.qty || 0}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  );
                })}
                <div style={{ display: "flex", alignItems: "flex-end", gap: 10, marginTop: 4 }}>
                  {NF("Temps par fournée", "temps_par_ronde_min", "min", "40", f, (k, v) => change({ [k]: v }))}
                </div>
                {R.nbRondesTotal > 1 && (
                  <div style={{ marginTop: 8, background: "#f6efdd", borderRadius: 10, padding: "10px 12px", fontSize: 12.5, color: C.ink, lineHeight: 1.6, fontWeight: 700 }}>
                    <div>{R.nbRondesTotal} fournées × {pfNum(f.temps_par_ronde_min)} min = <span style={{ color: PF.navy }}>{Math.round(R.tempsCuissonRondesMin)} min</span> de cuisson au total ({(R.tempsCuissonRondesMin / 60).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} h) — le reste du temps de prod ({R.tempsTotal.toLocaleString("fr-FR")} h indiquées en Main d'œuvre) peut servir à éplucher/préparer la suite.</div>
                    <div style={{ marginTop: 4 }}>Cumul du jour : <span style={{ color: PF.navy }}>{R.oignonTotalRondes.toLocaleString("fr-FR")} kg cru</span> → <span style={{ color: PF.good }}>{R.poidsCuitTotalRondes.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} kg cuit</span> — ratio moyen du jour : <span style={{ color: PF.navy }}>{Math.round(R.ratioMoyenJour * 1000) / 10}%</span></div>
                  </div>
                )}
              </div>
            );
          })()}
          </div>
        )}

      {(
        <div id="et-res" className="fiche-sec" style={{ ...card() }}>
          <EtapeFournee n={numEtape("res")} titre="Résultat" sous="Ce qui sort de la cuisson — à peser" />
          <div style={{ marginTop: 14, ...h2 }}>{isPissa ? "Poids (cru → cuit)" : "Poids obtenu"}</div>
          {(() => {
            const pct = isPissa ? (R.rendement ? R.rendement * 100 : null) : (R.rendementGeneric != null ? R.rendementGeneric * 100 : null);
            const cru = isPissa ? (R.oignonTotalRondes || pfNum(f.oignon_kg)) : R.poidsBrut;
            const nf = (v) => (Math.round(v * 100) / 100).toLocaleString("fr-FR", { maximumFractionDigits: 2 });
            return (
              <div className="fiche-tuiles">
                <div className="fiche-tuile">
                  <span className="k">{isPissa ? "Oignons crus" : "Poids cru"}</span>
                  <span className="v">{cru ? nf(cru) : "—"}{cru ? <span style={{ fontSize: 17, fontWeight: 700 }}> kg</span> : null}</span>
                  <span className="s">{isPissa ? "saisi dans la recette" : "ingrédients pesés"}</span>
                </div>
                <div className="fiche-tuile">
                  <span className="k">{isPissa ? "Poids cuit — à peser" : "Poids fini (après cuisson/repos)"}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <input inputMode="decimal" value={f.poids_fini_kg == null ? "" : String(f.poids_fini_kg).replace(".", ",")} placeholder="0" onChange={(e) => change({ poids_fini_kg: e.target.value.replace(",", ".") })} style={{ ...inp(), padding: "7px 9px", fontSize: 20, fontWeight: 800, maxWidth: 120 }} />
                    <span style={{ fontSize: 14, fontWeight: 700, color: C.soft }}>kg</span>
                  </div>
                </div>
                <div className="fiche-tuile">
                  <span className="k">Rendement</span>
                  <span className="v" style={{ color: pct != null ? PF.good : C.soft }}>{pct != null ? Math.round(pct) : "—"}{pct != null ? <span style={{ fontSize: 17, fontWeight: 700 }}> %</span> : null}</span>
                  <span className="s">moyenne <b style={{ color: C.ink }}>{rendementEstime.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %</b></span>
                </div>
                {isPissa && (
                  <div className="fiche-tuile">
                    <span className="k">Plaques</span>
                    <input inputMode="numeric" value={f.pissa_nb_plaques == null ? "" : String(f.pissa_nb_plaques).replace(".", ",")} placeholder="0" onChange={(e) => change({ pissa_nb_plaques: e.target.value.replace(",", ".") })} style={{ ...inp(), padding: "7px 9px", fontSize: 20, fontWeight: 800, maxWidth: 100 }} />
                  </div>
                )}
              </div>
            );
          })()}

          {/* Le chiffre qu'on cherche en fin de fournée : combien de produits finis en sont
              sortis. Proposé d'après le poids obtenu ÷ le format du contenant, corrigeable à
              la main — et c'est le nombre affiché ici qui entre en stock à la validation.
              Même grammaire que les recettes : une cellule par format (CLAUDE.md §7.1 bis). */}
          <div style={{ marginTop: 18, ...h2 }}>Produits finis obtenus</div>
          <div style={{ fontSize: 12.5, color: C.soft, marginBottom: 10, lineHeight: 1.45 }}>
            Calculé d&apos;après le poids obtenu divisé par le format de chaque contenant. Si tu as compté autrement, tape le vrai nombre : c&apos;est lui qui fait foi, et c&apos;est lui qui entrera en stock à la validation.
          </div>
          {(f.pots || []).length === 0 ? (
            <div style={{ fontSize: 12.5, color: C.ink, background: "#fff7e0", border: `1px solid ${PF.yellow}66`, borderRadius: 10, padding: "10px 12px", lineHeight: 1.5 }}>
              Aucun format de contenant n&apos;est encore défini. Va à l&apos;étape «&nbsp;{numEtape("pot")} Contenants &amp; vente&nbsp;», indique le format en grammes, et le nombre de {FAM.unitWord}s se calculera ici.
            </div>
          ) : (
            <div className="pf-ing">
              {(f.pots || []).map((p, i) => {
                const pl = R.potLines[i] || {};
                const g = pfNum(p.format_g);
                const motUnite = isPissa && p.type === "kit" ? "kit" : FAM.unitWord;
                const figer = () => { const pots = [...f.pots]; pots[i] = { ...pots[i], nb: String(pl.nb || 0) }; change({ pots }); };
                const recalculer = () => { const pots = [...f.pots]; pots[i] = { ...pots[i], nb: "" }; change({ pots }); };
                return (
                  <div key={"fin" + i}>
                    <Lbl><span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: 3, background: PF.navy, display: "inline-block", flexShrink: 0 }} />Format {i + 1}{g > 0 ? ` · ${g} g` : ""}</span></Lbl>
                    <input inputMode="numeric" value={pl.isAutoNb ? (pl.nb || 0) : p.nb} placeholder="0"
                      onChange={(ev) => { const pots = [...f.pots]; pots[i] = { ...pots[i], nb: ev.target.value.replace(/^0+(?=\d)/, "") }; change({ pots }); }}
                      style={{ ...inp(), marginTop: 3, fontSize: 18, fontWeight: 800, textAlign: "center", background: pl.isAutoNb ? "#f6efdd" : "#fff" }} />
                    <div style={{ marginTop: 5, display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 12, fontWeight: 800, color: "#fff", background: pl.isAutoNb ? PF.ochre : PF.good, borderRadius: 5, padding: "2px 6px", letterSpacing: ".04em" }}>{pl.isAutoNb ? "CALCULÉ" : "SAISI"}</span>
                      {pl.isAutoNb
                        ? (pl.nb > 0 ? <button onClick={figer} className="ca-tap" style={{ background: "transparent", border: "none", color: C.jam, fontSize: 12, fontWeight: 700, cursor: "pointer", padding: 0, textDecoration: "underline" }}>figer</button> : null)
                        : <button onClick={recalculer} className="ca-tap" style={{ background: "transparent", border: "none", color: C.jam, fontSize: 12, fontWeight: 700, cursor: "pointer", padding: 0, textDecoration: "underline" }}>recalculer</button>}
                    </div>
                    {pl.coutUnitaireTotal != null && <div style={{ fontSize: 12, color: C.soft, marginTop: 4, fontVariantNumeric: "lining-nums tabular-nums" }}>{eur3(pl.coutUnitaireTotal)} / {motUnite}</div>}
                  </div>
                );
              })}
              {isPissa && (
                <div>
                  <Lbl><span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: 3, background: C.jam, display: "inline-block", flexShrink: 0 }} />Plaques{pfNum(f.pissa_poids_plaque) > 0 ? ` · ${pfNum(f.pissa_poids_plaque)} kg` : ""}</span></Lbl>
                  <input inputMode="numeric" value={f.pissa_nb_plaques == null ? "" : String(f.pissa_nb_plaques).replace(".", ",")} placeholder="0" onChange={(e) => change({ pissa_nb_plaques: e.target.value.replace(",", ".") })} style={{ ...inp(), marginTop: 3, fontSize: 18, fontWeight: 800, textAlign: "center" }} />
                  <div style={{ marginTop: 5 }}><span style={{ fontSize: 12, fontWeight: 800, color: "#fff", background: PF.good, borderRadius: 5, padding: "2px 6px", letterSpacing: ".04em" }}>SAISI</span></div>
                  {R.coutPlaque != null && <div style={{ fontSize: 12, color: C.soft, marginTop: 4, fontVariantNumeric: "lining-nums tabular-nums" }}>{eur3(R.coutPlaque)} / plaque</div>}
                </div>
              )}
            </div>
          )}
          <div style={{ marginTop: 14, background: PF.navy, color: "#fff", borderRadius: 14, padding: "16px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <span style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: ".05em", opacity: .8 }}>Produits finis</span>
            <span style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
              {R.coutPotMoyen != null && <span style={{ fontSize: 12, opacity: .85 }}>{eur3(R.coutPotMoyen)} / {FAM.unitWord}</span>}
              <b style={{ fontSize: 30, fontWeight: 800 }}>{nbFinisTotal}</b>
            </span>
          </div>
          {R.ecartPoids != null && Math.abs(R.ecartPoids) > 0.05 && (
            <div style={{ fontSize: 12.5, marginTop: 8, lineHeight: 1.45, color: R.ecartPoids > 0 ? C.soft : PF.warn }}>
              {R.ecartPoids > 0
                ? <>Il reste {R.ecartPoids.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} kg non mis en {FAM.unitWord} — ajoute un format ou augmente les quantités.</>
                : <><Warn /> {Math.abs(R.ecartPoids).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} kg de plus que le poids obtenu : les quantités saisies dépassent la fournée.</>}
            </div>
          )}
        </div>
      )}

      {(
        <div id="et-mo" className="fiche-sec" style={{ ...card() }}>
          <EtapeFournee n={numEtape("mo")} titre="Temps & frais" sous={`Lieu : ${f.lieu || "—"}${pfNum(f.taux_local) === 0 ? ", aucun loyer réel" : ""}`} />
          <div className="fiche-tuiles" style={{ marginBottom: 12 }}>
            <div className="fiche-tuile" style={{ minHeight: 84 }}>
              <span className="k">Lieu</span>
              <input value={f.lieu || ""} placeholder="ex. Casa Mama" onChange={(e) => change({ lieu: e.target.value })} style={{ ...inp(), padding: "7px 9px", fontSize: 14.5, fontWeight: 700 }} />
            </div>
            <div className="fiche-tuile" style={{ minHeight: 84 }}>
              <span className="k">Temps</span>
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <input inputMode="decimal" value={f.temps_h == null ? "" : String(f.temps_h).replace(".", ",")} placeholder="0" onChange={(e) => change({ temps_h: e.target.value.replace(",", ".") })} style={{ ...inp(), padding: "7px 8px", fontSize: 14.5, fontWeight: 700, width: 52 }} /><span style={{ fontSize: 12, color: C.soft }}>h</span>
                <input inputMode="decimal" value={f.temps_min == null ? "" : String(f.temps_min).replace(".", ",")} placeholder="0" onChange={(e) => change({ temps_min: e.target.value.replace(",", ".") })} style={{ ...inp(), padding: "7px 8px", fontSize: 14.5, fontWeight: 700, width: 52 }} /><span style={{ fontSize: 12, color: C.soft }}>min</span>
              </div>
            </div>
            <div className="fiche-tuile" style={{ minHeight: 84 }}>
              <span className="k">Personnel</span>
              <div style={{ display: "flex", alignItems: "center", gap: 5, flexWrap: "wrap" }}>
                <input value={((f.personnel || [])[0] || {}).nom || ""} placeholder="Nom" onChange={(e) => { const pers = [...(f.personnel || [])]; if (!pers.length) pers.push({ nom: "", taux: "" }); pers[0] = { ...pers[0], nom: e.target.value }; change({ personnel: pers }); }} style={{ ...inp(), padding: "7px 8px", fontSize: 14.5, fontWeight: 700, minWidth: 0, flex: "1 1 100%" }} />
                <input inputMode="decimal" value={((f.personnel || [])[0] || {}).taux == null ? "" : String(((f.personnel || [])[0] || {}).taux).replace(".", ",")} placeholder="0" onChange={(e) => { const pers = [...(f.personnel || [])]; if (!pers.length) pers.push({ nom: "", taux: "" }); pers[0] = { ...pers[0], taux: e.target.value.replace(",", ".") }; change({ personnel: pers }); }} style={{ ...inp(), padding: "7px 8px", fontSize: 14.5, fontWeight: 700, width: 56 }} /><span style={{ fontSize: 12, color: C.soft }}>€/h</span>
              </div>
            </div>
            <div className="fiche-tuile" style={{ minHeight: 84 }}>
              <span className="k">Loyer fictif</span>
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <input inputMode="decimal" value={f.taux_local == null ? "" : String(f.taux_local).replace(".", ",")} placeholder="0" onChange={(e) => change({ taux_local: e.target.value.replace(",", ".") })} style={{ ...inp(), padding: "7px 8px", fontSize: 14.5, fontWeight: 700, width: 72 }} /><span style={{ fontSize: 12, color: C.soft }}>€/h</span>
              </div>
            </div>
          </div>
          <BlocPliant ouvert={!!blocsProd.cout} onToggle={() => setBlocsProd((b) => ({ ...b, cout: !b.cout }))} titre="Détail du coût" resume="Part du temps, personnel, frais, transport, décomposition du coût de revient">
          <div style={{ ...h2 }}>Temps de production</div>
          <div className="pf-row" style={{ marginBottom: 10 }}>
            {NF("Temps", "temps_h", "h", "0", f, (k, v) => change({ [k]: v }))}
            {NF("dont", "temps_min", "min", "0", f, (k, v) => change({ [k]: v }))}
            {NF("Pour cette fournée", "part_temps", "%", "100", f, (k, v) => change({ [k]: v }))}
          </div>
          <div style={{ fontSize: 12.5, color: C.soft, marginBottom: 14, lineHeight: 1.45, background: "#f7f4ec", borderRadius: 9, padding: "8px 11px" }}>
            Pendant cette heure, on ne fabrique pas que ce produit. <b style={{ color: C.ink }}>« Pour cette fournée »</b> dit quelle part du temps lui revient — le reste appartient aux autres produits faits en même temps. À 100 %, toute l&apos;heure tombe sur cette seule fournée.
          </div>
          <div style={{ ...h2 }}>Personnel (€/h par personne)</div>
          {(f.personnel || []).length > 0 && (
            <div className="pf-duo pf-head">
              <span>Nom</span><span>Taux (€/h)</span><span />
            </div>
          )}
          {(f.personnel || []).map((p, i) => (
            <div key={i} className="pf-duo">
            <div><span className="pf-lbl"><Lbl>Nom</Lbl></span><input value={p.nom || ""} placeholder="Nom" onChange={(e) => { const pers = [...f.personnel]; pers[i] = { ...pers[i], nom: e.target.value }; change({ personnel: pers }); }} style={{ ...inp(), marginTop: 4 }} /></div>
            <div><span className="pf-lbl"><Lbl>Taux (€/h)</Lbl></span><input inputMode="decimal" value={p.taux == null ? "" : String(p.taux).replace(".", ",")} placeholder="0" onChange={(e) => { const pers = [...f.personnel]; pers[i] = { ...pers[i], taux: e.target.value.replace(",", ".") }; change({ personnel: pers }); }} style={{ ...inp(), marginTop: 4 }} /></div>
            <button onClick={() => { const pers = f.personnel.filter((_, j) => j !== i); change({ personnel: pers.length ? pers : [{ nom: "", taux: "" }] }); }} className="ca-tap" style={{ background: "transparent", border: `1px solid ${C.line}`, color: C.soft, borderRadius: 9, width: 40, height: 40, cursor: "pointer", flexShrink: 0 }}><Minus size={15} /></button>
          </div>
          ))}
          <button onClick={() => change({ personnel: [...(f.personnel || []), { nom: "", taux: "" }] })} className="ca-tap" style={{ background: "#fff", border: `1px dashed ${C.jam}`, color: C.jam, borderRadius: 10, padding: "9px 13px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><Plus size={14} /> Ajouter une personne</button>
          <div style={{ ...h2, marginTop: 16 }}>Frais</div>
          <div className="pf-row" >
            {NF("Location du local", "taux_local", "€/h", "0", f, (k, v) => change({ [k]: v }))}
            {NF("Transport", "transport", "€", "0", f, (k, v) => change({ [k]: v }))}
          </div>
          <div style={{ fontSize: 12.5, color: C.soft, marginTop: 8, lineHeight: 1.45 }}>
            La production se fait à la maison : ce tarif de local est un <b style={{ color: C.ink }}>loyer fictif</b>, utile pour savoir si le produit tiendrait dans un vrai atelier. Mettez 0 pour ne compter que les dépenses réelles.
          </div>
          {(f.frais_extra || []).length > 0 && (
            <div className="pf-duo pf-head">
              <span>Libellé du frais</span><span>Montant (€)</span><span />
            </div>
          )}
          {(f.frais_extra || []).map((fr, i) => (
            <div key={"fr" + i} className="pf-duo">
            <div><span className="pf-lbl"><Lbl>Libellé du frais</Lbl></span><input value={fr.label || ""} placeholder="ex. Gaz, électricité…" onChange={(e) => { const fx = [...f.frais_extra]; fx[i] = { ...fx[i], label: e.target.value }; change({ frais_extra: fx }); }} style={{ ...inp(), marginTop: 4 }} /></div>
            <div><span className="pf-lbl"><Lbl>Montant (€)</Lbl></span><input inputMode="decimal" value={fr.montant == null ? "" : String(fr.montant).replace(".", ",")} placeholder="0" onChange={(e) => { const fx = [...f.frais_extra]; fx[i] = { ...fx[i], montant: e.target.value.replace(",", ".") }; change({ frais_extra: fx }); }} style={{ ...inp(), marginTop: 4, fontSize: 17, fontWeight: 700 }} /></div>
            <button onClick={() => change({ frais_extra: f.frais_extra.filter((_, j) => j !== i) })} className="ca-tap" style={{ background: "transparent", border: `1px solid ${C.line}`, color: C.soft, borderRadius: 9, width: 40, height: 40, cursor: "pointer", flexShrink: 0 }}><Minus size={15} /></button>
          </div>
          ))}
          <button onClick={() => change({ frais_extra: [...(f.frais_extra || []), { label: "", montant: "" }] })} className="ca-tap" style={{ marginTop: 10, background: "#fff", border: `1px dashed ${C.jam}`, color: C.jam, borderRadius: 10, padding: "9px 13px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><Plus size={14} /> Ajouter un frais</button>
          {(() => {
            const tauxSum = (f.personnel || []).reduce((s, p) => s + pfNum(p.taux), 0);
            const tempsAffiche = R.tempsTotal.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
            const tempsManquant = R.tempsTotal === 0 && (tauxSum > 0 || pfNum(f.taux_local) > 0);
            return (
              <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px solid ${C.line}` }}>
                <div className="fiche-tuiles">
                  <div className="fiche-tuile" style={{ minHeight: 76 }}><span className="k">Matières</span><b style={{ fontSize: 18 }}>{eur2(R.totalMatieres)}</b></div>
                  <div className="fiche-tuile" style={{ minHeight: 76 }}><span className="k">Main d'œuvre</span><b style={{ fontSize: 18 }}>{eur2(R.coutMO)}</b><span className="s">{tempsAffiche} h × {tauxSum.toLocaleString("fr-FR")} €/h{R.partTemps < 100 ? ` × ${R.partTemps} %` : ""}</span></div>
                  <div className="fiche-tuile" style={{ minHeight: 76 }}><span className="k">Local</span><b style={{ fontSize: 18 }}>{eur2(R.coutLocal)}</b><span className="s">{tempsAffiche} h × {pfNum(f.taux_local).toLocaleString("fr-FR")} €/h</span></div>
                  <div className="fiche-tuile" style={{ minHeight: 76 }}><span className="k">Transport</span><b style={{ fontSize: 18 }}>{eur2(R.coutTransport)}</b></div>
                  <div className="fiche-tuile" style={{ minHeight: 76 }}><span className="k">Autres frais</span><b style={{ fontSize: 18 }}>{eur2(R.coutFraisExtra)}</b></div>
                  <div className="fiche-tuile" style={{ minHeight: 76, background: PF.navy, border: "none" }}><span className="k" style={{ color: "#fff", opacity: .8 }}>Coût de revient total</span><b style={{ fontSize: 22, color: "#fff" }}>{eur2(R.revientHE)}</b></div>
                </div>
                {tempsManquant && (
                  <div style={{ fontSize: 12.5, color: PF.warn, marginTop: 8, background: "#faece5", borderRadius: 8, padding: "7px 10px", lineHeight: 1.4 }}><Warn /> Temps de production à 0 h → la main d'œuvre et le local ne sont pas comptés. Renseigne « Temps » et « dont (min) » ci-dessus si la fournée a pris du temps.</div>
                )}
              </div>
            );
          })()}
          </BlocPliant>
        </div>
      )}

      {(
        <div id="et-pot" className="fiche-sec" style={{ ...card() }}>
          <EtapeFournee n={numEtape("pot")} titre="Formats & vente" sous="Contenants & vente : chaque format est relié à un produit du catalogue" />
          {((f.pots || []).length > 0 || (isPissa && (pfNum(f.pissa_nb_plaques) > 0 || f.pissa_plaque_pid))) && (
            <div className="fiche-fmt-wrap">
              <table className="fiche-fmt">
                <thead><tr><th>Format</th><th>Poids</th><th>Nombre</th><th>Produit lié</th><th style={{ textAlign: "right" }}>Coût/u.</th><th style={{ textAlign: "right" }}>Vente</th></tr></thead>
                <tbody>
                  {isPissa && (pfNum(f.pissa_nb_plaques) > 0 || f.pissa_plaque_pid) && (() => {
                    const pr = (products || []).find((x) => x.id === f.pissa_plaque_pid);
                    const pq = pr || { name: "plaque", illu: "pissa", col: "" };
                    return (
                      <tr key="plq">
                        <td style={{ fontWeight: 700 }}><span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><span style={{ width: 34, height: 34, borderRadius: 10, background: "#fff", border: `1px solid ${C.line}`, display: "grid", placeItems: "center" }}><Illu k={illuDe(pq) || "pissa"} col={couleurDe(pq)} s={26} /></span>Plaque</span></td>
                        <td>{pfNum(f.pissa_poids_plaque) > 0 ? `${pfNum(f.pissa_poids_plaque).toLocaleString("fr-FR")} kg` : "—"}</td>
                        <td style={{ fontWeight: 700 }}>{pfNum(f.pissa_nb_plaques) || 0}</td>
                        <td><select value={f.pissa_plaque_pid || ""} onChange={(ev) => change({ pissa_plaque_pid: ev.target.value || null })} style={{ ...inp(), padding: "6px 8px", fontSize: 13, maxWidth: 200 }}><option value="">— non lié —</option>{(products || []).map((q) => <option key={q.id} value={q.id}>{q.name}{q.unit ? " · " + q.unit : ""}</option>)}</select></td>
                        <td style={{ textAlign: "right", fontWeight: 700 }}>{eur2(R.coutPlaque)}</td>
                        <td style={{ textAlign: "right", fontWeight: 700 }}>{eur2(R.pxVentePlaque)}</td>
                      </tr>
                    );
                  })()}
                  {(f.pots || []).map((p, i) => {
                    const pl = R.potLines[i] || {};
                    const pr = (products || []).find((x) => x.id === p.pid);
                    const pp = pr || { name: f.titre || FAM.label, illu: "", col: "" };
                    const kk = illuDe(pp) || (isPissa ? "pissa" : "");
                    return (
                      <tr key={"fm" + i}>
                        <td style={{ fontWeight: 700 }}><span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><span style={{ width: 34, height: 34, borderRadius: 10, background: "#fff", border: `1px solid ${C.line}`, display: "grid", placeItems: "center" }}>{kk ? <Illu k={kk} col={couleurDe(pp)} s={26} /> : null}</span>{isPissa && p.type === "kit" ? "Kit" : FAM.unitWord.charAt(0).toUpperCase() + FAM.unitWord.slice(1)} {pfNum(p.format_g) || "—"} g</span></td>
                        <td>{pfNum(p.format_g) ? `${pfNum(p.format_g)} g` : "—"}</td>
                        <td style={{ fontWeight: 700 }}>{pl.nb != null ? pl.nb : (pfNum(p.nb) || 0)}</td>
                        <td><select value={p.pid || ""} onChange={(ev) => { const pots = [...f.pots]; pots[i] = { ...pots[i], pid: ev.target.value || null }; change({ pots }); }} style={{ ...inp(), padding: "6px 8px", fontSize: 13, maxWidth: 200 }}><option value="">— non lié —</option>{(products || []).map((q) => <option key={q.id} value={q.id}>{q.name}{q.unit ? " · " + q.unit : ""}</option>)}</select></td>
                        <td style={{ textAlign: "right", fontWeight: 700 }}>{eur2(pl.coutUnitaireTotal)}</td>
                        <td style={{ textAlign: "right", fontWeight: 700 }}>{eur2(pl.pxVenteEffectif)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <button onClick={() => change({ pots: [...(f.pots || []), { format_g: "", px_bocal: "", px_capuchon: "", px_etiquette: "", nb: "", px_vente: "" }] })} className="ca-tap" style={{ marginBottom: 12, background: "#fff", border: `1px dashed ${C.jam}`, color: C.jam, borderRadius: 10, padding: "8px 13px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><Plus size={14} /> Ajouter un format</button>
          {(() => {
            const nonRelies = (f.pots || []).filter((p) => !p.pid).length;
            if (!nonRelies) return null;
            const sugg = suggestionsLiaison(f);
            return (
              <div style={{ ...card(), background: sugg.length ? "#eef3f6" : "#faece5", borderColor: (sugg.length ? PF.navy : PF.warn) + "44" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: C.ink, marginBottom: 6 }}>
                  {nonRelies} format{nonRelies > 1 ? "s" : ""} ne {nonRelies > 1 ? "sont" : "est"} relié{nonRelies > 1 ? "s" : ""} à aucun produit
                </div>
                <div style={{ fontSize: 12.5, color: C.ink, lineHeight: 1.5, marginBottom: sugg.length ? 10 : 0 }}>
                  Tant qu'un format n'est pas relié, valider la fournée ne remplit ni le stock ni le prix d'achat du produit correspondant.
                  {!sugg.length && " Aucun produit du catalogue ne correspond au titre de cette fournée : choisissez-le à la main dans chaque format."}
                </div>
                {sugg.length > 0 && (
                  <>
                    {sugg.map((s) => (
                      <div key={s.i} style={{ fontSize: 12.5, color: C.ink, padding: "3px 0" }}>Format {s.i + 1} ({pfNum(s.format_g)} g) → <b style={{ color: PF.navy }}>{s.nom}</b> <span style={{ color: C.soft }}>· {s.unit}</span></div>
                    ))}
                    <button onClick={() => { const pots = [...f.pots]; sugg.forEach((s) => { pots[s.i] = { ...pots[s.i], pid: s.pid }; }); change({ pots }); }} className="ca-tap" style={{ marginTop: 10, background: PF.navy, color: "#fff", border: "none", borderRadius: 10, padding: "10px 14px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 7 }}><Check size={14} /> Relier {sugg.length > 1 ? `ces ${sugg.length} formats` : "ce format"}</button>
                  </>
                )}
              </div>
            );
          })()}

          <BlocPliant ouvert={!!blocsProd.fmt} onToggle={() => setBlocsProd((b) => ({ ...b, fmt: !b.fmt }))} titre="Détail des formats et conditionnements" resume="Poids disponible, plaques, bocal, capuchon, étiquette, prix au kg, écarts de poids">
          {(() => {
            const nbCandidats = batches.filter((b) => b.id !== f.id && (b.famille || "pissaladiere") === (f.famille || "pissaladiere")).length;
            const cruAutres = autresFourneesSelectionnees.reduce((s, b) => s + (pfCalc(b, rendementEstime).oignonTotalRondes || 0), 0);
            const cruTotal = (R.oignonTotalRondes || 0) + cruAutres;
            const cuitTotal = (R.poidsFini || 0) + poidsAutresFournees;
            return (
              <div style={{ background: "#eef3f6", border: `1px solid ${PF.navy}33`, borderRadius: 12, padding: 12, marginBottom: 14 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: PF.navy, marginBottom: 8, display: "flex", alignItems: "center", gap: 7 }}><Package size={15} /> Poids disponible « {FAM.label} »</div>
                {nbCandidats > 0 && (() => {
                  const datesDisponibles = [...new Set(batches.filter((b) => b.id !== f.id && (b.famille || "pissaladiere") === (f.famille || "pissaladiere")).map((b) => b.date).filter(Boolean))].sort();
                  return (
                    <>
                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
                        <div style={{ flex: "1 1 130px", minWidth: 120 }}>
                          <Lbl>Du</Lbl>
                          <input type="date" value={f.autres_du || ""} onChange={(e) => change({ autres_du: e.target.value })} style={{ ...inp(), marginTop: 4 }} />
                        </div>
                        <div style={{ flex: "1 1 130px", minWidth: 120 }}>
                          <Lbl>Au</Lbl>
                          <input type="date" value={f.autres_au || ""} onChange={(e) => change({ autres_au: e.target.value })} style={{ ...inp(), marginTop: 4 }} />
                        </div>
                      </div>
                      {datesDisponibles.length > 0 && (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10, alignItems: "center" }}>
                          {datesDisponibles.map((d) => {
                            const inRange = f.autres_du && f.autres_au && d >= f.autres_du && d <= f.autres_au;
                            return (
                              <button key={d} onClick={() => {
                                let du = f.autres_du, au = f.autres_au;
                                if (!du || !au) { du = d; au = d; }
                                else if (inRange && d === du && d === au) { du = ""; au = ""; }
                                else if (inRange && d === du) { const suivante = datesDisponibles.find((x) => x > d && x <= au); du = suivante || au; }
                                else if (inRange && d === au) { const precedente = [...datesDisponibles].reverse().find((x) => x < d && x >= du); au = precedente || du; }
                                else { if (d < du) du = d; if (d > au) au = d; }
                                change({ autres_du: du, autres_au: au });
                              }} className="ca-tap" style={{ background: inRange ? PF.navy : "#fff", color: inRange ? "#fff" : C.ink, border: `1px solid ${inRange ? PF.navy : C.line}`, borderRadius: 20, padding: "5px 11px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                                {inRange ? <><X size={11} style={{ verticalAlign: "-1px" }} /> </> : ""}{new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" })}
                              </button>
                            );
                          })}
                          {f.autres_du && f.autres_au && (
                            <button onClick={() => change({ autres_du: "", autres_au: "" })} className="ca-tap" style={{ background: "transparent", border: "none", color: C.soft, fontSize: 12.5, fontWeight: 700, cursor: "pointer", padding: "5px 4px", textDecoration: "underline" }}>Tout désélectionner</button>
                          )}
                        </div>
                      )}
                    </>
                  );
                })()}
                {f.autres_du && f.autres_au && autresFourneesSelectionnees.length === 0 && (
                  <div style={{ marginBottom: 10, fontSize: 12.5, color: C.ink, fontWeight: 700 }}>Aucune autre fournée « {FAM.label} » dans cette période.</div>
                )}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap", background: "#f6efdd", borderRadius: 8, padding: "7px 11px", fontSize: 13, fontWeight: 700, color: C.ink }}>
                    Poids total disponible : {cruTotal.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} kg cru → <span style={{ color: PF.good }}>{cuitTotal.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} kg cuit</span>
                    {autresFourneesSelectionnees.length > 0 && <span style={{ color: PF.navy }}>(+{poidsAutresFournees.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} kg de {autresFourneesSelectionnees.length} autre{autresFourneesSelectionnees.length > 1 ? "s" : ""})</span>}
                  </span>
                  {(R.revenuTotalGlobal > 0 || R.nbPotsTotal > 0) && (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap", background: "#f6efdd", borderRadius: 8, padding: "7px 11px", fontSize: 13, fontWeight: 700, color: C.ink }}>
                      Marge brute totale (achat → revente, tous conditionnements) : <span style={{ color: R.margeTotaleGlobal >= 0 ? PF.good : PF.warn, fontSize: 15 }}>{eur2(R.margeTotaleGlobal)}</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })()}

          <div style={{ background: "#f6efdd", border: `1px solid ${PF.yellow}55`, borderRadius: 12, padding: 12, marginBottom: 14, display: "flex", alignItems: "flex-end", gap: 12, flexWrap: "wrap" }}>
            <div style={{ flex: "1 1 160px", minWidth: 140 }}>
              <Lbl>Prix de vente au kg (repère)</Lbl>
              <input inputMode="decimal" value={f.px_vente_kg == null ? "" : String(f.px_vente_kg).replace(".", ",")} placeholder="ex. 35" onChange={(e) => change({ px_vente_kg: e.target.value.replace(",", ".") })} style={{ ...inp(), marginTop: 4, fontSize: 17, fontWeight: 700 }} />
            </div>
            <div style={{ fontSize: 12.5, color: C.soft, flex: "2 1 220px" }}>Renseigne un prix au kg : chaque format ci-dessous affiche et calcule automatiquement son prix de vente suggéré (tape un chiffre pour le remplacer).</div>
          </div>

          {isPissa && (
            <div style={{ background: "#eef3f6", border: `1px solid ${PF.navy}33`, borderRadius: 12, padding: 13, marginBottom: 14 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: PF.navy, marginBottom: 8, display: "flex", alignItems: "center", gap: 7 }}><Package size={15} /> Pissaladière — vendue en plaque (hors pots)</div>
              <div style={{ fontSize: 12.5, color: C.soft, marginBottom: 9, lineHeight: 1.4 }}>Ce poids est déduit du total avant le calcul des pots. Renseigne aussi le prix de vente pour suivre la marge des plaques séparément des pots.</div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {NF("Poids par plaque", "pissa_poids_plaque", "kg", "0", f, (k, v) => change({ [k]: v }))}
                {NF("Nombre de plaques", "pissa_nb_plaques", "", "0", f, (k, v) => change({ [k]: v }))}
                {NF("Prix de vente / plaque", "pissa_px_vente", "€", "0", f, (k, v) => change({ [k]: v }))}
              </div>
              <div style={{ marginTop: 10 }}>
                <Lbl>Les plaques alimentent le produit</Lbl>
                <select value={f.pissa_plaque_pid || ""} onChange={(e) => change({ pissa_plaque_pid: e.target.value || null })} style={{ ...inp(), marginTop: 3 }}>
                  <option value="">— non lié —</option>
                  {(products || []).map((pr) => <option key={pr.id} value={pr.id}>{pr.name}{pr.unit ? " · " + pr.unit : ""}</option>)}
                </select>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
                {R.poidsPissa > 0 && (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#f6efdd", borderRadius: 8, padding: "6px 10px", fontSize: 12.5, fontWeight: 700, color: C.ink }}>Poids pissaladière <span style={{ color: PF.navy }}>{R.poidsPissa.toFixed(2)} kg</span></span>
                )}
                {R.poidsDispoPots != null && (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#f6efdd", borderRadius: 8, padding: "6px 10px", fontSize: 12.5, fontWeight: 700, color: C.ink }}>Poids disponible pour les pots <span style={{ color: PF.good }}>{R.poidsDispoPots.toFixed(2)} kg</span></span>
                )}
                {R.coutPlaque != null && (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#f6efdd", borderRadius: 8, padding: "6px 10px", fontSize: 12.5, fontWeight: 700, color: C.ink }}>Coût / plaque <span style={{ color: PF.navy }}>{eur3(R.coutPlaque)}</span></span>
                )}
                {R.pxVentePlaque != null && (
                  <>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#f6efdd", borderRadius: 8, padding: "6px 10px", fontSize: 12.5, fontWeight: 700, color: C.ink }}>Marge/plaque <span style={{ color: R.margePlaqueUnit >= 0 ? PF.good : PF.warn }}>{eur3(R.margePlaqueUnit)}</span></span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#f6efdd", borderRadius: 8, padding: "6px 10px", fontSize: 12.5, fontWeight: 700, color: C.ink }}>Total ventes plaques <span style={{ color: PF.navy }}>{eur2(R.revenuPlaques)}</span></span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#f6efdd", borderRadius: 8, padding: "6px 10px", fontSize: 12.5, fontWeight: 700, color: C.ink }}>Marge totale plaques <span style={{ color: R.margePlaquesTotal >= 0 ? PF.good : PF.warn }}>{eur2(R.margePlaquesTotal)}</span></span>
                  </>
                )}
              </div>
            </div>
          )}

          {(f.pots || []).map((p, i) => { const pl = R.potLines[i] || {}; const cTot = pl.coutUnitaireTotal; const labels = isPissa ? POT_TYPE_LABELS[p.type || "pot"] : FAM.packLabels; const unitWord = isPissa && p.type === "kit" ? "kit" : FAM.unitWord; return (
            <div key={i} style={{ border: `1px solid ${C.line}`, borderRadius: 12, padding: 12, marginBottom: 10, background: "#fff" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, flexWrap: "wrap", gap: 8 }}>
                <b style={{ fontSize: 13, color: PF.navy }}>Format {i + 1}</b>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {isPissa && (
                    <div style={{ display: "flex", background: "#f3ede0", borderRadius: 8, padding: 2 }}>
                      {["pot", "kit"].map((t) => (
                        <button key={t} onClick={() => { const pots = [...f.pots]; pots[i] = { ...pots[i], type: t }; change({ pots }); }} className="ca-tap" style={{ border: "none", borderRadius: 6, padding: "5px 12px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", background: (p.type || "pot") === t ? PF.navy : "transparent", color: (p.type || "pot") === t ? "#fff" : C.soft, textTransform: "capitalize" }}>{t}</button>
                      ))}
                    </div>
                  )}
                  {f.pots.length > 1 && <button onClick={() => change({ pots: f.pots.filter((_, j) => j !== i) })} className="ca-tap" style={{ background: "transparent", border: "none", color: C.soft, cursor: "pointer", lineHeight: 0 }}><Trash2 size={15} /></button>}
                </div>
              </div>
              {R.poidsDispoPots != null && (
                <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 9, background: "#f6efdd", borderRadius: 8, padding: "7px 10px", fontSize: 12, color: C.ink, fontWeight: 700 }}>
                  <span>Poids disponible avant ce format : <span style={{ color: PF.navy }}>{pl.poidsRestantAvant.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} kg</span></span>
                  <span>Restant après ce format : <span style={{ color: pl.poidsRestantApres > 0 ? PF.good : (pl.poidsRestantApres < 0 ? PF.warn : C.ink) }}>{pl.poidsRestantApres.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} kg</span></span>
                </div>
              )}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
                {NF("Format", "format_g", "g", "0", p, (k, v) => { const pots = [...f.pots]; pots[i] = { ...pots[i], [k]: v }; change({ pots }); })}
                {labels[0] && NF(labels[0], "px_bocal", "€", "0", p, (k, v) => { const pots = [...f.pots]; pots[i] = { ...pots[i], [k]: v }; change({ pots }); })}
                {labels[1] && NF(labels[1], "px_capuchon", "€", "0", p, (k, v) => { const pots = [...f.pots]; pots[i] = { ...pots[i], [k]: v }; change({ pots }); })}
                {p.type !== "kit" && labels[2] && NF(labels[2], "px_etiquette", "€", "0", p, (k, v) => { const pots = [...f.pots]; pots[i] = { ...pots[i], [k]: v }; change({ pots }); })}
                <div style={{ flex: "0 1 100px", minWidth: 80, maxWidth: 140 }}>
                  <Lbl>Nb de {unitWord}s</Lbl>
                  <input inputMode="numeric" value={pl.isAutoNb ? (pl.nb || 0) : p.nb} placeholder="0" onChange={(ev) => { const pots = [...f.pots]; pots[i] = { ...pots[i], nb: ev.target.value.replace(/^0+(?=\d)/, "") }; change({ pots }); }} style={{ ...inp(), marginTop: 3, padding: "7px 9px", fontSize: 15, fontWeight: 700, color: C.ink, background: pl.isAutoNb ? "#f6efdd" : "#fff" }} />
                </div>
              </div>
              <div style={{ marginTop: 9 }}>
                <Lbl>Ce format alimente le produit</Lbl>
                <select value={p.pid || ""} onChange={(ev) => { const pots = [...f.pots]; pots[i] = { ...pots[i], pid: ev.target.value || null }; change({ pots }); }} style={{ ...inp(), marginTop: 3 }}>
                  <option value="">— non lié —</option>
                  {(products || []).map((pr) => <option key={pr.id} value={pr.id}>{pr.name}{pr.unit ? " · " + pr.unit : ""}</option>)}
                </select>
              </div>
              {p.type === "kit" && (
                <div style={{ marginTop: 10 }}>
                  <Lbl>Accompagnements (huile, anchois, olive…)</Lbl>
                  {/* Un accompagnement est une ligne de recette : mêmes colonnes, même en-tête. */}
                  {/* Un accompagnement est une ligne de recette : MÊMES cellules que partout. */}
                  <div className="pf-ing">
                    {(p.accompagnements || []).map((a, ai) => (
                      <div key={ai}>
                        <input value={a.label || ""} placeholder="ex. Huile" onChange={(ev) => { const pots = [...f.pots]; const acc = [...(pots[i].accompagnements || [])]; acc[ai] = { ...acc[ai], label: ev.target.value }; pots[i] = { ...pots[i], accompagnements: acc }; change({ pots }); }} style={{ ...inp(), marginTop: 4, fontSize: 13 }} />
                        <div style={{ display: "flex", gap: 3, marginTop: 3 }}>
                          <input inputMode="decimal" value={a.qty == null ? "" : String(a.qty).replace(".", ",")} placeholder="0" onChange={(ev) => { const pots = [...f.pots]; const acc = [...(pots[i].accompagnements || [])]; acc[ai] = { ...acc[ai], qty: ev.target.value.replace(",", ".") }; pots[i] = { ...pots[i], accompagnements: acc }; change({ pots }); }} style={{ ...inp(), marginTop: 4, fontSize: 15, fontWeight: 700 }} />
                          <select value={a.unit || "piece"} onChange={(ev) => { const pots = [...f.pots]; const acc = [...(pots[i].accompagnements || [])]; acc[ai] = { ...acc[ai], unit: ev.target.value }; pots[i] = { ...pots[i], accompagnements: acc }; change({ pots }); }} style={{ ...inp(), marginTop: 4, fontSize: 12.5, padding: "9px 5px" }}>
                          <option value="g">g</option>
                          <option value="kg">kg</option>
                          <option value="ml">ml</option>
                          <option value="cl">cl</option>
                          <option value="L">L</option>
                          <option value="piece">pièce</option>
                          </select>
                          <button onClick={() => { const pots = [...f.pots]; pots[i] = { ...pots[i], accompagnements: (pots[i].accompagnements || []).filter((_, j) => j !== ai) }; change({ pots }); }} className="ca-tap" style={{ background: "transparent", border: `1px solid ${C.line}`, color: C.soft, borderRadius: 9, width: 36, height: 36, cursor: "pointer", flexShrink: 0 }}><Trash2 size={14} /></button>
                        </div>
                        <div style={{ marginTop: 7 }}>
                          <Lbl>Prix <span style={{ fontWeight: 400, color: C.soft }}>({(EXTRA_UNITS[a.unit] || EXTRA_UNITS.piece).pu})</span></Lbl>
                          <input inputMode="decimal" value={a.price == null ? "" : String(a.price).replace(".", ",")} placeholder="0" onChange={(ev) => { const pots = [...f.pots]; const acc = [...(pots[i].accompagnements || [])]; acc[ai] = { ...acc[ai], price: ev.target.value.replace(",", ".") }; pots[i] = { ...pots[i], accompagnements: acc }; change({ pots }); }} style={{ ...inp(), marginTop: 4, fontSize: 15, fontWeight: 700 }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => { const pots = [...f.pots]; pots[i] = { ...pots[i], accompagnements: [...(pots[i].accompagnements || []), { label: "", qty: "", price: "", unit: "piece" }] }; change({ pots }); }} className="ca-tap" style={{ marginTop: 8, background: "#fff", border: `1px dashed ${C.jam}`, color: C.jam, borderRadius: 8, padding: "6px 11px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}><Plus size={12} /> Ajouter un accompagnement</button>
                </div>
              )}
              {FAM.key === "grande_fournee" && pfNum(p.nb) > 0 && pfNum(p.format_g) > 0 && (
                <div style={{ marginTop: 8 }}>
                  <button onClick={() => {
                    const poidsCuitNecessaire = pfNum(p.nb) * (pfNum(p.format_g) / 1000);
                    const q = poidsCuitNecessaire / 0.9; // poids cru nécessaire (rendement 90%), kg
                    change({
                      oignon_kg: Math.round(q * 1000) / 1000,
                      ...pfSuggestRecipe(f, q),
                      poids_fini_kg: Math.round(poidsCuitNecessaire * 100) / 100,
                    });
                  }} className="ca-tap" style={{ background: "#fff", border: `1.5px dashed ${PF.navy}`, color: PF.navy, borderRadius: 8, padding: "8px 12px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}>← Calculer les achats nécessaires pour {p.nb} {unitWord}(s)</button>
                </div>
              )}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 9, marginTop: 9, alignItems: "flex-end" }}>
                <div style={{ flex: "1 1 120px", minWidth: 110 }}>
                  <Lbl>Coefficient de vente</Lbl>
                  <input inputMode="decimal" value={p.coef_vente == null ? "" : String(p.coef_vente).replace(".", ",")} placeholder="ex. 3" onChange={(e) => { const pots = [...f.pots]; pots[i] = { ...pots[i], coef_vente: e.target.value.replace(",", ".") }; change({ pots }); }} style={{ ...inp(), marginTop: 4, fontSize: 17, fontWeight: 700 }} />
                </div>
                {(() => {
                  const isEmpty = p.px_vente === "" || p.px_vente == null;
                  const dv = isEmpty ? pl.pxVenteSuggere : p.px_vente;
                  return (
                    <div style={{ flex: "1 1 120px", minWidth: 110 }}>
                      <Lbl>Prix de vente <span style={{ color: C.soft, fontWeight: 400 }}> (€)</span></Lbl>
                      <input inputMode="decimal" value={dv == null || dv === "" ? "" : String(dv).replace(".", ",")} placeholder="0" onChange={(e) => { const pots = [...f.pots]; pots[i] = { ...pots[i], px_vente: e.target.value.replace(",", ".") }; change({ pots }); }} style={{ ...inp(), marginTop: 4, fontSize: 17, fontWeight: 700, color: isEmpty && dv != null ? PF.navy : C.ink }} />
                    </div>
                  );
                })()}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 10, fontSize: 12, color: C.ink, fontWeight: 700, alignItems: "center" }}>
                {(() => {
                  const coef = pfNum(p.coef_vente);
                  if (!coef || !cTot) return null;
                  const suggestion = Math.round(cTot * coef * 100) / 100;
                  const dejaBon = pfNum(p.px_vente) === suggestion;
                  return (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "#f3ece0", borderRadius: 8, padding: "4px 9px" }}>
                      <Percent size={13} color={PF.navy} />
                      <span>≈ <span style={{ color: PF.navy }}>{eur2(suggestion)}</span> suggéré (coût {eur3(cTot)} × {coef.toLocaleString("fr-FR")}) → marge <span style={{ color: PF.good }}>{eur3(suggestion - cTot)}</span></span>
                      {!dejaBon && <button onClick={() => { const pots = [...f.pots]; pots[i] = { ...pots[i], px_vente: suggestion }; change({ pots }); }} className="ca-tap" style={{ background: PF.navy, color: "#fff", border: "none", borderRadius: 6, padding: "3px 9px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Appliquer</button>}
                    </span>
                  );
                })()}
                {(() => {
                  const pxKg = pfNum(f.px_vente_kg);
                  // une seule suggestion à la fois : le coefficient prime s'il est renseigné, sinon le prix au kilo
                  if (pfNum(p.coef_vente) && cTot) return null;
                  if (!pxKg || !pfNum(p.format_g)) return null;
                  const suggestion = Math.ceil(pxKg * pfNum(p.format_g) / 1000);
                  const dejaBon = pfNum(p.px_vente) === suggestion;
                  return (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "#eef3f6", borderRadius: 8, padding: "4px 9px" }}>
                      <Wallet size={13} color={PF.navy} />
                      <span>≈ <span style={{ color: PF.navy }}>{eur2(suggestion)}</span> suggéré ({pxKg.toLocaleString("fr-FR")} €/kg × {pfNum(p.format_g)} g)</span>
                      {!dejaBon && <button onClick={() => { const pots = [...f.pots]; pots[i] = { ...pots[i], px_vente: suggestion }; change({ pots }); }} className="ca-tap" style={{ background: PF.navy, color: "#fff", border: "none", borderRadius: 6, padding: "3px 9px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Appliquer</button>}
                    </span>
                  );
                })()}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10, paddingTop: 10, borderTop: `1px solid ${C.line}` }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#f6efdd", borderRadius: 8, padding: "6px 10px", fontSize: 12.5, fontWeight: 700, color: C.ink }}>Coût/{unitWord} <span style={{ color: PF.navy }}>{eur3(cTot)}</span></span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#f6efdd", borderRadius: 8, padding: "6px 10px", fontSize: 12.5, fontWeight: 700, color: C.ink }}>Marge/{unitWord} <span style={{ color: pl.margeUnitaire >= 0 ? PF.good : PF.warn }}>{eur3(pl.margeUnitaire)}</span></span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#f6efdd", borderRadius: 8, padding: "6px 10px", fontSize: 12.5, fontWeight: 700, color: C.ink }}>Coef <span style={{ color: PF.ochre }}>{pl.coefUnitaire ? "×" + pl.coefUnitaire.toFixed(2) : "—"}</span></span>
                {pfNum(p.nb) > 0 && pfNum(p.px_vente) > 0 && <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#f6efdd", borderRadius: 8, padding: "6px 10px", fontSize: 12.5, fontWeight: 700, color: C.ink }}>Total ventes <span style={{ color: PF.navy }}>{eur2(pfNum(p.nb) * pfNum(p.px_vente))}</span></span>}
                {pfNum(p.nb) > 0 && pl.margeUnitaire != null && <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#f6efdd", borderRadius: 8, padding: "6px 10px", fontSize: 12.5, fontWeight: 700, color: C.ink }}>Marge totale <span style={{ color: pl.margeUnitaire >= 0 ? PF.good : PF.warn }}>{eur2(pfNum(p.nb) * pl.margeUnitaire)}</span></span>}
              </div>
              {cTot !== null && (
                <div style={{ fontSize: 12, color: C.ink, fontWeight: 700, marginTop: 6, lineHeight: 1.5 }}>
                  détail matière : coût de revient {eur3(R.coutKg)}/kg × {pfNum(p.format_g)} g = <span style={{ color: PF.navy }}>{eur3(pl.coutUnitaireProduit)}</span> (produit)
                  <br />détail emballage : {p.type === "kit"
                    ? [labels[0] && `${eur3(p.px_bocal)} (${labels[0]})`, labels[1] && `${eur3(p.px_capuchon)} (${labels[1]})`, ...(p.accompagnements || []).map((a) => a.label && `${eur3((pfNum(a.qty) / (EXTRA_UNITS[a.unit] || EXTRA_UNITS.piece).div) * pfNum(a.price))} (${a.label})`)].filter(Boolean).join(" + ")
                    : [labels[0], labels[1], labels[2]].map((l, li) => l && `${eur3([p.px_bocal, p.px_capuchon, p.px_etiquette][li])} (${l})`).filter(Boolean).join(" + ")
                  } = <span style={{ color: PF.navy }}>{eur3(pl.coutUnitaireEmballage)}</span>
                  <br />coût total : {eur3(pl.coutUnitaireProduit)} (produit) + {eur3(pl.coutUnitaireEmballage)} (emballage) = <span style={{ color: PF.navy }}>{eur3(cTot)}</span> (coût du {unitWord})
                  {pl.margeUnitaire != null && <><br />marge : {eur2(pl.pxVenteEffectif)} (prix de vente) − {eur3(cTot)} (coût) = <span style={{ color: pl.margeUnitaire >= 0 ? PF.good : PF.warn }}>{eur3(pl.margeUnitaire)}</span></>}
                </div>
              )}
            </div>
          ); })}
          {(f.pots || []).length > 0 && R.poidsDispoPots != null && (() => {
            const dernierePl = R.potLines.length > 0 ? R.potLines[R.potLines.length - 1] : null;
            const finalRestant = dernierePl && dernierePl.poidsRestantApres != null ? dernierePl.poidsRestantApres : R.poidsDispoPots;
            return (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "wrap", background: "#f6efdd", borderRadius: 10, padding: "11px 15px", fontSize: 16, fontWeight: 700, color: C.ink, marginBottom: 14 }}>
                <Package size={18} color={PF.navy} />
                Poids restant après plaques + pots : <span style={{ color: finalRestant >= 0 ? PF.good : PF.warn, fontSize: 19 }}>{finalRestant.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} kg</span>
              </span>
            );
          })()}
          <button onClick={() => change({ pots: [...(f.pots || []), { format_g: "", px_bocal: "", px_capuchon: "", px_etiquette: "", nb: "", px_vente: "" }] })} className="ca-tap" style={{ background: "#fff", border: `1px dashed ${C.jam}`, color: C.jam, borderRadius: 10, padding: "9px 13px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><Plus size={14} /> Ajouter un format</button>

          {(R.revenuTotalGlobal > 0 || R.nbPotsTotal > 0) && (
            <div style={{ marginTop: 14, background: PF.navy, color: "#fff", borderRadius: 14, padding: "15px 18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: ".05em", opacity: .8 }}>Total ventes ({R.nbPotsTotal} {FAM.unitWord}(s){isPissa && R.nbPlaques > 0 ? ` + ${R.nbPlaques} plaque(s)` : ""})</span>
                <b style={{ fontSize: 26, fontWeight: 800 }}>{eur2(R.revenuTotalGlobal)}</b>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 12.5, opacity: .85 }}>
                <span>Marge totale</span><b>{eur2(R.margeTotaleGlobal)}</b>
              </div>
            </div>
          )}

          {R.ecartPoids != null && Math.abs(R.ecartPoids) > 0.05 && (
            <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 700, color: R.ecartPoids < 0 ? "#fff" : C.ink, background: R.ecartPoids < 0 ? PF.warn : "#f6efdd", borderRadius: 10, padding: "12px 14px" }}>
              {R.ecartPoids < 0 ? <AlertTriangle size={18} style={{ flexShrink: 0 }} /> : <Package size={18} style={{ flexShrink: 0 }} />}
              <span>Écart poids : {R.ecartPoids > 0 ? "+" : ""}{R.ecartPoids.toFixed(2)} kg entre le poids disponible pots ({R.poidsDispoPots ? R.poidsDispoPots.toFixed(2) : "—"} kg) et les pots remplis ({R.poidsAlloue.toFixed(2)} kg).</span>
            </div>
          )}
          </BlocPliant>
        </div>
      )}

      {/* Fiche sanitaire = section 6 de la page (data.hygiene, aucune migration). La fenêtre
          FicheHygiene reste ouvrable pour le détail (origine, bacs, responsable) et la recherche de lot. */}
      <div id="et-san" className="fiche-sec" style={{ ...card() }}>
        <EtapeFournee n={numEtape("san")} titre="Fiche sanitaire" sous="Contrôle hygiène : liée au lot, à la date et au lieu de cette fournée" />
        <FicheSanitaire f={f} change={change} batches={batches} profile={profile} onOuvrir={() => setHygieneOuverte(true)} />
      </div>
      </div>
      <aside className="fiche-side" aria-label="Résumé de la fournée">
        {heroCards(R, FAM)}
      </aside>
      </div>
      {hygieneOuverte && <FicheHygiene f={f} change={change} profile={profile} batches={batches} onClose={() => setHygieneOuverte(false)} />}

      <button onClick={() => { setValidErreur(null); setConfirmValide({}); }} className="ca-tap fiche-valider-bas" style={{ width: "100%", marginTop: 6, marginBottom: 24, background: C.jam, color: "#fff", border: "none", borderRadius: 14, padding: "16px", fontWeight: 700, fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 9 }}><Check size={19} /> Valider la fournée (met à jour le stock)</button>

      {confirmValide && (
        <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "#16140Fdd", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: C.paper, borderRadius: 18, width: "100%", maxWidth: 460, maxHeight: "90vh", overflowY: "auto", padding: "22px 20px 18px" }}>
            <div style={{ textAlign: "center", marginBottom: 14 }}>
              <div style={{ width: 50, height: 50, borderRadius: "50%", background: "#3F7A4B18", display: "grid", placeItems: "center", margin: "0 auto 8px" }}><Check size={26} color={C.ok} /></div>
              <h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 26, margin: 0, color: C.jam }}>Valider la fournée</h2>
              <p style={{ fontSize: 12.5, color: C.soft, margin: "4px 0 0" }}>Le stock et le prix d'achat de ces produits vont être mis à jour. Un prix de vente déjà fixé n'est jamais modifié.</p>
            </div>
            {/* §5.11 — Ce qui entre en stock entre sous un numéro de lot. Sans fiche de fabrication,
                le stock est bien mis à jour mais rien ne permet de dire, plus tard, de quelle
                fournée vient le pot en rayon. On le signale ici, sans bloquer la validation. */}
            {lignesV.length > 0 && (
              (cur.hygiene && cur.hygiene.lot)
                ? <div style={{ fontSize: 12.5, color: C.ink, background: "#3F7A4B14", border: `1px solid ${C.ok}44`, borderRadius: 10, padding: "10px 13px", marginBottom: 12, lineHeight: 1.5 }}>
                    Ces unités entrent en stock sous le lot <b style={{ color: C.ok }}>{cur.hygiene.lot}</b>
                    {cur.hygiene.date_fab ? <> · fabriqué le <b>{frDate(cur.hygiene.date_fab)}</b></> : null}
                    {pfNum(cur.hygiene.dlc_jours) > 0 && cur.hygiene.date_fab ? <> · DLC <b>{frDate(jourPlus(cur.hygiene.date_fab, pfNum(cur.hygiene.dlc_jours)))}</b></> : null}.
                    {lotDoublons.length > 0 && (
                      <div style={{ marginTop: 8, color: PF.warn, fontWeight: 700, display: "flex", gap: 7, alignItems: "flex-start" }}><AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} /> Ce n° de lot est déjà porté par {lotDoublons.length} autre{lotDoublons.length > 1 ? "s" : ""} fournée{lotDoublons.length > 1 ? "s" : ""}.
                        <button onClick={creerLot} className="ca-tap" style={{ background: "#fff", border: `1.5px solid ${C.jam}`, color: C.jam, borderRadius: 8, padding: "4px 9px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Prendre le prochain libre</button>
                      </div>
                    )}
                  </div>
                : <div style={{ fontSize: 12.5, color: C.ink, background: "#f6efdd", border: `1px solid ${C.caramel}44`, borderRadius: 10, padding: "10px 13px", marginBottom: 12, lineHeight: 1.5 }}>
                    <b style={{ color: C.caramel }}>Pas encore de n° de lot.</b> Le stock sera mis à jour quand même, mais sans traçabilité : impossible de dire ensuite de quelle fournée vient le pot en rayon. Le numéro, la date et la DLC sont proposés automatiquement.
                    <button onClick={creerLot} className="ca-tap" style={{ display: "block", marginTop: 8, background: "#fff", border: `1.5px solid ${C.jam}`, color: C.jam, borderRadius: 9, padding: "8px 12px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}>Créer le n° de lot</button>
                  </div>
            )}
            {suggLiaison.length > 0 && (
              <div style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 12, padding: "11px 13px", marginBottom: 10 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: C.ink, marginBottom: 6 }}>Formats pas encore reliés à un produit</div>
                {suggLiaison.map((sg) => (
                  <div key={sg.i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, fontSize: 12.5, color: C.ink, padding: "4px 0", flexWrap: "wrap" }}>
                    <span style={{ minWidth: 0 }}>Format {pfNum(sg.format_g)} g → <b>{sg.nom}</b>{sg.unit ? ` · ${sg.unit}` : ""}</span>
                    <button onClick={() => relierFormat(sg)} className="ca-tap" style={{ background: C.jam, color: "#fff", border: "none", borderRadius: 8, padding: "6px 11px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Relier le format</button>
                  </div>
                ))}
              </div>
            )}
            {lignesV.length === 0 ? (
              <div style={{ fontSize: 13, color: C.caramel, fontWeight: 600, textAlign: "center", background: "#faece5", borderRadius: 10, padding: "12px 14px", marginBottom: 14 }}>Aucun format n'est relié à un produit. Dans l'onglet « Contenants & vente », choisissez « Ce format alimente le produit » pour chaque format avant de valider.</div>
            ) : lignesV.map((l, i) => {
              const delta = l.nb - (l.dejaApplique || 0);
              return (
              <div key={i} style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 12, padding: "12px 14px", marginBottom: 9 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <span style={{ fontWeight: 700, fontSize: 14, color: C.ink }}>{l.nom}</span>
                  <span style={{ fontSize: 12, color: C.soft }}>{l.unit}</span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, fontSize: 12.5, fontWeight: 700 }}>
                  {delta === 0 ? (
                    <span style={{ background: "#f6efdd", borderRadius: 7, padding: "5px 9px", color: C.soft }}>Stock inchangé · les {l.nb} sont déjà appliqués</span>
                  ) : (
                    <span style={{ background: "#f6efdd", borderRadius: 7, padding: "5px 9px", color: C.ink }}>Stock {l.stockAvant} → <span style={{ color: delta > 0 ? PF.good : PF.warn }}>{Math.max(0, l.stockAvant + delta)}</span> ({delta > 0 ? "+" : ""}{delta}){l.dejaApplique > 0 && <span style={{ color: C.soft }}> · {l.dejaApplique} déjà appliqués</span>}</span>
                  )}
                  {l.cout != null && <span style={{ background: "#f6efdd", borderRadius: 7, padding: "5px 9px", color: C.ink }}>Achat <span style={{ color: PF.navy }}>{eur3(l.cout)}</span></span>}
                  {l.prix != null && <span style={{ background: "#f6efdd", borderRadius: 7, padding: "5px 9px", color: C.ink }}>Vente <span style={{ color: PF.navy }}>{eur2(l.prix)}</span>{l.prixFige && <span style={{ color: C.soft }}> · prix boutique conservé</span>}</span>}
                  {l.cout != null && l.prix != null && l.cout > 0 && <span style={{ background: "#f6efdd", borderRadius: 7, padding: "5px 9px", color: C.ink }}>Marge <span style={{ color: (l.prix - l.cout) >= 0 ? PF.good : PF.warn }}>{eur2(l.prix - l.cout)}</span></span>}
                </div>
              </div>
              );
            })}
            {validErreur && (
              <div role="alert" style={{ background: "#faece5", border: `1.5px solid ${PF.warn}`, borderRadius: 12, padding: "11px 13px", marginBottom: 10, fontSize: 12.5, color: C.ink, lineHeight: 1.5 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7, color: PF.warn, fontWeight: 700, marginBottom: 4 }}><AlertTriangle size={16} style={{ flexShrink: 0 }} /> La mise à jour n&apos;est pas terminée</div>
                {validErreur.map((e, i) => <div key={i}>{e.nom ? <><b>{e.nom}</b> : </> : null}{e.erreur}</div>)}
                <div style={{ marginTop: 5, color: C.soft }}>Ce qui a échoué n&apos;est pas noté comme appliqué : vous pouvez réessayer sans double comptage.</div>
              </div>
            )}
            <button disabled={lignesV.length === 0 || validEnCours} onClick={async () => {
              if (validEnCours) return;
              setValidEnCours(true); setValidErreur(null);
              clearTimeout(timer.current);
              try {
                const nouveaux = lignesV.filter((l) => (l.nb - (l.dejaApplique || 0)) > 0);
                const { snapshot, echecs } = await validerEtPousserStock(cur, R);
                // l'écran doit porter le snapshot : sinon la prochaine sauvegarde automatique réécrirait l'ancien
                const nf = { ...cur, stock_applique: snapshot };
                aEnregistrer.current = nf; setCur(nf);
                const enregistre = await persist(nf);
                const erreurs = echecs.map((e) => ({ nom: e.nom, erreur: `stock non mis à jour (${e.erreur})` }));
                if (!enregistre) erreurs.push({ nom: "", erreur: "la fournée n'a pas pu être enregistrée (connexion). Réessayez : le stock déjà poussé ne sera pas compté deux fois." });
                if (erreurs.length) { setValidErreur(erreurs); return; }
                setConfirmValide(null);
                // on ne propose l'annonce que pour ce qui vient réellement d'entrer en stock
                if (nouveaux.length) { setAnnonce({ lignes: nouveaux }); setAnnonceCopiee(false); } else { setView("list"); }
              } catch (e) {
                setValidErreur([{ nom: "", erreur: (e && e.message) || "erreur inattendue" }]);
              } finally {
                setValidEnCours(false);
              }
            }} className="ca-tap" style={{ width: "100%", marginTop: 6, background: lignesV.length === 0 || validEnCours ? C.line : C.jam, color: lignesV.length === 0 || validEnCours ? C.soft : "#fff", border: "none", borderRadius: 13, padding: "15px", fontWeight: 700, fontSize: 15.5, cursor: lignesV.length === 0 || validEnCours ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>{validEnCours ? "Mise à jour en cours…" : <><Check size={18} /> Confirmer et mettre à jour</>}</button>
            <button disabled={validEnCours} onClick={() => setConfirmValide(null)} className="ca-tap" style={{ width: "100%", marginTop: 8, background: "transparent", color: C.soft, border: `1px solid ${C.line}`, borderRadius: 13, padding: "12px", fontWeight: 600, fontSize: 13.5, cursor: "pointer" }}>Annuler</button>
          </div>
        </div>
      )}

      {/* Boucle production → clients : une fournée validée, ce sont des produits de nouveau disponibles.
          Message prêt à coller dans la liste de diffusion WhatsApp (WhatsApp interdit l'envoi groupé par lien). */}
      {annonce && (() => {
        const abonnes = (clients || []).filter((c) => c.optin);
        const nom = (profile && profile.name) || "Comme Avant";
        const msg = `Nouvelle fournée chez ${nom} !\n\nTout juste sortis du chaudron :\n${annonce.lignes.map((l) => `• ${l.nom}${l.unit ? ` (${l.unit})` : ""}`).join("\n")}\n\nÀ retrouver au marché ce week-end. Vous pouvez réserver par retour de message.`;
        return (
          <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "#16140Fdd", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
            <div style={{ background: C.paper, borderRadius: 18, width: "100%", maxWidth: 460, maxHeight: "90vh", overflowY: "auto", padding: "22px 20px 18px" }}>
              <div style={{ textAlign: "center", marginBottom: 14 }}>
                <div style={{ width: 50, height: 50, borderRadius: "50%", background: "#3F7A4B18", display: "grid", placeItems: "center", margin: "0 auto 8px" }}><Check size={26} color={C.ok} /></div>
                <h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 26, margin: 0, color: C.jam }}>Fournée enregistrée</h2>
                <p style={{ fontSize: 12.5, color: C.soft, margin: "4px 0 0" }}>Le stock est à jour. Prévenez les clients qui ont demandé à l'être.</p>
              </div>
              <div style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 12, padding: "12px 14px", fontSize: 13, color: C.ink, lineHeight: 1.55, whiteSpace: "pre-wrap", marginBottom: 12 }}>{msg}</div>
              <div style={{ fontSize: 12.5, color: C.soft, marginBottom: 12, lineHeight: 1.5 }}>
                {abonnes.length > 0
                  ? <><b style={{ color: C.ink }}>{abonnes.length} client{abonnes.length > 1 ? "s" : ""}</b> {abonnes.length > 1 ? "ont" : "a"} demandé à être prévenu. Copiez le message, puis collez-le dans votre <b>liste de diffusion WhatsApp</b> (ou utilisez l'onglet Publimail pour envoyer un par un).</>
                  : <>Aucun client n'a encore coché « Prévenez-moi des nouvelles fournées » sur la boutique. Le message reste copiable pour vos réseaux.</>}
              </div>
              <button onClick={() => { copyText(msg); setAnnonceCopiee(true); setTimeout(() => setAnnonceCopiee(false), 1800); }} className="ca-tap" style={{ width: "100%", background: C.jam, color: "#fff", border: "none", borderRadius: 13, padding: "15px", fontWeight: 700, fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                {annonceCopiee ? <><Check size={18} /> Message copié</> : <><Copy size={17} /> Copier le message</>}
              </button>
              <button onClick={() => { setAnnonce(null); setView("list"); }} className="ca-tap" style={{ width: "100%", marginTop: 8, background: "transparent", color: C.soft, border: `1px solid ${C.line}`, borderRadius: 13, padding: "12px", fontWeight: 600, fontSize: 13.5, cursor: "pointer" }}>Plus tard</button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

// Le tableau de bord empilait onze cartes dépliées : scroll interminable sur mobile.
// Seuls la période, les indicateurs et la courbe restent ouverts ; le reste se déplie à la demande,
// avec un résumé dans l'en-tête pour savoir s'il y a quelque chose dedans sans l'ouvrir.
// Déclaré au niveau module : défini dans ProStats, React y verrait un type neuf à chaque rendu
// et remonterait tout le sous-arbre (donuts, listes) sans raison.
function BlocPliant({ titre, resume, ouvert, onToggle, children }) {
  return (
    <div style={{ ...card(), padding: ouvert ? 16 : "13px 16px" }}>
      <button onClick={onToggle} className="ca-tap" style={{ width: "100%", background: "transparent", border: "none", padding: 0, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, cursor: "pointer", textAlign: "left" }}>
        <span style={{ minWidth: 0 }}>
          <span style={{ ...h2, marginBottom: 0, display: "block" }}>{titre}</span>
          {resume ? <span style={{ display: "block", fontSize: 12, color: C.soft, marginTop: 3 }}>{resume}</span> : null}
        </span>
        <ChevronDown size={19} color={C.soft} style={{ flexShrink: 0, transform: ouvert ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
      </button>
      {ouvert && <div style={{ marginTop: 14 }}>{children}</div>}
    </div>
  );
}

function ProStats({ sales, orders, visits, clients, products, batches, rendement, onRefresh, loading, onCaisse }) {
  const [periodeOuverte, setPeriodeOuverte] = useState(false); // détail de la période affichée (touche sur le CA)
  const [gran, setGran] = useState("mois");   // jour | semaine | mois | annee
  const [off, setOff] = useState(0);          // 0 = période en cours, -1 = précédente...
  const [drill, setDrill] = useState(null);   // index de la sous-période ouverte
  const [autresOpen, setAutresOpen] = useState(false); // detail de la part "Autres" du donut
  const [calDay, setCalDay] = useState(null); // jour précis choisi via le calendrier (iso)
  const [calOpen, setCalOpen] = useState(true);
  const [matiere, setMatiere] = useState(null);   // matière ouverte au clic sur le camembert
  const [vueConso, setVueConso] = useState("semaine"); // semaine | mois | annee
  const [blocs, setBlocs] = useState({});         // sections dépliées (toutes fermées au départ)
  const [voirTout, setVoirTout] = useState({});   // listes longues : 6 lignes, puis « voir tout »
  const plus = (cle, total, montres) => total > montres && (
    <button onClick={() => setVoirTout((v) => ({ ...v, [cle]: true }))} className="ca-tap" style={{ marginTop: 10, background: "transparent", border: `1px solid ${C.line}`, color: C.jam, borderRadius: 10, padding: "8px 13px", fontSize: 14.5, fontWeight: 700, cursor: "pointer" }}>Voir les {total - montres} autres</button>
  );

  const MOIS = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
  const M3 = ["Jan","Fév","Mar","Avr","Mai","Juin","Juil","Août","Sep","Oct","Nov","Déc"];
  const JN = ["Dim","Lun","Mar","Mer","Jeu","Ven","Sam"];

  // Même définition du CA partout (fluxCA, CLAUDE.md §5.3 bis) : ventes en caisse + commandes en ligne VALIDÉES.
  const flux = useMemo(() => fluxCA(sales, orders).map((f) => ({ ts: f.ts, total: f.total, kind: f.kind, items: (f.items || []).map((i) => ({ name: i.name, qty: i.qty || 0, price: Number(i.price) || 0, pid: i.pid || null, cost: Number(i.cost) || 0, offert: !!i.offert })) })), [sales, orders]);
  // prix d'achat d'une ligne vendue : celui figé au moment de la vente, sinon la fiche produit retrouvée par son identifiant (jamais par le nom : 15 noms sont partagés par plusieurs produits)
  // Rattachement par identifiant d'abord. À défaut, par nom — comparé sans casse ni espaces de bord :
  // « Pissaladière » et « pissaladière » sont le même produit et faisaient deux lignes séparées.
  const memeNom = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
  const prodDe = (i) => (i.pid ? (products || []).find((x) => x.id === i.pid) : null) || (products || []).find((x) => memeNom(x.name, i.name)) || null;
  const costOf = (i) => { if (Number(i.cost) > 0) return Number(i.cost); const p = prodDe(i); return p ? Number(p.cost) || 0 : 0; };
  // Clé d'agrégation d'une ligne vendue. `i.pid || i.name` faisait DEUX lignes pour un même produit :
  // celles saisies avec un pid tombaient sous l'identifiant, les anciennes sous le nom.
  // « Pissaladière · à la part » sortait deux fois (195 vendus puis 66). On résout d'abord la fiche.
  const cleProduit = (i) => { const p = prodDe(i); return p ? p.id : (i.name || "—"); };

  // ---- recettes par produit (g d'ingrédient cru par g de produit fini), déduites des fournées ----
  const EXU = { g: 1, kg: 1000, ml: 1, cl: 10, L: 1000, piece: 0 };
  const recettes = useMemo(() => {
    // map: cle -> { ing: {label -> g par g fini}, fini }
    const acc = {};
    (batches || []).forEach((b) => {
      const d = b.data || b;
      if (!fourneeComptee(d)) return;   // fournées d'exemple / simulations exclues
      const estPissa = isPissaFam(d.famille || "");
      // poids fini : champ direct, sinon estimé depuis oignons crus x rendement (pissaladière)
      let fini = Number(d.poids_fini_kg) * 1000;
      if ((!fini || fini <= 0) && estPissa) { const og = Number(d.oignon_kg) || 0; if (og > 0) fini = og * 1000 * ((Number(rendement) || 64.3) / 100); }
      if (!fini || fini <= 0) return;
      // pissaladière : toujours indexée sous une clé fixe (le titre est souvent vide)
      const cle = estPissa ? "pissaladiere" : normNom(d.titre || "");
      if (!cle) return;
      const ings = {};
      // estProduitFini : on écarte les lignes qui sont un produit déjà fabriqué (fournée « kit »),
      // pas une matière achetée. Sans ça, la pissaladière en pot apparaissait comme matière première.
      // cleMatiere : « Melon » et « MELONS » sont la même matière, elles doivent se cumuler
      (d.extra || []).forEach((e) => { if (estProduitFini(e.label)) return; const g = (Number(e.qty) || 0) * (EXU[e.unit] != null ? EXU[e.unit] : 1); if (g > 0 && e.label) { const k = cleMatiere(e.label); ings[k] = (ings[k] || 0) + g; } });
      const dm = (k, mult) => { const v = Number(d[k]) || 0; return v > 0 ? v * (mult || 1) : 0; };
      const addIng = (lbl, g) => { if (g) { const k = cleMatiere(lbl); ings[k] = (ings[k] || 0) + g; } };
      addIng("Oignons", dm("oignon_kg", 1000));
      addIng("Sel", dm("sel_g", 1));
      addIng("Huile d'olive", dm("huile_cl", 10));
      addIng("Anchois", dm("anchois_g", 1));
      addIng("Thym", dm("thym_g", 1));
      addIng("Ail", dm("ail_g", 1));
      if (!acc[cle]) acc[cle] = { ing: {}, fini: 0 };
      Object.entries(ings).forEach(([k, g]) => { acc[cle].ing[k] = (acc[cle].ing[k] || 0) + g; });
      acc[cle].fini += fini;
    });
    const out = {};
    Object.entries(acc).forEach(([cle, v]) => { if (v.fini > 0) { out[cle] = {}; Object.entries(v.ing).forEach(([k, g]) => { out[cle][k] = g / v.fini; }); } });
    return out;
  }, [batches, rendement]);

  const prixMatiere = useMemo(() => {
    // prix moyen au kg par matière, pondéré par les quantités des fournées
    const acc = {}; // label -> { g, euros }
    (batches || []).forEach((b) => {
      const d = b.data || b;
      if (!fourneeComptee(d)) return;
      (d.extra || []).forEach((e) => {
        if (estProduitFini(e.label)) return;   // même règle que pour les recettes
        const g = (Number(e.qty) || 0) * (EXU[e.unit] != null ? EXU[e.unit] : 1);
        const px = Number(e.price) || 0; // prix au kg/L saisi
        if (g > 0 && px > 0 && e.label) { const k = cleMatiere(e.label); if (!acc[k]) acc[k] = { g: 0, euros: 0 }; acc[k].g += g; acc[k].euros += (g / 1000) * px; }
      });
      const addDm = (lbl0, k, mult, pxKey) => { const lbl = cleMatiere(lbl0); const q = (Number(d[k]) || 0) * (mult || 1); const px = Number(d[pxKey]) || 0; if (q > 0 && px > 0) { if (!acc[lbl]) acc[lbl] = { g: 0, euros: 0 }; acc[lbl].g += q; acc[lbl].euros += (q / 1000) * px; } };
      addDm("Oignons", "oignon_kg", 1000, "px_oignon");
      addDm("Sel", "sel_g", 1, "px_sel");
      addDm("Huile d'olive", "huile_cl", 10, "px_huile");
      addDm("Anchois", "anchois_g", 1, "px_anchois");
      addDm("Thym", "thym_g", 1, "px_thym");
      addDm("Ail", "ail_g", 1, "px_ail");
    });
    const out = {};
    Object.entries(acc).forEach(([k, v]) => { if (v.g > 0) out[k] = v.euros / (v.g / 1000); });
    return out;
  }, [batches]);

  // Les matières sont cumulées sous un libellé normalisé (minuscules, sans accent, sans pluriel).
  // Pour l'affichage on ressort l'orthographe la plus fréquente dans les fournées : « MELONS »
  // écrit 5 fois et « Melon » 1 fois s'affiche « MELONS », pas « melon ».
  const libelleMatiere = useMemo(() => {
    const compte = {};
    const vu = (lbl) => { const k = cleMatiere(lbl); const t = String(lbl || "").trim(); if (!k || !t) return; if (!compte[k]) compte[k] = {}; compte[k][t] = (compte[k][t] || 0) + 1; };
    (batches || []).forEach((b) => {
      const d = b.data || b;
      (d.extra || []).forEach((e) => { if (!estProduitFini(e.label)) vu(e.label); });
      ["Oignons", "Sel", "Huile d'olive", "Anchois", "Thym", "Ail"].forEach(vu);
    });
    const out = {};
    Object.entries(compte).forEach(([k, m]) => { out[k] = Object.entries(m).sort((a, b) => b[1] - a[1])[0][0]; });
    return out;
  }, [batches]);
  const libMat = (cle) => libelleMatiere[cle] || cle;

  // Conso matières sur un ensemble de ventes. Renvoie trois choses :
  //  - matieres : {ingredient -> {g, parProduit:{produit -> g}}} pour le détail au clic du camembert
  //  - produits : {produit -> {qty, gFini, matieres:{ingredient -> g}}} pour la vue par produit
  //  - sansRecette : ce qui s'est vendu sans qu'aucune fournée n'en donne la recette. C'est la
  //    marchandise qu'on ne peut pas déduire : on l'estime alors sur les ventes (poids vendu).
  const consoDetail = (items) => {
    const matieres = {}, produits = {}, sansRecette = {};
    (items || []).forEach((it) => {
      const nom = (it.name || "").toLowerCase();
      const estPissa = nom.includes("pissalad") || nom.includes("oignon");
      const cle = estPissa ? "pissaladiere" : normNom(it.name);
      // on retrouve la fiche par identifiant en priorité : plusieurs produits partagent le même nom
      const prod = prodDe(it) || (products || []).find((p) => normNom(p.name) === cle && p.unit);
      const gUnit = grammesUnite((prod && prod.unit) || it.unit, estPissa);
      const qty = Number(it.qty) || 0;
      const libelle = (prod && prod.name) || it.name || "—";
      const rec = recettes[cle];
      if (!rec) {
        if (!sansRecette[libelle]) sansRecette[libelle] = { qty: 0, g: 0, unit: (prod && prod.unit) || it.unit || "" };
        sansRecette[libelle].qty += qty;
        sansRecette[libelle].g += gUnit * qty;
        return;
      }
      if (!gUnit) return;
      const gFini = gUnit * qty;
      if (!produits[libelle]) produits[libelle] = { qty: 0, gFini: 0, matieres: {}, unit: (prod && prod.unit) || it.unit || "" };
      produits[libelle].qty += qty;
      produits[libelle].gFini += gFini;
      Object.entries(rec).forEach(([ing, r]) => {
        const g = r * gFini;
        if (!matieres[ing]) matieres[ing] = { g: 0, parProduit: {} };
        matieres[ing].g += g;
        matieres[ing].parProduit[libelle] = (matieres[ing].parProduit[libelle] || 0) + g;
        produits[libelle].matieres[ing] = (produits[libelle].matieres[ing] || 0) + g;
      });
    });
    return { matieres, produits, sansRecette };
  };

  // ---- bornes de la période sélectionnée (et de la précédente) ----
  const bounds = (o) => {
    const now = new Date();
    let start, end, label;
    if (gran === "total") {
      start = new Date(2020, 0, 1); end = new Date(now); end.setDate(end.getDate() + 1); end.setHours(0, 0, 0, 0);
      label = "depuis le début";
    } else if (gran === "jour") {
      const d = new Date(now); d.setDate(now.getDate() + o); d.setHours(0,0,0,0);
      start = d; end = new Date(d); end.setDate(d.getDate() + 1);
      label = d.toLocaleDateString("fr-FR", { weekday: "long", day: "2-digit", month: "long" });
    } else if (gran === "semaine") {
      const d = new Date(now); d.setDate(now.getDate() + o * 7);
      const dow = (d.getDay() + 6) % 7; d.setDate(d.getDate() - dow); d.setHours(0,0,0,0);
      start = d; end = new Date(d); end.setDate(d.getDate() + 7);
      const f = new Date(end); f.setDate(end.getDate() - 1);
      label = `sem. du ${d.getDate()} ${M3[d.getMonth()]} au ${f.getDate()} ${M3[f.getMonth()]}`;
    } else if (gran === "mois") {
      const d = new Date(now.getFullYear(), now.getMonth() + o, 1);
      start = d; end = new Date(d.getFullYear(), d.getMonth() + 1, 1);
      label = `${MOIS[d.getMonth()]} ${d.getFullYear()}`;
    } else {
      const d = new Date(now.getFullYear() + o, 0, 1);
      start = d; end = new Date(d.getFullYear() + 1, 0, 1);
      label = String(d.getFullYear());
    }
    return { start, end, label };
  };
  const cur = bounds(off), prv = bounds(off - 1);
  const now = new Date();
  const enCours = off === 0 && now < cur.end;            // période pas terminée
  const ecoule = Math.min(now - cur.start, cur.end - cur.start); // temps écoulé dans la période

  const agg = (a, b, cap) => {
    const r = { ca: 0, nb: 0, qty: 0, marge: 0, caAvecCout: 0, prods: {} };
    flux.forEach((f) => {
      const t = new Date(f.ts);
      if (t < a || t >= b) return;
      if (cap && (t - a) > cap) return;                  // comparaison à durée égale
      r.ca += f.total; r.nb += 1;
      f.items.forEach((i) => {
        r.qty += i.qty;
        const pv = i.offert ? 0 : i.price;   // un article offert ne rapporte rien : il ne doit pas gonfler le CA par produit
        const c = costOf(i);
        if (c > 0) { r.marge += (pv - c) * i.qty; r.caAvecCout += i.qty * pv; }
        const fiche = prodDe(i);
        const key = cleProduit(i);
        if (!r.prods[key]) r.prods[key] = { qty: 0, ca: 0, marge: 0, coutConnu: false, name: (fiche && fiche.name) || i.name, pid: fiche ? fiche.id : null };
        r.prods[key].qty += i.qty; r.prods[key].ca += i.qty * pv;
        if (c > 0) { r.prods[key].marge += (pv - c) * i.qty; r.prods[key].coutConnu = true; }
      });
    });
    return r;
  };
  const A = agg(cur.start, cur.end);
  // commandes en ligne de la période qui ne sont pas encore passées en « Remise »
  const attente = (orders || []).reduce((acc, o) => {
    if (o.status === "Remise") return acc;
    const t = new Date(o.ts);
    if (t < cur.start || t >= cur.end) return acc;
    return { nb: acc.nb + 1, total: acc.total + (Number(o.total) || 0) };
  }, { nb: 0, total: 0 });
  const conso = useMemo(() => {
    const items = [];
    flux.forEach((f) => { const t = new Date(f.ts); if (t >= cur.start && t < cur.end) (f.items || []).forEach((i) => items.push(i)); });
    return consoDetail(items);
  }, [flux, cur.start, cur.end, recettes, products]);
  const consoPeriode = Object.entries(conso.matieres).map(([ing, v]) => [ing, v.g]).sort((a, b) => b[1] - a[1]);
  const produitsConso = Object.entries(conso.produits).map(([nom, v]) => ({ nom, ...v })).sort((a, b) => b.gFini - a.gFini);
  const sansRecette = Object.entries(conso.sansRecette).map(([nom, v]) => ({ nom, ...v })).sort((a, b) => b.qty - a.qty);
  const fmtQty = (g) => g >= 1000 ? `${(g / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} kg` : `${Math.round(g).toLocaleString("fr-FR")} g`;
  // Rythme de vente sur les 8 dernières semaines, indépendant de la période affichée :
  // c'est lui qui dit combien de temps le stock actuel va tenir, donc quand relancer une fournée.
  const JOURS_RYTHME = 56;
  const rythme = useMemo(() => {
    const depuis = Date.now() - JOURS_RYTHME * 86400000;
    const acc = {};
    flux.forEach((f) => { if (f.ts < depuis) return; (f.items || []).forEach((i) => { const k = cleProduit(i); acc[k] = (acc[k] || 0) + (i.qty || 0); }); });
    Object.keys(acc).forEach((k) => { acc[k] = acc[k] / (JOURS_RYTHME / 7); });   // unités par semaine
    return acc;
  }, [flux]);
  // Consommation ramenée à la semaine, au mois et à l'année, mesurée sur les 8 dernières semaines
  // (fenêtre glissante, indépendante de la période affichée : c'est le rythme réel, pas un total).
  const SEMAINES_PAR_MOIS = 52 / 12;
  const consoRythme = useMemo(() => {
    const depuis = Date.now() - JOURS_RYTHME * 86400000;
    const items = [];
    flux.forEach((f) => { if (f.ts < depuis) return; (f.items || []).forEach((i) => items.push(i)); });
    const d = consoDetail(items);
    const sem = JOURS_RYTHME / 7;
    const parSemaine = (v) => v / sem;
    return {
      produits: Object.entries(d.produits).map(([nom, v]) => ({
        nom, unit: v.unit,
        uSem: parSemaine(v.qty), gSem: parSemaine(v.gFini),
        matieres: Object.entries(v.matieres).map(([ing, g]) => ({ ing, gSem: parSemaine(g) })).sort((a, b) => b.gSem - a.gSem),
      })).sort((a, b) => b.gSem - a.gSem),
      matieres: Object.entries(d.matieres).map(([ing, v]) => ({ ing, gSem: parSemaine(v.g) })).sort((a, b) => b.gSem - a.gSem),
      sansRecette: Object.entries(d.sansRecette).map(([nom, v]) => ({ nom, unit: v.unit, uSem: parSemaine(v.qty), gSem: parSemaine(v.g) })).sort((a, b) => b.uSem - a.uSem),
    };
  }, [flux, recettes, products]);
  // si la période est en cours, on compare la précédente sur la MÊME durée écoulée
  const B = agg(prv.start, prv.end, enCours ? ecoule : null);
  const delta = B.ca ? Math.round(((A.ca - B.ca) / B.ca) * 1000) / 10 : (A.ca ? 100 : 0);
  const GRANS = [["jour","Jour"],["semaine","Semaine"],["mois","Mois"],["annee","Année"],["total","Total"]];
  const PREV = { jour: "la veille", semaine: "la semaine précédente", mois: "le mois précédent", annee: "l'an dernier", total: "" };

  // ---- produits de la période ----
  const prods = Object.entries(A.prods).map(([name, v]) => ({ name, ...v })).sort((a, b) => b.ca - a.ca);
  const pMax = Math.max(1, ...prods.map((p) => p.ca));
  const DONUT = ["#7A2B33","#B5722B","#3F7A4B","#8C6A4A","#C09A5B","#5E6B34","#A34E5C","#D0A96B","#6E7F8D","#8E5A3C"];
  const donut = prods.slice(0, 8);
  const autres = prods.slice(8).reduce((a, p) => a + p.ca, 0);
  if (autres > 0) donut.push({ name: "Autres", ca: autres, qty: 0, marge: 0 });
  const dTot = donut.reduce((a, p) => a + p.ca, 0) || 1;
  let acc = 0;
  const R = 52, CX = 65, CY = 65, SW = 22;
  const arcs = donut.map((p, i) => {
    const frac = p.ca / dTot;
    const a0 = acc * 2 * Math.PI - Math.PI / 2; acc += frac;
    const a1 = acc * 2 * Math.PI - Math.PI / 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = CX + R * Math.cos(a0), y0 = CY + R * Math.sin(a0);
    const x1 = CX + R * Math.cos(a1), y1 = CY + R * Math.sin(a1);
    return { d: `M ${x0} ${y0} A ${R} ${R} 0 ${large} 1 ${x1} ${y1}`, col: DONUT[i % DONUT.length], p, pct: Math.round(frac * 1000) / 10 };
  });

  // donut consommation matières
  const consoTop = consoPeriode.slice(0, 9);
  const consoAutres = consoPeriode.slice(9).reduce((a, [, g]) => a + g, 0);
  const consoList = consoAutres > 0 ? [...consoTop, ["Autres", consoAutres]] : consoTop;
  const cTot = consoList.reduce((a, [, g]) => a + g, 0) || 1;
  let cacc = 0;
  const consoArcs = consoList.map(([ing, g], i) => {
    const frac = g / cTot;
    const a0 = cacc * 2 * Math.PI - Math.PI / 2; cacc += frac;
    const a1 = cacc * 2 * Math.PI - Math.PI / 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = CX + R * Math.cos(a0), y0 = CY + R * Math.sin(a0);
    const x1 = CX + R * Math.cos(a1), y1 = CY + R * Math.sin(a1);
    return { d: `M ${x0} ${y0} A ${R} ${R} 0 ${large} 1 ${x1} ${y1}`, col: DONUT[i % DONUT.length], ing, g, pct: Math.round(frac * 1000) / 10 };
  });

  // Vue « Total » : une barre par ANNÉE. En 12 barres de mois, janvier 2025 et janvier 2026
  // tombaient dans la même barre alors que le détail au clic n'ouvrait qu'une seule année :
  // la barre annonçait un montant que le détail ne retrouvait jamais.
  const anneeMin = useMemo(() => {
    let min = new Date().getFullYear();
    flux.forEach((f) => { const y = new Date(f.ts).getFullYear(); if (y < min) min = y; });
    return min;
  }, [flux]);

  // ---- courbe d'évolution (sous-périodes de la période courante) ----
  const subs = useMemo(() => {
    const out = [];
    if (gran === "jour") { for (let h = 0; h < 24; h++) out.push({ lab: String(h).padStart(2,"0"), ca: 0 }); }
    else if (gran === "semaine") { for (let i = 0; i < 7; i++) { const d = new Date(cur.start); d.setDate(cur.start.getDate() + i); out.push({ lab: JN[d.getDay()], ca: 0 }); } }
    else if (gran === "mois") { const n = new Date(cur.start.getFullYear(), cur.start.getMonth() + 1, 0).getDate(); for (let i = 1; i <= n; i++) out.push({ lab: String(i), ca: 0, dow: new Date(cur.start.getFullYear(), cur.start.getMonth(), i).getDay() }); }
    else if (gran === "total") { for (let y = anneeMin; y <= new Date().getFullYear(); y++) out.push({ lab: String(y), ca: 0 }); }
    else { for (let i = 0; i < 12; i++) out.push({ lab: M3[i], ca: 0 }); }
    flux.forEach((f) => {
      const t = new Date(f.ts); if (t < cur.start || t >= cur.end) return;
      let idx;
      if (gran === "jour") idx = t.getHours();
      else if (gran === "semaine") idx = Math.floor((t - cur.start) / 86400000);
      else if (gran === "mois") idx = t.getDate() - 1;
      else if (gran === "total") idx = t.getFullYear() - anneeMin;
      else idx = t.getMonth();
      if (out[idx]) out[idx].ca += f.total;
    });
    return out;
  }, [flux, gran, off, products, anneeMin]);
  const sMax = Math.max(1, ...subs.map((s) => s.ca));

  const kpi = (l, v, sub, accent, onClick) => (
    <div onClick={onClick} role={onClick ? "button" : undefined} className={onClick ? "ca-tap" : undefined} style={{ cursor: onClick ? "pointer" : "default", flex: "1 1 130px", minWidth: 128, background: accent ? C.jam : C.paper, border: accent ? "none" : `1px solid ${C.line}`, color: accent ? "#fff" : C.ink, borderRadius: 14, padding: "13px 14px", display: "flex", flexDirection: "column" }}>
      <div style={{ fontSize: 13.5, textTransform: "uppercase", letterSpacing: ".05em", opacity: .7, minHeight: 26 }}>{l}</div>
      <div style={{ fontSize: "clamp(20px, 2.4vw, 26px)", fontWeight: 700, marginTop: "auto" }}>{v}</div>
      <div style={{ fontSize: 13, opacity: .68, marginTop: 2, minHeight: 15 }}>{sub || ""}</div>
    </div>
  );

  return (
    <div>
      <ProHead title="Tableau de bord" sub="Pilotage de l'activité" />

      <div style={{ ...card(), marginBottom: 14, padding: calOpen ? undefined : "12px 14px" }}>
        <button onClick={() => setCalOpen((o) => !o)} className="ca-tap" style={{ width: "100%", background: "transparent", border: "none", padding: 0, display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", color: C.ink }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15.5, fontWeight: 700 }}><Calendar size={16} color={C.jam} /> Consulter un jour précis</span>
          <ChevronDown size={18} color={C.soft2} style={{ transform: calOpen ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
        </button>
        {calOpen && (
          <div style={{ marginTop: 14 }}>
            <CalGrid sales={flux} selected={calDay || ""} onPick={(iso) => setCalDay(iso)} />
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
        {GRANS.map(([k, l]) => (
          <button key={k} onClick={() => { setGran(k); setOff(0); }} className="ca-tap" style={{ flex: "1 1 auto", border: `1px solid ${gran === k ? C.jam : C.line}`, background: gran === k ? C.jam : "#fff", color: gran === k ? "#fff" : C.ink, borderRadius: 999, padding: "9px 10px", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>{l}</button>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
        {gran !== "total" && <button onClick={() => setOff(off - 1)} className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 9, width: 34, height: 34, cursor: "pointer", display: "grid", placeItems: "center", color: C.jam, flexShrink: 0 }}><ChevronLeft size={17} /></button>}
        <div style={{ flex: 1, textAlign: "center", minWidth: 0 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: C.ink, textTransform: "capitalize", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{cur.label}</div>
          {enCours && gran !== "total" && <div style={{ fontSize: 12.5, color: C.caramel, fontWeight: 700 }}>en cours</div>}
        </div>
        {gran !== "total" && <button onClick={() => setOff(Math.min(0, off + 1))} disabled={off >= 0} className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 9, width: 34, height: 34, cursor: off >= 0 ? "default" : "pointer", display: "grid", placeItems: "center", color: off >= 0 ? "#C9C0AE" : C.jam, flexShrink: 0 }}><ChevronRight size={17} /></button>}
        {onRefresh && <button onClick={onRefresh} className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 9, height: 34, padding: "0 12px", fontSize: 14.5, fontWeight: 600, cursor: "pointer", color: C.jam, flexShrink: 0 }}>{loading ? "…" : "↻"}</button>}
      </div>

      <div style={{ display: "flex", gap: 9, flexWrap: "wrap", marginBottom: 14, alignItems: "stretch" }}>
        {gran === "total" ? kpi("Chiffre d'affaires", eur(A.ca), "Toucher pour le détail", true, () => setPeriodeOuverte(true)) : kpi("Chiffre d'affaires", eur(A.ca), `${delta >= 0 ? "▲ +" : "▼ "}${delta}% vs ${PREV[gran]} · toucher pour le détail`, true, () => setPeriodeOuverte(true))}
        {/* le "% du CA" n'a de sens que si le CA est > 0 : sinon la division affichait "Infinity%" */}
        {/* Une marge calculée sur une poignée de ventes est pire qu'absente : « 20,80 € » à côté de
            « 8 289,50 € » de CA se lit « j'ai gagné 20 € ». Sous 5 % du CA couvert, on refuse de
            l'afficher et on dit ce qui manque. */}
        {(() => {
          const part = A.ca > 0 ? A.caAvecCout / A.ca : 0;
          const avecCout = (products || []).filter((p) => Number(p.cost) > 0).length;
          const total = (products || []).length;
          if (A.caAvecCout <= 0 || part < 0.05) {
            return kpi("Marge", "—", total > 0 ? `${avecCout} produit${avecCout > 1 ? "s" : ""} sur ${total} ont un prix d'achat` : "prix d'achat non renseignés");
          }
          const pct = Math.round(part * 100);
          return kpi("Marge", eur(A.marge), `${Math.round((A.marge / A.caAvecCout) * 100)}% · sur les ${pct}% du CA dont le coût est connu`);
        })()}
        {kpi("Articles vendus", A.qty, `${A.nb} vente(s)`)}
        {kpi("Panier moyen", A.nb ? eur2(A.ca / A.nb) : "—", A.nb ? `${A.ca > 0 ? eur(A.ca) : "0 €"} sur ${A.nb} vente(s)` : "aucune vente")}
        {(() => {
          const prodsAvecStock = (products || []).filter((p) => Number(p.stock) > 0);
          const valeurStock = prodsAvecStock.reduce((s, p) => s + (Number(p.stock) || 0) * (Number(p.cost) || 0), 0);
          const prodsAvecCoutConnu = prodsAvecStock.filter((p) => Number(p.cost) > 0).length;
          return kpi("Valeur du stock", valeurStock > 0 ? eur(valeurStock) : "—", prodsAvecStock.length > 0 ? `${prodsAvecCoutConnu}/${prodsAvecStock.length} produits avec coût connu` : "aucun stock renseigné");
        })()}
        {/* Achats marchandises : ce que les ventes de la période ont coûté en matières, au prix
            d'achat saisi dans les recettes de fournée. Rapporté au CA, c'est le ratio qu'un
            commerçant surveille en premier. */}
        {(() => {
          const achats = consoPeriode.reduce((s, [ing, g]) => s + (prixMatiere[ing] > 0 ? (g / 1000) * prixMatiere[ing] : 0), 0);
          const pct = A.ca > 0 ? Math.round((achats / A.ca) * 100) : null;
          return kpi("Achats marchandises", achats > 0 ? eur(achats) : "—", achats > 0 && pct != null ? `${pct}% du chiffre d'affaires` : "aucune recette reliée aux ventes");
        })()}
      </div>

      {/* Une commande en ligne entre dans le chiffre d'affaires dès qu'elle est passée, pas au retrait
          (cf. CLAUDE.md 5.3). Tant qu'il n'existe pas de statut « Annulée », un client qui ne vient
          jamais gonfle le CA en silence : on affiche le montant concerné au lieu de le masquer. */}
      {attente.nb > 0 && (
        <div style={{ background: "#7A2B3310", border: `1px solid ${C.jam}44`, borderRadius: 11, padding: "9px 12px", fontSize: 14, color: C.ink, marginBottom: 14, lineHeight: 1.45 }}>
          <b>{attente.nb} commande{attente.nb > 1 ? "s" : ""} pas encore retirée{attente.nb > 1 ? "s" : ""}</b> sur cette période — <b>{eur(attente.total)}</b> déjà comptés dans le chiffre d'affaires ci-dessus.
          <div style={{ marginTop: 3, color: C.soft2 }}>Passez-les en « Remise » depuis l'onglet Commandes une fois le retrait fait.</div>
        </div>
      )}

      {enCours && gran !== "total" && (
        <div style={{ background: "#B5722B14", border: `1px solid ${C.caramel}55`, borderRadius: 11, padding: "9px 12px", fontSize: 14, color: C.ink, marginBottom: 14, lineHeight: 1.45 }}>
          Comparaison honnête : {PREV[gran]} est mesuré <b>sur la même durée écoulée</b> ({eur(B.ca)}), pas sur la période complète.
          {ecoule > 0 && (cur.end - cur.start) > ecoule && (
            <div style={{ marginTop: 4 }}>À ce rythme, projection en fin de {gran === "jour" ? "journée" : gran === "semaine" ? "semaine" : gran === "mois" ? "mois" : "année"} : <b>≈ {eur(A.ca * (cur.end - cur.start) / ecoule)}</b></div>
          )}
        </div>
      )}

      <div style={card()}>
        <div style={{ ...h2 }}>Ventes {gran === "jour" ? "par heure" : gran === "semaine" ? "par jour" : gran === "mois" ? "jour par jour" : gran === "total" ? "année par année" : "mois par mois"}</div>
        {A.ca === 0 ? <div style={{ fontSize: 15, color: C.soft2 }}>Aucune vente sur cette période.</div> : (<>
          <div style={{ fontSize: 13.5, color: C.soft2, marginTop: -6, marginBottom: 8 }}>Touchez une barre pour voir le détail des produits vendus.</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: gran === "mois" ? 2 : 5, height: 140 }}>
            {subs.map((s, i) => {
              const isWeekend = gran === "mois" && (s.dow === 0 || s.dow === 6);
              const isMonday = gran === "mois" && s.dow === 1;
              return (
                <div key={i} onClick={() => s.ca && setDrill(i)} title={s.ca ? `${s.lab} · ${eur(s.ca)} — cliquer pour le détail` : s.lab} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: "100%", minWidth: 0, cursor: s.ca ? "pointer" : "default", background: isWeekend ? "#00000006" : "transparent", borderRadius: 3 }}>
                  <div style={{ width: "100%", height: `${Math.max(s.ca ? 4 : 1, (s.ca / sMax) * 82)}%`, background: s.ca === sMax && s.ca > 0 ? C.jam : C.caramel, opacity: s.ca ? 1 : .16, borderRadius: "4px 4px 0 0", transition: "height .25s, filter .15s" }} />
                  {gran === "mois" ? (
                    <div style={{ marginTop: 4, textAlign: "center", lineHeight: 1.15 }}>
                      <div className={isMonday ? "" : "st-dow"} style={{ fontSize: 12, color: isMonday ? PF.navy : C.soft2, fontWeight: isMonday ? 800 : 600 }}>{JN[s.dow][0]}</div>
                      {isMonday && <div style={{ fontSize: 8.5, color: PF.navy, fontWeight: 800 }}>{s.lab}</div>}
                    </div>
                  ) : (
                    <div style={{ fontSize: 12.5, color: C.soft2, marginTop: 4, whiteSpace: "nowrap" }}>{s.lab}</div>
                  )}
                </div>
              );
            })}
          </div>
        </>)}
      </div>

      <div style={card()}>
        <div style={{ ...h2 }}>Répartition des ventes par produit</div>
        {prods.length === 0 ? <div style={{ fontSize: 15, color: C.soft2 }}>Aucune vente sur cette période.</div> : (
          <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
            <svg viewBox="0 0 130 130" style={{ width: "clamp(130px, 30vw, 175px)", flexShrink: 0, margin: "0 auto" }}>
              {arcs.map((a, i) => <path key={i} d={a.d} fill="none" stroke={a.col} strokeWidth={SW} />)}
              <text x={CX} y={CY - 4} textAnchor="middle" style={{ fontSize: 15, fontWeight: 700, fill: C.ink }}>{eur(A.ca)}</text>
              <text x={CX} y={CY + 10} textAnchor="middle" style={{ fontSize: 8, fill: C.soft2 }}>{prods.length} produits</text>
            </svg>
            <div style={{ flex: "1 1 200px", minWidth: 190 }}>
              {arcs.map((a, i) => (
                <div key={i}>
                  <div onClick={() => a.p.name === "Autres" && setAutresOpen((v) => !v)} style={{ display: "flex", alignItems: "center", gap: 8, padding: "3.5px 0", fontSize: 14.5, cursor: a.p.name === "Autres" ? "pointer" : "default" }}>
                    <span style={{ width: 11, height: 11, borderRadius: 3, background: a.col, flexShrink: 0 }} />
                    <span style={{ flex: 1, minWidth: 0, color: C.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.p.name}{a.p.name === "Autres" ? (autresOpen ? " ▲" : " ▼") : ""}</span>
                    <b style={{ color: C.jam, flexShrink: 0 }}>{a.pct}%</b>
                  </div>
                  {a.p.name === "Autres" && autresOpen && (
                    <div style={{ margin: "2px 0 6px 19px", padding: "6px 10px", background: C.cream, borderRadius: 8 }}>
                      {prods.slice(8).map((p2, j) => (
                        <div key={j} style={{ display: "flex", gap: 8, fontSize: 13.5, padding: "2.5px 0", color: C.soft2 }}>
                          <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p2.name}</span>
                          <span style={{ flexShrink: 0, fontWeight: 700, color: C.ink }}>{eur(p2.ca)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div style={card()}>
        <div style={{ ...h2 }}>Marge par produit — achat converti en coût par unité vendue</div>
        {prods.length === 0 ? <div style={{ fontSize: 15, color: C.soft2 }}>Aucune vente sur cette période.</div> : (
          <div style={{ width: "100%", maxWidth: "100%", overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 15, fontVariantNumeric: "tabular-nums", minWidth: 560 }} className="st-marge">
              <thead><tr style={{ textAlign: "right", color: C.soft2, fontSize: 13.5, letterSpacing: ".05em", textTransform: "uppercase" }}>
                <th style={{ textAlign: "left", padding: "6px 4px", fontWeight: 600 }}>Produit</th><th style={{ padding: "6px 4px", fontWeight: 600 }}>Coût/u.</th><th style={{ padding: "6px 4px", fontWeight: 600 }}>Vente/u.</th><th style={{ padding: "6px 4px", fontWeight: 600 }}>Marge/u.</th><th className="m-hide" style={{ padding: "6px 4px", fontWeight: 600 }}>Vendus</th><th className="m-hide" style={{ padding: "6px 4px", fontWeight: 600 }}>CA</th><th style={{ padding: "6px 4px", fontWeight: 600 }}>Marge</th>
              </tr></thead>
              <tbody>
                {prods.slice(0, 8).map((p, i) => {
                  const cat = p.pid ? (products || []).find((x) => x.id === p.pid) : (products || []).find((x) => x.name === p.name);
                  const pv = p.qty > 0 ? p.ca / p.qty : 0;
                  const cu = p.coutConnu && p.qty > 0 ? pv - p.marge / p.qty : null;
                  return (
                    <tr key={(p.pid || p.name) + "-m" + i} style={{ borderTop: `1px solid ${C.line}`, textAlign: "right" }}>
                      <td style={{ textAlign: "left", padding: "8px 4px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                          <span style={{ width: 40, height: 40, borderRadius: 11, background: "#fff", display: "grid", placeItems: "center", flexShrink: 0 }}>{cat && <Illu k={illuDe(cat)} col={couleurDe(cat)} s={30} />}</span>
                          <span style={{ minWidth: 0 }}><div style={{ fontWeight: 600, color: C.ink }}>{p.name}</div>{cat && cat.unit ? <div style={{ fontSize: 13.5, color: C.soft2 }}>{cat.unit}</div> : null}</span>
                        </div>
                      </td>
                      <td style={{ padding: "8px 4px", fontWeight: 700 }}>{cu != null ? eur2(cu) : <span style={{ color: "#C9C0AE" }}>—</span>}</td>
                      <td style={{ padding: "8px 4px", fontWeight: 700 }}>{eur2(pv)}</td>
                      <td style={{ padding: "8px 4px", fontWeight: 700, color: cu != null ? C.ok : "#C9C0AE" }}>{cu != null ? "+" + eur2(pv - cu) : "—"}</td>
                      <td className="m-hide" style={{ padding: "8px 4px", fontWeight: 700 }}>{p.qty}</td>
                      <td className="m-hide" style={{ padding: "8px 4px", fontWeight: 700 }}>{eur(p.ca)}</td>
                      <td style={{ padding: "8px 4px", fontWeight: 700, color: p.coutConnu ? C.ok : "#C9C0AE" }}>{p.coutConnu ? "+" + eur(p.marge) : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div style={{ fontSize: 13.5, color: C.soft2, marginTop: 10 }}>Coût / unité = prix d'achat au kilo × poids du conditionnement (ou prix d'achat unitaire tel quel). Marge = vente − coût.</div>
      </div>

      {((drill !== null && subs[drill]) || calDay || periodeOuverte) && (() => {
        // bornes de la période cliquée : soit une sous-période du graphique, soit un jour choisi au calendrier
        let a, b, titre;
        const closeAll = () => { setDrill(null); setCalDay(null); setPeriodeOuverte(false); };
        if (periodeOuverte && !calDay && drill === null) {
          a = cur.start; b = cur.end; titre = cur.label || "la période";
        } else if (calDay) {
          const [Y, M, Dd] = calDay.split("-").map(Number);
          a = new Date(Y, M - 1, Dd); b = new Date(a); b.setDate(a.getDate() + 1);
          titre = a.toLocaleDateString("fr-FR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });
        } else {
          if (gran === "jour") { a = new Date(cur.start); a.setHours(drill, 0, 0, 0); b = new Date(a); b.setHours(drill + 1); }
          else if (gran === "semaine") { a = new Date(cur.start); a.setDate(cur.start.getDate() + drill); b = new Date(a); b.setDate(a.getDate() + 1); }
          else if (gran === "mois") { a = new Date(cur.start.getFullYear(), cur.start.getMonth(), drill + 1); b = new Date(a); b.setDate(a.getDate() + 1); }
          else if (gran === "total") { const yy = anneeMin + drill; a = new Date(yy, 0, 1); b = new Date(yy + 1, 0, 1); }
          else { const yy = cur.start.getFullYear(); a = new Date(yy, drill, 1); b = new Date(yy, drill + 1, 1); }
          titre = gran === "jour" ? `${String(drill).padStart(2, "0")}h — ${String(drill + 1).padStart(2, "0")}h`
            : gran === "total" ? `année ${anneeMin + drill}`
            : gran === "annee" ? `${MOIS[drill]} ${a.getFullYear()}`
            : a.toLocaleDateString("fr-FR", { weekday: "long", day: "2-digit", month: "long" });
        }
        const D = agg(a, b);
        const dp = Object.entries(D.prods).map(([name, v]) => ({ name, ...v })).sort((x, y) => y.ca - x.ca);
        const dMaxx = Math.max(1, ...dp.map((x) => x.ca));
        const tickets = flux.filter((f) => { const t = new Date(f.ts); return t >= a && t < b; }).sort((x, y) => y.ts - x.ts);
        return (
          <div onClick={closeAll} style={{ position: "fixed", inset: 0, zIndex: 100, background: "#16140fcc", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px 12px", overflowY: "auto" }}>
            <div className="ca-anim" onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 520, background: C.paper, borderRadius: 20, padding: "18px 16px", maxHeight: "min(90vh, 880px)", margin: "auto", overflowY: "auto" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div>
                  <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 22, color: C.jam, textTransform: "capitalize", lineHeight: 1.15 }}>{titre}</div>
                  <div style={{ fontSize: 14, color: C.soft2 }}>{D.nb} vente(s) · {D.qty} article(s)</div>
                </div>
                <button onClick={closeAll} style={{ background: "transparent", border: "none", color: C.soft2, cursor: "pointer", lineHeight: 0 }}><X size={20} /></button>
              </div>
              <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                <div style={{ flex: 1, background: C.jam, color: "#fff", borderRadius: 12, padding: "11px 12px" }}><div style={{ fontSize: 13.5, opacity: .75, textTransform: "uppercase", letterSpacing: ".05em" }}>Chiffre d'affaires</div><div style={{ fontSize: 22, fontWeight: 700 }}>{eur(D.ca)}</div></div>
                <div style={{ flex: 1, background: C.board, color: C.chalk, borderRadius: 12, padding: "11px 12px" }}><div style={{ fontSize: 13.5, opacity: .7, textTransform: "uppercase", letterSpacing: ".05em" }}>Marge</div><div style={{ fontSize: 22, fontWeight: 700 }}>{D.caAvecCout > 0 ? eur(D.marge) : "—"}</div>{D.ca > 0 && <div style={{ fontSize: 13, opacity: .65, marginTop: 2 }}>{D.caAvecCout > 0 ? `sur ${Math.round((D.caAvecCout / D.ca) * 100)}% du CA` : "coûts non renseignés"}</div>}</div>
              </div>
              {onCaisse && <button onClick={() => { closeAll(); onCaisse(); }} className="ca-tap" style={{ width: "100%", marginBottom: 14, background: C.board, color: C.chalk, border: "none", borderRadius: 13, padding: "14px 16px", fontWeight: 700, fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><CreditCard size={18} /> Ouvrir la caisse · historique par jour</button>}
              <div style={{ ...h2 }}>Produits vendus</div>
              {dp.length === 0 ? <div style={{ fontSize: 15, color: C.soft2 }}>Aucun détail.</div> : dp.map((p, i) => (
                <div key={(p.pid || p.name) + "-" + i} style={{ padding: "8px 0", borderBottom: `1px solid ${C.line}` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 4 }}>
                    <span style={{ width: 19, height: 19, borderRadius: 6, background: i < 3 ? C.jam : C.line, color: i < 3 ? "#fff" : C.soft2, fontSize: 12.5, fontWeight: 700, display: "grid", placeItems: "center", flexShrink: 0 }}>{i + 1}</span>
                    <div style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: 600, color: C.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
                    <span style={{ fontSize: 14, color: C.soft2, flexShrink: 0 }}>×{p.qty}</span>
                    <span style={{ fontSize: 15, fontWeight: 700, color: C.jam, flexShrink: 0, minWidth: 52, textAlign: "right" }}>{eur(p.ca)}</span>
                  </div>
                  <div style={{ height: 6, background: C.line, borderRadius: 3, overflow: "hidden" }}><div style={{ width: `${(p.ca / dMaxx) * 100}%`, height: "100%", background: C.jam, borderRadius: 3 }} /></div>
                </div>
              ))}
              {tickets.length > 0 && (<>
                <div style={{ ...h2, marginTop: 14 }}>Tickets ({tickets.length})</div>
                {tickets.map((t, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 0", borderBottom: `1px solid ${C.line}`, fontSize: 14.5 }}>
                    <span style={{ color: C.soft2, flexShrink: 0 }}>{new Date(t.ts).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span>
                    <span style={{ flex: 1, minWidth: 0, color: C.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{(t.items || []).map((x) => `${x.qty}× ${x.name}`).join(", ")}</span>
                    <b style={{ color: C.jam, flexShrink: 0 }}>{eur(t.total)}</b>
                  </div>
                ))}
              </>)}
            </div>
          </div>
        );
      })()}

      <BlocPliant ouvert={!!blocs["matieres"]} onToggle={() => setBlocs((b) => ({ ...b, "matieres": !b["matieres"] }))} titre="Matières & consommation" resume={consoPeriode.length ? `${consoPeriode.length} matière${consoPeriode.length > 1 ? "s" : ""} · ${fmtQty(cTot)} sur ${cur.label}` : "aucune consommation calculable sur cette période"}>
      <div style={card()}>
        <div style={{ ...h2 }}>Consommation matières (crues)</div>
        <div style={{ fontSize: 14, color: C.soft2, marginTop: -6, marginBottom: 10 }}>Estimée à partir des ventes de la période et des recettes de vos fournées. Touchez une matière pour voir quels produits l&apos;ont consommée.</div>
        {consoPeriode.length === 0 ? (
          <div style={{ fontSize: 15, color: C.soft2 }}>Aucune consommation calculable sur cette période (pas de vente reliée à une recette de fournée).</div>
        ) : (
          <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
            <svg viewBox="0 0 130 130" style={{ width: "clamp(130px, 30vw, 175px)", flexShrink: 0, margin: "0 auto" }}>
              {consoArcs.map((a, i) => <path key={i} d={a.d} fill="none" stroke={a.col} strokeWidth={SW} style={{ cursor: a.ing === "Autres" ? "default" : "pointer" }} onClick={() => a.ing !== "Autres" && setMatiere(a.ing)} />)}
              <text x="65" y="60" textAnchor="middle" style={{ fontSize: 14, fontWeight: 800, fill: C.jam }}>{fmtQty(cTot)}</text>
              <text x="65" y="74" textAnchor="middle" style={{ fontSize: 7, fill: C.soft2 }}>consommés</text>
            </svg>
            <div style={{ flex: "1 1 220px", minWidth: 200 }}>
              {consoArcs.map((a, i) => (
                <div key={i} onClick={() => a.ing !== "Autres" && setMatiere(a.ing)} className={a.ing === "Autres" ? undefined : "ca-tap"} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0", fontSize: 14.5, borderBottom: i < consoArcs.length - 1 ? `1px solid ${C.line}` : "none", cursor: a.ing === "Autres" ? "default" : "pointer" }}>
                  <span style={{ width: 11, height: 11, borderRadius: 3, background: a.col, flexShrink: 0 }} />
                  <span style={{ flex: 1, minWidth: 0, color: C.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{libMat(a.ing)}</span>
                  {prixMatiere[a.ing] > 0 && a.ing !== "Autres" && <span style={{ color: C.soft2, flexShrink: 0, fontSize: 13 }}>{eur2(prixMatiere[a.ing])}/kg</span>}
                  <b style={{ color: C.jam, flexShrink: 0, minWidth: 58, textAlign: "right" }}>{fmtQty(a.g)}</b>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Détail segmenté d'une matière : d'où elle vient, produit par produit. */}
      {matiere && conso.matieres[matiere] && (() => {
        const m = conso.matieres[matiere];
        const parts = Object.entries(m.parProduit).map(([nom, g]) => ({ nom, g })).sort((a, b) => b.g - a.g);
        const px = prixMatiere[matiere] || 0;
        const mx = Math.max(1, ...parts.map((p) => p.g));
        const rSem = (consoRythme.matieres.find((x) => x.ing === matiere) || {}).gSem || 0;
        return (
          <div onClick={() => setMatiere(null)} style={{ position: "fixed", inset: 0, zIndex: 100, background: "#16140fcc", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px 12px", overflowY: "auto" }}>
            <div className="ca-anim" onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 520, background: C.paper, borderRadius: 20, padding: "18px 16px", maxHeight: "min(90vh, 880px)", margin: "auto", overflowY: "auto" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div>
                  <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 22, color: C.jam, lineHeight: 1.15 }}>{libMat(matiere)}</div>
                  <div style={{ fontSize: 14, color: C.soft2 }}>{cur.label}</div>
                </div>
                <button onClick={() => setMatiere(null)} style={{ background: "transparent", border: "none", color: C.soft2, cursor: "pointer", lineHeight: 0 }}><X size={20} /></button>
              </div>
              <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
                <div style={{ flex: "1 1 120px", background: C.jam, color: "#fff", borderRadius: 12, padding: "11px 12px" }}><div style={{ fontSize: 13.5, opacity: .75, textTransform: "uppercase", letterSpacing: ".05em" }}>Consommé</div><div style={{ fontSize: 20, fontWeight: 700 }}>{fmtQty(m.g)}</div></div>
                <div style={{ flex: "1 1 120px", background: C.board, color: C.chalk, borderRadius: 12, padding: "11px 12px" }}><div style={{ fontSize: 13.5, opacity: .7, textTransform: "uppercase", letterSpacing: ".05em" }}>Coût estimé</div><div style={{ fontSize: 20, fontWeight: 700 }}>{px > 0 ? eur((m.g / 1000) * px) : "—"}</div><div style={{ fontSize: 13, opacity: .65, marginTop: 2 }}>{px > 0 ? `${eur2(px)}/kg` : "prix d'achat inconnu"}</div></div>
              </div>
              {rSem > 0 && (
                <div style={{ background: "#B5722B14", border: `1px solid ${C.caramel}55`, borderRadius: 11, padding: "9px 12px", fontSize: 14, color: C.ink, marginBottom: 14, lineHeight: 1.5 }}>
                  Rythme réel sur les 8 dernières semaines : <b>{fmtQty(rSem)}/semaine</b> · <b>{fmtQty(rSem * SEMAINES_PAR_MOIS)}/mois</b> · <b>{fmtQty(rSem * 52)}/an</b>
                  {px > 0 && <div style={{ marginTop: 3, color: C.soft2 }}>Soit environ {eur((rSem * 52 / 1000) * px)} d&apos;achat sur l&apos;année.</div>}
                </div>
              )}
              <div style={{ ...h2 }}>D&apos;où elle vient</div>
              {parts.map((p, i) => (
                <div key={i} style={{ padding: "8px 0", borderBottom: `1px solid ${C.line}` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 4 }}>
                    <span style={{ width: 19, height: 19, borderRadius: 6, background: i < 3 ? C.jam : C.line, color: i < 3 ? "#fff" : C.soft2, fontSize: 12.5, fontWeight: 700, display: "grid", placeItems: "center", flexShrink: 0 }}>{i + 1}</span>
                    <div style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: 600, color: C.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.nom}</div>
                    <span style={{ fontSize: 13.5, color: C.soft2, flexShrink: 0 }}>{Math.round((p.g / (m.g || 1)) * 100)}%</span>
                    <b style={{ fontSize: 15, color: C.jam, flexShrink: 0, minWidth: 58, textAlign: "right" }}>{fmtQty(p.g)}</b>
                  </div>
                  <div style={{ height: 6, background: C.line, borderRadius: 3, overflow: "hidden" }}><div style={{ width: `${(p.g / mx) * 100}%`, height: "100%", background: C.jam, borderRadius: 3 }} /></div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Consommation par produit, ramenée à la semaine / au mois / à l'année. */}
      <div style={card()}>
        <div style={{ ...h2 }}>Consommation par produit</div>
        <div style={{ fontSize: 14, color: C.soft2, marginTop: -6, marginBottom: 10 }}>Rythme réel mesuré sur les 8 dernières semaines, quelle que soit la période affichée plus haut.</div>
        <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>
          {[["semaine", "Par semaine"], ["mois", "Par mois"], ["annee", "Par an"]].map(([k, l]) => (
            <button key={k} onClick={() => setVueConso(k)} className="ca-tap" style={{ flex: "1 1 auto", border: `1px solid ${vueConso === k ? C.jam : C.line}`, background: vueConso === k ? C.jam : "#fff", color: vueConso === k ? "#fff" : C.ink, borderRadius: 999, padding: "8px 10px", fontSize: 14.5, fontWeight: 700, cursor: "pointer" }}>{l}</button>
          ))}
        </div>
        {consoRythme.produits.length === 0 ? (
          <div style={{ fontSize: 15, color: C.soft2 }}>Aucune vente reliée à une recette de fournée sur les 8 dernières semaines.</div>
        ) : (voirTout.conso ? consoRythme.produits : consoRythme.produits.slice(0, 6)).map((p, i) => {
          const mult = vueConso === "semaine" ? 1 : vueConso === "mois" ? SEMAINES_PAR_MOIS : 52;
          const cout = p.matieres.reduce((s, m) => s + (prixMatiere[m.ing] > 0 ? (m.gSem * mult / 1000) * prixMatiere[m.ing] : 0), 0);
          // on n'affiche que les matières qui pèsent : sous 1 g la vignette disait « Sel 0 g »
          const visibles = p.matieres.filter((m) => m.gSem * mult >= 1);
          const top = visibles.slice(0, 3), reste = visibles.length - top.length;
          return (
            <div key={i} style={{ padding: "10px 0", borderBottom: `1px solid ${C.line}` }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
                <div style={{ flex: "1 1 150px", minWidth: 0, fontSize: 15.5, fontWeight: 600, color: C.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.nom}{p.unit ? <span style={{ color: C.soft2, fontWeight: 500 }}> · {p.unit}</span> : null}</div>
                <span style={{ fontSize: 14.5, color: C.ink, flexShrink: 0 }}><b>{(p.uSem * mult).toLocaleString("fr-FR", { maximumFractionDigits: 1 })}</b> <span style={{ color: C.soft2 }}>vendus</span></span>
                {cout > 0 && <span style={{ fontSize: 14.5, color: C.jam, flexShrink: 0 }}><b>{eur(cout)}</b> <span style={{ color: C.soft2, fontWeight: 400 }}>de matières</span></span>}
              </div>
              {top.length > 0 && (
                <div style={{ fontSize: 13.5, color: C.soft2, marginTop: 3 }}>
                  {top.map((m) => `${libMat(m.ing)} ${fmtQty(m.gSem * mult)}`).join(" · ")}{reste > 0 ? ` · +${reste}` : ""}
                </div>
              )}
            </div>
          );
        })}
        {plus("conso", consoRythme.produits.length, 6)}
      </div>

      {/* Ce que les fournées ne couvrent pas : estimation à partir des ventes seules. */}
      {consoRythme.sansRecette.length > 0 && (
        <div style={card()}>
          <div style={{ ...h2 }}>Vendu sans recette de fournée</div>
          <div style={{ fontSize: 14, color: C.soft2, marginTop: -6, marginBottom: 10 }}>Aucune fournée n&apos;en donne la recette : impossible d&apos;en déduire les matières. L&apos;estimation se fait alors sur les ventes seules — c&apos;est ce qu&apos;il faut produire ou racheter pour tenir le même rythme.</div>
          {(voirTout.sans ? consoRythme.sansRecette : consoRythme.sansRecette.slice(0, 6)).map((p, i) => {
            const mult = vueConso === "semaine" ? 1 : vueConso === "mois" ? SEMAINES_PAR_MOIS : 52;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 9, padding: "7px 0", borderBottom: i < consoRythme.sansRecette.length - 1 ? `1px solid ${C.line}` : "none", flexWrap: "wrap" }}>
                <div style={{ flex: "1 1 160px", minWidth: 0, fontSize: 15, fontWeight: 600, color: C.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.nom}{p.unit ? <span style={{ color: C.soft2, fontWeight: 500 }}> · {p.unit}</span> : null}</div>
                <b style={{ fontSize: 15, color: C.jam, flexShrink: 0 }}>{(p.uSem * mult).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} unités</b>
                {p.gSem > 0 && <span style={{ fontSize: 13.5, color: C.soft2, flexShrink: 0, minWidth: 62, textAlign: "right" }}>{fmtQty(p.gSem * mult)}</span>}
              </div>
            );
          })}
          {plus("sans", consoRythme.sansRecette.length, 6)}
        </div>
      )}
      </BlocPliant>

      <BlocPliant ouvert={!!blocs["ventes"]} onToggle={() => setBlocs((b) => ({ ...b, "ventes": !b["ventes"] }))} titre="Ce qui se vend" resume={prods.length ? `${prods.length} produit${prods.length > 1 ? "s" : ""} vendu${prods.length > 1 ? "s" : ""} sur ${cur.label}` : "aucune vente sur cette période"}>
      <div style={card()}>
        <div style={{ ...h2 }}>Produits les plus performants — {cur.label}</div>
        {prods.length === 0 ? <div style={{ fontSize: 15, color: C.soft2 }}>Aucune vente sur cette période.</div> : (voirTout.prods ? prods : prods.slice(0, 6)).map((p, i) => {
          const catalogue = p.pid ? (products || []).find((x) => x.id === p.pid) : (products || []).find((x) => x.name === p.name);
          // Une seule ligne de contexte : ce qui fait agir, c'est la couverture de stock.
          const parSem = rythme[p.pid || p.name] || 0;
          const stockNow = catalogue ? Number(catalogue.stock) || 0 : null;
          const sem = (stockNow != null && parSem > 0) ? stockNow / parSem : null;
          const couvCol = sem == null ? C.soft2 : sem < 1 ? C.jam : sem < 3 ? C.caramel : C.ok;
          return (
          <div key={(p.pid || p.name) + "-" + i} style={{ padding: "8px 0", borderBottom: `1px solid ${C.line}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 4 }}>
              <span style={{ width: 20, height: 20, borderRadius: 6, background: i < 3 ? C.jam : C.line, color: i < 3 ? "#fff" : C.soft2, fontSize: 13, fontWeight: 700, display: "grid", placeItems: "center", flexShrink: 0 }}>{i + 1}</span>
              <div style={{ flex: 1, minWidth: 0, fontSize: 15.5, fontWeight: 600, color: C.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}{catalogue && catalogue.unit ? <span style={{ color: C.soft2, fontWeight: 500 }}> · {catalogue.unit}</span> : null}</div>
              <span style={{ fontSize: 15.5, fontWeight: 700, color: C.jam, flexShrink: 0 }}>{eur(p.ca)}</span>
            </div>
            <div style={{ height: 6, background: C.line, borderRadius: 3, overflow: "hidden", marginBottom: 4 }}>
              <div style={{ width: `${(p.ca / pMax) * 100}%`, height: "100%", background: C.jam, borderRadius: 3 }} />
            </div>
            <div style={{ fontSize: 13.5, color: C.soft2 }}>
              <b style={{ color: C.ink }}>{p.qty}</b> vendus · <b style={{ color: C.ink }}>{Math.round((p.ca / (A.ca || 1)) * 100)}%</b> du CA
              {p.coutConnu && <> · marge <b style={{ color: p.marge > 0 ? C.ok : C.jam }}>{eur(p.marge)}</b></>}
              {stockNow != null && <> · stock <b style={{ color: C.ink }}>{stockNow}</b>{sem != null && <>, <b style={{ color: couvCol }}>{sem < 1 ? "moins d'une semaine" : `~${sem.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} sem.`}</b></>}</>}
            </div>
          </div>
          );
        })}
        {plus("prods", prods.length, 6)}
      </div>
      </BlocPliant>

      <BlocPliant ouvert={!!blocs["clients"]} onToggle={() => setBlocs((b) => ({ ...b, "clients": !b["clients"] }))} titre="Clients & fréquentation" resume={`${(clients || []).length} client${(clients || []).length > 1 ? "s" : ""} · ${(visits || []).length} visite${(visits || []).length > 1 ? "s" : ""}`}>
      <div style={card()}>
        <div style={{ ...h2 }}>Zone géographique</div>
        {(() => {
          const bv = {}; (clients || []).forEach((c) => { const v = (c.ville || "").trim() || "Non renseignée"; bv[v] = (bv[v] || 0) + 1; });
          const villes = Object.entries(bv).sort((a, b) => b[1] - a[1]).slice(0, 8);
          const vm = Math.max(1, ...villes.map(([, n]) => n));
          if (!clients || !clients.length) return <div style={{ fontSize: 15, color: C.soft2 }}>Aucun client enregistré.</div>;
          return villes.map(([v, n]) => (
            <div key={v} style={{ display: "flex", alignItems: "center", gap: 10, padding: "5px 0" }}>
              <div style={{ width: 120, fontSize: 14.5, color: v === "Non renseignée" ? C.soft2 : C.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 5 }}><MapPin size={12} color={C.soft2} /> {v}</div>
              <div style={{ flex: 1, height: 11, background: C.line, borderRadius: 6, overflow: "hidden" }}><div style={{ width: `${(n / vm) * 100}%`, height: "100%", background: v === "Non renseignée" ? C.soft2 : C.caramel, borderRadius: 6 }} /></div>
              <div style={{ width: 26, textAlign: "right", fontSize: 14.5, fontWeight: 700, color: C.ink }}>{n}</div>
            </div>
          ));
        })()}
      </div>

      <div style={card()}>
        <div style={{ ...h2 }}>Fréquentation (scans QR / ouvertures)</div>
        {(visits || []).length === 0 ? <div style={{ fontSize: 15, color: C.soft2 }}>Le comptage vient de démarrer : chaque scan du QR et chaque ouverture de la boutique sera compté ici.</div> : (() => {
          const bd = {}; (visits || []).forEach((v) => { const d = new Date(v.ts); bd[`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`] = (bd[`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`] || 0) + 1; });
          const vs = []; const vdates = []; const n2 = new Date();
          for (let i = 29; i >= 0; i--) { const d = new Date(n2); d.setDate(n2.getDate() - i); vs.push(bd[`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`] || 0); vdates.push(d); }
          const vm = Math.max(1, ...vs);
          return <>
            <div style={{ fontSize: 14, color: C.soft2, marginTop: -6, marginBottom: 8 }}>{(visits || []).length} visite(s) au total · 30 derniers jours</div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 90 }}>
              {vs.map((v, i) => <div key={i} title={`${vdates[i].toLocaleDateString("fr-FR")} — ${v} visite(s)`} style={{ flex: 1, height: `${Math.max(v ? 6 : 1, (v / vm) * 100)}%`, background: v ? C.caramel : C.line, borderRadius: 3, alignSelf: "flex-end" }} />)}
            </div>
            <div style={{ display: "flex", gap: 2, marginTop: 4 }}>
              {vs.map((v, i) => <div key={i} style={{ flex: 1, textAlign: "center", fontSize: 8.5, color: C.soft2, fontWeight: 600 }}>{i % 5 === 0 ? vdates[i].toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }) : ""}</div>)}
            </div>
          </>;
        })()}
      </div>
      </BlocPliant>
    </div>
  );
}

const STATUSES = ["À préparer", "Prête", "Remise"];
const WA_NUM = (t) => (t || "").replace(/\D/g, "").replace(/^0/, "33");
const WA_MSG_PRETE = (o) => `Bonjour ${capNom((o.name || "").split(" ")[0])}, votre commande ${o.id} est prête.\nRetrait : ${o.pickup || "à convenir"}.\nTotal : ${eur(o.total)}${o.paid ? " (déjà réglé)" : " à régler au retrait"}.\nÀ très vite, Comme Avant.`;
const NUM_CMD = { fontVariantNumeric: "lining-nums tabular-nums" };

// Carte d'une commande : une même grille interne pour toutes (en-tête, retrait, lignes qui s'étirent,
// étape + montant, boutons), donc les cartes d'une même rangée ont la même hauteur et se lisent pareil.
function CarteCommande({ o, onStatut, onModifier, onPrete }) {
  const idx = Math.max(0, STATUSES.indexOf(o.status));
  const lignes = o.lines || [];
  const btnBase = { height: 40, borderRadius: 10, fontSize: 13.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, textDecoration: "none", boxSizing: "border-box", whiteSpace: "nowrap", minWidth: 0 };
  const plein = (bg) => ({ ...btnBase, background: bg, color: "#fff", border: "none" });
  const creux = { ...btnBase, background: "#fff", color: C.jam, border: `1.5px solid ${C.jam}` };
  const waLien = o.tel ? `https://wa.me/${WA_NUM(o.tel)}` : null;
  return (
    <div className="cmd-carte" style={{ background: C.paper, border: `1px solid ${C.line}`, borderRadius: 16, padding: "16px 18px", display: "flex", flexDirection: "column", minWidth: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 17, fontWeight: 700, color: C.ink, lineHeight: 1.25, overflowWrap: "anywhere" }}>{o.id} {capNom(o.name)}</div>
          {o.tel ? <a href={`tel:${o.tel.replace(/\s/g, "")}`} style={{ display: "inline-block", fontSize: 12.5, fontWeight: 700, color: C.soft, textDecoration: "none", marginTop: 2, ...NUM_CMD }}>{formatTel(o.tel)}</a> : <div style={{ fontSize: 12.5, color: C.soft, marginTop: 2 }}>pas de téléphone</div>}
        </div>
        <span style={{ flexShrink: 0, fontSize: 12.5, fontWeight: 700, borderRadius: 999, padding: "3px 10px", background: o.paid ? "#3F7A4B22" : "#B5722B22", color: o.paid ? C.ok : "#9A5C1E" }}>{o.paid ? "Payée" : "À payer"}</span>
      </div>
      <div style={{ fontSize: 13.5, color: C.soft, marginTop: 14, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}><Calendar size={14} style={{ flexShrink: 0 }} /> Retrait : <b style={{ color: C.ink, fontWeight: 700 }}>{o.pickup || "à convenir"}</b></div>
      <div style={{ flex: 1, borderTop: `1px solid ${C.line}`, marginTop: 12, paddingTop: 4 }}>
        {lignes.length ? lignes.map((l, k) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 14.5, padding: "7px 0", borderBottom: k < lignes.length - 1 ? `1px solid ${C.line}` : "none", ...NUM_CMD }}>
            <span style={{ minWidth: 0 }}><b>{l.qty}</b> × {l.name}{l.unit ? <span style={{ color: C.soft }}> · {l.unit}</span> : null}</span>
            <b style={{ flexShrink: 0 }}>{eur(l.price * l.qty)}</b>
          </div>
        )) : <div style={{ fontSize: 12.5, color: C.soft, padding: "8px 0" }}>{o.items} article(s) — le détail produit par produit est enregistré pour les nouvelles commandes.</div>}
        {o.parrain && <div style={{ fontSize: 12, color: C.caramel, fontWeight: 600, marginTop: 6 }}>Parrainé par : {o.parrain}</div>}
        {o.email && <a href={`mailto:${o.email}`} style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, color: C.soft, textDecoration: "none", marginTop: 6, overflowWrap: "anywhere" }}><Mail size={12} /> {o.email}</a>}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 14 }}>
        <div role="group" aria-label="Étape de la commande" style={{ display: "flex", gap: 5, flexWrap: "wrap", minWidth: 0 }}>
          {STATUSES.map((s, i) => (
            <button key={s} type="button" onClick={() => onStatut(o, s)} aria-pressed={i === idx} className="ca-tap" style={{ border: "none", borderRadius: 999, padding: "5px 11px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", background: i === idx ? C.jam : "#EFE7D5", color: i === idx ? "#fff" : C.soft }}>{s}</button>
          ))}
        </div>
        <span style={{ flexShrink: 0, fontSize: 24, fontWeight: 700, color: C.ink, ...NUM_CMD }}>{eur(o.total)}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.6fr) minmax(0,1fr)", gap: 10, marginTop: 14 }}>
        {o.status === "Prête" ? <button type="button" onClick={() => onStatut(o, "Remise")} className="ca-tap" style={plein(C.ok)}><Check size={15} /> Valider le retrait</button>
          : o.status === "Remise" ? <button type="button" onClick={() => onModifier(o)} className="ca-tap" style={creux}>Modifier la commande</button>
          : <button type="button" onClick={() => onPrete(o)} className="ca-tap" style={plein(C.jam)}>{o.tel ? "Prête + WhatsApp" : "Prête"}</button>}
        {o.status === "Prête" ? (waLien ? <a href={`${waLien}?text=${encodeURIComponent(WA_MSG_PRETE(o))}`} target="_blank" rel="noreferrer" className="ca-tap" style={creux}>WhatsApp</a> : <button type="button" onClick={() => onModifier(o)} className="ca-tap" style={creux}>Modifier</button>)
          : o.status === "Remise" ? (waLien ? <a href={waLien} target="_blank" rel="noreferrer" className="ca-tap" style={creux}><MessageCircle size={14} /> WhatsApp</a> : <span />)
          : <button type="button" onClick={() => onModifier(o)} className="ca-tap" style={creux}>Modifier</button>}
      </div>
      {o.status === "Prête" && <button type="button" onClick={() => onModifier(o)} className="ca-tap" style={{ background: "transparent", border: "none", color: C.soft, fontSize: 12.5, fontWeight: 600, cursor: "pointer", marginTop: 8, padding: 4, textDecoration: "underline" }}>Modifier la commande</button>}
    </div>
  );
}

// « À sortir pour ces commandes » : additionne par produit ce qu'il faut préparer et prévient
// quand le stock ne suffit pas. Calcul pur, rien n'est stocké.
function ASortir({ aPreparer, products, nonRegle }) {
  const agg = {};
  aPreparer.forEach((o) => (o.lines || []).forEach((l) => {
    const k = l.pid || `${l.name}|${l.unit || ""}`;
    const a = agg[k] = agg[k] || { name: l.name, unit: l.unit || "", pid: l.pid, qty: 0 };
    a.qty += Number(l.qty) || 0;
  }));
  const rows = Object.values(agg).sort((a, b) => b.qty - a.qty || a.name.localeCompare(b.name, "fr"));
  const prod = (a) => (a.pid ? (products || []).find((p) => p.id === a.pid) : null) || (products || []).find((p) => p.name === a.name && (!a.unit || p.unit === a.unit)) || null;
  const alertes = rows.map((a) => { const p = prod(a); if (!p) return null; const st = Number(p.stock) || 0; return st < a.qty ? { a, st } : null; }).filter(Boolean);
  return (
    <aside className="cmd-aside" style={{ background: C.paper, border: `1px solid ${C.line}`, borderRadius: 16, padding: "16px 18px", minWidth: 0 }}>
      <div style={{ fontSize: 13, letterSpacing: ".05em", textTransform: "uppercase", fontWeight: 700, color: C.soft, lineHeight: 1.4 }}>À sortir pour ces commandes</div>
      {rows.length === 0 ? <div style={{ fontSize: 13, color: C.soft, marginTop: 10 }}>Rien à préparer.</div> : (
        <div style={{ marginTop: 8 }}>
          {rows.map((a, k) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 14.5, padding: "7px 0", borderBottom: k < rows.length - 1 ? `1px solid ${C.line}` : "none", ...NUM_CMD }}>
              <span style={{ minWidth: 0 }}>{a.name}{a.unit ? <span style={{ color: C.soft }}> · {a.unit}</span> : null}</span>
              <b style={{ flexShrink: 0 }}>{a.qty}</b>
            </div>
          ))}
        </div>
      )}
      {alertes.map(({ a, st }) => (
        <div key={a.pid || a.name} role="alert" style={{ marginTop: 12, background: "#F8DDD6", color: "#B8401F", borderRadius: 12, padding: "10px 14px", fontSize: 14, fontWeight: 700, lineHeight: 1.35, display: "flex", gap: 8, alignItems: "flex-start", ...NUM_CMD }}>
          <Warn size={15} /><span>{a.name} : {st <= 0 ? "stock 0, à fabriquer" : `stock ${st}, ${a.qty} demandés`}</span>
        </div>
      ))}
      <div style={{ fontSize: 13, color: C.soft, marginTop: 14, ...NUM_CMD }}>Total à encaisser au retrait : <b style={{ color: C.ink }}>{eur(nonRegle)}</b></div>
    </aside>
  );
}

function ProOrders({ orders, setOrders, onRefresh, loading, pass, products, setProducts }) {
  const ordersRef = useRef(orders); ordersRef.current = orders;
  const productsRef = useRef(products); productsRef.current = products;
  const [erreur, setErreur] = useState(null);
  const ctxCmd = { pass, ordersRef, productsRef, setOrders, setProducts };
  const montrer = (r) => { if (!r) return; if (r.erreur) setErreur(r.erreur); else if (r.avertissement) setErreur(r.avertissement); };
  const sellable = (products || []).filter((p) => !p.soon && p.active !== false);
  const [onglet, setOnglet] = useState("À préparer");
  const [edit, setEdit] = useState(null);
  const [busy, setBusy] = useState(false);
  const addItem = (p) => setEdit((e) => {
    const idx = e.items.findIndex((i) => i.pid ? i.pid === p.id : (i.name === p.name && i.unit === p.unit));
    if (idx >= 0) return { ...e, items: e.items.map((i, k) => k === idx ? { ...i, qty: i.qty + 1 } : i) };
    return { ...e, items: [...e.items, { pid: p.id, name: p.name, unit: p.unit, price: p.price, qty: 1 }] };
  });
  // Le statut « Remise » sort les articles du stock, exactement comme « Valider le retrait » en Caisse
  // (même fonction partagée, idempotente) ; en sortir ou supprimer la commande les remet.
  const persistStatus = async (o, s) => {
    const courante = (ordersRef.current || []).find((x) => x.id === o.id) || o;
    if (courante.status === s) return;
    if (courante.status === "Remise" && s !== "Remise" && !window.confirm(`Repasser la commande ${o.id} à « ${s} » ?\n\nLes articles seront remis en stock.`)) return;
    montrer(await enregistrerCommande({ ...ctxCmd, o, patch: { status: s } }));
  };
  // « Prête + WhatsApp » : la fenêtre WhatsApp s'ouvre dans le geste du clic (sinon le navigateur la bloque),
  // puis la commande passe à « Prête ».
  const prete = (o) => {
    if (o.tel) { try { window.open(`https://wa.me/${WA_NUM(o.tel)}?text=${encodeURIComponent(WA_MSG_PRETE(o))}`, "_blank", "noopener"); } catch (e) {} }
    persistStatus(o, "Prête");
  };
  const openEdit = (o) => setEdit({ id: o.id, ref: o.id, oid: o.oid, name: o.name, items: (o.lines || []).map((l) => ({ ...l })), pickup: o.pickup || "", status: o.status || STATUSES[0] });
  const editTotal = edit ? edit.items.reduce((a, i) => a + i.price * i.qty, 0) : 0;
  const setQty = (k, d) => setEdit((e) => ({ ...e, items: e.items.map((i, idx) => idx === k ? { ...i, qty: Math.max(0, i.qty + d) } : i) }));
  const rmLine = (k) => setEdit((e) => ({ ...e, items: e.items.filter((_, idx) => idx !== k) }));
  const saveEdit = async () => {
    if (busy) return; setBusy(true);
    const items = edit.items.filter((i) => i.qty > 0);
    if (items.length === 0) { await delOrder(); setBusy(false); return; }
    const courante = (ordersRef.current || []).find((x) => x.id === edit.id);
    if (courante && courante.status === "Remise" && edit.status !== "Remise" && !window.confirm(`Repasser la commande ${edit.ref || edit.id} à « ${edit.status} » ?\n\nLes articles seront remis en stock.`)) { setBusy(false); return; }
    const r = await enregistrerCommande({ ...ctxCmd, o: { id: edit.id, oid: edit.oid }, patch: { lines: items, pickup: edit.pickup, status: edit.status } });
    montrer(r);
    setBusy(false); if (!r || r.ok) setEdit(null);
  };
  const delOrder = async () => {
    const courante = (ordersRef.current || []).find((x) => x.id === edit.id);
    const remise = !!courante && courante.status === "Remise";
    if (!window.confirm(`Supprimer définitivement la commande ${edit.ref || edit.id}${edit.name ? ` de ${edit.name}` : ""} ?\n\nCette action est irréversible.${remise ? "\nLes articles seront remis en stock." : ""}`)) { setBusy(false); return; }
    const r = await enregistrerCommande({ ...ctxCmd, o: { id: edit.id, oid: edit.oid }, patch: { supprimer: true } });
    montrer(r);
    setBusy(false); if (!r || r.ok) setEdit(null);
  };
  const nb = (s) => orders.filter((o) => (o.status || STATUSES[0]) === s).length;
  const ONGLETS = [["À préparer", `À préparer · ${nb("À préparer")}`], ["Prête", `Prêtes · ${nb("Prête")}`], ["Remise", `Remises · ${nb("Remise")}`], ["Toutes", "Toutes"]];
  const visibles = onglet === "Toutes" ? orders : orders.filter((o) => (o.status || STATUSES[0]) === onglet);
  const aPreparer = orders.filter((o) => (o.status || STATUSES[0]) === "À préparer");
  const nonRegle = orders.filter((o) => o.status !== "Remise" && !o.paid).reduce((s, o) => s + o.total, 0);
  const groups = {};
  visibles.forEach((o) => { const k = o.date || "—"; (groups[k] = groups[k] || []).push(o); });
  const keys = Object.keys(groups);
  const carte = (o) => <CarteCommande key={o.id} o={o} onStatut={persistStatus} onModifier={openEdit} onPrete={prete} />;
  return (
    <div className="ca-anim">
      <BandeauErreur msg={erreur} onClose={() => setErreur(null)} />
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 14 }}>
        <div><h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 30, margin: 0, color: C.jam, lineHeight: 1.2 }}>Commandes</h2><div style={{ fontSize: 14, color: C.soft, marginTop: 3 }}>Commandes passées en ligne par vos clients. <span style={NUM_CMD}>{orders.length} commande{orders.length > 1 ? "s" : ""} · {eur(orders.reduce((s, o) => s + o.total, 0))}</span></div></div>
        {onRefresh && <button onClick={onRefresh} disabled={loading} className="ca-tap" style={{ background: C.board, color: C.chalk, border: "none", borderRadius: 10, padding: "10px 14px", fontWeight: 600, cursor: loading ? "default" : "pointer", fontSize: 12.5, whiteSpace: "nowrap", flexShrink: 0, opacity: loading ? .6 : 1 }}>{loading ? "Actualisation…" : "↻ Actualiser"}</button>}
      </div>
      <div role="tablist" className="cmd-onglets" style={{ display: "inline-flex", maxWidth: "100%", overflowX: "auto", gap: 2, background: "#E8DEC6", borderRadius: 14, padding: 5, marginBottom: 16 }}>
        {ONGLETS.map(([k, lib]) => (
          <button key={k} role="tab" aria-selected={onglet === k} type="button" onClick={() => setOnglet(k)} className="ca-tap" style={{ border: "none", borderRadius: 10, padding: "10px 18px", fontSize: 15, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", background: onglet === k ? C.jam : "transparent", color: onglet === k ? "#fff" : C.soft, ...NUM_CMD }}>{lib}</button>
        ))}
      </div>
      <div className="cmd-wrap">
        <div style={{ minWidth: 0 }}>
          {orders.length === 0 && <div style={{ fontSize: 13.5, color: C.soft, padding: "8px 2px" }}>Aucune commande pour le moment.</div>}
          {orders.length > 0 && visibles.length === 0 && <div style={{ fontSize: 13.5, color: C.soft, padding: "8px 2px" }}>Aucune commande dans « {ONGLETS.find((x) => x[0] === onglet)[1].split(" · ")[0]} ».</div>}
          {onglet === "Toutes" ? keys.map((day) => {
            const list = groups[day];
            return (
              <div key={day} style={{ marginBottom: 18 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "0 2px 8px" }}>
                  <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 18, color: C.jam, textTransform: "capitalize" }}>{day}</div>
                  <div style={{ fontSize: 12, color: C.soft, ...NUM_CMD }}>{list.length} cmd · {eur(list.reduce((s, o) => s + o.total, 0))}</div>
                </div>
                <div className="cmd-grid">{list.map(carte)}</div>
              </div>
            );
          }) : <div className="cmd-grid">{visibles.map(carte)}</div>}
        </div>
        <ASortir aPreparer={aPreparer} products={products} nonRegle={nonRegle} />
      </div>
      {edit && (
        <div onClick={() => !busy && setEdit(null)} style={{ position: "fixed", inset: 0, zIndex: 100, background: "#16140fcc", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px 12px", overflowY: "auto" }}>
          <div className="ca-anim" onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 460, background: C.paper, borderRadius: 20, padding: "18px 16px", maxHeight: "min(90vh, 880px)", margin: "auto", overflowY: "auto", boxShadow: "0 24px 60px -16px #000" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
              <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 22, color: C.jam }}>Modifier la commande</div>
              <button onClick={() => !busy && setEdit(null)} aria-label="Fermer" style={{ background: "transparent", border: "none", color: C.soft, cursor: "pointer", padding: 2, lineHeight: 0 }}><X size={20} /></button>
            </div>
            <div style={{ fontSize: 12.5, color: C.soft, marginBottom: 12 }}>{edit.name} · {edit.ref}</div>
            <Lbl>Articles</Lbl>
            <div style={{ marginTop: 6 }}>
              {edit.items.length === 0 ? <div style={{ fontSize: 13, color: C.soft, padding: "8px 0" }}>Plus aucun article — la commande sera supprimée à la validation.</div> : edit.items.map((i, k) => (
                <div key={k} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: `1px solid ${C.line}` }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, color: C.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{i.name}{i.unit ? <span style={{ color: C.soft }}> · {i.unit}</span> : null}</div>
                    <div style={{ fontSize: 12.5, color: C.soft }}>{eur(i.price)} l'unité · {eur(i.price * i.qty)}</div>
                  </div>
                  <button onClick={() => setQty(k, -1)} className="ca-tap" style={{ width: 30, height: 30, borderRadius: 8, border: `1px solid ${C.line}`, background: "#fff", color: C.jam, cursor: "pointer", fontSize: 17, lineHeight: 1 }}>−</button>
                  <span style={{ minWidth: 20, textAlign: "center", fontWeight: 700 }}>{i.qty}</span>
                  <button onClick={() => setQty(k, 1)} className="ca-tap" style={{ width: 30, height: 30, borderRadius: 8, border: `1px solid ${C.line}`, background: "#fff", color: C.jam, cursor: "pointer", fontSize: 16, lineHeight: 1 }}>+</button>
                  <button onClick={() => rmLine(k)} aria-label="Retirer" className="ca-tap" style={{ width: 30, height: 30, borderRadius: 8, border: "none", background: "transparent", color: C.soft, cursor: "pointer", lineHeight: 0 }}><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
            <select value="" onChange={(e) => { const p = sellable.find((x) => x.id === e.target.value); if (p) addItem(p); e.target.value = ""; }} style={{ ...inp(), marginTop: 12, color: C.jam, fontWeight: 600 }}>
              <option value="">+ Ajouter un article…</option>
              {sellable.map((p) => <option key={p.id} value={p.id} style={{ color: C.ink, fontWeight: 400 }}>{p.name} · {p.unit} · {eur(p.price)}</option>)}
            </select>
            <div style={{ marginTop: 14 }}><Lbl>Jour de retrait</Lbl><input value={edit.pickup} onChange={(e) => setEdit({ ...edit, pickup: e.target.value })} placeholder="ex. Samedi 14 juin" style={{ ...inp(), marginTop: 4 }} /></div>
            <div style={{ marginTop: 12 }}><Lbl>Statut</Lbl><select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })} style={{ ...inp(), marginTop: 4 }}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "14px 0", fontSize: 15 }}>
              <span style={{ color: C.soft }}>Total</span><span style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 22, color: C.jam }}>{eur(editTotal)}</span>
            </div>
            <button onClick={saveEdit} disabled={busy} className="ca-tap" style={{ width: "100%", background: C.ok, color: "#fff", border: "none", borderRadius: 13, padding: "14px", fontWeight: 700, fontSize: 15, cursor: busy ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Check size={18} /> {busy ? "…" : "Valider les modifications"}</button>
            <button onClick={delOrder} disabled={busy} className="ca-tap" style={{ width: "100%", marginTop: 10, background: "transparent", color: C.jam, border: `1px solid ${C.line}`, borderRadius: 13, padding: "12px", fontWeight: 600, fontSize: 13.5, cursor: busy ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Trash2 size={15} /> Supprimer la commande</button>
          </div>
        </div>
      )}
    </div>
  );
}
// Prix d'achat déduits des fournées, sans rien saisir à la main.
// Même définition que « Valider la fournée » (CLAUDE.md 5.2) : coût de revient =
// (matières + main d'œuvre + local + transport + frais) ÷ poids fini, puis × le grammage du
// conditionnement, plus l'emballage du format correspondant. Le prix de VENTE n'est jamais touché.
// D'où vient le prix d'achat d'un produit ? Un chiffre qu'on ne sait pas expliquer est un chiffre
// en qui on n'a pas confiance — et le commerçant a saisi des prix à la main sans jamais les revoir.
// Aucun champ à ajouter en base : l'origine se DÉDUIT de la chaîne §5.2. Un format de fournée
// porte le `pid` du produit (le coût descend de la recette), ou personne ne le porte et le chiffre
// a donc été tapé dans cette fiche — c'est le cas normal des produits d'achat-revente
// (crème de marron, miel, Reine Claude) que l'association ne fabrique pas.
function origineCouts(batches, products) {
  const parPid = {};
  (batches || []).forEach((b) => {
    const f = b.data || b;
    const date = f.date || b.date || "";
    const applique = f.stock_applique || {};
    const noter = (pid) => {
      if (!pid) return;
      const cand = { date, titre: (f.titre || "").trim(), valide: (Number(applique[pid]) || 0) > 0 };
      const prec = parPid[pid];
      // une fournée validée l'emporte sur une simple liaison ; à égalité, la plus récente
      if (!prec || (cand.valide && !prec.valide) || (cand.valide === prec.valide && String(date) > String(prec.date))) parPid[pid] = cand;
    };
    if (f.pissa_plaque_pid) noter(f.pissa_plaque_pid);
    (f.pots || []).forEach((p) => noter(p.pid));
  });
  const out = {};
  (products || []).forEach((p) => {
    const lien = parPid[p.id];
    const cout = Number(p.cost) || 0;
    // Un format relié dont la fournée n'a PAS été validée n'a rien poussé : si le produit porte
    // quand même un coût, ce coût vient de la fiche, pas de la recette. On ne met pas « fournée »
    // sur un chiffre tapé à la main — c'est précisément la confusion qu'on cherche à lever.
    if (lien && lien.valide && cout > 0) out[p.id] = { src: "fournee", ...lien };
    else if (cout > 0) out[p.id] = { src: "manuel", ...(lien || {}) };
    else if (lien) out[p.id] = { src: "lien", ...lien };
    else out[p.id] = { src: "aucun" };
  });
  return out;
}

// Économie d'UNE fournée, isolée (matières, frais, poids fini, formats, ingrédients sans prix).
// Elle était noyée dans une boucle qui cumulait tout de suite toutes les fournées d'une recette :
// impossible d'en sortir un historique daté, donc impossible de dire ce que CETTE production a
// coûté. C'est la brique du FIFO (§5.10) et de la moyenne (coutsDepuisFournees).
function coutUneFournee(f, rendement) {
  if (!f || !fourneeComptee(f)) return null;
  const estPissa = isPissaFam(f.famille || "");
  const cle = estPissa ? "pissaladiere" : normNom(f.titre || "");
  if (!cle) return null;
  let matieres = 0, poidsTotal = 0, poidsSansPrix = 0;
  const sansPrix = [];
  PF_ING.forEach((ing) => {
    const q = pfNum(f[ing.qf]), px = pfNum(f[ing.pf]), kgEq = q / ing.div;
    poidsTotal += kgEq;
    if (q > 0 && px <= 0) { sansPrix.push(ing.label); poidsSansPrix += kgEq; }
    matieres += kgEq * px;
  });
  (f.extra || []).forEach((e) => {
    if (estProduitFini(e.label)) return;   // produit déjà fabriqué, pas une matière (CLAUDE.md 5.5)
    const div = (EXTRA_UNITS[e.unit] || EXTRA_UNITS.piece).div;
    const q = pfNum(e.qty), px = pfNum(e.price);
    const kgEq = e.unit === "piece" ? 0 : q / div;   // les pièces n'ont pas de poids connu
    poidsTotal += kgEq;
    if (q > 0 && px <= 0) { sansPrix.push(String(e.label || "").trim()); poidsSansPrix += kgEq; }
    matieres += (q / div) * px;
  });
  const tempsTotal = pfNum(f.temps_h) + pfNum(f.temps_min) / 60;
  const frais = tempsTotal * (f.personnel || []).reduce((s, p) => s + pfNum(p.taux), 0)
    + tempsTotal * pfNum(f.taux_local) + pfNum(f.transport)
    + (f.frais_extra || []).reduce((s, x) => s + pfNum(x.montant), 0);
  let fini = pfNum(f.poids_fini_kg);
  if (!fini && estPissa && pfNum(f.oignon_kg)) fini = pfNum(f.oignon_kg) * ((Number(rendement) || 64.3) / 100);
  if (!fini) return null;
  const pots = (f.pots || []).map((p) => ({ g: pfNum(p.format_g), nb: pfNum(p.nb), pid: p.pid || null, emb: pfNum(p.px_bocal) + pfNum(p.px_capuchon) + pfNum(p.px_etiquette) })).filter((p) => p.g > 0);
  // Une confiture ne se fabrique pas à partir de rien : si les ingrédients pesés font moins de la
  // MOITIÉ du poids fini, la recette est inexploitable. Sur les données réelles, trois fournées de
  // melon portent « 4 g » / « 1,818 g » de melon pour 4,979 kg / 2,298 kg de confiture — des kilos
  // saisis en grammes. Le coût tombait alors à 0,41 € pour un pot de 383 g vendu 9 € (coef 22).
  // Même principe que fourneeComptee (§5.5) : on écarte, on ne publie pas un chiffre faux-ami.
  const suspect = poidsTotal > 0 && poidsTotal < fini * 0.5;
  return {
    cle, estPissa, date: f.date || "", titre: String(f.titre || "").trim(), id: f.id || null,
    matieres, frais, revient: matieres + frais, finiKg: fini, coutKg: (matieres + frais) / fini,
    poidsTotal, poidsSansPrix, sansPrix, pots, suspect,
  };
}

// Un ingrédient sans prix qui pèse lourd fausse tout : on refuse plutôt que d'annoncer un coût
// trop bas. Sous 5 % du poids (citron, vanille, menthe), on calcule et on dit ce qui est exclu.
const SEUIL_SANS_PRIX = 0.05;

// Clé de recette d'une FICHE PRODUIT (l'autre bout de la liaison nom ↔ recette).
const cleRecetteProduit = (p) => {
  const nom = (p && p.name ? p.name : "").toLowerCase();
  const estPissa = nom.includes("pissalad") || nom.includes("oignon");
  return { cle: estPissa ? "pissaladiere" : normNom(p && p.name), estPissa };
};

// Emballage du format de fournée le plus proche du conditionnement vendu (± 5 %, 10 g mini).
const embPourFormat = (pots, g) => {
  if (!pots || !pots.length) return 0;
  const proche = pots.reduce((best, x) => (Math.abs(x.g - g) < Math.abs(best.g - g) ? x : best));
  return Math.abs(proche.g - g) <= Math.max(10, g * 0.05) ? proche.emb : 0;
};

// ===== §5.10 — HISTORIQUE DES PRIX D'ACHAT, PREMIER ENTRÉ PREMIER SORTI =====
// Chaque fournée est une ENTRÉE datée : elle produit N unités à un coût de revient qui lui est
// propre. Deux fournées du même produit ne coûtent pas pareil (le melon est passé de 0,81 à 5 €/kg
// entre deux fournées) : une moyenne sur toutes les fournées écrase cet écart, et on ne voit plus
// « la différence entre une production et une autre ».
// Les ventes sont les SORTIES : elles consomment les lots du PLUS ANCIEN au plus récent (FIFO).
// Le prix d'achat du produit est donc le coût du plus ancien lot encore en stock — pas une moyenne.
// Rien n'est stocké en base : tout se déduit des fournées et des ventes déjà enregistrées.
function lotsDepuisFournees(batches, products, rendement, sales) {
  // 1) les entrées, par clé de recette, du plus ancien au plus récent
  const parCle = {};
  (batches || []).forEach((b) => {
    const r = coutUneFournee(b.data || b, rendement);
    if (!r) return;
    (parCle[r.cle] = parCle[r.cle] || []).push(r);
  });
  Object.values(parCle).forEach((arr) => arr.sort((a, b) => String(a.date).localeCompare(String(b.date))));

  // 2) les sorties : unités vendues par produit
  const vendus = ventesParProduit(products, sales);

  // 3) pour chaque produit : ses lots datés, puis le déstockage FIFO
  const out = {};
  (products || []).forEach((p) => {
    const { cle, estPissa } = cleRecetteProduit(p);
    const g = grammesUnite(p.unit, estPissa);
    const fournees = parCle[cle] || [];
    if (!fournees.length || !g) { out[p.id] = { etat: "sans_recette", lots: [] }; return; }
    const lots = fournees.map((r) => {
      const part = r.poidsTotal > 0 ? r.poidsSansPrix / r.poidsTotal : 0;
      const emb = embPourFormat(r.pots, g);
      // aucun format de fournée ne correspond au conditionnement vendu : le bocal, le capuchon et
      // l'étiquette ne sont pas comptés. On le dit, au lieu d'annoncer un coût silencieusement amputé.
      const embInconnu = emb === 0 && r.pots.length > 0;
      const cout = Math.round(((r.coutKg * g) / 1000 + emb) * 1000) / 1000;
      // nb d'unités produites : celui saisi sur le format correspondant, sinon déduit du poids fini
      const memeFormat = r.pots.find((x) => Math.abs(x.g - g) <= Math.max(10, g * 0.05));
      const nb = (memeFormat && memeFormat.nb > 0) ? memeFormat.nb : Math.floor((r.finiKg * 1000) / g);
      return {
        date: r.date, titre: r.titre, fourneeId: r.id, nb, cout, coutKg: r.coutKg, emb, g,
        matieresKg: r.matieres / r.finiKg, fraisKg: r.frais / r.finiKg, finiKg: r.finiKg,
        bloque: part > SEUIL_SANS_PRIX || r.suspect, suspect: r.suspect, embInconnu,
        manquants: [...new Set(r.sansPrix)].filter(Boolean), part,
        poidsTotal: r.poidsTotal, restant: 0,
      };
    });
    // déstockage du plus ancien au plus récent
    let aSortir = vendus[p.id] || 0;
    lots.forEach((l) => { const pris = Math.min(l.nb, aSortir); l.sorti = pris; l.restant = l.nb - pris; aSortir -= pris; });
    const enStock = lots.reduce((s, l) => s + l.restant, 0);
    // le prix d'achat FIFO = le plus ancien lot ENCORE en stock ; tout écoulé, c'est le dernier
    // lot produit qui donne la valeur de remplacement (c'est ce que coûterait d'en refaire).
    // Un lot inexploitable (ingrédient sans prix trop lourd, ou recette impossible) est sauté :
    // sinon un seul lot mal saisi imposerait son chiffre faux à tout le produit.
    const exploitables = lots.filter((l) => !l.bloque);
    const courant = exploitables.find((l) => l.restant > 0)
      || exploitables[exploitables.length - 1]
      || lots.find((l) => l.restant > 0) || lots[lots.length - 1];
    out[p.id] = {
      etat: courant.bloque ? "bloque" : "ok",
      lots, enStock, vendu: vendus[p.id] || 0,
      courant, epuise: enStock <= 0,
      cout: Math.round(courant.cout * 100) / 100,
      manquants: courant.manquants, part: courant.part, suspect: courant.suspect,
      embInconnu: courant.embInconnu, nbSuspects: lots.filter((l) => l.suspect).length,
      ecart: exploitables.length > 1 ? Math.max(...exploitables.map((l) => l.cout)) - Math.min(...exploitables.map((l) => l.cout)) : 0,
    };
  });
  return out;
}

// Unités vendues par produit. Rattachement par `pid`, et à défaut par nom normalisé SEULEMENT
// s'il est unique : « pot d'oignons » désigne 6 produits (§8), on ne devine pas.
function ventesParProduit(products, sales) {
  const vendus = {};
  const parNom = {};
  (products || []).forEach((p) => { const n = normNom(p.name); if (n) (parNom[n] = parNom[n] || []).push(p); });
  (sales || []).forEach((v) => (v.items || []).forEach((it) => {
    let pid = it.pid || null;
    if (!pid) { const c = parNom[normNom(it.name)]; if (c && c.length === 1) pid = c[0].id; }
    if (pid) vendus[pid] = (vendus[pid] || 0) + (pfNum(it.qty) || 0);
  }));
  return vendus;
}

// ===== §5.11 — STOCK SEGMENTÉ PAR FOURNÉE (registre des lots) =====
// Le champ `products.stock` est UN SEUL nombre : il dit combien il reste, jamais de quelle fournée.
// Or deux fournées du même produit n'ont ni le même coût (§5.10), ni la même date de fabrication,
// ni la même DLC — et en cas de contrôle il faut pouvoir dire quel lot est en rayon.
// Les ENTRÉES sont déjà en base, sans rien ajouter : `data.stock_applique[pid]` mémorise, fournée
// par fournée, combien d'unités « Valider la fournée » a réellement poussées vers ce produit
// (c'est ce qui rend la validation idempotente, §5.2). Les SORTIES sont les ventes.
// On écoule du plus ancien lot au plus récent (FIFO) : le lot « en cours de vente » est donc le
// plus ancien encore en stock, et c'est son n° de lot qui doit figurer sur l'étiquette du jour.
// ATTENTION : un lot n'existe ici que si la fournée a été VALIDÉE avec un format relié à ce produit
// (§5.2 bis). Tant que ce n'est pas fait, le registre est vide — et il le dit.
function lotsDeStock(batches, products, sales) {
  const entrees = {};
  (batches || []).forEach((b) => {
    const f = b.data || b;
    const applique = f.stock_applique || {};
    const hyg = f.hygiene || {};
    const dateFab = hyg.date_fab || f.date || "";
    Object.keys(applique).forEach((pid) => {
      const n = pfNum(applique[pid]);
      if (!(n > 0)) return;
      (entrees[pid] = entrees[pid] || []).push({
        date: f.date || dateFab, dateFab, fourneeId: f.id || null,
        titre: String(f.titre || "").trim(),
        lot: String(hyg.lot || "").trim(),
        dlc: (hyg.initialise && dateFab && pfNum(hyg.dlc_jours) > 0) ? jourPlus(dateFab, pfNum(hyg.dlc_jours)) : "",
        hygiene: !!hyg.initialise,
        entre: n, sorti: 0, restant: n,
      });
    });
  });
  Object.values(entrees).forEach((arr) => arr.sort((a, b) => String(a.date).localeCompare(String(b.date))));

  const vendus = ventesParProduit(products, sales);
  const auj = new Date().toISOString().slice(0, 10);
  const out = {};
  (products || []).forEach((p) => {
    const lots = entrees[p.id] || [];
    let aSortir = vendus[p.id] || 0;
    lots.forEach((l) => { const pris = Math.min(l.entre, aSortir); l.sorti = pris; l.restant = l.entre - pris; aSortir -= pris; });
    const restant = lots.reduce((s, l) => s + l.restant, 0);
    const enCours = lots.find((l) => l.restant > 0) || null;
    const perimes = lots.filter((l) => l.restant > 0 && l.dlc && l.dlc < auj);
    out[p.id] = {
      lots, restant, vendu: vendus[p.id] || 0,
      enCours, perimes,
      sansLot: lots.filter((l) => !l.lot).length,
      // le champ `stock` reste la référence affichée en boutique : on montre l'écart, on ne le corrige pas
      stockFiche: Number(p.stock) || 0,
      ecart: (Number(p.stock) || 0) - restant,
    };
  });
  return out;
}

// Moyenne sur toutes les fournées d'une recette. Conservée pour le repère « coût moyen » : elle
// répond à « combien ça me coûte en général », là où le FIFO répond à « combien m'a coûté le
// stock que j'ai encore ». Elle se calcule désormais sur la même brique (coutUneFournee).
function coutsDepuisFournees(batches, products, rendement) {
  const acc = {};   // clé de recette -> cumuls sur toutes les fournées comptées
  (batches || []).forEach((b) => {
    const r = coutUneFournee(b.data || b, rendement);
    if (!r) return;
    if (!acc[r.cle]) acc[r.cle] = { revient: 0, matieres: 0, frais: 0, finiKg: 0, nb: 0, poidsTotal: 0, poidsSansPrix: 0, sansPrix: new Set(), pots: [] };
    const a = acc[r.cle];
    a.revient += r.revient; a.matieres += r.matieres; a.frais += r.frais;
    a.finiKg += r.finiKg; a.nb += 1; a.poidsTotal += r.poidsTotal; a.poidsSansPrix += r.poidsSansPrix;
    r.sansPrix.forEach((x) => { if (x) a.sansPrix.add(x); });
    r.pots.forEach((x) => a.pots.push({ g: x.g, emb: x.emb }));
  });

  const out = [];
  (products || []).forEach((p) => {
    const { cle, estPissa } = cleRecetteProduit(p);
    const a = acc[cle];
    const g = grammesUnite(p.unit, estPissa);
    if (!a || !a.finiKg || !g) { out.push({ p, etat: "sans_recette" }); return; }
    const part = a.poidsTotal > 0 ? a.poidsSansPrix / a.poidsTotal : 0;
    const manquants = [...a.sansPrix];
    if (part > SEUIL_SANS_PRIX) { out.push({ p, etat: "bloque", manquants, part, nb: a.nb }); return; }
    const coutKg = a.revient / a.finiKg;
    const emb = embPourFormat(a.pots, g);
    const cost = Math.round(((coutKg * g) / 1000 + emb) * 100) / 100;
    out.push({ p, etat: "ok", cost, coutKg, emb, g, manquants, part, nb: a.nb, matieresKg: a.matieres / a.finiKg, fraisKg: a.frais / a.finiKg });
  });
  return out;
}

// Parcours « Nouveau produit » en 3 questions (maquette v8-4). AU NIVEAU MODULE (piège du focus, §5.1 ter).
// Le coût écrit en base est TOUJOURS par unité vendue (products.cost) : un achat au kilo est converti
// par le poids du conditionnement (grammesUnite) ; un achat à l'unité n'est jamais converti (§5.4 bis).
const NP_ORIGINES = [
  ["fabrique", "F", "Je le fabrique", "prix d'achat repris de la fournée"],
  ["achete", "A", "Je l'achète pour le revendre", "prix d'achat à saisir"],
  ["coffret", "C", "C'est un coffret", "composé de produits existants"],
];
const npEur = (n) => (Math.round(n * 100) % 100 === 0 ? String(Math.round(n)) : n.toFixed(2).replace(".", ",")) + " €";
const npEur2 = (n) => n.toFixed(2).replace(".", ",") + " €";
function NouveauProduit({ pass, batches, rendement, onCree, onClose, onCoffret }) {
  const [origine, setOrigine] = useState("fabrique");
  const [nom, setNom] = useState("");
  const [cat, setCat] = useState("Confitures");
  const [unit, setUnit] = useState("pot 250 g");
  const [fid, setFid] = useState("");
  const [mode, setMode] = useState("kilo");
  const [achat, setAchat] = useState("");
  const [vente, setVente] = useState("");
  const [busy, setBusy] = useState(false);
  const [erreur, setErreur] = useState("");
  const fournees = useMemo(() => (batches || []).filter((b) => String(b.titre || "").trim()).map((b) => ({ id: b.id, titre: String(b.titre).trim(), date: b.date || "", c: coutUneFournee(b, rendement) })), [batches, rendement]);
  const jc = (d) => { if (!d) return ""; const x = new Date(d); return isNaN(x) ? "" : x.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }); };
  const fSel = fournees.find((f) => String(f.id) === String(fid));
  const choisirFournee = (id) => {
    setFid(id);
    const f = fournees.find((x) => String(x.id) === String(id));
    if (f && f.c && f.c.coutKg > 0) { setMode("kilo"); setAchat(String(Math.round(f.c.coutKg * 100) / 100).replace(".", ",")); }
  };
  const g = grammesUnite(unit, false);
  const aAchat = pfNum(achat);
  const cout = mode === "unite" ? (aAchat > 0 ? aAchat : null) : (aAchat > 0 && g > 0 ? aAchat * g / 1000 : null);
  const prix = pfNum(vente);
  const marge = cout != null && prix > 0 ? prix - cout : null;
  const coef = cout != null && prix > 0 ? prix / cout : null;
  const conseille = cout != null ? Math.ceil(cout * 3 - 1e-9) : null;
  const illu = illuAuto(nom) || "";
  const col = couleurDe({ name: nom, illu, col: "" });
  const kilo = mode === "kilo";
  const carte = (actif) => ({ textAlign: "left", background: actif ? "#fff" : C.paper, border: `1.5px solid ${actif ? C.jam : C.line}`, boxShadow: actif ? `0 0 0 3px ${C.jam}18` : "none", borderRadius: 14, padding: "14px 16px", cursor: "pointer", minWidth: 0, fontFamily: "inherit", color: C.ink });
  const lbl = (t) => <div style={{ fontSize: 13.5, letterSpacing: ".05em", textTransform: "uppercase", fontWeight: 700, color: C.soft, marginBottom: 6 }}>{t}</div>;
  const peutCreer = nom.trim() && prix > 0 && !busy;
  const creer = async (actif) => {
    if (!nom.trim() || !(prix > 0) || busy) return;
    if (!supabase || !pass) { setErreur("Non créé : connexion indisponible."); return; }
    setBusy(true); setErreur("");
    const slug = nom.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 24) || "prod";
    const id = slug + "-" + Date.now().toString(36).slice(-4);
    const c = cout != null ? Math.round(cout * 100) / 100 : 0;
    const np = { id, name: nom.trim(), cat, unit: unit.trim(), price: prix, cost: c, coef: c > 0 ? Math.round((prix / c) * 100) / 100 : 0, stock: 0, illu, col, soon: false, active: actif };
    try {
      const { error } = await supabase.rpc("admin_save_product", { pass, p_id: id, p_name: np.name, p_cat: np.cat, p_unit: np.unit, p_price: np.price, p_cost: np.cost, p_coef: np.coef, p_stock: 0, p_illu: np.illu, p_col: np.col, p_soon: false, p_active: actif });
      if (error) { setErreur("Non créé : " + (error.message || "vérifiez la connexion.")); setBusy(false); return; }
    } catch (e) { setErreur("Non créé : vérifiez la connexion."); setBusy(false); return; }
    setBusy(false); onCree(np);
  };
  const num = { fontVariantNumeric: "lining-nums tabular-nums" };
  const champ = { ...inp(), fontSize: 16, minHeight: 44 };
  return (
    <div className="ca-anim" style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 13, letterSpacing: ".05em", textTransform: "uppercase", color: C.soft, fontWeight: 700, marginBottom: 8 }}>1 · Comment l'obtenez-vous ?</div>
      <div className="np-top">
        {NP_ORIGINES.map(([k, l, t, s]) => (
          <button key={k} type="button" onClick={() => { if (k === "coffret") { onCoffret && onCoffret(); return; } setOrigine(k); if (k === "achete") setFid(""); }} className="ca-tap" style={carte(origine === k && k !== "coffret")}>
            <div style={{ width: 40, height: 40, borderRadius: 11, background: C.cream, display: "grid", placeItems: "center", color: C.jam, fontWeight: 700, fontSize: 18, marginBottom: 12 }}>{l}</div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>{t}</div>
            <div style={{ fontSize: 13, color: C.soft, marginTop: 4, fontWeight: 500 }}>{s}</div>
          </button>
        ))}
      </div>
      <div className="np-main">
        <div style={{ background: C.paper, border: `1px solid ${C.line}`, borderRadius: 16, padding: 16, minWidth: 0 }}>
          <div style={{ fontSize: 13, letterSpacing: ".05em", textTransform: "uppercase", color: C.soft, fontWeight: 700, marginBottom: 10 }}>2 · Fiche</div>
          <div className="np-g2 np-nom">
            <div className="np-box">{lbl("Nom")}<input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Confiture de coings" style={champ} /></div>
            <div className="np-box">{lbl("Catégorie")}<select value={cat} onChange={(e) => setCat(e.target.value)} style={{ ...champ, cursor: "pointer" }}>{CAT_ORDER.map((c) => <option key={c}>{c}</option>)}</select></div>
          </div>
          <div className="np-g2" style={{ marginTop: 10 }}>
            <div className="np-box">{lbl("Conditionnement")}<input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="pot 250 g" style={champ} /></div>
            {origine === "fabrique" && (
              <div className="np-box">{lbl("Fournée liée")}
                <select value={fid} onChange={(e) => choisirFournee(e.target.value)} style={{ ...champ, cursor: "pointer" }}>
                  <option value="">Aucune pour l'instant</option>
                  {fournees.map((f) => <option key={f.id} value={f.id}>{f.titre}{f.date ? " " + jc(f.date) : ""}</option>)}
                </select>
              </div>
            )}
          </div>
          {origine === "fabrique" && fSel && !(fSel.c && fSel.c.coutKg > 0) && <div style={{ fontSize: 12.5, color: PF.warn, fontWeight: 600, marginTop: 8 }}><Warn /> Cette fournée n'a pas de coût exploitable : saisissez le prix d'achat à la main.</div>}

          <div style={{ fontSize: 13, letterSpacing: ".05em", textTransform: "uppercase", color: C.soft, fontWeight: 700, margin: "18px 0 10px" }}>3 · Prix</div>
          <div style={{ display: "inline-flex", background: C.cream, borderRadius: 12, padding: 4, gap: 4, maxWidth: "100%" }}>
            {[["kilo", "Achat au kilo"], ["unite", "Achat à l'unité"]].map(([k, t]) => (
              <button key={k} type="button" onClick={() => setMode(k)} className="ca-tap" style={{ border: "none", borderRadius: 9, padding: "10px 18px", fontWeight: 700, fontSize: 14, cursor: "pointer", background: mode === k ? C.jam : "transparent", color: mode === k ? "#fff" : C.soft, fontFamily: "inherit" }}>{t}</button>
            ))}
          </div>
          <div className="np-g3" style={{ marginTop: 10 }}>
            <div className="np-box">{lbl(kilo ? "Achat au kilo" : "Achat à l'unité")}
              <input inputMode="decimal" value={achat} onChange={(e) => setAchat(e.target.value)} placeholder={kilo ? "9,36 €/kg" : "2,34 €"} style={{ ...champ, ...num }} />
              {kilo && cout != null && <div style={{ ...num, fontSize: 12, color: C.soft, fontWeight: 600, marginTop: 8 }}>× {String(g / 1000).replace(".", ",")} kg =</div>}
              {cout != null && <div style={{ ...num, fontSize: 20, fontWeight: 800, color: C.soft, marginTop: kilo ? 2 : 8 }}>{npEur2(cout)} / unité</div>}
            </div>
            <div className="np-box">{lbl("Vente")}<input inputMode="decimal" value={vente} onChange={(e) => setVente(e.target.value)} placeholder={conseille != null ? String(conseille) : "7"} style={{ ...champ, ...num }} /></div>
            <div className="np-box">{lbl("Marge")}
              {marge != null ? (<><div style={{ ...num, fontSize: 24, fontWeight: 800, color: marge >= 0 ? C.ok : PF.warn }}>{marge >= 0 ? "+" : "−"}{npEur2(Math.abs(marge))}</div><div style={{ ...num, fontSize: 12.5, color: C.soft }}>coef <b style={{ color: C.ink }}>{coef.toFixed(1).replace(".", ",")}</b></div></>)
                : <div style={{ fontSize: 13, color: C.soft, fontWeight: 600 }}>{cout == null ? "Sans prix d'achat, pas de marge" : "Saisissez le prix de vente"}</div>}
            </div>
          </div>
          {kilo && aAchat > 0 && g <= 0 && <div style={{ fontSize: 13, color: PF.warn, fontWeight: 600, marginTop: 10 }}><Warn /> Le poids n'est pas écrit dans le conditionnement (ex. « pot 250 g ») : conversion impossible, le coût par unité n'est pas deviné.</div>}
          {conseille != null && <div style={{ ...num, background: "#3F7A4B1c", color: C.ok, fontWeight: 600, fontSize: 14, borderRadius: 10, padding: "10px 14px", marginTop: 10 }}>Prix conseillé : {conseille} € (coef 3), arrondi à l'euro supérieur</div>}
          {erreur && <div role="alert" style={{ color: PF.warn, fontWeight: 700, fontSize: 13.5, marginTop: 10 }}><Warn /> {erreur}</div>}
          <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
            <button type="button" disabled={!peutCreer} onClick={() => creer(true)} className="ca-tap" style={{ background: peutCreer ? C.jam : C.line, color: "#fff", border: "none", borderRadius: 12, padding: "14px 22px", fontWeight: 700, fontSize: 16, cursor: peutCreer ? "pointer" : "default", fontFamily: "inherit" }}>Créer et mettre en rayon</button>
            <button type="button" disabled={!peutCreer} onClick={() => creer(false)} className="ca-tap" style={{ background: "#fff", color: peutCreer ? C.jam : C.soft, border: `1.5px solid ${peutCreer ? C.jam : C.line}`, borderRadius: 12, padding: "14px 18px", fontWeight: 700, fontSize: 15, cursor: peutCreer ? "pointer" : "default", fontFamily: "inherit" }}>Créer masqué</button>
            <button type="button" onClick={onClose} className="ca-tap" style={{ background: "transparent", color: C.soft, border: "none", padding: "14px 8px", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "inherit" }}>Annuler</button>
          </div>
        </div>
        <div style={{ background: C.paper, border: `1px solid ${C.line}`, borderRadius: 16, padding: 16, minWidth: 0 }}>
          <div style={{ fontSize: 13, letterSpacing: ".05em", textTransform: "uppercase", color: C.soft, fontWeight: 700, marginBottom: 10 }}>Aperçu client</div>
          <div style={{ background: "#fff", borderRadius: 14, padding: 14, display: "flex", gap: 14, alignItems: "center" }}>
            <div style={{ width: 62, height: 62, borderRadius: 12, background: col + "22", display: "grid", placeItems: "center", flexShrink: 0 }}>
              {illu ? <Illu k={illu} col={col} s={46} /> : <span style={{ fontSize: 26, fontWeight: 700, color: col }}>{(nom.trim()[0] || "?").toUpperCase()}</span>}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 17, fontWeight: 600, overflowWrap: "anywhere" }}>{nom.trim() || "Nom du produit"}</div>
              <div style={{ fontSize: 13, color: C.soft }}>{unit.trim() || "conditionnement"}</div>
              <div style={{ ...num, fontSize: 18, fontWeight: 800, color: C.jam }}>{prix > 0 ? npEur(prix) : "— €"}</div>
            </div>
          </div>
          <div style={{ fontSize: 13, color: C.soft, marginTop: 10 }}>{illu ? "Le dessin et la couleur suivent le nom." : "Le dessin et la couleur suivent le nom dès qu'il est reconnu."}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Stock ----------------
   Écran dédié : valeur du stock, produits à refaire, couverture (stock / rythme des 8 dernières
   semaines, comme le Tableau de bord), ajustement RELATIF par admin_adjust_stock et registre des lots
   (lotsDeStock, §5.11). Le stock reste aussi éditable dans Produits : rien n'est retiré ailleurs.
   Les produits masqués viennent de admin_products (l'accès anonyme ne voit que les actifs, §5.12). */
const SEUIL_REFAIRE = 5;
const fmtJM = (iso) => { const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}` : "—"; };
// unités vendues par semaine, sur les 8 dernières semaines (même fenêtre que ProStats : §5.5 bis)
function rythmeHebdo(sales, orders, products) {
  const depuis = Date.now() - 56 * 86400000;
  const parNom = {};
  (products || []).forEach((p) => { const n = String(p.name || "").trim().toLowerCase(); if (n) (parNom[n] = parNom[n] || []).push(p); });
  const acc = {};
  fluxCA(sales, orders).forEach((f) => {
    if (f.ts < depuis) return;
    (f.items || []).forEach((i) => {
      let pid = i.pid && (products || []).some((p) => p.id === i.pid) ? i.pid : null;
      if (!pid) { const c = parNom[String(i.name || "").trim().toLowerCase()]; if (c && c.length === 1) pid = c[0].id; }
      if (pid) acc[pid] = (acc[pid] || 0) + (Number(i.qty) || 0);
    });
  });
  Object.keys(acc).forEach((k) => { acc[k] = acc[k] / 8; });
  return acc;
}
function couvertureStock(stock, rythme) {
  if (!(stock > 0)) return { txt: "épuisé", frac: 0, col: "#a6482a" };
  if (!(rythme > 0)) return { txt: "pas de vente récente", frac: 0, col: C.soft };
  const sem = stock / rythme, jours = sem * 7;
  const txt = jours < 7 ? `${Math.max(1, Math.round(jours))} jour${Math.round(jours) > 1 ? "s" : ""}`
    : sem < 12 ? `${Math.round(sem)} semaine${Math.round(sem) > 1 ? "s" : ""}` : `${Math.round(sem / 4.33)} mois`;
  return { txt, frac: Math.min(1, sem / 4), col: sem < 1 ? "#a6482a" : sem < 3 ? C.caramel : C.ok };
}
function StockTuile({ label, value, detail, dark, col }) {
  return (
    <div className="stk-tuile" style={{ background: dark ? C.board : C.paper, color: dark ? C.chalk : C.ink, border: dark ? "none" : `1px solid ${C.line}` }}>
      <div className="stk-tl" style={{ color: dark ? C.chalk : C.soft }}>{label}</div>
      <div className="stk-tv" style={{ color: col || (dark ? "#fff" : C.ink) }}>{value}</div>
      <div className="stk-td" style={{ color: dark ? "#d9d0b8" : C.soft }}>{detail}</div>
    </div>
  );
}
function StockLigne({ p, couv, lot, dlc, perime, busy, msg, onDelta }) {
  const cost = Number(p.cost) || 0, stock = Number(p.stock) || 0;
  const refaire = p.active !== false && !p.soon && stock <= SEUIL_REFAIRE;
  return (
    <>
      <div className="stk-row">
        <div className="stk-pic"><Illu k={illuDe(p)} col={couleurDe(p)} s={36} /></div>
        <div className="stk-nom">
          <div style={{ fontSize: 16, fontWeight: 600, color: C.ink, lineHeight: 1.25 }}>{p.name}</div>
          <div style={{ fontSize: 12.5, color: C.soft, marginTop: 2 }}>
            {p.unit || "—"}
            {lot && <> · lot <b>{lot}</b></>}
            {dlc && <> · <span style={{ color: perime ? "#a6482a" : C.soft, fontWeight: perime ? 700 : 400 }}>DLC <b>{fmtJM(dlc)}</b>{perime ? " dépassée" : ""}</span></>}
            {p.active === false && <> · <span style={{ fontStyle: "italic" }}>masqué</span></>}
          </div>
        </div>
        <div className="stk-couv">
          <div style={{ height: 8, borderRadius: 4, background: "#E9E0CB", overflow: "hidden" }}><div style={{ width: `${Math.round(couv.frac * 100)}%`, height: "100%", background: couv.col, borderRadius: 4 }} /></div>
          <div style={{ fontSize: 12.5, color: couv.col, marginTop: 5 }}>{couv.txt}</div>
        </div>
        <div className="stk-step">
          <div className="stk-stepper">
            <button type="button" onClick={() => onDelta(p, -1)} disabled={busy || stock <= 0} aria-label={`Retirer une unité de ${p.name}`} className="ca-tap stk-sb"><Minus size={16} /></button>
            <span className="stk-q">{stock}</span>
            <button type="button" onClick={() => onDelta(p, 1)} disabled={busy} aria-label={`Ajouter une unité de ${p.name}`} className="ca-tap stk-sb"><Plus size={16} /></button>
          </div>
        </div>
        <div className="stk-val">
          {stock <= 0 ? <b style={{ color: "#C9C0AE", fontSize: 16 }}>0 €</b>
            : cost > 0 ? <><b style={{ fontSize: 16 }}>{eur2(stock * cost)}</b><div style={{ fontSize: 12.5, color: C.soft, marginTop: 2 }}>{stock} × {eur2(cost)}</div></>
            : <><b style={{ fontSize: 16, color: "#C9C0AE" }}>—</b><div style={{ fontSize: 12.5, color: C.soft, marginTop: 2 }}>coût inconnu</div></>}
        </div>
        <div className="stk-pas">{refaire && <span style={{ background: "#F6DAD3", color: "#a6482a", borderRadius: 999, padding: "4px 11px", fontSize: 12.5, fontWeight: 600, whiteSpace: "nowrap" }}>À refaire</span>}</div>
      </div>
      {msg && <div style={{ padding: "0 4px 10px", fontSize: 12.5, fontWeight: 600, color: "#a6482a" }}><Warn size={12} /> {msg}</div>}
    </>
  );
}
function StockLots({ rows, lots }) {
  const auj = new Date().toISOString().slice(0, 10);
  const liste = rows.filter((p) => lots[p.id] && lots[p.id].lots.length > 0)
    .sort((a, b) => (lots[b.id].perimes.length - lots[a.id].perimes.length) || String(a.name).localeCompare(String(b.name), "fr"));
  const th = { textAlign: "right", padding: "6px 8px", fontSize: 13.5, letterSpacing: ".08em", textTransform: "uppercase", color: C.soft, fontWeight: 600 };
  if (!liste.length) return (
    <div style={{ ...card(), color: C.soft, fontSize: 14, lineHeight: 1.5 }}>
      Aucun lot suivi pour l&apos;instant. Un lot apparaît quand une fournée est <b>validée</b> avec un format relié à un produit du catalogue : ses unités entrent alors en stock sous son n° de lot, avec sa date de fabrication et sa DLC.
    </div>
  );
  return (
    <div>
      {liste.map((p) => {
        const r = lots[p.id];
        return (
          <div key={p.id} style={{ ...card(), padding: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
              <div className="stk-pic"><Illu k={illuDe(p)} col={couleurDe(p)} s={36} /></div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 16, fontWeight: 600 }}>{p.name}</div>
                <div style={{ fontSize: 12.5, color: C.soft }}>{p.unit || "—"} · stock en fiche <b>{Number(p.stock) || 0}</b>{r.ecart !== 0 && <> · lots <b>{r.restant}</b> (écart {r.ecart > 0 ? "+" : ""}{r.ecart} : stock antérieur au suivi par lot ou fournée non validée)</>}</div>
              </div>
              {r.perimes.length > 0 && <span style={{ color: "#a6482a", fontWeight: 700, fontSize: 12.5, whiteSpace: "nowrap" }}><Warn size={12} /> DLC dépassée</span>}
            </div>
            <div style={{ overflowX: "auto", width: "100%", maxWidth: "100%" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, fontVariantNumeric: "lining-nums tabular-nums" }}>
                <thead><tr><th style={{ ...th, textAlign: "left" }}>N° de lot</th><th style={th}>Fabriqué</th><th style={th}>DLC</th><th style={th}>Entré</th><th style={th}>Vendu</th><th style={th}>Reste</th></tr></thead>
                <tbody>
                  {r.lots.map((l, i) => {
                    const dep = l.restant > 0 && l.dlc && l.dlc < auj;
                    const enVente = r.enCours === l;
                    return (
                      <tr key={i} style={{ borderTop: `1px solid ${C.line}`, color: l.restant > 0 ? C.ink : "#C9C0AE" }}>
                        <td style={{ padding: "8px", fontWeight: 600, whiteSpace: "nowrap" }}>{l.lot || <i style={{ fontWeight: 400, color: C.soft }}>sans n° de lot</i>}{enVente && <span style={{ marginLeft: 8, background: C.board, color: "#fff", borderRadius: 6, padding: "2px 7px", fontSize: 12.5, letterSpacing: ".06em", fontWeight: 700 }}>EN VENTE</span>}</td>
                        <td style={{ padding: "8px", textAlign: "right", whiteSpace: "nowrap" }}>{fmtJM(l.dateFab)}</td>
                        <td style={{ padding: "8px", textAlign: "right", whiteSpace: "nowrap", color: dep ? "#a6482a" : undefined, fontWeight: dep ? 700 : 400 }}>{l.dlc ? fmtJM(l.dlc) : "—"}{dep && " · dépassée"}</td>
                        <td style={{ padding: "8px", textAlign: "right", whiteSpace: "nowrap" }}>{l.entre}</td>
                        <td style={{ padding: "8px", textAlign: "right", whiteSpace: "nowrap" }}>{l.sorti}</td>
                        <td style={{ padding: "8px", textAlign: "right", whiteSpace: "nowrap", fontWeight: 700 }}>{l.restant}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
      <div style={{ fontSize: 12.5, color: C.soft, lineHeight: 1.5 }}>Les ventes sortent les lots du plus ancien au plus récent (convention de valorisation, pas une traçabilité physique). Le stock de la fiche n&apos;est jamais corrigé par ce registre. Les DLC sont des propositions : le guide de bonnes pratiques de l&apos;atelier fait foi.</div>
    </div>
  );
}
function ProStock({ pass, products, setProducts, batches, sales, orders }) {
  const [all, setAll] = useState(null);
  const [err, setErr] = useState("");
  const [filtre, setFiltre] = useState("refaire");
  const [busy, setBusy] = useState({});
  const [msgs, setMsgs] = useState({});
  const charger = async () => {
    if (!supabase || !pass) return;
    const { data, error } = await supabase.rpc("admin_products", { pass });
    if (error || !Array.isArray(data)) { setErr("Produits masqués indisponibles — vérifiez la connexion."); return; }
    setErr(""); setAll(data);
  };
  useEffect(() => { charger(); }, [pass]);
  const rows = useMemo(() => (all || products || []).map((p) => ({ ...p, stock: Number(p.stock) || 0, cost: Number(p.cost) || 0, active: p.active !== false, soon: !!p.soon })), [all, products]);
  const visibles = rows.filter((p) => p.active);
  const masques = rows.filter((p) => !p.active);
  const refaire = visibles.filter((p) => !p.soon && p.stock <= SEUIL_REFAIRE);
  const epuises = refaire.filter((p) => p.stock <= 0);
  const lots = useMemo(() => lotsDeStock(batches, rows, sales), [batches, rows, sales]);
  const rythme = useMemo(() => rythmeHebdo(sales, orders, rows), [sales, orders, rows]);
  const nbPerimes = rows.filter((p) => lots[p.id] && lots[p.id].perimes.length > 0).length;
  const nbSuivis = rows.filter((p) => lots[p.id] && lots[p.id].lots.length > 0).length;
  const valeur = visibles.reduce((s, p) => s + (p.cost > 0 ? p.stock * p.cost : 0), 0);
  const coutConnu = visibles.filter((p) => p.cost > 0).length;
  const delta = async (p, d) => {
    if (busy[p.id] || !supabase || !pass) return;
    setBusy((b) => ({ ...b, [p.id]: true })); setMsgs((m) => ({ ...m, [p.id]: "" }));
    let res = null, e = null;
    try { res = await supabase.rpc("admin_adjust_stock", { pass, p_id: p.id, p_delta: d }); e = res && res.error; } catch (x) { e = x || new Error("réseau"); }
    setBusy((b) => ({ ...b, [p.id]: false }));
    if (e || !res) { setMsgs((m) => ({ ...m, [p.id]: `Stock non modifié : ${(e && (e.message || e.details)) || "vérifiez la connexion"}` })); return; }
    const ns = typeof res.data === "number" ? res.data : p.stock + d;
    const maj = (l) => (l || []).map((x) => x.id === p.id ? { ...x, stock: ns } : x);
    setAll((l) => l && maj(l));
    if (setProducts) setProducts(maj);
  };
  const liste = filtre === "refaire" ? refaire : filtre === "masques" ? masques : visibles;
  const groupes = {};
  liste.forEach((p) => { const c = p.cat || "Sans catégorie"; (groupes[c] = groupes[c] || []).push(p); });
  const cats = Object.keys(groupes).sort((a, b) => String(a).localeCompare(String(b), "fr"));
  cats.forEach((c) => groupes[c].sort((a, b) => filtre === "refaire" ? (a.stock - b.stock) || String(a.name).localeCompare(String(b.name), "fr") : String(a.name).localeCompare(String(b.name), "fr")));
  const onglets = [["refaire", `À refaire · ${refaire.length}`], ["tout", `Tout · ${visibles.length}`], ["masques", `Masqués · ${masques.length}`], ["lots", "Lots · DLC"]];
  return (
    <div className="ca-anim">
      <h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 40, margin: "0 0 14px", color: C.jam, fontWeight: 400, lineHeight: 1.1 }}>Stock</h2>
      {err && <div style={{ ...card(), color: "#a6482a", fontWeight: 600 }}><Warn /> {err} <button onClick={charger} className="ca-tap" style={{ marginLeft: 8, cursor: "pointer" }}>Réessayer</button></div>}
      <div className="stk-tiles">
        <StockTuile dark label="Valeur du stock (au prix d'achat)" value={valeur > 0 ? eur(Math.round(valeur * 100) / 100) : "—"}
          detail={<><b>{coutConnu}</b> produit{coutConnu > 1 ? "s" : ""} sur <b>{visibles.length}</b> avec coût connu{coutConnu < visibles.length ? " — les autres sont ignorés" : ""}</>} />
        <StockTuile label="À refaire" value={refaire.length} col={refaire.length ? "#a6482a" : C.ok} detail={<>stock ≤ <b>{SEUIL_REFAIRE}</b></>} />
        <StockTuile label="Épuisés" value={epuises.length} col={epuises.length ? C.ink : C.ok} detail={<>stock à <b>0</b></>} />
        <StockTuile label="DLC dépassée" value={nbPerimes} col={nbPerimes ? "#a6482a" : C.ok} detail={nbSuivis ? <><b>{nbSuivis}</b> produit{nbSuivis > 1 ? "s" : ""} suivi{nbSuivis > 1 ? "s" : ""} par lot</> : "aucun lot suivi"} />
      </div>
      <div className="stk-filtres" role="tablist">
        {onglets.map(([k, l]) => <button key={k} role="tab" aria-selected={filtre === k} onClick={() => setFiltre(k)} className={`ca-tap stk-f${filtre === k ? " on" : ""}`}>{l}</button>)}
      </div>
      {filtre === "lots" ? <StockLots rows={rows} lots={lots} /> : (
        <div className="stk-liste">
          <div className="stk-head"><span /><span>Produit</span><span>Couverture</span><span style={{ textAlign: "center" }}>Stock</span><span style={{ textAlign: "right" }}>Valeur</span><span /></div>
          {cats.length === 0 && <div style={{ padding: "22px 8px", color: C.soft, fontSize: 14 }}>{filtre === "refaire" ? `Rien à refaire : tous les stocks dépassent ${SEUIL_REFAIRE}.` : filtre === "masques" ? "Aucun produit masqué." : "Aucun produit."}</div>}
          {cats.map((c) => (
            <div key={c}>
              <div className="stk-cat">{c}</div>
              {groupes[c].map((p) => {
                const r = lots[p.id]; const ec = r && r.enCours;
                return <StockLigne key={p.id} p={p} couv={couvertureStock(p.stock, rythme[p.id] || 0)} lot={ec && ec.lot} dlc={ec && ec.dlc} perime={!!(r && r.perimes.length)} busy={!!busy[p.id]} msg={msgs[p.id]} onDelta={delta} />;
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ProProducts({ products, setProducts, pass, batches, rendement, sales, onOuvrirFiche, onOuvrirCoffrets }) {
  // Toutes ces clés ont un dessin propre. Tant que le commerçant n'en choisit pas une,
  // l'icône suit le nom du produit (illuAuto) — voir CLAUDE.md 7.
  const ILLUS = ["fraise", "berry", "mure", "cerise", "figue", "peche", "apricot", "plum", "melon",
    "orange", "lemon", "apple", "quince", "oignon", "pissa", "potpissa", "caramel", "miel", "marron", "cake", "loaf"];
  const blank = { name: "", cat: "Confitures", unit: "pot 250g", price: "", cost: "", coef: "", stock: "", illu: "berry", col: "#C25E1E" };
  const [creating, setCreating] = useState(false);
  const [nw, setNw] = useState(blank);
  const [openId, setOpenId] = useState(null);
  const [panneauCouts, setPanneauCouts] = useState(false);
  const [openCat, setOpenCat] = useState({});

  // une seule ecriture par produit apres 500 ms de pause : evite un appel RPC a chaque frappe
  const timers = useRef({});
  // Un echec avale en silence faisait croire que le prix d'achat etait enregistre alors qu'il
  // etait perdu. On le dit a l'ecran, comme pour la fiche fournee (CLAUDE.md 5.1 quater).
  const [echecs, setEchecs] = useState({});
  const persist = (np) => {
    if (!supabase || !pass) return;
    clearTimeout(timers.current[np.id]);
    timers.current[np.id] = setTimeout(() => {
      supabase.rpc("admin_save_product", { pass, p_id: np.id, p_name: np.name || "", p_cat: np.cat || "", p_unit: np.unit || "", p_price: Number(np.price) || 0, p_cost: Number(np.cost) || 0, p_coef: Number(np.coef) || 0, p_stock: Number(np.stock) || 0, p_illu: np.illu || "", p_col: np.col || "", p_soon: !!np.soon, p_active: np.active !== false })
        .then(({ error }) => {
          if (error) { setEchecs((e) => ({ ...e, [np.id]: np.name || np.id })); return; }
          setEchecs((e) => { if (!e[np.id]) return e; const n = { ...e }; delete n[np.id]; return n; });
        }, () => setEchecs((e) => ({ ...e, [np.id]: np.name || np.id })));
    }, 500);
  };
  // `products` vient des props : deux saisies rapprochees sur la MEME fiche lisaient toutes les
  // deux l'etat d'avant la premiere, et la seconde ecrasait la premiere — un prix d'achat tape
  // puis suivi d'une autre frappe disparaissait. Le ref porte toujours la version la plus fraiche.
  const produitsRef = useRef(products);
  produitsRef.current = products;
  const apply = (id, fn) => {
    const cur = produitsRef.current.find((p) => p.id === id);
    if (!cur) return;
    const np = fn(cur);
    produitsRef.current = produitsRef.current.map((p) => p.id === id ? np : p);
    setProducts((l) => l.map((p) => p.id === id ? np : p));
    persist(np);
  };
  const updField = (id, key, val) => apply(id, (p) => ({ ...p, [key]: val }));
  // brouillon de saisie : on garde la frappe telle quelle (y compris "2," ou "2,5") et on ne normalise qu'a la sortie du champ (CLAUDE.md 8)
  const [draft, setDraft] = useState({});
  const dk = (id, k) => id + "|" + k;
  const dval = (p, k) => { const d = draft[dk(p.id, k)]; if (d != null) return d; const v = p[k]; return (v == null || v === "") ? "" : String(v).replace(".", ","); };
  const dset = (p, k, raw, fn) => { setDraft((o) => ({ ...o, [dk(p.id, k)]: raw })); fn(pfNum(raw)); };
  const dblur = (p, k) => setDraft((o) => { const n = { ...o }; delete n[dk(p.id, k)]; return n; });
  // un prix d'achat absent vaut 0 en base : affiché tel quel, le champ dit « ce produit coûte
  // zéro euro » au lieu de « je ne sais pas ». On laisse le placeholder « manquant » apparaître,
  // sauf pendant la frappe (le brouillon prime). Le stock, lui, garde son 0 : c'est une vraie valeur.
  const dvalCout = (p) => { const d = draft[dk(p.id, "cost")]; if (d != null) return d; const v = Number(p.cost) || 0; return v > 0 ? String(v).replace(".", ",") : ""; };
  // prix de vente FIGE : saisir un prix d'achat ne recalcule que le coefficient (CLAUDE.md 5.4)
  const onCost = (p, cost) => apply(p.id, (x) => ({ ...x, cost, coef: (cost > 0 && Number(x.price) > 0) ? +(Number(x.price) / cost).toFixed(2) : x.coef }));
  // le coef est le seul geste qui fixe volontairement un prix de vente a partir du prix d'achat
  const onCoef = (p, coef) => apply(p.id, (x) => ({ ...x, coef, price: Number(x.cost) > 0 ? +(Number(x.cost) * coef).toFixed(2) : x.price }));
  const onPrice = (p, price) => apply(p.id, (x) => ({ ...x, price, coef: Number(x.cost) > 0 ? +(price / Number(x.cost)).toFixed(2) : x.coef }));
  const toggle = (id) => apply(id, (p) => ({ ...p, active: p.active === false ? true : false }));
  const remove = (id) => {
    const p = products.find((x) => x.id === id);
    if (!window.confirm(`Supprimer définitivement « ${p ? p.name : "ce produit"} »${p && p.unit ? ` (${p.unit})` : ""} ?\n\nCette action est irréversible. Pour le retirer seulement de la boutique, utilisez « Masquer ».`)) return;
    clearTimeout(timers.current[id]);
    setProducts((l) => l.filter((x) => x.id !== id));
    if (supabase && pass) { supabase.rpc("admin_delete_product", { pass, p_id: id }).then(() => {}, () => {}); }
  };
  const canCreate = nw.name && (nw.price !== "" || (nw.cost !== "" && nw.coef !== ""));
  const create = () => {
    const cost = pfNum(nw.cost); const coef = pfNum(nw.coef);
    const price = nw.price !== "" ? pfNum(nw.price) : (cost && coef ? Math.round(cost * coef * 100) / 100 : 0);
    if (!nw.name || !price) return;
    const slug = (nw.name || "prod").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 24) || "prod";
    const np = { id: slug + "-" + Date.now().toString(36).slice(-4), name: nw.name, cat: nw.cat, unit: nw.unit, price, cost, coef: coef || (cost > 0 ? Math.round((price / cost) * 100) / 100 : 0), stock: Math.round(pfNum(nw.stock)), illu: nw.illu, col: nw.col, soon: false, active: true };
    setProducts((l) => [np, ...l]); persist(np);
    setOpenCat((o) => ({ ...o, [nw.cat]: true }));
    setNw(blank); setCreating(false);
  };
  const swatch = (active) => ({ width: 40, height: 40, borderRadius: 10, border: `1.5px solid ${active ? C.jam : C.line}`, background: C.cream, display: "grid", placeItems: "center", cursor: "pointer" });
  // filtres de travail : deux listes que le commerçant doit pouvoir sortir en un geste
  const [filtre, setFiltre] = useState(null);   // null | "sansAchat" | "reappro"
  const filtreSansAchat = filtre === "sansAchat";
  const sansAchatP = (p) => !p.cost || +p.cost === 0;
  // « à réapprovisionner » = en vente, pas annoncé « bientôt », et 5 unités ou moins
  const reapproP = (p) => p.active !== false && !p.soon && (Number(p.stock) || 0) <= 5;
  const totalSansAchat = products.filter(sansAchatP).length;
  const totalReappro = products.filter(reapproP).length;
  const enRupture = products.filter((p) => reapproP(p) && (Number(p.stock) || 0) === 0).length;
  const testFiltre = filtre === "sansAchat" ? sansAchatP : filtre === "reappro" ? reapproP : null;
  const visibles = testFiltre ? products.filter(testFiltre) : products;
  const extra = [...new Set(visibles.map((p) => p.cat))].filter((c) => !CAT_ORDER.includes(c));
  const cats = [...CAT_ORDER, ...extra].filter((c) => visibles.some((p) => p.cat === c));

  // ---- prix d'achat déduits des fournées ----
  const couts = useMemo(() => coutsDepuisFournees(batches, products, rendement), [batches, products, rendement]);
  // §5.10 — historique daté des prix d'achat et valorisation premier entré / premier sorti
  const fifo = useMemo(() => lotsDepuisFournees(batches, products, rendement, sales), [batches, products, rendement, sales]);
  const [histo, setHisto] = useState(null);   // id du produit dont l'historique d'achats est ouvert
  // §5.11 — registre des lots : d'où vient le stock en rayon, et lequel part en premier
  const lots = useMemo(() => lotsDeStock(batches, products, sales), [batches, products, sales]);
  const [tracab, setTracab] = useState(null); // id du produit dont la traçabilité est ouverte
  const nbTraces = products.filter((p) => (lots[p.id] || {}).lots && lots[p.id].lots.length > 0).length;
  const nbPerimes = products.filter((p) => ((lots[p.id] || {}).perimes || []).length > 0).length;
  // origine de chaque prix d'achat : fournée validée, format relié mais pas encore validé, ou saisie manuelle
  const origines = useMemo(() => origineCouts(batches, products), [batches, products]);
  const nbFournee = products.filter((p) => (origines[p.id] || {}).src === "fournee").length;
  const nbManuel = products.filter((p) => (origines[p.id] || {}).src === "manuel").length;
  const nbLien = products.filter((p) => (origines[p.id] || {}).src === "lien").length;
  const jourCourt = (d) => { if (!d) return ""; const x = new Date(d); return isNaN(x) ? "" : x.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }); };
  const puce = (fond, bord, couleur) => ({ background: fond, border: `1px solid ${bord}`, color: couleur, borderRadius: 20, padding: "3px 9px", fontSize: 12.5, fontWeight: 700, whiteSpace: "nowrap" });
  const badgeOrigine = (p) => {
    const o = origines[p.id] || {};
    if (o.src === "fournee") return <span title={`Coût de revient descendu de la fournée${o.titre ? ` « ${o.titre} »` : ""} lors de sa validation. Il se met à jour à chaque nouvelle fournée validée.`} style={puce("#123a5212", PF.navy + "33", PF.navy)}>↓ fournée {jourCourt(o.date)}</span>;
    if (o.src === "lien") return <span title={`Un format de la fournée${o.titre ? ` « ${o.titre} »` : ""} est relié à ce produit, mais elle n'a pas encore été validée : le coût ne descend pas tant que « Valider la fournée » n'a pas été fait.`} style={puce("#f6efdd", C.caramel + "44", C.caramel)}>fournée {jourCourt(o.date)} · non validée</span>;
    if (o.src === "manuel") return <span title={o.date ? `Le prix d'achat vient de cette fiche. Un format de la fournée du ${jourCourt(o.date)}${o.titre ? ` « ${o.titre} »` : ""} est relié à ce produit, mais elle n'a pas été validée : elle n'a donc encore rien poussé.` : "Aucune fournée n'est reliée à ce produit : le prix d'achat vient de cette fiche. C'est le cas normal d'un produit d'achat-revente."} style={puce(C.cream, C.line, C.soft)}>saisi à la main{o.date ? " · fournée non validée" : ""}</span>;
    return null;
  };
  // On remplit avec le prix FIFO (le plus ancien lot encore en stock), pas avec la moyenne : deux
  // fournées du même produit ne coûtent pas pareil, et c'est le lot qu'on écoule qui fait foi.
  // La moyenne reste affichée à côté comme repère.
  const moyenneDe = {};
  couts.forEach((c) => { if (c.etat === "ok") moyenneDe[c.p.id] = c; });
  const aAppliquer = products.map((p) => {
    const f = fifo[p.id];
    if (!f || f.etat !== "ok" || !(f.cout > 0)) return null;
    if (Math.abs(f.cout - (Number(p.cost) || 0)) < 0.01) return null;
    return { p, cost: f.cout, f, moy: moyenneDe[p.id] || null };
  }).filter(Boolean);
  const nbCalculables = aAppliquer.length;
  const bloques = couts.filter((c) => c.etat === "bloque");
  // Combien de produits ont un historique d'achats exploitable, et combien restent vides faute de prix
  const nbHisto = products.filter((p) => (fifo[p.id] || {}).lots && fifo[p.id].lots.length > 0).length;
  // un même ingrédient manque souvent dans plusieurs recettes : on regroupe pour dire quoi saisir
  const prixASaisir = [...new Set(bloques.flatMap((b) => b.manquants))].sort();
  const appliquerCouts = () => {
    if (!window.confirm(`Renseigner le prix d'achat de ${nbCalculables} produit${nbCalculables > 1 ? "s" : ""} d'après vos fournées ?\n\nLe prix retenu est celui du plus ancien lot encore en stock (premier entré, premier sorti).\nLe prix de vente n'est pas touché. Le coefficient est recalculé.`)) return;
    aAppliquer.forEach(({ p, cost }) => {
      apply(p.id, (x) => ({ ...x, cost, coef: (cost > 0 && Number(x.price) > 0) ? +(Number(x.price) / cost).toFixed(2) : x.coef }));
    });
    setPanneauCouts(false);
  };

  return (
    <div className="ca-anim">
      {/* Un prix d'achat tape mais non enregistre ne se voit nulle part : la fiche affiche la
          valeur en memoire, la base garde 0, et la marge reste vide sans explication. */}
      {Object.keys(echecs).length > 0 && (
        <div style={{ background: "#faece5", border: `1.5px solid ${PF.warn}`, borderRadius: 12, padding: "11px 14px", marginBottom: 12, fontSize: 13, color: C.ink, lineHeight: 1.5 }}>
          <b style={{ color: PF.warn }}><Warn /> Non enregistré</b> — {Object.values(echecs).slice(0, 4).join(", ")}
          {Object.keys(echecs).length > 4 ? ` et ${Object.keys(echecs).length - 4} autre(s)` : ""}.
          <span style={{ display: "block", marginTop: 3, color: C.soft }}>Vérifiez la connexion, puis ressaisissez la valeur — elle n'est pas en base.</span>
        </div>
      )}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 16 }}>
        <div><h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 24, margin: 0, color: C.jam }}>{creating ? "Nouveau produit" : "Produits & stock"}</h2><div style={{ fontSize: 13, color: C.soft, marginTop: 3 }}>{creating ? "3 questions, puis c'est en rayon." : "Rangés par catégorie · cliquez pour déplier"}</div>
          <div style={{ fontSize: 12.5, color: C.soft, marginTop: 5, display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            <span>Prix d&apos;achat :</span>
            <span style={puce("#123a5212", PF.navy + "33", PF.navy)}>{nbFournee} depuis les fournées</span>
            <span style={puce(C.cream, C.line, C.soft)}>{nbManuel} saisis à la main</span>
            {nbLien > 0 && <span style={puce("#f6efdd", C.caramel + "44", C.caramel)}>{nbLien} fournée non validée</span>}
            {totalSansAchat > 0 && <span style={puce("#faece5", PF.warn + "44", PF.warn)}>{totalSansAchat} manquant{totalSansAchat > 1 ? "s" : ""}</span>}
            {nbHisto > 0 && <span title="Produits dont le prix d'achat a un historique daté, fournée par fournée (premier entré, premier sorti)" style={puce("#123a5212", PF.navy + "33", PF.navy)}>{nbHisto} avec historique</span>}
            {nbTraces > 0 && <span title="Produits dont le stock est tracé fournée par fournée (n° de lot, date de fabrication, DLC)" style={puce("#3F7A4B14", C.ok + "44", C.ok)}>{nbTraces} tracés par lot</span>}
            {nbPerimes > 0 && <span title="Produits dont un lot encore en stock a dépassé sa DLC" style={puce("#faece5", PF.warn + "44", PF.warn)}>{nbPerimes} lot(s) périmé(s)</span>}
          </div>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 8 }}>
            {totalReappro > 0 && (
              <button onClick={() => setFiltre((v) => v === "reappro" ? null : "reappro")} className="ca-tap" style={{ border: `1.5px solid ${filtre === "reappro" ? C.jam : C.jam + "66"}`, background: filtre === "reappro" ? C.jam : "#7A2B3312", color: filtre === "reappro" ? "#fff" : C.jam, borderRadius: 999, padding: "6px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                {filtre === "reappro" ? "Voir tout le catalogue" : `${totalReappro} à refaire${enRupture > 0 ? ` · ${enRupture} épuisé${enRupture > 1 ? "s" : ""}` : ""}`}
              </button>
            )}
            {totalSansAchat > 0 && (
              <button onClick={() => setFiltre((v) => v === "sansAchat" ? null : "sansAchat")} className="ca-tap" style={{ border: `1.5px solid ${filtreSansAchat ? PF.warn : PF.warn + "66"}`, background: filtreSansAchat ? PF.warn : "#faece5", color: filtreSansAchat ? "#fff" : PF.warn, borderRadius: 999, padding: "6px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                {filtreSansAchat ? "Voir tout le catalogue" : `${totalSansAchat} sans prix d'achat`}
              </button>
            )}
            {nbCalculables > 0 && (
              <button onClick={() => setPanneauCouts((v) => !v)} className="ca-tap" style={{ border: `1.5px solid ${panneauCouts ? PF.navy : PF.navy + "66"}`, background: panneauCouts ? PF.navy : "#123a5212", color: panneauCouts ? "#fff" : PF.navy, borderRadius: 999, padding: "6px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                {panneauCouts ? "Fermer" : `Calculer ${nbCalculables} prix d'achat depuis les fournées`}
              </button>
            )}
          </div>
        </div>
        <button onClick={() => { setCreating((v) => !v); setNw(blank); }} className="ca-tap" style={{ background: creating ? "transparent" : C.jam, color: creating ? C.soft : "#fff", border: creating ? `1px solid ${C.line}` : "none", borderRadius: 10, padding: "10px 14px", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontSize: 13, whiteSpace: "nowrap" }}>{creating ? <X size={15} /> : <Plus size={15} />} {creating ? "Fermer" : "Nouveau produit"}</button>
      </div>

      {panneauCouts && (
        <div style={{ ...card(), background: C.paper, border: `1.5px solid ${PF.navy}33` }}>
          <div style={{ ...h2 }}>Prix d&apos;achat déduits des fournées — premier entré, premier sorti</div>
          <div style={{ fontSize: 12.5, color: C.soft, marginTop: -6, marginBottom: 12, lineHeight: 1.5 }}>
            Rien à saisir : le coût de revient vient de vos recettes — matières, main d&apos;œuvre, local, transport et frais divisés par le poids fini, plus l&apos;emballage du format. C&apos;est le même calcul que « Valider la fournée ».
            Chaque fournée est un <b style={{ color: C.ink }}>achat daté</b> ; les ventes écoulent les fournées de la <b style={{ color: C.ink }}>plus ancienne à la plus récente</b>, et le prix retenu est celui du plus ancien lot encore en stock.
            <b style={{ color: C.ink }}> Le prix de vente n&apos;est pas touché</b> ; seul le coefficient est recalculé.
          </div>
          {aAppliquer.map(({ p, cost, f, moy }) => {
            const pv = Number(p.price) || 0;
            const l = f.courant;
            return (
              <div key={p.id} style={{ padding: "9px 0", borderBottom: `1px solid ${C.line}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 9, flexWrap: "wrap", marginBottom: 4 }}>
                  <div style={{ flex: "1 1 170px", minWidth: 0, fontSize: 13.5, fontWeight: 600, color: C.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}<span style={{ color: C.soft, fontWeight: 500 }}> · {p.unit}</span></div>
                  {Number(p.cost) > 0 && <span style={{ fontSize: 12.5, color: C.soft, textDecoration: "line-through", flexShrink: 0 }}>{eur2(Number(p.cost))}</span>}
                  <b style={{ fontSize: 14, color: PF.navy, flexShrink: 0 }}>{eur2(cost)}</b>
                  {pv > 0 && <span style={{ fontSize: 12.5, color: C.soft, flexShrink: 0 }}>vente {eur(pv)} · coef <b style={{ color: pv / cost >= 2 ? PF.good : PF.warn }}>{(pv / cost).toFixed(1)}</b></span>}
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <span style={{ background: "#f6efdd", borderRadius: 7, padding: "3px 8px", fontSize: 12, fontWeight: 700, color: PF.navy }}>lot du {jourCourt(l.date)}{f.epuise ? " · dernier produit" : ""}</span>
                  <span style={{ background: "#f6efdd", borderRadius: 7, padding: "3px 8px", fontSize: 12, fontWeight: 700, color: C.ink }}>matières {eur2(l.matieresKg)}/kg</span>
                  {l.fraisKg > 0 && <span style={{ background: "#f6efdd", borderRadius: 7, padding: "3px 8px", fontSize: 12, fontWeight: 700, color: C.ink }}>main d&apos;œuvre + frais {eur2(l.fraisKg)}/kg</span>}
                  {l.emb > 0 && <span style={{ background: "#f6efdd", borderRadius: 7, padding: "3px 8px", fontSize: 12, fontWeight: 700, color: C.ink }}>emballage {eur2(l.emb)}</span>}
                  <span style={{ background: "#f6efdd", borderRadius: 7, padding: "3px 8px", fontSize: 12, fontWeight: 700, color: C.soft }}>{f.lots.length} achat{f.lots.length > 1 ? "s" : ""}</span>
                  {moy && Math.abs(moy.cost - cost) >= 0.01 && <span title="Moyenne sur toutes les fournées de cette recette — repère, pas la valeur appliquée" style={{ background: C.cream, borderRadius: 7, padding: "3px 8px", fontSize: 12, fontWeight: 700, color: C.soft }}>moyenne {eur2(moy.cost)}</span>}
                  {f.ecart >= 0.01 && <span title="Écart entre la fournée la moins chère et la plus chère de ce produit" style={{ background: "#fff7e0", borderRadius: 7, padding: "3px 8px", fontSize: 12, fontWeight: 700, color: C.caramel }}>écart entre fournées {eur2(f.ecart)}</span>}
                  {l.manquants.length > 0 && <span title="Ingrédients sans prix saisi, trop légers pour fausser le calcul" style={{ background: "#faece5", borderRadius: 7, padding: "3px 8px", fontSize: 12, fontWeight: 700, color: PF.warn }}>hors {l.manquants.join(", ")}</span>}
                  {l.embInconnu && <span title={`Aucun format de fournée ne correspond à « ${p.unit} » : bocal, capuchon et étiquette ne sont pas comptés.`} style={{ background: "#fff7e0", borderRadius: 7, padding: "3px 8px", fontSize: 12, fontWeight: 700, color: C.caramel }}>emballage non compté</span>}
                  {f.nbSuspects > 0 && <span title="Fournées dont les ingrédients pèsent moins de la moitié du poids fini : quantité saisie en grammes au lieu de kilos." style={{ background: "#faece5", borderRadius: 7, padding: "3px 8px", fontSize: 12, fontWeight: 700, color: PF.warn }}>{f.nbSuspects} fournée{f.nbSuspects > 1 ? "s" : ""} écartée{f.nbSuspects > 1 ? "s" : ""}</span>}
                </div>
              </div>
            );
          })}
          <button onClick={appliquerCouts} className="ca-tap" style={{ width: "100%", marginTop: 14, background: PF.navy, color: "#fff", border: "none", borderRadius: 12, padding: "13px 18px", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
            Appliquer les {nbCalculables} prix d&apos;achat
          </button>

          {bloques.length > 0 && (
            <div style={{ marginTop: 16, background: "#faece5", border: `1px solid ${PF.warn}44`, borderRadius: 12, padding: "12px 13px" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: PF.warn, marginBottom: 5 }}>{bloques.length} produit{bloques.length > 1 ? "s" : ""} impossible{bloques.length > 1 ? "s" : ""} à chiffrer</div>
              <div style={{ fontSize: 12, color: C.ink, lineHeight: 1.5 }}>
                Dans leurs fournées, l&apos;ingrédient principal n&apos;a pas de prix au kilo — il pèse trop lourd pour être ignoré, un coût calculé sans lui serait faux. Saisissez ces prix dans l&apos;onglet Production et ils se débloqueront tous seuls :
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                  {prixASaisir.map((m, i) => <span key={i} style={{ background: "#fff", borderRadius: 7, padding: "4px 9px", fontSize: 12.5, fontWeight: 700, color: PF.warn, border: `1px solid ${PF.warn}33` }}>{m}</span>)}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {creating && (
        <NouveauProduit pass={pass} batches={batches} rendement={rendement} onClose={() => { setNw(blank); setCreating(false); }} onCoffret={() => { setCreating(false); if (onOuvrirCoffrets) onOuvrirCoffrets(); }}
          onCree={(np) => { setProducts((l) => [np, ...l]); setOpenCat((o) => ({ ...o, [np.cat]: true })); setCreating(false); }} />
      )}
      {creating && (
        <details style={{ marginBottom: 14 }}>
          <summary style={{ cursor: "pointer", color: C.soft, fontWeight: 600, fontSize: 13, padding: "6px 2px" }}>Saisie libre (formulaire classique)</summary>
        <div style={{ ...card(), background: C.paper, border: `1.5px solid #7A2B3333` }}>
          <Section>Nouveau produit · rangé automatiquement dans sa catégorie</Section>
          <div className="pro-cols2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div style={{ gridColumn: "1 / -1" }}><MiniLabel>Nom</MiniLabel><input value={nw.name} onChange={(e) => setNw({ ...nw, name: e.target.value })} placeholder="Confiture de figue" style={inp()} /></div>
            <div><MiniLabel>Catégorie</MiniLabel><select value={nw.cat} onChange={(e) => setNw({ ...nw, cat: e.target.value })} style={{ ...inp(), cursor: "pointer" }}>{CAT_ORDER.map((c) => <option key={c}>{c}</option>)}</select></div>
            <div><MiniLabel>Format / poids</MiniLabel><input value={nw.unit} onChange={(e) => setNw({ ...nw, unit: e.target.value })} placeholder="pot 250g" style={inp()} /></div>
            <div><MiniLabel>Prix d'achat €</MiniLabel><input inputMode="decimal" value={nw.cost} onChange={(e) => { const cost = e.target.value; setNw((n) => ({ ...n, cost, price: (n.coef !== "" && cost !== "" && n.price === "") ? String(Math.round(pfNum(cost) * pfNum(n.coef) * 100) / 100).replace(".", ",") : n.price })); }} placeholder="2,50" style={inp()} /></div>
            <div><MiniLabel>Coef ×</MiniLabel><input inputMode="decimal" value={nw.coef} onChange={(e) => { const coef = e.target.value; setNw((n) => ({ ...n, coef, price: (coef !== "" && n.cost !== "") ? String(Math.round(pfNum(n.cost) * pfNum(coef) * 100) / 100).replace(".", ",") : n.price })); }} placeholder="2,8" style={inp()} /></div>
            <div><MiniLabel>Prix de vente €</MiniLabel><input inputMode="decimal" value={nw.price} onChange={(e) => setNw({ ...nw, price: e.target.value })} placeholder="7" style={inp()} /></div>
            <div><MiniLabel>Stock</MiniLabel><input inputMode="numeric" value={nw.stock} onChange={(e) => setNw({ ...nw, stock: e.target.value })} placeholder="0" style={inp()} /></div>
          </div>
          <div style={{ margin: "12px 0 0" }}><MiniLabel>Illustration & couleur</MiniLabel>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4, alignItems: "center" }}>
              {ILLUS.map((k) => (<button key={k} onClick={() => setNw({ ...nw, illu: k })} className="ca-tap" style={swatch(nw.illu === k)}><Illu k={k} col={COUL_PAR_ILLU[k] || nw.col} s={30} /></button>))}
              <input type="color" value={nw.col} onChange={(e) => setNw({ ...nw, col: e.target.value })} title="Couleur" style={{ width: 40, height: 40, border: `1px solid ${C.line}`, borderRadius: 10, background: C.cream, cursor: "pointer", marginLeft: 4 }} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
            <button onClick={create} disabled={!canCreate} className="ca-tap" style={{ flex: 1, background: !canCreate ? C.line : C.jam, color: "#fff", border: "none", borderRadius: 11, padding: "12px", fontWeight: 600, cursor: !canCreate ? "default" : "pointer", fontSize: 13.5 }}>Créer le produit</button>
            <button onClick={() => { setNw(blank); setCreating(false); }} className="ca-tap" style={{ border: `1px solid ${C.line}`, background: "transparent", color: C.soft, borderRadius: 11, padding: "12px 16px", fontWeight: 600, cursor: "pointer", fontSize: 13.5 }}>Annuler</button>
          </div>
        </div>
        </details>
      )}

      {cats.map((cat) => {
        // en mode « à refaire », le plus urgent d'abord : ce qui est épuisé, puis le plus bas
        const items = visibles.filter((p) => p.cat === cat);
        if (filtre === "reappro") items.sort((a, b) => (Number(a.stock) || 0) - (Number(b.stock) || 0));
        const isOpen = !!filtre || !!openCat[cat];   // en mode filtre, tout est déplié : on vient pour agir
        const sansAchat = items.filter(sansAchatP).length;
        return (
          <div key={cat} style={{ marginBottom: 10 }}>
            <button onClick={() => setOpenCat((o) => ({ ...o, [cat]: !o[cat] }))} className="ca-tap" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 15px", borderRadius: 12, border: `1px solid ${C.line}`, background: isOpen ? "#7A2B3308" : C.paper, cursor: "pointer" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {items[0] && <span style={{ width: 44, height: 44, borderRadius: 12, background: "#fff", display: "grid", placeItems: "center", flexShrink: 0 }}><Illu k={illuDe(items[0])} col={couleurDe(items[0])} s={34} /></span>}
                <span style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 19, color: C.jam }}>{cat}</span>
                <span style={{ fontSize: 12.5, color: C.soft, background: C.cream, padding: "3px 9px", borderRadius: 20, fontWeight: 600 }}>{items.length}</span>
                {sansAchat > 0 && <span title="Produits sans prix d'achat renseigné" style={{ fontSize: 12, color: PF.warn, background: "#faece5", padding: "3px 9px", borderRadius: 20, fontWeight: 700 }}><Warn /> {sansAchat} sans prix d'achat</span>}
              </span>
              <ChevronDown size={18} color={C.soft} style={{ transform: isOpen ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
            </button>
            {isOpen && (
              <div style={{ marginTop: 8 }}>
                {items.map((p) => (
                  <div key={p.id} style={{ ...card(), opacity: p.active === false ? .55 : 1 }}>
                    <div className="pro-cols" style={{ display: "grid", gridTemplateColumns: "auto 2fr 1.3fr 0.9fr 0.8fr auto", gap: 9, alignItems: "end" }}>
                      <button onClick={() => setOpenId(openId === p.id ? null : p.id)} className="ca-tap" title="Illustration & catégorie" style={{ ...swatch(openId === p.id), width: 42, height: 42, alignSelf: "center" }}><Illu k={illuDe(p)} col={couleurDe(p)} s={32} /></button>
                      <div><MiniLabel>Nom</MiniLabel><input value={p.name} onChange={(e) => updField(p.id, "name", e.target.value)} style={inp()} /></div>
                      <div><MiniLabel>Format / poids</MiniLabel><input value={p.unit} onChange={(e) => updField(p.id, "unit", e.target.value)} style={inp()} /></div>
                      <div><MiniLabel>Prix vente €{(!p.price || +p.price === 0) ? <> <Warn size={11} /></> : null}</MiniLabel><input inputMode="decimal" value={dval(p, "price")} onChange={(e) => dset(p, "price", e.target.value, (n) => onPrice(p, n))} onBlur={() => dblur(p, "price")} style={{ ...inp(), borderColor: (!p.price || +p.price === 0) ? PF.warn : C.line, background: (!p.price || +p.price === 0) ? "#faece5" : "#fff" }} /></div>
                      <div><MiniLabel>Stock</MiniLabel><input inputMode="numeric" value={dval(p, "stock")} onChange={(e) => dset(p, "stock", e.target.value, (n) => updField(p.id, "stock", Math.round(n)))} onBlur={() => dblur(p, "stock")} style={{ ...inp(), borderColor: p.stock <= 5 ? C.caramel : C.line }} /></div>
                      <div style={{ display: "flex", gap: 6, alignSelf: "center" }}>
                        <button onClick={() => toggle(p.id)} className="ca-tap" style={{ border: `1px solid ${C.line}`, background: p.active === false ? "transparent" : "#3F7A4B14", color: p.active === false ? C.soft : C.ok, borderRadius: 9, padding: "9px 10px", fontWeight: 600, fontSize: 12.5, cursor: "pointer", whiteSpace: "nowrap" }}>{p.active === false ? "Masqué" : "En ligne"}</button>
                        <button onClick={() => remove(p.id)} className="ca-tap" title="Supprimer" style={{ border: `1px solid ${C.line}`, background: "transparent", color: C.jam, borderRadius: 9, padding: "9px 10px", cursor: "pointer", display: "grid", placeItems: "center" }}><Trash2 size={15} /></button>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 9, flexWrap: "wrap", minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", minWidth: 0 }}>
                        <span style={{ fontSize: 12, color: (!p.cost || +p.cost === 0) ? PF.warn : C.soft, fontWeight: (!p.cost || +p.cost === 0) ? 700 : 400 }}>Achat</span>
                        <input inputMode="decimal" value={dvalCout(p)} onChange={(e) => dset(p, "cost", e.target.value, (n) => onCost(p, n))} onBlur={() => dblur(p, "cost")} placeholder="manquant" style={{ ...inp(), width: 74, padding: "7px 9px", borderColor: (!p.cost || +p.cost === 0) ? PF.warn : C.line, background: (!p.cost || +p.cost === 0) ? "#faece5" : "#fff" }} />
                        <span style={{ fontSize: 12, color: C.soft }}>€</span>
                        {badgeOrigine(p)}
                        {(fifo[p.id] || {}).lots && fifo[p.id].lots.length > 0 && (
                          <button onClick={() => setHisto((v) => (v === p.id ? null : p.id))} className="ca-tap" title="Historique des prix d'achat, fournée par fournée" style={{ ...puce(histo === p.id ? PF.navy : "#123a5212", PF.navy + "33", histo === p.id ? "#fff" : PF.navy), cursor: "pointer" }}>
                            {histo === p.id ? "historique" : `${fifo[p.id].lots.length} achat${fifo[p.id].lots.length > 1 ? "s" : ""}`}
                          </button>
                        )}
                        {(lots[p.id] || {}).lots && lots[p.id].lots.length > 0 && (
                          <button onClick={() => setTracab((v) => (v === p.id ? null : p.id))} className="ca-tap" title="Traçabilité : de quelle fournée vient le stock en rayon, n° de lot et DLC" style={{ ...puce(tracab === p.id ? C.ok : "#3F7A4B14", C.ok + "44", tracab === p.id ? "#fff" : C.ok), cursor: "pointer" }}>
                            {tracab === p.id ? <>Fermer la traçabilité</> : <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Tag size={12} /> {lots[p.id].lots.length} lot{lots[p.id].lots.length > 1 ? "s" : ""}{lots[p.id].perimes.length ? <AlertTriangle size={12} /> : null}</span>}
                          </button>
                        )}
                      </div>
                      <span style={{ fontSize: 13, color: C.soft, fontWeight: 700 }}>×</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ fontSize: 12, color: C.soft }}>Coef</span>
                        <input inputMode="decimal" value={dval(p, "coef")} onChange={(e) => dset(p, "coef", e.target.value, (n) => onCoef(p, n))} onBlur={() => dblur(p, "coef")} placeholder="—" style={{ ...inp(), width: 62, padding: "7px 9px" }} />
                      </div>
                      <span style={{ fontSize: 13, color: C.soft, fontWeight: 700 }}>=</span>
                      <span style={{ fontSize: 12.5, color: C.ink, background: C.cream, border: `1px solid ${C.line}`, borderRadius: 20, padding: "5px 11px" }}>Vente <b style={{ color: C.jam }}>{eur(p.price || 0)}</b>{p.cost > 0 && <> · marge <b style={{ color: (p.price - p.cost) >= 0 ? C.ok : "#B23B3B" }}>{eur(+(p.price - p.cost).toFixed(2))}</b></>}</span>
                    </div>

                    {/* §5.11 — Traçabilité : de quelle fournée vient ce qui est en rayon.
                        Les entrées sont `stock_applique` (ce que la validation a réellement poussé),
                        les sorties sont les ventes, écoulées du plus ancien lot au plus récent. */}
                    {tracab === p.id && (lots[p.id] || {}).lots && (() => {
                      const L = lots[p.id];
                      return (
                      <div style={{ marginTop: 10, background: C.paper, border: `1px solid ${C.ok}44`, borderRadius: 11, padding: "10px 12px", minWidth: 0, maxWidth: "100%", overflow: "hidden" }}>
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: C.ok, marginBottom: 2 }}>Traçabilité — quel lot est en rayon</div>
                        <div style={{ fontSize: 12.5, color: C.soft, lineHeight: 1.45, marginBottom: 8 }}>
                          Une ligne par fournée validée (touchez-la pour ouvrir la fournée). Les ventes écoulent les lots du plus ancien au plus récent : le lot marqué <b style={{ color: C.ok }}>EN VENTE</b> est celui que vous servez aujourd&apos;hui, et c&apos;est son numéro qui va sur l&apos;étiquette.
                        </div>
                        <div style={{ width: "100%", maxWidth: "100%", overflowX: "auto" }}>
                          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, minWidth: 430 }}>
                            <thead><tr>
                              {["N° de lot", "Fabriqué", "DLC", "Entré", "Vendu", "Reste"].map((t, k) => (
                                <th key={k} style={{ padding: "6px 7px", textAlign: k > 2 ? "right" : "left", fontSize: 13, textTransform: "uppercase", letterSpacing: ".05em", color: C.soft, fontWeight: 700, borderBottom: `1.5px solid ${C.line}`, whiteSpace: "nowrap" }}>{t}</th>
                              ))}
                            </tr></thead>
                            <tbody>
                              {L.lots.map((l, k) => {
                                const perime = l.restant > 0 && l.dlc && l.dlc < new Date().toISOString().slice(0, 10);
                                return (
                                  <tr key={k} onClick={() => { if (l.fourneeId && onOuvrirFiche) onOuvrirFiche(l.fourneeId); }} title={l.fourneeId ? "Ouvrir la fournée" : undefined} className={l.fourneeId ? "ca-tap" : undefined} style={{ cursor: l.fourneeId && onOuvrirFiche ? "pointer" : "default", background: perime ? "#faece5" : (l === L.enCours ? "#3F7A4B14" : "transparent"), borderBottom: `1px solid ${C.line}` }}>
                                    <td style={{ padding: "7px 7px", whiteSpace: "nowrap", fontWeight: l === L.enCours ? 700 : 400 }}>
                                      {l.lot || <span style={{ color: C.caramel }}>sans n° de lot</span>}
                                      {l === L.enCours && <span style={{ marginLeft: 5, fontSize: 9, fontWeight: 800, color: "#fff", background: C.ok, borderRadius: 5, padding: "1px 5px" }}>EN VENTE</span>}
                                    </td>
                                    <td style={{ padding: "7px 7px", whiteSpace: "nowrap", fontVariantNumeric: "lining-nums tabular-nums" }}>{l.dateFab ? frDate(l.dateFab) : <span style={{ color: "#C9C0AE" }}>—</span>}</td>
                                    <td style={{ padding: "7px 7px", whiteSpace: "nowrap", fontVariantNumeric: "lining-nums tabular-nums", color: perime ? PF.warn : C.ink, fontWeight: perime ? 700 : 400 }}>{l.dlc ? frDate(l.dlc) : <span style={{ color: "#C9C0AE" }}>—</span>}{perime ? <> <Warn size={12} /></> : ""}</td>
                                    <td style={{ padding: "7px 7px", textAlign: "right", fontVariantNumeric: "lining-nums tabular-nums" }}>{l.entre}</td>
                                    <td style={{ padding: "7px 7px", textAlign: "right", fontVariantNumeric: "lining-nums tabular-nums", color: l.sorti > 0 ? C.ink : "#C9C0AE" }}>{l.sorti}</td>
                                    <td style={{ padding: "7px 7px", textAlign: "right", fontVariantNumeric: "lining-nums tabular-nums", fontWeight: 700, color: l.restant > 0 ? C.ok : "#C9C0AE" }}>{l.restant}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                        <div style={{ marginTop: 8, fontSize: 12.5, color: C.soft, lineHeight: 1.5 }}>
                          <b style={{ color: C.ink }}>{L.restant}</b> unité(s) tracée(s) par lot, pour un stock affiché de <b style={{ color: C.ink }}>{L.stockFiche}</b>.
                          {L.ecart !== 0 && <> <span style={{ color: C.caramel }}>Écart de {L.ecart > 0 ? "+" : ""}{L.ecart}</span> : {L.ecart > 0 ? "une partie du stock vient d'avant la mise en place du suivi par lot, ou d'une saisie à la main." : "plus d'unités vendues que de lots enregistrés — il manque une fournée validée."} Le stock affiché en boutique reste celui de la fiche ; le registre ne le corrige pas tout seul.</>}
                          {L.sansLot > 0 && <> <span style={{ color: C.caramel }}>{L.sansLot} lot(s) sans numéro</span> : remplissez le contrôle hygiène de la fournée, le n° est proposé automatiquement.</>}
                          {L.perimes.length > 0 && <> <span style={{ color: PF.warn, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 4 }}><AlertTriangle size={12} /> {L.perimes.length} lot(s) encore en stock ont dépassé leur DLC.</span></>}
                        </div>
                        <div style={{ marginTop: 7, fontSize: 12.5, color: C.soft, fontStyle: "italic", lineHeight: 1.45 }}>
                          La DLC affichée est celle saisie sur la fiche de fabrication. C&apos;est votre guide de bonnes pratiques et la DDPP qui font foi, pas l&apos;application.
                        </div>
                      </div>
                      );
                    })()}

                    {/* §5.10 — Historique des achats, une ligne par fournée, du plus ancien au plus
                        récent. Deux fournées du même produit ne coûtent pas pareil : une moyenne
                        écrase l'écart et on ne voit plus la différence entre deux productions. */}
                    {histo === p.id && (fifo[p.id] || {}).lots && (
                      <div style={{ marginTop: 10, background: C.paper, border: `1px solid ${PF.navy}33`, borderRadius: 11, padding: "10px 12px", minWidth: 0, maxWidth: "100%", overflow: "hidden" }}>
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: PF.navy, marginBottom: 2 }}>Historique des prix d&apos;achat — premier entré, premier sorti</div>
                        <div style={{ fontSize: 12.5, color: C.soft, lineHeight: 1.45, marginBottom: 8 }}>
                          Une ligne par fournée. Les ventes écoulent les lots du plus ancien au plus récent : le prix d&apos;achat retenu est celui du <b style={{ color: C.ink }}>plus ancien lot encore en stock</b>.
                          {fifo[p.id].vendu > 0 ? ` ${pfNum(fifo[p.id].vendu)} ${p.unit && /plaque|part/.test(p.unit) ? "unité(s)" : "unité(s)"} vendue(s) à ce jour.` : " Aucune vente enregistrée pour ce produit."}
                        </div>
                        <div style={{ width: "100%", maxWidth: "100%", overflowX: "auto" }}>
                          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, minWidth: 430 }}>
                            <thead><tr>
                              {["Fournée", "Produit", "Vendu", "Reste", "Coût/kg", "Prix d'achat"].map((t, k) => (
                                <th key={k} style={{ padding: "6px 7px", textAlign: k > 0 ? "right" : "left", fontSize: 13, textTransform: "uppercase", letterSpacing: ".05em", color: C.soft, fontWeight: 700, borderBottom: `1.5px solid ${C.line}`, whiteSpace: "nowrap" }}>{t}</th>
                              ))}
                            </tr></thead>
                            <tbody>
                              {fifo[p.id].lots.map((l, k) => {
                                const retenu = l === fifo[p.id].courant;
                                return (
                                  <tr key={k} style={{ background: retenu ? "#123a5212" : "transparent", borderBottom: `1px solid ${C.line}` }}>
                                    <td style={{ padding: "7px 7px", whiteSpace: "nowrap", fontVariantNumeric: "lining-nums tabular-nums", fontWeight: retenu ? 700 : 400 }}>
                                      {l.date ? new Date(l.date).toLocaleDateString("fr-FR") : "—"}
                                      {retenu && <span style={{ marginLeft: 5, fontSize: 9, fontWeight: 800, color: "#fff", background: PF.navy, borderRadius: 5, padding: "1px 5px" }}>RETENU</span>}
                                    </td>
                                    <td style={{ padding: "7px 7px", textAlign: "right", fontVariantNumeric: "lining-nums tabular-nums" }}>{l.nb}</td>
                                    <td style={{ padding: "7px 7px", textAlign: "right", fontVariantNumeric: "lining-nums tabular-nums", color: l.sorti > 0 ? C.ink : "#C9C0AE" }}>{l.sorti || 0}</td>
                                    <td style={{ padding: "7px 7px", textAlign: "right", fontVariantNumeric: "lining-nums tabular-nums", fontWeight: 700, color: l.restant > 0 ? PF.good : "#C9C0AE" }}>{l.restant}</td>
                                    <td style={{ padding: "7px 7px", textAlign: "right", fontVariantNumeric: "lining-nums tabular-nums", whiteSpace: "nowrap" }}>{l.bloque ? <span style={{ color: "#C9C0AE" }}>—</span> : eur2(l.coutKg)}</td>
                                    <td style={{ padding: "7px 7px", textAlign: "right", fontVariantNumeric: "lining-nums tabular-nums", fontWeight: 700, whiteSpace: "nowrap", color: l.bloque ? PF.warn : PF.navy }}>
                                      {l.suspect
                                        ? <span title={`Les ingrédients pesés font ${l.poidsTotal.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} kg pour ${l.finiKg.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} kg de produit fini : une recette ne peut pas produire plus du double de ce qu'on y met. Une quantité a sans doute été saisie en grammes au lieu de kilos.`}>recette à revoir</span>
                                        : (l.bloque ? <span title={`Sans prix : ${l.manquants.join(", ")}`}>prix manquant</span> : eur2(l.cout))}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                        {fifo[p.id].etat === "bloque" ? (
                          <div style={{ marginTop: 8, fontSize: 12.5, color: PF.warn, lineHeight: 1.45 }}>
                            {fifo[p.id].suspect
                              ? <><Warn /> Aucun lot exploitable : dans ces fournées, les ingrédients pesés font moins de la moitié du poids fini — on ne fabrique pas 5 kg de confiture avec 4 g de fruit. Une quantité a sans doute été saisie <b>en grammes au lieu de kilos</b>. Corrigez-la dans l&apos;onglet Production et la ligne se remplira toute seule.</>
                              : <><Warn /> Le lot retenu ne peut pas être chiffré : <b>{fifo[p.id].manquants.join(", ")}</b> n&apos;a pas de prix au kilo dans sa fournée et pèse {Math.round((fifo[p.id].part || 0) * 100)} % de la recette. Un coût calculé sans lui serait faux. Saisissez ce prix dans l&apos;onglet Production et la ligne se remplira toute seule.</>}
                          </div>
                        ) : (
                          <div style={{ marginTop: 8, fontSize: 12.5, color: C.soft, lineHeight: 1.45 }}>
                            Prix d&apos;achat retenu : <b style={{ color: PF.navy }}>{eur2(fifo[p.id].cout)}</b> — lot du {jourCourt(fifo[p.id].courant.date)}
                            {fifo[p.id].epuise ? ", tous les lots étant écoulés c'est la dernière fournée qui donne la valeur de remplacement" : ""}.
                            {fifo[p.id].ecart >= 0.01 && <> Écart entre la fournée la moins chère et la plus chère : <b style={{ color: C.caramel }}>{eur2(fifo[p.id].ecart)}</b>.</>}
                            {fifo[p.id].nbSuspects > 0 && <> <span style={{ color: PF.warn }}>{fifo[p.id].nbSuspects} fournée{fifo[p.id].nbSuspects > 1 ? "s" : ""} écartée{fifo[p.id].nbSuspects > 1 ? "s" : ""}</span> : ingrédients saisis en grammes au lieu de kilos, à corriger en Production.</>}
                            {fifo[p.id].embInconnu && <> <span style={{ color: C.caramel }}>Emballage non compté</span> : aucun format de fournée ne correspond à «&nbsp;{p.unit}&nbsp;». Indiquez ce format en Production (onglet «&nbsp;Contenants &amp; vente&nbsp;») pour que le bocal, le capuchon et l&apos;étiquette entrent dans le prix.</>}
                          </div>
                        )}
                      </div>
                    )}
                    {openId === p.id && (
                      <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${C.line}` }}>
                        <div className="pro-cols2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
                          <div><MiniLabel>Catégorie</MiniLabel><select value={p.cat} onChange={(e) => updField(p.id, "cat", e.target.value)} style={{ ...inp(), cursor: "pointer" }}>{CAT_ORDER.map((c) => <option key={c}>{c}</option>)}</select></div>
                          <div><MiniLabel>Couleur</MiniLabel><input type="color" value={p.col} onChange={(e) => updField(p.id, "col", e.target.value)} style={{ width: "100%", height: 38, border: `1px solid ${C.line}`, borderRadius: 10, background: C.cream, cursor: "pointer" }} /></div>
                        </div>
                        <MiniLabel>Illustration</MiniLabel>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                          {ILLUS.map((k) => (<button key={k} onClick={() => updField(p.id, "illu", k)} className="ca-tap" style={{ ...swatch(p.illu === k), width: 38, height: 38 }}><Illu k={k} col={COUL_PAR_ILLU[k] || p.col} s={28} /></button>))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
// Identite d'une fiche client. L'email NE PEUT PAS servir de cle : `save_lead` enregistre un
// contact sans email (CLAUDE.md 4), et la colonne vaut alors NULL. Le 22/09/2026, une seule fiche
// sur 13 etait dans ce cas (Simon Dupuis) et elle rendait la fenetre impossible a fermer :
// fermer faisait `setSel(null)`, et `clients.find((c) => c.email === null)` retrouvait cette fiche,
// donc la fenetre se rouvrait dans la foulee. Meme regle d'identite que `save_lead` : l'email
// quand il existe, sinon les 9 derniers chiffres du telephone (qui unifient 06 99…, 0699… et +336 99…).
const tel9 = (t) => String(t || "").replace(/\D/g, "").slice(-9);
const cleClient = (c) => {
  const mail = String((c && c.email) || "").trim().toLowerCase();
  if (mail) return "mail:" + mail;
  const num = tel9(c && c.tel);
  return num ? "tel:" + num : "";
};

// Champ de saisie de la fenêtre « Modifier la fiche » : AU NIVEAU MODULE (défini dans ProClients, chaque
// frappe recréait le type React et le champ perdait le focus).
function ChampCrm({ l, v, on }) {
  return (<div style={{ flex: 1, minWidth: 130 }}><Lbl>{l}</Lbl><input value={v || ""} onChange={(e) => on(e.target.value)} style={{ ...inp(), marginTop: 4 }} /></div>);
}

// Vrai à partir de 900 px : la fiche s'affiche alors à droite du tableau ; en dessous elle s'ouvre en fenêtre.
function useLargeCrm() {
  const [large, setLarge] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(min-width: 900px)");
    const maj = () => setLarge(mq.matches);
    maj();
    if (mq.addEventListener) mq.addEventListener("change", maj); else mq.addListener(maj);
    return () => { if (mq.removeEventListener) mq.removeEventListener("change", maj); else mq.removeListener(maj); };
  }, []);
  return large;
}

const initialesCrm = (c) => (((c.prenom || "").trim()[0] || "") + ((c.nom || "").trim()[0] || "")).toUpperCase() || "?";
function AvatarCrm({ c, s = 40 }) {
  return <span style={{ width: s, height: s, borderRadius: "50%", background: "#E8DFC9", color: C.jam, display: "grid", placeItems: "center", fontSize: s * 0.34, fontWeight: 700, flexShrink: 0, letterSpacing: ".02em" }}>{initialesCrm(c)}</span>;
}
function PuceAccord({ oui }) {
  return <span style={{ display: "inline-block", fontSize: 12, fontWeight: 600, borderRadius: 999, padding: "3px 11px", background: oui ? "#DCEBDD" : "#EBE4D2", color: oui ? C.ok : C.soft }}>{oui ? "Oui" : "Non"}</span>;
}

// Fiche d'un client (module : évite de recréer le type à chaque rendu).
function FicheCrm({ c, os, onClose, onEdit, inline }) {
  const totalP = os.reduce((a, o) => a + (Number(o.total) || 0), 0);
  const byProd = {};
  os.forEach((o) => (o.lines || []).forEach((l) => { byProd[l.name] = (byProd[l.name] || 0) + (l.qty || 0); }));
  const favs = Object.entries(byProd).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const histo = [...os].sort((a, b) => b.ts - a.ts);
  const tel = String(c.tel || "").trim();
  const waNum = tel.replace(/\D/g, "").replace(/^0/, "33");
  const adresse = [c.adresse, c.cp, c.ville].filter(Boolean).join(", ");
  const lien = { flex: 1, minWidth: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, borderRadius: 12, padding: "11px 10px", fontSize: 13.5, cursor: "pointer", textDecoration: "none", boxSizing: "border-box", fontFamily: "inherit", fontWeight: 700 };
  const carte = (
    <div className={inline ? undefined : "ca-anim"} onClick={(e) => e.stopPropagation()} style={inline
      ? { background: C.paper, border: `1px solid ${C.line}`, borderRadius: 18, padding: "18px 18px 16px", position: "sticky", top: 8 }
      : { width: "100%", maxWidth: 520, background: C.paper, borderRadius: 20, padding: "18px 16px", maxHeight: "min(90vh, 880px)", margin: "auto", overflowY: "auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
        <AvatarCrm c={c} s={52} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 26, color: C.jam, lineHeight: 1.1, overflowWrap: "anywhere" }}>{capNom(c.prenom)} {capNom(c.nom)}</div>
          <div style={{ fontSize: 12.5, color: C.soft, marginTop: 3, ...NUM }}>Client depuis le <b>{c.created_at ? new Date(c.created_at).toLocaleDateString("fr-FR") : "—"}</b>{os.length > 0 && <> · 1ère commande le <b>{new Date(Math.min(...os.map((o) => o.ts))).toLocaleDateString("fr-FR")}</b></>}</div>
        </div>
        <button onClick={onClose} aria-label="Fermer la fiche" style={{ background: "transparent", border: "none", color: C.soft, cursor: "pointer", lineHeight: 0, alignSelf: "flex-start" }}><X size={20} /></button>
      </div>

      <div style={{ ...h2 }}>Coordonnées</div>
      <div style={{ display: "grid", gap: 7, fontSize: 14, marginBottom: 14, color: C.ink }}>
        <div style={{ fontWeight: 700, ...NUM }}>{formatTel(tel) || "— téléphone non renseigné"}</div>
        {c.email ? <div style={{ overflowWrap: "anywhere" }}>{c.email}</div> : <div style={{ color: C.soft }}>— pas d&apos;email</div>}
        <div style={{ color: adresse ? C.ink : C.soft }}>{adresse || "— non renseignée"}</div>
        {c.notes && <div style={{ color: C.soft, fontStyle: "italic" }}>{c.notes}</div>}
        <div style={{ fontSize: 12.5, color: C.soft }}>Prévenir des nouvelles fournées : <PuceAccord oui={!!c.optin} /></div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
        {[["Commandes", String(os.length)], ["Dépensé", eur(totalP)], ["Panier moy.", eur(os.length ? totalP / os.length : 0)]].map(([l, v]) => (
          <div key={l} style={{ border: `1px solid ${C.line}`, borderRadius: 12, padding: "10px 11px", background: "#fff", minWidth: 0 }}>
            <div style={{ fontSize: 13.5, letterSpacing: ".05em", textTransform: "uppercase", color: C.soft, fontWeight: 600 }}>{l}</div>
            <div style={{ fontSize: 19, fontWeight: 700, color: C.ink, marginTop: 3, whiteSpace: "nowrap", ...NUM }}>{v}</div>
          </div>
        ))}
      </div>

      {favs.length > 0 && (<>
        <div style={{ ...h2 }}>Produits préférés</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
          {favs.map(([n, q2]) => <span key={n} style={{ background: "#7A2B3312", color: C.jam, border: `1px solid ${C.jam}33`, borderRadius: 999, padding: "5px 11px", fontSize: 12, fontWeight: 600 }}>{n} · {q2}</span>)}
        </div>
      </>)}

      <div style={{ ...h2, marginBottom: 6 }}>Historique d&apos;achats ({os.length})</div>
      {os.length === 0 ? <div style={{ fontSize: 13, color: C.soft, marginBottom: 12 }}>Aucune commande enregistrée.</div>
        : histo.map((o) => (
          <div key={o.id} style={{ padding: "9px 0", borderTop: `1px solid ${C.line}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: C.ink, ...NUM }}>{new Date(o.ts).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" })} <span style={{ fontWeight: 500, color: C.soft }}>· {o.items} art. · {o.id}</span></div>
                <div style={{ fontSize: 12, color: C.soft }}>{(o.lines || []).map((l) => `${l.qty}× ${l.name}`).join(", ") || `${o.items} art.`}</div>
              </div>
              <span style={{ fontSize: 15, fontWeight: 700, color: C.ink, flexShrink: 0, ...NUM }}>{eur(o.total)}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#fff", background: o.status === "Remise" ? C.ok : C.caramel, borderRadius: 5, padding: "2px 6px", flexShrink: 0 }}>{o.status}</span>
            </div>
          </div>
        ))}

      <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
        {waNum ? <a href={`https://wa.me/${waNum}`} target="_blank" rel="noreferrer" className="ca-tap" style={{ ...lien, background: C.jam, color: "#fff", border: `1.5px solid ${C.jam}` }}><MessageCircle size={16} style={{ flexShrink: 0 }} /> WhatsApp</a> : null}
        {waNum ? <a href={`tel:${tel.replace(/[^\d+]/g, "")}`} className="ca-tap" style={{ ...lien, background: "#fff", color: C.jam, border: `1.5px solid ${C.jam}` }}><Phone size={16} style={{ flexShrink: 0 }} /> Appeler</a> : null}
        <button onClick={onEdit} className="ca-tap" style={{ ...lien, background: "#fff", color: C.jam, border: `1.5px solid ${C.jam}` }}><Settings size={16} style={{ flexShrink: 0 }} /> Modifier</button>
      </div>
    </div>
  );
  return inline ? carte : (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 100, background: "#16140fcc", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px 12px", overflowY: "auto" }}>{carte}</div>
  );
}

function ProClients({ clients, orders, pass }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(null);
  const [sort, setSort] = useState({ k: "nom", dir: 1 });
  const [filtre, setFiltre] = useState("tous");
  const [edit, setEdit] = useState(null);
  const [busy, setBusy] = useState(false);
  const [saveErr, setSaveErr] = useState("");
  const large = useLargeCrm();

  // Rapprocher sur "" ramassait TOUTES les commandes sans email et les collait au client sans email.
  const ordersOf = (c) => {
    const cle = cleClient(c);
    if (!cle) return [];
    return (orders || []).filter((o) => cleClient(o) === cle);
  };
  const tous = clients || [];
  const nbCmd = (c) => Number(c.orders) || 0;
  const cats = {
    tous: tous.length,
    optin: tous.filter((c) => c.optin).length,
    cmd: tous.filter((c) => nbCmd(c) > 0).length,
    pros: tous.filter((c) => nbCmd(c) === 0).length,
  };
  const FILTRES = [["tous", "Tous"], ["optin", "Consentement"], ["cmd", "Ont commandé"], ["pros", "Prospects"]];
  const passe = (c) => filtre === "optin" ? !!c.optin : filtre === "cmd" ? nbCmd(c) > 0 : filtre === "pros" ? nbCmd(c) === 0 : true;
  const base = tous.filter((c) => passe(c) && ((c.prenom || "") + " " + (c.nom || "") + " " + (c.email || "") + " " + (c.tel || "") + " " + (c.ville || "")).toLowerCase().includes(q.toLowerCase().trim()));
  const rows = [...base].sort((a, b) => {
    const k = sort.k;
    if (k === "spent" || k === "orders") return ((Number(a[k]) || 0) - (Number(b[k]) || 0)) * sort.dir;
    if (k === "optin") return ((a.optin ? 1 : 0) - (b.optin ? 1 : 0)) * sort.dir;
    const cle = (c) => k === "nom" ? ((c.nom || "") + " " + (c.prenom || "")) : String(c[k] || "");
    return cle(a).toLowerCase().localeCompare(cle(b).toLowerCase()) * sort.dir;
  });
  const selClient = sel ? (rows.find((c) => cleClient(c) === sel) || tous.find((c) => cleClient(c) === sel) || null) : null;

  // Tuiles : agrégats des fiches déjà chargées (commandes / dépensé viennent de admin_customers), rien n'est recompté.
  const nTot = tous.length;
  const dansMois = tous.filter((c) => { if (!c.created_at) return false; const d = new Date(c.created_at), n = new Date(); return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth(); }).length;
  const totCmd = tous.reduce((a, c) => a + nbCmd(c), 0);
  const totDep = tous.reduce((a, c) => a + (Number(c.spent) || 0), 0);
  const panier = totCmd > 0 ? totDep / totCmd : 0;
  const panierMax = tous.reduce((m, c) => (nbCmd(c) > 0 ? Math.max(m, (Number(c.spent) || 0) / nbCmd(c)) : m), 0);
  const pctOpt = nTot ? Math.round((cats.optin / nTot) * 100) : 0;
  const pctCmd = nTot ? Math.round((cats.cmd / nTot) * 100) : 0;

  const fleche = (k) => <span style={{ opacity: sort.k === k ? 1 : .3 }}>{sort.k === k ? (sort.dir === 1 ? "▲" : "▼") : "↕"}</span>;
  const th = (k, label, align, cls) => (
    <th className={cls} onClick={() => setSort((s) => ({ k, dir: s.k === k ? -s.dir : 1 }))} aria-sort={sort.k === k ? (sort.dir === 1 ? "ascending" : "descending") : "none"}
      style={{ padding: "9px 8px", textAlign: align || "left", fontSize: 13, textTransform: "uppercase", letterSpacing: ".08em", color: sort.k === k ? C.jam : C.soft, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", borderBottom: `1.5px solid ${C.line}`, background: "transparent", userSelect: "none" }}>
      {label} {fleche(k)}
    </th>
  );
  const exportCsv = () => downloadCSV(`clients-${new Date().toISOString().slice(0, 10)}.csv`,
    ["Prénom", "Nom", "Téléphone", "Email", "Adresse", "CP", "Ville", "Inscrit le", "Commandes", "Total dépensé", "Consentement"],
    rows.map((c) => [c.prenom, c.nom, c.tel || "", c.email, c.adresse || "", c.cp || "", c.ville || "", c.created_at ? new Date(c.created_at).toLocaleDateString("fr-FR") : "", c.orders || 0, (c.spent || 0) + " €", c.optin ? "oui" : "non"]));
  const save = async () => {
    // `admin_save_customer` identifie la fiche par son email : sans email il n'y a rien a mettre a
    // jour, et envoyer quand meme creerait une SECONDE fiche. On ne touche pas aux donnees, on le dit.
    if (!edit || !supabase || !pass) return;
    if (!String(edit.email || "").trim()) return;
    setBusy(true); setSaveErr("");
    try {
      const { error } = await supabase.rpc("admin_save_customer", { pass, p_email: edit.email, p_prenom: edit.prenom || "", p_nom: edit.nom || "", p_tel: edit.tel || "", p_adresse: edit.adresse || "", p_cp: edit.cp || "", p_ville: edit.ville || "", p_notes: edit.notes || "" });
      if (error) { setSaveErr("Non enregistré : " + (error.message || "erreur")); setBusy(false); return; }
    } catch (e) { setSaveErr("Non enregistré — vérifiez la connexion."); setBusy(false); return; }
    setBusy(false); setEdit(null);
  };
  const ouvrirEdition = () => { if (selClient) { setSaveErr(""); setEdit({ ...selClient }); } };
  const fiche = selClient ? <FicheCrm c={selClient} os={ordersOf(selClient)} onClose={() => setSel(null)} onEdit={ouvrirEdition} inline={large} /> : null;

  return (
    <div className="ca-anim">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
        <div style={{ minWidth: 0 }}>
          <h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 30, margin: 0, color: C.jam, lineHeight: 1.2 }}>Clients · CRM</h2>
          <div style={{ fontSize: 14, color: C.soft, marginTop: 3 }}>Votre fichier client, alimenté par le QR du stand et les commandes. {nTot} contacts · triez en cliquant sur les colonnes.</div>
        </div>
        <button onClick={exportCsv} disabled={!rows.length} className="ca-tap" style={{ background: rows.length ? C.board : C.line, color: C.chalk, border: "none", borderRadius: 10, padding: "10px 14px", fontWeight: 600, cursor: rows.length ? "pointer" : "default", display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, whiteSpace: "nowrap" }}><Send size={14} /> Export CSV</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10, marginBottom: 14 }}>
        <TuileSuivi libelle="Clients" valeur={nTot} pct={null} couleur={C.ok} detail={dansMois > 0 ? <><b>+{dansMois}</b> ce mois-ci</> : "aucun nouveau ce mois-ci"} />
        <TuileSuivi libelle="Consentement" valeur={cats.optin} pct={pctOpt} couleur={C.ok} detail={<><b>{pctOpt} %</b> peuvent être prévenus</>} />
        <TuileSuivi libelle="Ont commandé" valeur={cats.cmd} pct={pctCmd} couleur={C.jam} detail={<><b>{pctCmd} %</b> des clients</>} />
        <TuileSuivi libelle="Panier moyen client" valeur={eur2(panier)} pct={panierMax > 0 ? (panier / panierMax) * 100 : 0} couleur={C.caramel} detail={<>sur <b>{totCmd}</b> commande{totCmd > 1 ? "s" : ""}</>} />
      </div>

      <div className="crm-grid" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 360px", gap: 14, alignItems: "start" }}>
        <div style={{ background: C.paper, border: `1px solid ${C.line}`, borderRadius: 16, padding: 14, minWidth: 0 }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher : nom, email, téléphone, ville…" style={{ ...inp(), marginBottom: 10 }} />
          <div role="tablist" className="crm-seg" style={{ display: "flex", gap: 4, background: "#E8DFC9", borderRadius: 14, padding: 5, marginBottom: 8 }}>
            {FILTRES.map(([k, l]) => (
              <button key={k} role="tab" aria-selected={filtre === k} onClick={() => setFiltre(k)} className="ca-tap" style={{ flex: 1, minWidth: 0, border: "none", borderRadius: 10, padding: "9px 4px", fontSize: 13, fontWeight: 600, lineHeight: 1.25, cursor: "pointer", background: filtre === k ? C.jam : "transparent", color: filtre === k ? "#fff" : C.soft, ...NUM }}>
                {l} · {cats[k]}
              </button>
            ))}
          </div>
          <div style={{ overflowX: "auto", width: "100%", maxWidth: "100%" }}>
            <table className="crm-t" style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead><tr>
                {th("nom", "Client")}{th("tel", "Téléphone", "left", "crm-hide-sm")}{th("orders", "Cmd", "right", "crm-hide-sm")}{th("spent", "Dépensé", "right")}{th("optin", "Accord", "right")}
              </tr></thead>
              <tbody>
                {rows.length === 0 ? <tr><td colSpan={5} style={{ padding: 18, textAlign: "center", color: C.soft, fontSize: 13 }}>Aucun client pour ce filtre.</td></tr>
                  : rows.map((c, i) => {
                    const actif = sel && cleClient(c) === sel;
                    return (
                      <tr key={cleClient(c) || `ligne-${i}`} onClick={() => setSel(cleClient(c))} className="ca-tap" style={{ cursor: "pointer", background: actif ? "#7A2B3312" : "transparent", borderBottom: `1px solid ${C.line}` }}>
                        <td style={{ padding: "9px 8px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                            <AvatarCrm c={c} s={38} />
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontWeight: 600, color: C.ink }}>{capNom(c.prenom)} {capNom(c.nom)}{!c.prenom && !c.nom ? "—" : ""}</div>
                              <div className="crm-show-sm" style={{ fontSize: 12, color: C.soft, whiteSpace: "nowrap", ...NUM }}>{formatTel(c.tel) || "—"}</div>
                            </div>
                          </div>
                        </td>
                        <td className="crm-hide-sm" style={{ padding: "9px 8px", fontWeight: 600, color: C.ink, whiteSpace: "nowrap", ...NUM }}>{formatTel(c.tel) || "—"}</td>
                        <td className="crm-hide-sm" style={{ padding: "9px 8px", textAlign: "right", fontWeight: 600, color: nbCmd(c) > 0 ? C.ink : "#C9C0AE", ...NUM }}>{nbCmd(c)}</td>
                        <td style={{ padding: "9px 8px", textAlign: "right", fontWeight: 600, color: (c.spent || 0) > 0 ? C.ink : "#C9C0AE", whiteSpace: "nowrap", ...NUM }}>{eur(c.spent || 0)}</td>
                        <td style={{ padding: "9px 8px", textAlign: "right" }}><PuceAccord oui={!!c.optin} /></td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
          <div style={{ fontSize: 12.5, color: C.soft, marginTop: 8 }}>Touchez une ligne pour ouvrir la fiche client.</div>
        </div>
        {large && (fiche || <div style={{ background: C.paper, border: `1px dashed ${C.line}`, borderRadius: 18, padding: "26px 18px", color: C.soft, fontSize: 13.5, textAlign: "center" }}>Touchez un client pour ouvrir sa fiche.</div>)}
      </div>
      {!large && fiche}

      {edit && (
        <div onClick={() => !busy && setEdit(null)} style={{ position: "fixed", inset: 0, zIndex: 101, background: "#16140fcc", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px 12px", overflowY: "auto" }}>
          <div className="ca-anim" onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 480, background: C.paper, borderRadius: 20, padding: "18px 16px", maxHeight: "min(90vh, 880px)", margin: "auto", overflowY: "auto" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 21, color: C.jam }}>Modifier la fiche</div>
              <button onClick={() => setEdit(null)} style={{ background: "transparent", border: "none", color: C.soft, cursor: "pointer", lineHeight: 0 }}><X size={20} /></button>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <ChampCrm l="Prénom" v={edit.prenom} on={(v) => setEdit({ ...edit, prenom: v })} />
              <ChampCrm l="Nom" v={edit.nom} on={(v) => setEdit({ ...edit, nom: v })} />
              <ChampCrm l="Téléphone" v={edit.tel} on={(v) => setEdit({ ...edit, tel: v })} />
              <div style={{ flexBasis: "100%" }}><ChampCrm l="Adresse" v={edit.adresse} on={(v) => setEdit({ ...edit, adresse: v })} /></div>
              <ChampCrm l="Code postal" v={edit.cp} on={(v) => setEdit({ ...edit, cp: v })} />
              <ChampCrm l="Ville" v={edit.ville} on={(v) => setEdit({ ...edit, ville: v })} />
              <div style={{ flexBasis: "100%" }}><Lbl>Notes</Lbl><textarea value={edit.notes || ""} onChange={(e) => setEdit({ ...edit, notes: e.target.value })} rows={2} style={{ ...inp(), marginTop: 4, resize: "vertical" }} /></div>
            </div>
            {String(edit.email || "").trim() ? (
              <div style={{ fontSize: 12.5, color: C.soft, marginTop: 8 }}>L&apos;email ({edit.email}) identifie le client, il n&apos;est pas modifiable.</div>
            ) : (
              <div style={{ background: "#faece5", border: `1px solid ${PF.warn}44`, borderRadius: 11, padding: "10px 12px", marginTop: 10, fontSize: 12, color: C.ink, lineHeight: 1.5 }}>
                <b style={{ color: PF.warn }}>Fiche sans email — enregistrement impossible.</b> Cette fiche vient d&apos;un contact laissé sans email : elle est identifiée par son téléphone. L&apos;enregistrement passe par l&apos;email, en saisir un ici créerait une <b>deuxième</b> fiche au lieu de corriger celle-ci. Le reste de l&apos;écran fonctionne normalement.
              </div>
            )}
            {saveErr && <div role="alert" style={{ marginTop: 10, fontSize: 12.5, fontWeight: 700, color: PF.warn }}>{saveErr}</div>}
            <button onClick={save} disabled={busy || !String(edit.email || "").trim()} className="ca-tap" style={{ width: "100%", marginTop: 14, background: (busy || !String(edit.email || "").trim()) ? C.line : C.ok, color: "#fff", border: "none", borderRadius: 13, padding: "14px", fontWeight: 700, fontSize: 15, cursor: (busy || !String(edit.email || "").trim()) ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Check size={18} /> {busy ? "…" : "Enregistrer"}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function ProMail({ clients }) {
  const [aud, setAud] = useState("optin");
  const [chan, setChan] = useState("email");
  const [obj, setObj] = useState("");
  const [msg, setMsg] = useState("");
  const [copied, setCopied] = useState(false);

  const filt = (c) => aud === "tous" ? true : aud === "optin" ? c.optin : aud === "acheteurs" ? (c.orders > 0) : (c.orders === 0);
  const recipients = clients.filter(filt);
  const withEmail = recipients.filter((c) => c.email);
  const withTel = recipients.filter((c) => c.tel);

  const templates = [
    ["Nouveauté", "Nouveauté au stand", "Bonjour {prenom},\nGrande nouvelle cette semaine au marché : … Au plaisir de vous y retrouver !\nComme Avant"],
    ["Offre", "Offre de la semaine", "Bonjour {prenom},\nCette semaine seulement : … Pensez à réserver. À très vite au marché !\nComme Avant"],
    ["Rappel marché", "On vous attend au marché", "Bonjour {prenom},\nNous sommes au marché ce week-end (samedi & dimanche). Vos confitures et gourmandises vous attendent !\nComme Avant"],
  ];

  const bccLink = `mailto:?bcc=${encodeURIComponent(withEmail.map((c) => c.email).join(","))}&subject=${encodeURIComponent(obj)}&body=${encodeURIComponent(msg)}`;
  const waLink = (c) => `https://wa.me/${(c.tel || "").replace(/\D/g, "").replace(/^0/, "33")}?text=${encodeURIComponent(msg.replace(/\{prenom\}/g, c.prenom || ""))}`;
  const copyMsg = () => { copyText(msg); setCopied(true); setTimeout(() => setCopied(false), 1600); };
  const exportList = () => downloadCSV(`diffusion-${aud}.csv`, ["Prénom", "Nom", "Téléphone", "Email", "Consentement"], recipients.map((c) => [c.prenom, c.nom, c.tel || "", c.email || "", c.optin ? "oui" : "non"]));

  const AUDS = [["optin", "Consentement"], ["tous", "Tous"], ["acheteurs", "Ont commandé"], ["prospects", "Prospects"]];
  const canEmail = withEmail.length && obj;
  return (
    <div className="ca-anim">
      <ProHead title="Publimail" sub="Offres & nouveautés — envoi groupé email / WhatsApp" />
      <div style={card()}>
        <MiniLabel>Destinataires</MiniLabel>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "6px 0 6px" }}>
          {AUDS.map(([k, l]) => (<button key={k} onClick={() => setAud(k)} className="ca-tap" style={{ border: `1.5px solid ${aud === k ? C.jam : C.line}`, background: aud === k ? "#7A2B330d" : C.cream, borderRadius: 10, padding: "8px 12px", fontWeight: 600, fontSize: 12.5, cursor: "pointer", color: C.ink }}>{l}</button>))}
        </div>
        <div style={{ fontSize: 12, color: C.soft, marginBottom: 14 }}>{recipients.length} contact{recipients.length > 1 ? "s" : ""} · {withEmail.length} email · {withTel.length} tél{aud !== "optin" && <span style={{ color: C.caramel }}> · pensez au consentement (RGPD)</span>}</div>

        <MiniLabel>Modèles</MiniLabel>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "6px 0 14px" }}>
          {templates.map(([t, subj, body]) => <button key={t} onClick={() => { setObj(subj); setMsg(body); }} className="ca-tap" style={{ border: `1px solid ${C.line}`, background: C.cream, borderRadius: 20, padding: "6px 12px", fontSize: 12, cursor: "pointer", color: C.ink }}>{t}</button>)}
        </div>

        <MiniLabel>Objet (email)</MiniLabel>
        <input value={obj} onChange={(e) => setObj(e.target.value)} placeholder="Les confitures de mûre sont arrivées" style={{ ...inp(), margin: "6px 0 12px" }} />
        <MiniLabel>Message</MiniLabel>
        <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={5} placeholder="Bonjour {prenom}, cette semaine au marché…" style={{ ...inp(), margin: "6px 0 6px", resize: "vertical", lineHeight: 1.5 }} />
        <div style={{ fontSize: 12.5, color: C.soft, marginBottom: 14 }}>Astuce : <b>{"{prenom}"}</b> est remplacé par le prénom du client dans les messages WhatsApp.</div>

        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          {[["email", "Email groupé", Mail], ["whatsapp", "WhatsApp", MessageCircle]].map(([k, l, Ic]) => (<button key={k} onClick={() => setChan(k)} className="ca-tap" style={{ flex: 1, border: `1.5px solid ${chan === k ? C.jam : C.line}`, background: chan === k ? "#7A2B330d" : C.cream, borderRadius: 10, padding: "10px", fontWeight: 600, fontSize: 12.5, cursor: "pointer", color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}><Ic size={15} /> {l}</button>))}
        </div>

        {chan === "email" ? (
          <a href={bccLink} className="ca-tap" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", background: canEmail ? C.jam : C.line, color: "#fff", borderRadius: 12, padding: "13px", fontWeight: 600, fontSize: 13.5, textDecoration: "none", pointerEvents: canEmail ? "auto" : "none", boxSizing: "border-box" }}><Mail size={16} /> Ouvrir l'email vers {withEmail.length} contact{withEmail.length > 1 ? "s" : ""}</a>
        ) : (
          <div>
            <button onClick={copyMsg} className="ca-tap" style={{ width: "100%", marginBottom: 10, border: `1.5px solid ${C.line}`, background: "transparent", color: C.jam, borderRadius: 12, padding: "11px", fontWeight: 600, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>{copied ? <><Check size={15} /> Message copié</> : <><Copy size={15} /> Copier le message</>}</button>
            <div style={{ fontSize: 12.5, color: C.soft, marginBottom: 8, lineHeight: 1.4 }}>WhatsApp n'autorise pas l'envoi en masse par lien : ouvrez chaque conversation (message pré-rempli) ou créez une <b>Liste de diffusion</b> dans WhatsApp et collez le message.</div>
            <div style={{ display: "grid", gap: 6, maxHeight: 220, overflowY: "auto" }}>
              {withTel.length === 0 ? <div style={{ fontSize: 13, color: C.soft }}>Aucun contact avec téléphone.</div> : withTel.map((c) => (
                <a key={c.email || c.tel} href={msg ? waLink(c) : undefined} target="_blank" rel="noreferrer" className="ca-tap" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, border: `1px solid ${C.line}`, background: C.cream, borderRadius: 10, padding: "9px 12px", textDecoration: "none", color: C.ink, pointerEvents: msg ? "auto" : "none", opacity: msg ? 1 : .5 }}>
                  <span style={{ minWidth: 0 }}><b style={{ fontSize: 13 }}>{c.prenom} {c.nom}</b><span style={{ display: "block", fontSize: 12.5, color: C.soft, fontVariantNumeric: "lining-nums tabular-nums" }}>{formatTel(c.tel)}</span></span>
                  <span style={{ display: "flex", alignItems: "center", gap: 5, color: "#1FA855", fontWeight: 600, fontSize: 12, flexShrink: 0 }}><MessageCircle size={14} /> Envoyer</span>
                </a>
              ))}
            </div>
          </div>
        )}

        <button onClick={exportList} disabled={!recipients.length} className="ca-tap" style={{ width: "100%", marginTop: 14, border: `1px solid ${C.line}`, background: "transparent", color: C.soft, borderRadius: 11, padding: "10px", fontWeight: 600, fontSize: 12.5, cursor: recipients.length ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}><Send size={14} /> Exporter la liste (CSV)</button>
      </div>
    </div>
  );
}
function ProPromos({ promos, setPromos }) {
  const [code, setCode] = useState(""); const [pct, setPct] = useState("");
  const addPromo = () => { if (!code || !pct) return; setPromos((l) => [{ code: code.toUpperCase(), pct: +pct, active: true }, ...l]); setCode(""); setPct(""); };
  return (
    <div className="ca-anim">
      <ProHead title="Codes promo" sub="Créez des réductions pour fidéliser" />
      <div className="pro-cols" style={{ ...card(), display: "grid", gridTemplateColumns: "2fr 1fr auto", gap: 10, alignItems: "end", background: C.paper }}>
        <div><MiniLabel>Code</MiniLabel><input value={code} onChange={(e) => setCode(e.target.value)} placeholder="MARCHE" style={inp()} /></div>
        <div><MiniLabel>Remise %</MiniLabel><input type="number" value={pct} onChange={(e) => setPct(e.target.value)} placeholder="10" style={inp()} /></div>
        <button onClick={addPromo} className="ca-tap" style={{ background: C.jam, color: "#fff", border: "none", borderRadius: 10, padding: "11px 14px", fontWeight: 600, cursor: "pointer", fontSize: 13 }}>Créer</button>
      </div>
      {promos.map((p) => (
        <div key={p.code} style={{ ...card(), display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 11 }}><Tag size={17} color={C.caramel} /><div><div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 16, color: C.jam }}>{p.code}</div><div style={{ fontSize: 12, color: C.soft }}>−{p.pct}% sur le panier</div></div></div>
          <span style={{ fontSize: 12, fontWeight: 600, color: C.ok, background: "#3F7A4B14", padding: "5px 11px", borderRadius: 8 }}>actif</span>
        </div>
      ))}
    </div>
  );
}
/* ---------------- Coffrets ----------------
   Un coffret est un PRODUIT du catalogue qui porte une composition (products.composition) :
   { items: [{ pid, qty }], emballage: [{ label, qty, cost }], visuel }.
   - cout = somme (prix d'achat des composants x qte) + emballages. Il n'est ecrit dans products.cost
     que si TOUS les prix d'achat sont connus : un cout amputé gonflerait la marge (cf. 5.4 ter).
   - le prix de vente est saisi, jamais recalcule ; coef = prix / cout.
   - stock : le coffret a son propre stock. « J'ai fabriqué N coffrets » = stock coffret + N et
     stock des composants - qte x N (RPC admin_assemble_coffret, mouvements relatifs et atomiques).
     Vendre un coffret ne bouge ensuite que SON stock (les composants sont deja sortis).
   - les composants crees pour les coffrets sont masques (active=false) : l'admin ne voit que les
     produits actifs, donc cet ecran charge TOUT le catalogue via admin_products. */
const COFFRET_VISUELS = {
  pissa: { sub: "kit niçois à faire soi-même", k: "TOUT POUR 6 PARTS" },
  apero: { sub: "confit, tapenade, anchoïade, crackers", k: "À PARTAGER" },
  gourmandise: { sub: "pain d'épices, orangettes, cake", k: "POUR LES FÊTES" },
  douceurs: { sub: "orangettes, caramels, caramel à tartiner", k: "À OFFRIR" },
};
const coffretNum = (x) => { const n = parseFloat(String(x == null ? "" : x).replace(",", ".")); return isNaN(n) ? 0 : n; };
const mapRowCoffret = (p) => ({ id: p.id, name: p.name, cat: p.cat, unit: p.unit || "", price: Number(p.price) || 0, cost: Number(p.cost) || 0, coef: Number(p.coef) || 0, stock: p.stock == null ? 0 : p.stock, active: p.active !== false, soon: !!p.soon, composition: p.composition || null });
// cout d'une composition : { total, manquants (noms), lignes }
function coutCoffret(compo, byId) {
  const lignes = []; const manquants = []; let total = 0;
  ((compo && compo.items) || []).forEach((it) => {
    const p = byId[it.pid]; const q = coffretNum(it.qty);
    const c = p ? p.cost : 0;
    if (!p || !(c > 0)) manquants.push(p ? p.name : it.pid);
    lignes.push({ pid: it.pid, name: p ? p.name : it.pid, unit: p ? p.unit : "", qty: q, cost: c, stock: p ? p.stock : 0, ligne: c * q });
    total += c * q;
  });
  ((compo && compo.emballage) || []).forEach((e) => { total += coffretNum(e.cost) * coffretNum(e.qty); });
  return { total, manquants, lignes };
}
// combien de coffrets peut-on encore fabriquer avec les stocks actuels, et qui limite
function assemblable(lignes) {
  let min = null; let lim = "";
  lignes.forEach((l) => { if (l.qty > 0) { const n = Math.floor(Math.max(0, l.stock) / l.qty); if (min == null || n < min) { min = n; lim = l.name; } } });
  return { n: min == null ? 0 : min, limite: lim };
}
function CoffretVisuel({ nom, visuel, compact }) {
  const v = COFFRET_VISUELS[visuel] || {};
  const court = String(nom || "").replace(/^coffret\s*/i, "").toUpperCase();
  return (
    <div style={{ background: "#F6EFDD", position: "relative", overflow: "hidden", minHeight: compact ? 140 : 200, fontFamily: SANS }}>
      <div style={{ background: "#123A52", borderBottom: "3px solid #F4B32C", color: "#F6EFDD", fontWeight: 600, fontSize: 9, letterSpacing: 2.4, textAlign: "center", padding: "7px 0 6px" }}>FAIT MAIN · VENCE</div>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: compact ? 20 : 26, color: "#123A52", textAlign: "center", marginTop: compact ? 10 : 16, lineHeight: 1 }}>LE COFFRET</div>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: compact ? 16 : 21, color: "#C65A35", textAlign: "center", marginTop: 3, lineHeight: 1.1, padding: "0 10px" }}>{court}</div>
      {v.sub && <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: compact ? 10 : 12, color: "#6D6252", textAlign: "center", marginTop: 9, padding: "0 10px" }}>{v.sub}</div>}
      {v.k && <div style={{ fontWeight: 600, fontSize: 9, letterSpacing: 2.2, color: "#C65A35", textAlign: "center", marginTop: 8 }}>{v.k}</div>}
      <div style={{ position: "absolute", left: 12, bottom: 8, fontWeight: 600, fontSize: 8, letterSpacing: 1.1, color: "#123A52" }}>VENCE · CÔTE D'AZUR</div>
    </div>
  );
}
// ligne d'un composant masqué : prix d'achat (modifie seulement ce champ) et reception de stock (relatif)
function CompoRow({ p, pass, onChanged }) {
  const [cost, setCost] = useState(p.cost > 0 ? String(p.cost).replace(".", ",") : "");
  const [recu, setRecu] = useState("");
  const [msg, setMsg] = useState(null);
  const saveCost = async () => {
    const c = coffretNum(cost);
    if (c === p.cost) return;
    const { error } = await supabase.rpc("admin_patch_product", { pass, p_id: p.id, p_patch: { cost: c } });
    if (error) { setMsg({ bad: true, t: "Non enregistré" }); return; }
    setMsg({ bad: false }); onChanged({ ...p, cost: c });
  };
  const recevoir = async () => {
    const d = Math.round(coffretNum(recu)); if (!d) return;
    const { data, error } = await supabase.rpc("admin_adjust_stock", { pass, p_id: p.id, p_delta: d });
    if (error) { setMsg({ bad: true, t: "Stock non modifié" }); return; }
    setRecu(""); setMsg({ bad: false }); onChanged({ ...p, stock: typeof data === "number" ? data : p.stock + d });
  };
  return (
    <div className="cof-c">
      <div className="nom"><b>{p.name}</b> <span style={{ color: C.soft }}>· {p.unit}</span></div>
      <label className="cof-cell"><span className="cof-lab">Achat HT</span><input value={cost} onChange={(e) => setCost(e.target.value)} onBlur={saveCost} placeholder="achat HT" inputMode="decimal" style={{ ...inp(), padding: "8px 10px", fontSize: 13 }} /></label>
      <div className="cof-cell"><span className="cof-lab">Stock</span><div className="cof-stk">{p.stock}</div></div>
      <div className="cof-cell"><span className="cof-lab">Réception</span>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <input value={recu} onChange={(e) => setRecu(e.target.value)} placeholder="+ reçu" inputMode="numeric" style={{ ...inp(), padding: "8px 10px", fontSize: 13, minWidth: 0 }} />
          <button onClick={recevoir} className="ca-tap" style={{ border: "none", background: C.jam, color: "#fff", borderRadius: 9, padding: "0 12px", height: 35, fontWeight: 700, cursor: "pointer", fontSize: 12.5, flexShrink: 0 }}>OK</button>
          {msg && <span style={{ fontSize: 12, fontWeight: 600, color: msg.bad ? "#a6482a" : C.ok, flexShrink: 0 }}>{msg.bad ? <><Warn size={12} /> {msg.t}</> : <Ok size={13} />}</span>}
        </div>
      </div>
    </div>
  );
}
function CoffretAssembler({ coffret, lignes, pass, onClose, onDone }) {
  const [n, setN] = useState("1"); const [deduct, setDeduct] = useState(true); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const q = Math.round(coffretNum(n));
  const valider = async () => {
    if (!q || busy) return;
    setBusy(true); setErr("");
    const { data, error } = await supabase.rpc("admin_assemble_coffret", { pass, p_id: coffret.id, p_n: q, p_deduct: deduct });
    setBusy(false);
    if (error || !data) { setErr("Non enregistré — vérifiez la connexion. Rien n'a été modifié."); return; }
    onDone(data);
  };
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "#16140fa8", zIndex: 200, display: "grid", placeItems: "center", padding: 14 }}>
      <div onClick={(e) => e.stopPropagation()} className="ca-anim" style={{ background: "#fff", borderRadius: 16, padding: 20, width: "min(640px,100%)", maxHeight: "92vh", overflow: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 21, color: C.jam }}>{coffret.name}</div>
          <button onClick={onClose} aria-label="Fermer" style={{ border: "none", background: "transparent", cursor: "pointer" }}><X size={20} /></button>
        </div>
        <div style={{ margin: "10px 0", fontSize: 14 }}>J'ai fabriqué <input value={n} onChange={(e) => setN(e.target.value)} inputMode="numeric" style={{ ...inp(), width: 80, display: "inline-block", margin: "0 6px" }} /> coffret(s) <span style={{ color: C.soft, fontSize: 12 }}>(un nombre négatif défait une fabrication)</span></div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead><tr style={{ textAlign: "left", color: C.soft, fontSize: 13.5, letterSpacing: ".08em", textTransform: "uppercase" }}><th style={{ padding: "6px 4px" }}>Stock concerné</th><th style={{ textAlign: "right" }}>Avant</th><th style={{ textAlign: "right" }}>Mouvement</th><th style={{ textAlign: "right" }}>Après</th></tr></thead>
          <tbody>
            <tr style={{ borderTop: `1px solid ${C.line}` }}><td style={{ padding: "7px 4px" }}><b>{coffret.name}</b></td><td style={{ textAlign: "right" }}>{coffret.stock}</td><td style={{ textAlign: "right", color: C.ok, fontWeight: 700 }}>{q >= 0 ? "+" : ""}{q}</td><td style={{ textAlign: "right", fontWeight: 700 }}>{coffret.stock + q}</td></tr>
            {deduct && lignes.map((l) => { const apres = l.stock - Math.round(l.qty * q); return (
              <tr key={l.pid} style={{ borderTop: `1px solid ${C.line}` }}><td style={{ padding: "7px 4px" }}>{l.name} <span style={{ color: C.soft }}>· {l.unit}</span></td><td style={{ textAlign: "right" }}>{l.stock}</td><td style={{ textAlign: "right", color: "#a6482a", fontWeight: 700 }}>{q > 0 ? "−" : "+"}{Math.abs(Math.round(l.qty * q))}</td><td style={{ textAlign: "right", fontWeight: 700, color: apres < 0 ? "#a6482a" : C.ink }}>{apres}{apres < 0 && <span style={{ fontSize: 12 }}> <Warn size={11} /> négatif</span>}</td></tr>
            ); })}
          </tbody>
        </table>
        {deduct && lignes.some((l) => l.stock - Math.round(l.qty * q) < 0) && q > 0 && <div style={{ background: "#fff4cf", border: "1px solid #F4B32C", borderRadius: 10, padding: "8px 12px", fontSize: 12.5, marginTop: 10 }}>Un composant passerait en négatif : son stock n'est peut-être pas à jour. Tu peux valider quand même (le chiffre se corrigera à la prochaine réception).</div>}
        <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12.5, color: C.soft, margin: "12px 0" }}><input type="checkbox" checked={!deduct} onChange={(e) => setDeduct(!e.target.checked)} /> Ne pas déduire les composants (déjà sortis du stock)</label>
        {err && <div style={{ color: "#a6482a", fontWeight: 600, fontSize: 13, marginBottom: 8 }}><Warn /> {err}</div>}
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} className="ca-tap" style={{ background: "#fff", color: C.jam, border: `1.5px solid ${C.jam}`, borderRadius: 10, padding: "10px 16px", fontWeight: 600, cursor: "pointer" }}>Annuler</button>
          <button onClick={valider} disabled={!q || busy} className="ca-tap" style={{ background: C.jam, color: "#fff", border: "none", borderRadius: 10, padding: "10px 16px", fontWeight: 600, cursor: !q || busy ? "default" : "pointer", opacity: !q || busy ? .5 : 1 }}>{busy ? "Enregistrement…" : "Valider la fabrication"}</button>
        </div>
      </div>
    </div>
  );
}
// quantité avec − / + : un geste au pouce, sans clavier (le champ reste saisissable)
function Qte({ value, onChange }) {
  const n = coffretNum(value);
  const pas = (d) => onChange(String(Math.max(0, Math.round((n + d) * 100) / 100)).replace(".", ","));
  const b = { width: 30, height: 36, flexShrink: 0, border: "none", background: C.cream, color: C.jam, cursor: "pointer", display: "grid", placeItems: "center", padding: 0 };
  return (
    <div style={{ display: "flex", alignItems: "center", border: `1.5px solid ${C.jam}22`, borderRadius: 10, overflow: "hidden", background: "#fff", height: 38 }}>
      <button type="button" onClick={() => pas(-1)} aria-label="Moins" className="ca-tap" style={b}><Minus size={14} /></button>
      <input value={value} onChange={(e) => onChange(e.target.value)} inputMode="decimal" aria-label="Quantité" style={{ width: "100%", minWidth: 0, textAlign: "center", border: "none", fontWeight: 700, fontSize: 14, outline: "none", background: "transparent", color: C.ink, padding: 0 }} />
      <button type="button" onClick={() => pas(1)} aria-label="Plus" className="ca-tap" style={b}><Plus size={14} /></button>
    </div>
  );
}
function CoffretEditeur({ coffret, all, pass, onBack, onSaved, onAssembled, onAjoute, batches }) {
  const byId = useMemo(() => Object.fromEntries(all.map((p) => [p.id, p])), [all]);
  const [nom, setNom] = useState(coffret.name);
  const [items, setItems] = useState((coffret.composition.items || []).map((i) => ({ pid: i.pid, qty: String(i.qty).replace(".", ",") })));
  const [emb, setEmb] = useState((coffret.composition.emballage || []).map((e) => ({ label: e.label, qty: String(e.qty).replace(".", ","), cost: coffretNum(e.cost) > 0 ? (Math.round(coffretNum(e.cost) * 100) / 100).toFixed(2).replace(".", ",") : "" })));
  const [prix, setPrix] = useState(coffret.price > 0 ? String(coffret.price).replace(".", ",") : "");
  const [actif, setActif] = useState(coffret.active);
  const [msg, setMsg] = useState(null); const [busy, setBusy] = useState(false); const [asm, setAsm] = useState(false); const [costDraft, setCostDraft] = useState({});
  const [rech, setRech] = useState(""); const [filtreCat, setFiltreCat] = useState("Tous"); const [nvP, setNvP] = useState(null); // nvP : { nom, unit, achat, vente, busy, erreur }
  const [typeF, setTypeF] = useState("Tous"); const [catOuvert, setCatOuvert] = useState(true);
  useEffect(() => { if (typeof window !== "undefined" && window.innerWidth < 1000) setCatOuvert(false); }, []);
  const origines = useMemo(() => origineCouts(batches, all), [batches, all]);
  // Prix d'achat au kilo d'un produit fini : coût unitaire ÷ poids du conditionnement (jamais deviné si le poids n'est pas écrit).
  const prixKg = (p) => { const g = grammesUnite(p && p.unit, false); return p && g > 0 && p.cost > 0 ? p.cost / (g / 1000) : null; };
  const compo = { items: items.map((i) => ({ pid: i.pid, qty: coffretNum(i.qty) })), emballage: emb.map((e) => ({ label: e.label, qty: coffretNum(e.qty), cost: coffretNum(e.cost) })), visuel: (coffret.composition || {}).visuel };
  const { total, manquants, lignes } = coutCoffret(compo, byId);
  const pv = coffretNum(prix); const complet = manquants.length === 0 && compo.items.length > 0;
  const marge = complet && pv > 0 ? pv - total : null; const coef = complet && pv > 0 && total > 0 ? pv / total : null;
  const asb = assemblable(lignes);
  const snap = JSON.stringify([nom, compo, pv, actif]);
  const snapInit = useRef(snap);
  const [snapOk, setSnapOk] = useState(null);
  const dirty = snap !== (snapOk != null ? snapOk : snapInit.current);
  const parts = [...lignes.filter((l) => l.ligne > 0).map((l) => ({ label: l.name, v: l.ligne })), ...compo.emballage.filter((e) => e.cost * e.qty > 0).map((e) => ({ label: e.label || "Emballage", v: e.cost * e.qty }))];
  const conseils = total > 0 ? [2, 2.5, 3].map((m) => ({ m, v: Math.ceil(total * m) })) : [];
  const catalogue = all.filter((p) => !p.composition).sort((a, b) => a.name.localeCompare(b.name, "fr"));
  const setItem = (k, patch) => setItems((l) => l.map((x, i) => i === k ? { ...x, ...patch } : x));
  const setEmbl = (k, patch) => setEmb((l) => l.map((x, i) => i === k ? { ...x, ...patch } : x));
  const enregistrer = async () => {
    if (busy) return;
    if (actif && !(pv > 0)) { setMsg({ bad: true, t: "Pour rendre le coffret visible, saisis d'abord son prix de vente." }); return; }
    setBusy(true); setMsg(null);
    const patch = { name: nom, active: actif, price: pv };
    if (complet) { patch.cost = Math.round(total * 100) / 100; patch.coef = pv > 0 ? Math.round((pv / total) * 100) / 100 : 0; }
    const r1 = await supabase.rpc("admin_save_composition", { pass, p_id: coffret.id, p_composition: compo });
    const r2 = await supabase.rpc("admin_patch_product", { pass, p_id: coffret.id, p_patch: patch });
    setBusy(false);
    if (r1.error || r2.error) { setMsg({ bad: true, t: "Non enregistré — vérifiez la connexion" }); return; }
    setMsg(null); setSnapOk(snap);
    onSaved({ ...coffret, name: nom, active: actif, price: pv, cost: patch.cost != null ? patch.cost : coffret.cost, coef: patch.coef != null ? patch.coef : coffret.coef, composition: compo });
  };
  const saveCostPid = async (pid) => {
    const p = byId[pid]; const raw = costDraft[pid];
    if (!p || raw == null) return;
    setCostDraft((d) => { const n = { ...d }; delete n[pid]; return n; });
    const c = coffretNum(raw); if (c === p.cost) return;
    const { error } = await supabase.rpc("admin_patch_product", { pass, p_id: pid, p_patch: { cost: c } });
    if (error) { setMsg({ bad: true, t: "Prix d'achat non enregistré — vérifiez la connexion" }); return; }
    onSaved({ ...p, cost: c });
  };
  const ajouter = (pid) => setItems((l) => l.some((x) => x.pid === pid) ? l.map((x) => x.pid === pid ? { ...x, qty: String(coffretNum(x.qty) + 1).replace(".", ",") } : x) : [...l, { pid, qty: "1" }]);
  // Création à la volée d'un produit fini (masqué : on le rend visible depuis l'écran Produits) puis ajout au coffret.
  const creerProduit = async () => {
    const nomP = (nvP && nvP.nom || "").trim();
    if (!nomP || !supabase || !pass || nvP.busy) return;
    setNvP((n) => ({ ...n, busy: true, erreur: "" }));
    const id = nomP.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 24) + "-" + Date.now().toString(36).slice(-4);
    const cost = coffretNum(nvP.achat), price = coffretNum(nvP.vente);
    const { error } = await supabase.rpc("admin_save_product", { pass, p_id: id, p_name: nomP, p_cat: "Produits locaux", p_unit: (nvP.unit || "").trim(), p_price: price, p_cost: cost, p_coef: cost > 0 && price > 0 ? Math.round(price / cost * 100) / 100 : 0, p_stock: 0, p_illu: "", p_col: "", p_soon: false, p_active: false });
    if (error) { setNvP((n) => ({ ...n, busy: false, erreur: "Non créé — vérifiez la connexion." })); return; }
    if (onAjoute) onAjoute({ id, name: nomP, cat: "Produits locaux", unit: (nvP.unit || "").trim(), price, cost, coef: 0, stock: 0, active: false, soon: false, composition: null });
    setItems((l) => [...l, { pid: id, qty: "1" }]); setNvP(null);
  };
  const supprimerLigne = (k) => { if (window.confirm("Retirer cet article du coffret ?")) setItems((l) => l.filter((_, i) => i !== k)); };
  const typeDe = (c) => (origines[c.id] && origines[c.id].src === "fournee") ? "Fabriqués" : "Achetés";
  const nbType = (t) => catalogue.filter((c) => t === "Tous" || typeDe(c) === t).length;
  const catFiltre = catalogue.filter((c) => (typeF === "Tous" || typeDe(c) === typeF) && (filtreCat === "Tous" || c.cat === filtreCat) && (!rech.trim() || (c.name + " " + c.unit).toLowerCase().includes(rech.trim().toLowerCase())));
  const nomVal = { fontVariantNumeric: "lining-nums tabular-nums" };
  const catRef = useRef(null);
  const ouvrirCatalogue = () => { setCatOuvert(true); setTimeout(() => { if (catRef.current) catRef.current.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60); };
  const fmt2 = (x) => (Number(x) > 0 ? (Math.round(Number(x) * 100) / 100).toFixed(2).replace(".", ",") : "");
  const h2k = { fontSize: 13, letterSpacing: ".16em", textTransform: "uppercase", color: C.soft, fontWeight: 700 };
  const subtitre = actif ? "Visible en Caisse et en boutique" : pv > 0 ? "Masqué pour l'instant — cochez « Visible » puis validez le coffret" : "Masqué tant que le prix de vente n'est pas saisi";
  const manquantsTxt = manquants.map((m) => "+ " + (byId[m] ? byId[m].name : m)).join(" ");
  return (
    <div className="ca-anim cof2-page">
      <button onClick={onBack} style={backBtn()}><ChevronLeft size={15} /> Coffrets</button>
      <div className="cof2-head">
        <div className="cof2-vign"><PictoIng label="coffret" size={48} /></div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <input className="cof2-titre" aria-label="Nom du coffret" value={nom} onChange={(e) => setNom(e.target.value)} />
          <div className="cof2-sub">{subtitre}</div>
        </div>
      </div>
      <button type="button" onClick={ouvrirCatalogue} className="cof2-addtop ca-tap"><Plus size={18} /> Ajouter un produit</button>
      <div className="cof2-wrap">
        <div className="cof2-left">
          <div className="cof2-card" ref={catRef}>
            <button type="button" className="cof2-tog ca-tap" onClick={() => setCatOuvert((o) => !o)} aria-expanded={catOuvert}>
              <span style={h2k}>Produits finis <span style={{ textTransform: "none", letterSpacing: 0, fontWeight: 600 }}>du catalogue ({catalogue.length})</span></span>
              <ChevronDown size={18} color={C.soft} style={{ transform: catOuvert ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
            </button>
            <div className="cof2-h2t" aria-label="Produits finis du catalogue" style={h2k}>Produits finis <span style={{ textTransform: "none", letterSpacing: 0, fontWeight: 600 }}>du catalogue</span></div>
            <div className={"cof2-catbody" + (catOuvert ? "" : " ferme")}>
              <input value={rech} onChange={(e) => setRech(e.target.value)} placeholder="Rechercher un produit…" aria-label="Rechercher un produit" style={{ ...inp(), background: "#fff", fontWeight: 500, marginBottom: 10 }} />
              <div className="cof2-seg" role="tablist">
                {["Tous", "Fabriqués", "Achetés"].map((t) => (
                  <button key={t} role="tab" aria-selected={typeF === t} onClick={() => setTypeF(t)} className={"ca-tap" + (typeF === t ? " on" : "")}>{t} <span className="n">{nbType(t)}</span></button>
                ))}
              </div>
              <div style={{ display: "flex", gap: 6, overflowX: "auto", width: "100%", maxWidth: "100%", padding: "10px 0 6px" }}>
                {["Tous", ...Array.from(new Set(catalogue.map((c) => c.cat).filter(Boolean)))].map((c) => (
                  <button key={c} onClick={() => setFiltreCat(c)} className="ca-tap" style={{ flex: "none", border: `1px solid ${filtreCat === c ? C.jam : C.line}`, background: filtreCat === c ? C.jam : "#fff", color: filtreCat === c ? "#fff" : C.ink, borderRadius: 999, padding: "5px 11px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>{c}</button>
                ))}
              </div>
              <div className="cof2-list">
                {catFiltre.length === 0 && <div style={{ color: C.soft, fontSize: 13, padding: "12px 4px" }}>Aucun produit ne correspond{typeF === "Fabriqués" ? " (aucun coût n'est encore descendu d'une fournée validée)" : ""}.</div>}
                {catFiltre.map((c) => { const kg = prixKg(c); const dans = items.some((x) => x.pid === c.id); return (
                  <div key={c.id} className={"cof2-prod" + (dans ? " dans" : "")}>
                    <div className="cof2-pic">{illuIngKey(c.name) ? <PictoIng label={c.name} size={52} /> : <Illu k={illuDe(c)} col={couleurDe(c)} s={52} />}</div>
                    <div className="cof2-pt">
                      <div className="cof2-pn">{c.name}</div>
                      <div className="cof2-ps">{c.unit}{c.active ? "" : " · masqué"}</div>
                      <div style={nomVal}>achat {c.cost > 0 ? <><b>{eur2(c.cost)}</b>{kg != null && <> · <b>{eur2(kg)}/kg</b></>}</> : <><b>manquant</b> · <b>—</b></>}</div>
                      <div style={nomVal}>vente <b>{c.price > 0 ? eur2(c.price) : "—"}</b></div>
                    </div>
                    <button onClick={() => ajouter(c.id)} aria-label={"Ajouter " + c.name} className="cof2-plus ca-tap"><Plus size={20} /></button>
                  </div>
                ); })}
              </div>
              <div style={{ fontSize: 12.5, color: C.soft, marginTop: 8 }}>masqué = pas visible en Caisse ni en boutique</div>
              {nvP ? (
                <form onSubmit={(e) => { e.preventDefault(); creerProduit(); }} style={{ background: C.cream, borderRadius: 12, padding: 12, marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-end" }}>
                  <div style={{ flex: "2 1 140px", minWidth: 0 }}><Lbl>Nom</Lbl><input autoFocus value={nvP.nom} onChange={(e) => setNvP({ ...nvP, nom: e.target.value })} placeholder="ex. Tapenade" style={inp()} /></div>
                  <div style={{ flex: "1 1 120px", minWidth: 0 }}><Lbl>Conditionnement</Lbl><input value={nvP.unit} onChange={(e) => setNvP({ ...nvP, unit: e.target.value })} placeholder="pot 100 g" style={inp()} /></div>
                  <div style={{ flex: "1 1 90px", minWidth: 0 }}><Lbl>Achat / unité</Lbl><input value={nvP.achat} onChange={(e) => setNvP({ ...nvP, achat: e.target.value })} inputMode="decimal" placeholder="3,49" style={inp()} /></div>
                  <div style={{ flex: "1 1 90px", minWidth: 0 }}><Lbl>Vente</Lbl><input value={nvP.vente} onChange={(e) => setNvP({ ...nvP, vente: e.target.value })} inputMode="decimal" placeholder="facultatif" style={inp()} /></div>
                  <button type="submit" disabled={!nvP.nom.trim() || nvP.busy} className="ca-tap" style={{ background: C.jam, color: "#fff", border: "none", borderRadius: 10, padding: "11px 16px", fontWeight: 700, cursor: "pointer", opacity: !nvP.nom.trim() || nvP.busy ? .5 : 1 }}>{nvP.busy ? "Création…" : "Créer et ajouter"}</button>
                  <button type="button" onClick={() => setNvP(null)} className="ca-tap" style={{ background: "transparent", border: `1px solid ${C.line}`, borderRadius: 10, padding: "10px 12px", fontWeight: 600, color: C.soft, cursor: "pointer" }}>Annuler</button>
                  {nvP.erreur && <div style={{ width: "100%", color: "#a6482a", fontWeight: 600, fontSize: 13 }}><Warn size={13} /> {nvP.erreur}</div>}
                </form>
              ) : (
                <button onClick={() => setNvP({ nom: "", unit: "", achat: "", vente: "", busy: false, erreur: "" })} className="cof2-nouv ca-tap"><Plus size={16} /> Nouveau produit</button>
              )}
            </div>
          </div>
        </div>
        <div className="cof2-col">
          <div className="cof2-card cof2" style={{ padding: "16px 18px" }}>
            <div className="cof2-h"><div title="Composition">Dans le coffret</div><div className="r u">Achat/u.</div><div className="r kg">Achat/kg</div><div className="c">Qté</div><div className="r">Coût</div><div /></div>
            {items.length === 0 && <div style={{ color: C.soft, fontSize: 13, padding: "14px 0" }}>Aucun article : touchez le bouton + d'un produit fini du catalogue.</div>}
            {items.map((it, k) => { const p = byId[it.pid]; const l = lignes[k]; const kg = prixKg(p); const brouillon = costDraft[it.pid]; const vide = brouillon != null ? !String(brouillon).trim() : !(p && p.cost > 0); return (
              <div className="cof2-r" key={k}>
                <div className="cof2-art">
                  <span className="cof2-ap">{p ? (illuIngKey(p.name) ? <PictoIng label={p.name} size={34} /> : <Illu k={illuDe(p)} col={couleurDe(p)} s={34} />) : null}</span>
                  <span className="cof2-an">
                    <span style={{ position: "relative", display: "block" }}>
                      <span className="cof2-nm">{p ? p.name : it.pid}</span>
                      <select aria-label="Changer d'article" title="Changer d'article" value={it.pid} onChange={(e) => setItem(k, { pid: e.target.value })} className="cof2-sel">
                        {!catalogue.some((c) => c.id === it.pid) && <option value={it.pid}>{it.pid}</option>}
                        {catalogue.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.unit}{c.active ? "" : " (masqué)"}</option>)}
                      </select>
                    </span>
                    <span className="cof2-as" style={nomVal}>{p ? p.unit : ""} · Stock {p ? p.stock : "?"}</span>
                  </span>
                </div>
                <div className="cof2-nums">
                  <label className="cof2-u"><span className="cof2-lab">Achat/u.</span><span className="cof2-uf">
                    <input className={"cof2-in" + (vide ? " vide" : "")} value={brouillon != null ? brouillon : (p && p.cost > 0 ? fmt2(p.cost) : "")} onChange={(e) => setCostDraft((d) => ({ ...d, [it.pid]: e.target.value }))} onBlur={() => saveCostPid(it.pid)} placeholder="à saisir" inputMode="decimal" title={vide ? "achat à saisir : prix d'achat à renseigner" : "Prix d'achat à l'unité"} aria-label={"Achat à l'unité de " + (p ? p.name : it.pid)} />{!vide && <span className="cof2-eur">€</span>}</span>
                  </label>
                  <div className="cof2-kg"><span className="cof2-lab">Achat/kg</span><span className="cof2-v" style={{ color: kg != null ? C.ink : "#C9C0AE" }}>{kg != null ? eur2(kg) + "/kg" : "—"}</span></div>
                  <div className="cof2-cout"><span className="cof2-lab">Coût</span><span className="cof2-v" style={{ fontWeight: 700, color: l && l.cost > 0 ? C.ink : "#C9C0AE" }}>{l && l.cost > 0 ? eur2(l.ligne) : "—"}</span></div>
                </div>
                <div className="cof2-qte"><Qte value={it.qty} onChange={(v) => setItem(k, { qty: v })} /></div>
                <div className="cof2-del"><Sq onClick={() => supprimerLigne(k)}><Trash2 size={15} color={C.soft} /></Sq></div>
              </div>
            ); })}
            <button onClick={() => setItems((l) => [...l, { pid: catalogue[0] ? catalogue[0].id : "", qty: "1" }])} className="ca-tap cof2-ajout">+ Ajouter un article du catalogue</button>
            <div className="cof2-sep">Emballage et impressions</div>
            {emb.map((e, k) => (
              <div className="cof2-r" key={"e" + k}>
                <div className="cof2-art">
                  <span className="cof2-ap"><PictoEmb label={e.label} size={34} /></span>
                  <span className="cof2-an">
                    <textarea rows={1} ref={(el) => { if (el) { el.style.height = "auto"; el.style.height = el.scrollHeight + "px"; } }} value={e.label} onChange={(ev) => setEmbl(k, { label: ev.target.value.replace(/\n/g, " ") })} onKeyDown={(ev) => { if (ev.key === "Enter") ev.preventDefault(); }} placeholder="Boîte, fascicule…" aria-label="Libellé" title={e.label || "Libellé de l'emballage"} className="cof2-in lib" />
                    <span className="cof2-as">emballage</span>
                  </span>
                </div>
                <div className="cof2-nums">
                  <label className="cof2-u"><span className="cof2-lab">Achat/u.</span><span className="cof2-uf"><input className={"cof2-in" + (coffretNum(e.cost) > 0 ? "" : " vide")} value={e.cost} onChange={(ev) => setEmbl(k, { cost: ev.target.value })} onBlur={(ev) => { const n = coffretNum(ev.target.value); if (n > 0) setEmbl(k, { cost: fmt2(n) }); }} inputMode="decimal" placeholder="à saisir" aria-label="Achat à l'unité de l'emballage" />{coffretNum(e.cost) > 0 && <span className="cof2-eur">€</span>}</span></label>
                  <div className="cof2-kg"><span className="cof2-lab">Achat/kg</span><span className="cof2-v" style={{ color: "#C9C0AE" }}>—</span></div>
                  <div className="cof2-cout"><span className="cof2-lab">Coût</span><span className="cof2-v" style={{ fontWeight: 700, color: coffretNum(e.cost) > 0 ? C.ink : "#C9C0AE" }}>{coffretNum(e.cost) > 0 ? eur2(coffretNum(e.cost) * coffretNum(e.qty)) : "—"}</span></div>
                </div>
                <div className="cof2-qte"><Qte value={e.qty} onChange={(v) => setEmbl(k, { qty: v })} /></div>
                <div className="cof2-del"><Sq onClick={() => { if (window.confirm("Retirer cette ligne ?")) setEmb((l) => l.filter((_, i) => i !== k)); }}><Trash2 size={15} color={C.soft} /></Sq></div>
              </div>
            ))}
            <button onClick={() => setEmb((l) => [...l, { label: "", qty: "1", cost: "" }])} className="ca-tap cof2-ajout">+ Ajouter une ligne</button>
            {!complet && <div className="cof2-alerte">{compo.items.length === 0 ? "Ajoute au moins un article." : `Coût incomplet : il manque le prix d'achat de ${manquants.join(", ")}. Tant qu'il manque, la marge n'est pas affichée et le coût n'est pas enregistré sur le produit.`}</div>}
          </div>
          <div className="cof2-tiles">
            <div className="cof2-tile noir">
              <div className="cof2-tl">{complet ? "Coût de revient" : "Coût connu"}</div>
              <div className="cof2-tv" style={nomVal}>{total > 0 ? eur2(total) : "—"}</div>
              {!complet && manquants.length > 0 && <div className="cof2-td">{manquantsTxt}</div>}
              {complet && <div className="cof2-td">tous les prix d'achat sont connus</div>}
            </div>
            <div className="cof2-tile">
              <div className="cof2-tl">Prix de vente</div>
              <input className="cof2-prix" value={prix} onChange={(e) => setPrix(e.target.value)} placeholder="à saisir" inputMode="decimal" aria-label="Prix de vente" style={nomVal} />
              {marge != null ? (
                <div style={{ marginTop: 12 }}>
                  <div className="cof2-td" style={{ color: C.ink, display: "flex", justifyContent: "space-between", gap: 8, marginTop: 0, ...nomVal }}><span title="Marge sur le prix de vente">Marge <b>{eur2(marge)}</b> · coef <b>{coef != null ? coef.toFixed(2).replace(".", ",") : "—"}</b></span><span style={{ color: marge > 0 ? C.ok : "#a6482a", fontWeight: 700 }}>{Math.round(marge / pv * 100)} %</span></div>
                  <div style={{ height: 7, borderRadius: 5, background: C.cream, overflow: "hidden", marginTop: 5 }}><div style={{ height: "100%", width: Math.max(0, Math.min(100, marge / pv * 100)) + "%", background: marge > 0 ? C.ok : "#a6482a" }} /></div>
                </div>
              ) : <div className="cof2-td" style={{ marginTop: 10 }}>{pv > 0 ? "Marge et coef : affichés quand tous les prix d'achat sont connus." : "Saisi par vous, jamais recalculé."}</div>}
            </div>
            <div className="cof2-tile">
              <div className="cof2-tl" title="Repères de prix (un geste)">Conseils (coef)</div>
              {conseils.length > 0 ? (
                <div style={{ display: "grid", gap: 2 }}>
                  {conseils.map((c) => <button key={c.m} onClick={() => setPrix(String(c.v))} className="cof2-cons ca-tap" aria-label={"Fixer le prix à " + eur2(c.v)}><span>coef <b>{String(c.m).replace(".", ",")}</b></span><span className="v" style={nomVal}>{c.v} €</span></button>)}
                  {!complet && <div className="cof2-td" style={{ marginTop: 2 }}>sur le coût connu seulement</div>}
                </div>
              ) : <div className="cof2-td">Disponibles dès qu'un prix d'achat est connu.</div>}
            </div>
          </div>
          <div className="cof2-actions">
            <button onClick={enregistrer} disabled={busy || !dirty} className="ca-tap cof2-b1" style={{ background: C.jam, color: "#fff", cursor: dirty ? "pointer" : "default", opacity: busy ? .6 : dirty ? 1 : .45 }}>{busy ? "Enregistrement…" : "Valider le coffret"}</button>
            <button onClick={() => setAsm(true)} className="ca-tap cof2-b2">J'ai fabriqué des coffrets</button>
            {!dirty && !busy && <span style={{ fontSize: 12.5, color: C.ok, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}><Ok size={14} /> enregistré</span>}
            <div className="cof2-leg">Fabriquer retire les composants du stock et ajoute les coffrets.</div>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 12, flexWrap: "wrap" }}>
            <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}><input type="checkbox" checked={actif} onChange={(e) => setActif(e.target.checked)} /> Visible en Caisse et en boutique</label>
            {msg && <span style={{ fontSize: 13, fontWeight: 600, color: msg.bad ? "#a6482a" : C.ok }}>{msg.bad ? <Warn /> : <Ok />} {msg.t}</span>}
          </div>
          <div className="cof2-extras">
            <div className="cof2-card" style={{ padding: 0, overflow: "hidden", marginBottom: 0 }}><CoffretVisuel nom={nom} visuel={(coffret.composition || {}).visuel} compact /></div>
            <div className="cof2-card" style={{ marginBottom: 0 }}>
              <div style={h2}>Stock</div>
              <div style={{ fontSize: 28, fontWeight: 700, ...nomVal }}>{coffret.stock} <span style={{ fontSize: 13, color: C.soft, fontWeight: 600 }}>coffret(s)</span></div>
              <div style={{ fontSize: 12.5, color: C.soft, marginTop: 4 }}>Fabricables maintenant : <b style={{ color: C.ink }}>{asb.n}</b>{asb.limite && asb.n === 0 && <> · limité par <b>{asb.limite}</b></>}</div>
              <div style={{ fontSize: 12.5, color: C.soft, marginTop: 8 }}>Même geste à la main ou dans le logiciel : le stock des composants baisse, celui du coffret monte. Une vente ne baisse ensuite que le stock du coffret.</div>
            </div>
          </div>
          {total > 0 && (
            <div className="cof2-card" style={{ marginTop: 12 }}>
              <div style={h2}>Répartition du coût</div>
              <div style={{ display: "flex", height: 14, borderRadius: 8, overflow: "hidden", background: C.cream }}>
                {parts.map((p, i) => <div key={i} title={p.label} style={{ width: (p.v / total * 100) + "%", background: [C.jam, C.caramel, PF.navy, PF.good, PF.ochre, C.soft][i % 6] }} />)}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px", marginTop: 10, fontSize: 12.5 }}>
                {parts.map((p, i) => <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><i style={{ width: 9, height: 9, borderRadius: 3, background: [C.jam, C.caramel, PF.navy, PF.good, PF.ochre, C.soft][i % 6], display: "inline-block" }} /> {p.label} <b>{eur2(p.v)}</b> <span style={{ color: C.soft }}>{Math.round(p.v / total * 100)} %</span></span>)}
              </div>
            </div>
          )}
        </div>
      </div>
      {asm && <CoffretAssembler coffret={coffret} lignes={lignes} pass={pass} onClose={() => setAsm(false)} onDone={(res) => { setAsm(false); onAssembled(res); }} />}
    </div>
  );
}
function ProCoffrets({ pass, products, setProducts, batches }) {
  const [all, setAll] = useState(null); const [err, setErr] = useState(""); const [sel, setSel] = useState(null); const [asmFor, setAsmFor] = useState(null);
  const [nouveau, setNouveau] = useState(null); // null = fermé, sinon { nom, busy, erreur }
  // Création : un coffret est un produit masqué (catégorie « Coffrets », prix 0) + une composition vide.
  // On ne le rend visible qu'une fois le prix saisi (case « Visible » de l'éditeur).
  const creer = async () => {
    const nom = (nouveau && nouveau.nom || "").trim();
    if (!nom || !supabase || !pass || nouveau.busy) return;
    setNouveau((n) => ({ ...n, busy: true, erreur: "" }));
    const id = "coffret-" + nom.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 28) + "-" + Date.now().toString(36).slice(-4);
    const r1 = await supabase.rpc("admin_save_product", { pass, p_id: id, p_name: nom, p_cat: "Coffrets", p_unit: "coffret", p_price: 0, p_cost: 0, p_coef: 0, p_stock: 0, p_illu: "", p_col: "", p_soon: false, p_active: false });
    const r2 = r1.error ? null : await supabase.rpc("admin_save_composition", { pass, p_id: id, p_composition: { items: [], emballage: [], visuel: "" } });
    if (r1.error || (r2 && r2.error)) { setNouveau((n) => ({ ...n, busy: false, erreur: "Non créé — vérifiez la connexion." })); return; }
    await charger(); setNouveau(null); setSel(id);
  };
  const charger = async () => {
    if (!supabase || !pass) return;
    const { data, error } = await supabase.rpc("admin_products", { pass });
    if (error || !Array.isArray(data)) { setErr("Impossible de charger le catalogue — vérifiez la connexion."); return; }
    setErr(""); setAll(data.map(mapRowCoffret));
  };
  useEffect(() => { charger(); }, [pass]);
  if (err) return <div style={{ ...card(), color: "#a6482a", fontWeight: 600 }}><Warn /> {err} <button onClick={charger} style={{ marginLeft: 8 }}>Réessayer</button></div>;
  if (!all) return <div style={{ color: C.soft, padding: 20 }}>Chargement des coffrets…</div>;
  const byId = Object.fromEntries(all.map((p) => [p.id, p]));
  const coffrets = all.filter((p) => p.composition);
  const composants = all.filter((p) => !p.composition && !p.active);
  const maj = (p) => setAll((l) => l.map((x) => x.id === p.id ? p : x));
  // met a jour le stock affiche, ici ET dans le catalogue global (Caisse), sans tout recharger
  const appliquerStocks = (res) => {
    setAll((l) => l.map((x) => res[x.id] != null ? { ...x, stock: res[x.id] } : x));
    if (setProducts) setProducts((l) => l.map((x) => res[x.id] != null ? { ...x, stock: res[x.id] } : x));
  };
  const cible = sel && coffrets.find((c) => c.id === sel);
  if (cible) return <CoffretEditeur key={cible.id} coffret={cible} all={all} pass={pass} onBack={() => setSel(null)} onSaved={maj} onAssembled={appliquerStocks} onAjoute={(p) => setAll((l) => [...l, p])} batches={batches} />;
  return (
    <div className="ca-anim">
      <ProHead title="Coffrets" sub="Prix d'achat, prix de vente et stock calculés depuis le catalogue" />
      <div style={{ marginBottom: 14 }}>
        {!nouveau ? (
          <button onClick={() => setNouveau({ nom: "", busy: false, erreur: "" })} className="ca-tap" style={{ background: C.jam, color: "#fff", border: "none", borderRadius: 12, padding: "12px 18px", fontWeight: 700, fontSize: 15, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8 }}><Plus size={18} /> Nouveau coffret</button>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); creer(); }} style={{ ...card(), display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <input autoFocus value={nouveau.nom} onChange={(e) => setNouveau({ ...nouveau, nom: e.target.value })} placeholder="Nom du coffret (ex. Coffret Noël)" style={{ flex: "1 1 240px", minWidth: 0, fontSize: 16, minHeight: 44, borderRadius: 10, border: `1px solid ${C.line}`, padding: "0 12px", fontWeight: 600 }} />
            <button type="submit" disabled={!nouveau.nom.trim() || nouveau.busy} className="ca-tap" style={{ background: C.jam, color: "#fff", border: "none", borderRadius: 10, padding: "11px 18px", fontWeight: 700, fontSize: 15, opacity: !nouveau.nom.trim() || nouveau.busy ? .5 : 1, cursor: "pointer" }}>{nouveau.busy ? "Création…" : "Créer et composer"}</button>
            <button type="button" onClick={() => setNouveau(null)} className="ca-tap" style={{ background: "transparent", border: `1px solid ${C.line}`, borderRadius: 10, padding: "11px 14px", fontWeight: 600, color: C.soft, cursor: "pointer" }}>Annuler</button>
            {nouveau.erreur && <div style={{ width: "100%", color: "#a6482a", fontWeight: 600, fontSize: 13 }}><Warn size={13} /> {nouveau.erreur}</div>}
          </form>
        )}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(270px,1fr))", gap: 14 }}>
        {coffrets.map((c) => { const { total, manquants, lignes } = coutCoffret(c.composition, byId); const a = assemblable(lignes); return (
          <div key={c.id} onClick={() => setSel(c.id)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter") setSel(c.id); }} className="ca-tap" style={{ background: C.paper, border: `1px solid ${C.line}`, borderRadius: 14, overflow: "hidden", cursor: "pointer" }}>
            <CoffretVisuel nom={c.name} visuel={c.composition.visuel} compact />
            <div style={{ padding: "10px 14px 14px" }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{c.name} {!c.active && <span style={{ fontSize: 12, color: C.soft, fontWeight: 600 }}>· masqué</span>}</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 8, marginTop: 10 }}>
                {[["Coût", eur2(total)], ["Vente", c.price > 0 ? eur2(c.price) : "à saisir"], ["Stock", String(c.stock)]].map(([k, v]) => (
                  <div key={k} style={{ background: C.cream, borderRadius: 10, padding: "7px 10px" }}>
                    <div style={{ fontSize: 13, letterSpacing: ".08em", textTransform: "uppercase", color: C.soft, fontWeight: 600 }}>{k}</div>
                    <div style={{ fontWeight: 700, fontSize: 14, fontVariantNumeric: "lining-nums tabular-nums", whiteSpace: "nowrap" }}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 12, marginTop: 8, minHeight: 18, color: manquants.length ? "#a6482a" : C.soft, fontWeight: manquants.length ? 600 : 400 }}>{manquants.length > 0 ? <><Warn size={12} /> {manquants.length} prix d'achat à renseigner</> : `Fabricables : ${a.n}`}</div>
              <button onClick={(e) => { e.stopPropagation(); setAsmFor(c.id); }} className="ca-tap" style={{ marginTop: 10, background: C.board, color: "#fff", border: "none", borderRadius: 10, padding: "9px 16px", fontWeight: 600, cursor: "pointer", fontSize: 13, display: "inline-flex", alignItems: "center", gap: 7 }}><Package size={14} /> J'ai fabriqué</button>
            </div>
          </div>
        ); })}
      </div>
      {asmFor && (() => { const c = coffrets.find((x) => x.id === asmFor); return c ? <CoffretAssembler coffret={c} lignes={coutCoffret(c.composition, byId).lignes} pass={pass} onClose={() => setAsmFor(null)} onDone={(res) => { setAsmFor(null); appliquerStocks(res); }} /> : null; })()}
      {composants.length > 0 && (
        <div style={{ ...card(), marginTop: 16 }}>
          <div style={h2}>Composants ajoutés pour les coffrets (masqués du catalogue)</div>
          <div style={{ fontSize: 12.5, color: C.soft, marginBottom: 6 }}>Renseigne le prix d'achat HT et saisis ce que tu reçois : le stock s'ajoute (il ne s'écrase jamais).</div>
          <div className="cof-c cof-h2" style={{ borderTop: "none", fontSize: 13.5, letterSpacing: ".08em", textTransform: "uppercase", color: C.soft, fontWeight: 600, padding: "0 0 6px" }}><div>Article</div><div>Achat HT</div><div style={{ textAlign: "right" }}>Stock</div><div>Réception</div></div>
          {composants.map((p) => <CompoRow key={p.id} p={p} pass={pass} onChanged={maj} />)}
        </div>
      )}
    </div>
  );
}
function ProSettings({ paymentEnabled, setPaymentEnabled, pass }) {
  const [pm, setPm] = useState({ wero: true, cb: true, especes: true, cheque: false, virement: false });
  const [bk, setBk] = useState({ busy: false, msg: "" });
  const [imp, setImp] = useState({ busy: false, msg: "" });
  const fileRef = useRef(null);
  const onImportFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file || !supabase || !pass || imp.busy) return;
    setImp({ busy: true, msg: "Lecture du fichier…" });
    try {
      const XLSX = await import("xlsx");
      const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
      const ws = wb.Sheets["Produits"];
      if (!ws) { setImp({ busy: false, msg: "Onglet « Produits » introuvable dans ce fichier." }); return; }
      const rows = XLSX.utils.sheet_to_json(ws, { defval: "" });
      const num = (v) => { if (v === "" || v == null) return 0; const n = parseFloat(String(v).replace(",", ".").replace(/[^0-9.\-]/g, "")); return isNaN(n) ? 0 : n; };
      const slug = (s) => ((s || "prod").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 24) || "prod");
      // Les en-tetes etaient lus au caractere pres. Numbers et Excel remplacent l'apostrophe
      // droite par une courbe des qu'on edite : « Prix d'achat (€) » devenait introuvable,
      // num(undefined) valait 0, et l'import ecrasait le prix d'achat de TOUS les produits
      // par zero — sous un message « Import termine ». On compare desormais les noms reduits.
      const normCol = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "");
      const colonnes = {};
      rows.forEach((r) => Object.keys(r).forEach((k) => { colonnes[normCol(k)] = k; }));
      const cel = (row, ...alias) => { for (const a of alias) { const k = colonnes[normCol(a)]; if (k !== undefined && row[k] !== undefined) return row[k]; } return undefined; };
      const aColonne = (...alias) => alias.some((a) => colonnes[normCol(a)] !== undefined);
      // Plutot qu'ecrire zero partout, on refuse l'import : une colonne absente n'est pas
      // une valeur a zero, c'est un fichier qui ne correspond pas.
      const manquantes = [["Prix d'achat (€)", "Prix d'achat"], ["Prix de vente (€)", "Prix de vente"], ["Stock"]]
        .filter((al) => !aColonne(...al)).map((al) => al[0]);
      if (manquantes.length) {
        setImp({ busy: false, msg: `Import annulé : colonne(s) introuvable(s) — ${manquantes.join(", ")}. Aucun produit modifié. Repartez de l'export de l'app sans renommer les en-têtes.` });
        return;
      }
      let ok = 0, skip = 0;
      for (const row of rows) {
        const name = String(cel(row, "Produit") || "").trim();
        if (!name) { skip++; continue; }
        let id = String(cel(row, "ID (ne pas modifier)", "ID") || "").trim();
        if (!id) id = slug(name) + "-" + Date.now().toString(36).slice(-4) + Math.floor(Math.random() * 100);
        const actifRaw = String(cel(row, "Actif (oui/non)", "Actif") ?? "oui").trim().toLowerCase();
        const active = !(actifRaw === "non" || actifRaw === "no" || actifRaw === "false" || actifRaw === "0");
        try {
          await supabase.rpc("admin_import_product", { pass, p_id: id, p_name: name, p_cat: String(cel(row, "Catégorie") || "").trim() || "Confitures", p_unit: String(cel(row, "Unité") || "").trim(), p_price: num(cel(row, "Prix de vente (€)", "Prix de vente")), p_cost: num(cel(row, "Prix d'achat (€)", "Prix d'achat")), p_coef: num(cel(row, "Coefficient")), p_stock: Math.round(num(cel(row, "Stock"))), p_active: active });
          ok++;
        } catch (err) { skip++; }
      }
      setImp({ busy: false, msg: `Import terminé : ${ok} produit(s) mis à jour${skip ? `, ${skip} ligne(s) ignorée(s)` : ""}.` });
    } catch (e2) {
      setImp({ busy: false, msg: "Fichier illisible — utilisez le classeur de sauvegarde (.xlsx)." });
    }
  };

  const [rst, setRst] = useState({ busy: false, msg: "" });
  const restoreRef = useRef(null);
  const onRestoreFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file || !supabase || !pass || rst.busy) return;
    if (!window.confirm("Restaurer va réinjecter les données de ce fichier dans la base. À faire de préférence sur une base vide (sinon des doublons peuvent apparaître). Continuer ?")) return;
    setRst({ busy: true, msg: "Restauration en cours…" });
    try {
      const XLSX = await import("xlsx");
      const wb = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true });
      const J = (name) => { const ws = wb.Sheets[name]; return ws ? XLSX.utils.sheet_to_json(ws, { defval: "" }) : []; };
      const num = (v) => { if (v === "" || v == null) return 0; const n = parseFloat(String(v).replace(",", ".").replace(/[^0-9.\-]/g, "")); return isNaN(n) ? 0 : n; };
      const iso = (v) => { if (!v) return null; if (v instanceof Date) return v.toISOString(); const d = new Date(v); return isNaN(d.getTime()) ? null : d.toISOString(); };
      const cnt = { clients: 0, produits: 0, commandes: 0, ventes: 0, avis: 0, promos: 0 };

      for (const r of J("Produits")) {
        const name = String(r["Produit"] || "").trim(); if (!name) continue;
        let id = String(r["ID (ne pas modifier)"] || r["ID"] || "").trim();
        if (!id) id = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 24) + "-" + Date.now().toString(36).slice(-4);
        const actif = String(r["Actif (oui/non)"] ?? r["Actif"] ?? "oui").trim().toLowerCase();
        try { await supabase.rpc("admin_import_product", { pass, p_id: id, p_name: name, p_cat: String(r["Catégorie"] || "").trim() || "Confitures", p_unit: String(r["Unité"] || "").trim(), p_price: num(r["Prix de vente (€)"]), p_cost: num(r["Prix d'achat (€)"]), p_coef: num(r["Coefficient"]), p_stock: Math.round(num(r["Stock"])), p_active: !(actif === "non") }); cnt.produits++; } catch (er) {}
      }
      for (const r of J("Clients")) {
        const email = String(r["Email"] || "").trim(), nom = String(r["Nom"] || "").trim(), pre = String(r["Prénom"] || "").trim();
        if (!email && !nom && !pre) continue;
        try { await supabase.rpc("admin_restore_customer", { pass, p_prenom: pre, p_nom: nom, p_tel: String(r["Téléphone"] || "").trim(), p_email: email, p_opt_in: String(r["Newsletter"] || "").trim().toLowerCase() === "oui" }); cnt.clients++; } catch (er) {}
      }
      const artByRef = {};
      for (const r of J("Commandes_articles")) { const ref = String(r["Référence"] || "").trim(); if (!ref) continue; (artByRef[ref] = artByRef[ref] || []).push({ name: String(r["Article"] || ""), unit: String(r["Unité"] || ""), qty: num(r["Quantité"]), price: num(r["Prix unitaire (€)"]) }); }
      for (const r of J("Commandes")) {
        const nom = String(r["Client"] || "").trim(); if (!nom) continue;
        const items = artByRef[String(r["Référence"] || "").trim()] || [];
        try { await supabase.rpc("admin_restore_order", { pass, p_name: nom, p_email: String(r["Email"] || "").trim(), p_tel: String(r["Téléphone"] || "").trim(), p_items_count: Math.round(num(r["Nb articles"])), p_total: num(r["Total (€)"]), p_status: String(r["Statut"] || "").trim(), p_paid: String(r["Payé"] || "").trim().toLowerCase() === "oui", p_pickup: String(r["Retrait / Lieu"] || "").trim(), p_parrain: String(r["Parrain"] || "").trim(), p_created_at: iso(r["Date ISO (ne pas modifier)"] || r["Date"]), p_items: items }); cnt.commandes++; } catch (er) {}
      }
      const vaById = {};
      for (const r of J("Ventes_articles")) { const sid = String(r["ID vente"] || "").trim(); (vaById[sid] = vaById[sid] || []).push({ name: String(r["Article"] || ""), qty: num(r["Quantité"]), price: num(r["Prix unitaire (€)"]) }); }
      for (const r of J("Ventes_caisse")) {
        const sid = String(r["ID vente"] || "").trim();
        let items = vaById[sid];
        if (!items || !items.length) items = String(r["Détail"] || "").split(",").map((s) => s.trim()).filter(Boolean).map((s) => { const m = s.match(/^(\d+)\s*[x×]\s*(.+)$/i); return m ? { name: m[2].trim(), qty: num(m[1]), price: 0 } : null; }).filter(Boolean);
        const total = num(r["Total (€)"]); if (!total && (!items || !items.length)) continue;
        try { await supabase.rpc("admin_restore_sale", { pass, p_ts: iso(r["Date ISO (ne pas modifier)"] || r["Date"]), p_count: Math.round(num(r["Nb articles"])), p_total: total, p_items: items }); cnt.ventes++; } catch (er) {}
      }
      for (const r of J("Avis")) { const pre = String(r["Prénom"] || "").trim(), com = String(r["Commentaire"] || "").trim(); if (!pre && !com) continue; try { await supabase.rpc("admin_restore_review", { pass, p_prenom: pre, p_rating: Math.round(num(r["Note (/5)"])) || 5, p_comment: com, p_created_at: iso(r["Date"]) }); cnt.avis++; } catch (er) {} }
      for (const r of J("Promos")) { const code = String(r["Code"] || "").trim(); if (!code) continue; try { await supabase.rpc("admin_restore_promo", { pass, p_code: code, p_pct: num(r["Réduction (%)"]), p_active: String(r["Actif"] || "").trim().toLowerCase() !== "non" }); cnt.promos++; } catch (er) {} }
      const par = {}; for (const r of J("Paramètres")) par[String(r["Champ"] || "").trim()] = r["Valeur"];
      if (Object.keys(par).length) { try { await supabase.rpc("admin_restore_profile", { pass, p_name: String(par["Nom"] || ""), p_tagline: String(par["Slogan"] || ""), p_tel: String(par["Téléphone"] || ""), p_wa: String(par["WhatsApp"] || ""), p_email: String(par["Email"] || ""), p_site: String(par["Site"] || ""), p_atitle: String(par["Annonce — titre"] || ""), p_abody: String(par["Annonce — texte"] || "") }); } catch (er) {} }

      setRst({ busy: false, msg: `Restauration terminée : ${cnt.clients} clients, ${cnt.produits} produits, ${cnt.commandes} commandes, ${cnt.ventes} ventes, ${cnt.avis} avis, ${cnt.promos} promos. Actualisez les écrans.` });
    } catch (e3) {
      setRst({ busy: false, msg: "Fichier illisible — utilisez un classeur de sauvegarde complet (.xlsx)." });
    }
  };
  const exportExcel = async () => {
    if (!supabase || !pass || bk.busy) return;
    setBk({ busy: true, msg: "Préparation de la sauvegarde…" });
    try {
      const XLSX = await import("xlsx");
      const [rc, ro, rs, rp, rv, rpr, rpm] = await Promise.all([
        supabase.rpc("admin_customers", { pass }),
        supabase.rpc("admin_orders", { pass }),
        supabase.rpc("admin_sales", { pass }),
        supabase.from("products").select("*").order("cat", { ascending: true }).order("name", { ascending: true }),
        supabase.from("reviews").select("created_at, prenom, rating, comment").order("created_at", { ascending: false }),
        supabase.from("profile").select("*").limit(1),
        supabase.from("promos").select("*"),
      ]);
      const clients = Array.isArray(rc.data) ? rc.data : [];
      const orders = Array.isArray(ro.data) ? ro.data : [];
      const sales = Array.isArray(rs.data) ? rs.data : [];
      const prods = Array.isArray(rp.data) ? rp.data : [];
      const avis = Array.isArray(rv.data) ? rv.data : [];
      const prof = (Array.isArray(rpr.data) && rpr.data[0]) || {};
      const promos = Array.isArray(rpm.data) ? rpm.data : [];
      orders.sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
      sales.sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")));
      const LIEU = "Marché de Grasse";
      const n2 = (x) => Math.round((Number(x) || 0) * 100) / 100;
      const dfr = (d) => d ? new Date(d).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
      const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
      const dcols = (iso) => {
        if (!iso) return { date: "", jour: "", heure: "", sem: "", mois: "", an: "" };
        const d = new Date(iso);
        const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
        const day = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - day + 3);
        const firstThu = new Date(Date.UTC(t.getUTCFullYear(), 0, 4));
        const week = 1 + Math.round(((t - firstThu) / 86400000 - 3 + ((firstThu.getUTCDay() + 6) % 7)) / 7);
        return { date: d, jour: JOURS[d.getDay()], heure: d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }), sem: t.getUTCFullYear() + "-S" + String(week).padStart(2, "0"), mois: d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"), an: d.getFullYear() };
      };
      const wb = XLSX.utils.book_new();
      const sheet = (name, headers, rows, cols, dateCols, moneyCols) => {
        const ws = XLSX.utils.aoa_to_sheet([headers, ...rows], { cellDates: true });
        if (cols) ws["!cols"] = cols.map((w) => ({ wch: w }));
        const nR = rows.length + 1;
        (dateCols || []).forEach((ci) => { for (let r = 2; r <= nR; r++) { const ref = XLSX.utils.encode_cell({ r: r - 1, c: ci - 1 }); if (ws[ref] && ws[ref].v != null && ws[ref].v !== "") ws[ref].z = "dd/mm/yyyy"; } });
        (moneyCols || []).forEach((ci) => { for (let r = 2; r <= nR; r++) { const ref = XLSX.utils.encode_cell({ r: r - 1, c: ci - 1 }); if (ws[ref] && typeof ws[ref].v === "number") ws[ref].z = "0.00"; } });
        ws["!autofilter"] = { ref: `A1:${XLSX.utils.encode_col(headers.length - 1)}${Math.max(2, nR)}` };
        XLSX.utils.book_append_sheet(wb, ws, name);
        return ws;
      };

      const info = XLSX.utils.aoa_to_sheet([
        ["COMME AVANT — Sauvegarde complète des données"],
        ["Export réalisé le", dfr(new Date())],
        [],
        ["Onglet", "Contenu"],
        ["Produits", "Prix d'achat, coefficient, prix de vente, marges (calculées). Modifiable → réimport dans l'app."],
        ["Ventes_caisse", "Une ligne par vente (Date, Jour, Semaine, Mois, Année, Lieu, total)."],
        ["Ventes_articles", "Une ligne par article vendu → pour graphiques : prix, pics de vente, saisonnalité."],
        ["Commandes", "Une ligne par commande (avec Date / Jour / Semaine / Mois / Année)."],
        ["Commandes_articles", "Une ligne par article commandé."],
        ["Clients", "Coordonnées clients (CRM)."],
        ["Avis", "Avis clients."],
        ["Paramètres", "Réglages boutique (profil, annonce)."],
        ["Promos", "Codes promo."],
        ["Synthèse", "Totaux (CA, nb clients…)."],
        [],
        ["Filtrer", "Chaque onglet a des flèches de filtre sur la 1re ligne. Dans Numbers : sélectionner le tableau → Organiser → Filtres."],
        ["Stats / graphiques", "Onglet → Insertion → Tableau croisé dynamique. Ex : somme des Quantités par Article et par Mois (saisonnalité), ou Total par Jour (pics)."],
        ["Modifier les prix", "Onglet Produits : remplir Prix d'achat et Coefficient. Enregistrer, puis Réglages → Importer."],
        ["Confidentialité (RGPD)", "Données personnelles : conserver en lieu sûr, garder plusieurs copies (clé USB, cloud perso)."],
      ]);
      info["!cols"] = [{ wch: 26 }, { wch: 95 }];
      XLSX.utils.book_append_sheet(wb, info, "Lisez-moi");

      {
        const head = ["ID (ne pas modifier)", "Produit", "Catégorie", "Unité", "Prix d'achat (€)", "Coefficient", "Prix de vente (€)", "Marge (€)", "Marge (%)", "Stock", "Actif (oui/non)"];
        const rows = prods.map((p) => [p.id || "", p.name || "", p.cat || "", p.unit || "", n2(Number(p.cost) || 0), Number(p.coef) || 0, n2(Number(p.price) || 0), null, null, p.stock == null ? 0 : p.stock, p.active === false ? "non" : "oui"]);
        const ws = sheet("Produits", head, rows, [22, 24, 16, 22, 16, 12, 17, 12, 10, 7, 14], [], [5, 7]);
        for (let i = 0; i < prods.length; i++) { const r = i + 2; ws["H" + r] = { t: "n", f: `G${r}-E${r}`, z: "0.00" }; ws["I" + r] = { t: "n", f: `IF(G${r}=0,0,(G${r}-E${r})/G${r})`, z: "0.0%" }; }
      }

      sheet("Ventes_caisse",
        ["Date", "Jour", "Heure", "Semaine", "Mois", "Année", "Lieu", "Nb articles", "Total (€)", "Détail", "ID vente", "Date ISO (ne pas modifier)"],
        sales.map((s) => { const c = dcols(s.ts); return [c.date, c.jour, c.heure, c.sem, c.mois, c.an, LIEU, s.count || 0, n2(s.total), (s.items || []).map((i) => `${i.qty}× ${i.name}`).join(", "), s.id || "", s.ts || ""]; }),
        [12, 11, 7, 10, 9, 7, 16, 11, 12, 50, 16, 22], [1], [9]);

      const vaRows = [];
      sales.forEach((s) => { const c = dcols(s.ts); (s.items || []).forEach((it) => { const q = it.qty || 0, pr = n2(it.price); vaRows.push([c.date, c.jour, c.sem, c.mois, c.an, LIEU, it.name || "", q, pr, n2(q * pr), s.id || ""]); }); });
      sheet("Ventes_articles",
        ["Date", "Jour", "Semaine", "Mois", "Année", "Lieu", "Article", "Quantité", "Prix unitaire (€)", "Total ligne (€)", "ID vente"],
        vaRows, [12, 11, 10, 9, 7, 16, 26, 9, 17, 16, 16], [1], [9, 10]);

      sheet("Commandes",
        ["Référence", "Date", "Jour", "Semaine", "Mois", "Année", "Client", "Téléphone", "Email", "Retrait / Lieu", "Nb articles", "Total (€)", "Statut", "Payé", "Parrain", "ID commande", "Date ISO (ne pas modifier)"],
        orders.map((o) => { const c = dcols(o.created_at); return [o.ref || "", c.date, c.jour, c.sem, c.mois, c.an, o.name || "", o.tel || "", o.email || "", o.pickup || LIEU, o.items_count || 0, n2(o.total), o.status || "", o.paid ? "oui" : "non", o.parrain || "", o.id || "", o.created_at || ""]; }),
        [12, 12, 11, 10, 9, 7, 18, 15, 26, 18, 10, 12, 12, 7, 20, 24, 22], [2], [12]);

      const caRows = [];
      orders.forEach((o) => { const c = dcols(o.created_at); (o.items || []).forEach((it) => { const q = it.qty || 0, pr = n2(it.price); caRows.push([o.ref || "", c.date, c.sem, c.mois, c.an, o.name || "", it.name || "", it.unit || "", q, pr, n2(q * pr)]); }); });
      sheet("Commandes_articles",
        ["Référence", "Date", "Semaine", "Mois", "Année", "Client", "Article", "Unité", "Quantité", "Prix unitaire (€)", "Total ligne (€)"],
        caRows, [12, 12, 10, 9, 7, 18, 24, 16, 9, 17, 16], [2], [10, 11]);

      sheet("Clients",
        ["Prénom", "Nom", "Téléphone", "Email", "Newsletter", "Nb commandes", "Total dépensé (€)"],
        clients.map((c) => [c.prenom || "", c.nom || "", c.tel || "", c.email || "", c.opt_in ? "oui" : "non", c.orders || 0, n2(c.spent)]),
        [14, 16, 16, 28, 11, 13, 18], [], [7]);

      sheet("Avis",
        ["Date", "Prénom", "Note (/5)", "Commentaire"],
        avis.map((a) => { const c = dcols(a.created_at); return [c.date, a.prenom || "", a.rating || "", a.comment || ""]; }),
        [12, 14, 10, 55], [1]);

      sheet("Paramètres",
        ["Champ", "Valeur"],
        [["Nom", prof.name || ""], ["Slogan", prof.tagline || ""], ["Téléphone", prof.tel || ""], ["WhatsApp", prof.wa || ""], ["Email", prof.email || ""], ["Site", prof.site || ""], ["Annonce — titre", prof.announce_title || ""], ["Annonce — texte", prof.announce_body || ""]],
        [22, 80]);

      sheet("Promos",
        ["Code", "Réduction (%)", "Actif"],
        promos.map((p) => [p.code || "", p.pct || "", p.active ? "oui" : "non"]),
        [18, 14, 8]);

      const caCmd = orders.reduce((a, o) => a + (Number(o.total) || 0), 0);
      const caCaisse = sales.reduce((a, s) => a + (Number(s.total) || 0), 0);
      sheet("Synthèse",
        ["Indicateur", "Valeur"],
        [["Nombre de clients", clients.length], ["Nombre de commandes", orders.length], ["CA commandes (€)", n2(caCmd)], ["Nombre de ventes caisse", sales.length], ["CA caisse (€)", n2(caCaisse)], ["CA total (€)", n2(caCmd + caCaisse)], ["Nombre de produits", prods.length], ["Nombre d'avis", avis.length], ["Export réalisé le", dfr(new Date())]],
        [26, 22]);

      const now = new Date();
      const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}_${String(now.getHours()).padStart(2, "0")}h${String(now.getMinutes()).padStart(2, "0")}`;
      XLSX.writeFile(wb, `comme-avant-sauvegarde-${stamp}.xlsx`);
      setBk({ busy: false, msg: "Sauvegarde téléchargée" });
    } catch (e) {
      setBk({ busy: false, msg: "Erreur pendant l'export — réessayez." });
    }
  };
  const METHODS = [
    { k: "wero", label: "Wero", desc: "paiement mobile (banques FR)", bg: "linear-gradient(135deg,#E5007D,#7B2FF7)", fg: "#fff", tag: "wero" },
    { k: "cb", label: "Carte bancaire", desc: "au stand (TPE)", bg: "#1A2B4A", fg: "#fff", tag: "CB" },
    { k: "especes", label: "Espèces", desc: "à l'enlèvement", bg: "#3F7A4B", fg: "#fff", tag: "€" },
    { k: "cheque", label: "Chèque", desc: "à l'ordre de l'enseigne", bg: "#B5722B", fg: "#fff", tag: "✓" },
    { k: "virement", label: "Virement", desc: "IBAN sur demande", bg: "#16140F", fg: "#fff", tag: "IBAN" },
  ];
  return (
    <div className="ca-anim">
      <ProHead title="Réglages" sub="Moyens de paiement, QR code et paiement en ligne" />
      <div style={card()}>
        <Section>Moyens de paiement acceptés</Section>
        <div style={{ fontSize: 12.5, color: C.soft, marginBottom: 12, lineHeight: 1.5 }}>Affichés au client au moment de la commande. Activez ceux que vous acceptez.</div>
        {METHODS.map((m) => (
          <div key={m.k} style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 0", borderBottom: `1px solid ${C.line}` }}>
            <span style={{ width: 54, height: 34, borderRadius: 8, background: m.bg, color: m.fg, display: "grid", placeItems: "center", fontWeight: 800, fontSize: m.tag.length > 2 ? 11 : 15, flexShrink: 0 }}>{m.tag}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{m.label}</div>
              <div style={{ fontSize: 12, color: C.soft }}>{m.desc}</div>
            </div>
            <Switch on={pm[m.k]} onClick={() => setPm((s) => ({ ...s, [m.k]: !s[m.k] }))} />
          </div>
        ))}
        <div style={{ fontSize: 12, color: C.soft, marginTop: 10, lineHeight: 1.4 }}>Les pastilles sont des repères visuels ; les logos officiels (Wero, CB…) pourront être importés ensuite.</div>
      </div>
      <div style={card()}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 15, display: "flex", alignItems: "center", gap: 8 }}><CreditCard size={17} color={C.jam} /> Paiement en ligne</div>
            <div style={{ fontSize: 13, color: C.soft, lineHeight: 1.5, marginTop: 4, maxWidth: 380 }}>{paymentEnabled ? "Actif côté client." : "En veille — les clients réservent et règlent à l'enlèvement."}</div>
          </div>
          <Switch on={paymentEnabled} onClick={() => setPaymentEnabled((v) => !v)} />
        </div>
      </div>
      <div style={{ ...card(), display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ width: 96, height: 96, borderRadius: 14, background: C.board, display: "grid", placeItems: "center", flexShrink: 0 }}><QrCode size={56} color={C.chalk} /></div>
        <div>
          <div style={{ fontWeight: 600, fontSize: 15 }}>QR code du stand</div>
          <div style={{ fontSize: 13, color: C.soft, lineHeight: 1.5, marginTop: 4 }}>À imprimer et poser sur le stand. Il ouvre votre boutique à l'adresse :</div>
          <div style={{ marginTop: 8, fontFamily: TITRE, fontWeight: 800, fontSize: 16, color: C.jam }}>confiture-et-gourmandise.vercel.app</div>
        </div>
      </div>

      <div style={card()}>
        <div style={{ fontWeight: 600, fontSize: 15, display: "flex", alignItems: "center", gap: 8 }}><Download size={17} color={C.jam} /> Sauvegarde Excel</div>
        <div style={{ fontSize: 13, color: C.soft, lineHeight: 1.5, marginTop: 6 }}>Télécharge un classeur Excel complet sur cet appareil : clients, commandes (et détail par article), produits avec prix d'achat / vente / marge, ventes caisse, avis et une synthèse. Une copie qui vous appartient, indépendante du cloud.</div>
        <button onClick={exportExcel} disabled={bk.busy} className="ca-tap" style={{ marginTop: 12, width: "100%", background: bk.busy ? C.soft : C.jam, color: "#fff", border: "none", borderRadius: 13, padding: "14px", fontWeight: 700, fontSize: 15, cursor: bk.busy ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Download size={18} /> {bk.busy ? "Préparation…" : "Télécharger la sauvegarde Excel"}</button>
        {bk.msg && !bk.busy && <div style={{ fontSize: 12.5, color: bk.msg.includes("Erreur") ? C.jam : C.ok, fontWeight: 600, marginTop: 8, textAlign: "center" }}>{bk.msg}</div>}
        <div style={{ fontSize: 12, color: C.soft, marginTop: 10, lineHeight: 1.4 }}>Conseil : faites-le régulièrement (par ex. chaque semaine). Le fichier contient des données personnelles — gardez-le en lieu sûr (RGPD).</div>
      </div>

      <div style={card()}>
        <div style={{ fontWeight: 600, fontSize: 15, display: "flex", alignItems: "center", gap: 8 }}><Package size={17} color={C.jam} /> Importer depuis Excel</div>
        <div style={{ fontSize: 13, color: C.soft, lineHeight: 1.5, marginTop: 6 }}>Modifiez l'onglet <b style={{ color: C.ink }}>Produits</b> de votre sauvegarde (prix d'achat, coefficient, prix de vente, stock…), enregistrez le fichier, puis importez-le ici : les produits sont mis à jour dans la boutique. Illustrations et couleurs conservées.</div>
        <input ref={fileRef} type="file" accept=".xlsx,.xls" onChange={onImportFile} style={{ display: "none" }} />
        <button onClick={() => fileRef.current && fileRef.current.click()} disabled={imp.busy} className="ca-tap" style={{ marginTop: 12, width: "100%", background: imp.busy ? C.soft : "#fff", color: C.jam, border: `1.5px solid ${C.jam}`, borderRadius: 13, padding: "13px", fontWeight: 700, fontSize: 15, cursor: imp.busy ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Package size={18} /> {imp.busy ? "Import en cours…" : "Importer un fichier Excel"}</button>
        {imp.msg && !imp.busy && <div style={{ fontSize: 12.5, color: (imp.msg.includes("illisible") || imp.msg.includes("introuvable")) ? C.jam : C.ok, fontWeight: 600, marginTop: 8, textAlign: "center", lineHeight: 1.4 }}>{imp.msg}</div>}
        <div style={{ fontSize: 12, color: C.soft, marginTop: 10, lineHeight: 1.4 }}>Astuce : ne modifiez pas la colonne ID. Pour créer un produit, ajoutez une ligne en laissant l'ID vide.</div>
      </div>

      <div style={{ ...card(), border: `1.5px solid ${C.jam}44` }}>
        <div style={{ fontWeight: 600, fontSize: 15, display: "flex", alignItems: "center", gap: 8 }}><Database size={17} color={C.jam} /> Restaurer depuis un fichier</div>
        <div style={{ fontSize: 13, color: C.soft, lineHeight: 1.5, marginTop: 6 }}>En cas de perte, de piratage ou de transfert : réinjecte tout le contenu d'une sauvegarde Excel (clients, commandes, ventes, produits, avis, promos, paramètres) dans la base. À utiliser de préférence sur une base vide.</div>
        <input ref={restoreRef} type="file" accept=".xlsx,.xls" onChange={onRestoreFile} style={{ display: "none" }} />
        <button onClick={() => restoreRef.current && restoreRef.current.click()} disabled={rst.busy} className="ca-tap" style={{ marginTop: 12, width: "100%", background: rst.busy ? C.soft : "#fff", color: C.jam, border: `1.5px solid ${C.jam}`, borderRadius: 13, padding: "13px", fontWeight: 700, fontSize: 15, cursor: rst.busy ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Database size={18} /> {rst.busy ? "Restauration en cours…" : "Restaurer depuis un fichier Excel"}</button>
        {rst.msg && !rst.busy && <div style={{ fontSize: 12.5, color: rst.msg.includes("illisible") ? C.jam : C.ok, fontWeight: 600, marginTop: 8, textAlign: "center", lineHeight: 1.4 }}>{rst.msg}</div>}
        <div style={{ fontSize: 12, color: C.soft, marginTop: 10, lineHeight: 1.4 }}>Utilise les colonnes techniques (ID, Date ISO) du fichier pour tout remettre fidèlement. Ne pas modifier ces colonnes dans Excel.</div>
      </div>

      <div style={{ ...card(), background: "#FBF6EA" }}>
        <div style={{ fontWeight: 600, fontSize: 15, display: "flex", alignItems: "center", gap: 8 }}><Database size={17} color={C.caramel} /> Connexion Excel « live » (avancé)</div>
        <div style={{ fontSize: 13, color: C.soft, lineHeight: 1.5, marginTop: 6 }}>Pour qu'Excel se branche directement sur la base et s'actualise d'un clic (Données → Obtenir des données → Base de données PostgreSQL). Des tableaux propres sont déjà préparés dans le schéma <b style={{ color: C.ink }}>reporting</b> (clients, commandes, commandes_articles, produits, ventes_caisse, avis).</div>
        <div style={{ fontSize: 12.5, color: C.soft, lineHeight: 1.6, marginTop: 8 }}>Identifiants à récupérer dans Supabase → Project Settings → Database → « Connection string ». Il faut le <b style={{ color: C.ink }}>mot de passe de la base</b> (différent du mot de passe commerçant). C'est l'option technique : le bouton ci-dessus reste le moyen recommandé.</div>
      </div>
    </div>
  );
}

function ProProfile({ profile, setProfile, onLogout, pass }) {
  const [draft, setDraft] = useState(profile);
  const [saved, setSaved] = useState(false);
  const set = (k) => (v) => { setDraft((p) => ({ ...p, [k]: v })); setSaved(false); };
  const dirty = JSON.stringify(draft) !== JSON.stringify(profile);
  const save = () => { setProfile(draft); setSaved(true); setTimeout(() => setSaved(false), 2500); };
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [annSaved, setAnnSaved] = useState(false);
  const [annBusy, setAnnBusy] = useState(false);
  useEffect(() => {
    if (!supabase) return;
    supabase.from("profile").select("announce_title, announce_body").eq("id", 1).maybeSingle().then(({ data }) => { if (data) { setAnnTitle(data.announce_title || ""); setAnnBody(data.announce_body || ""); } }, () => {});
  }, []);
  const saveAnn = async (clear) => {
    if (!supabase || !pass || annBusy) return;
    setAnnBusy(true);
    try {
      const { error } = await supabase.rpc("admin_set_announce", { pass, title: clear ? "" : annTitle, body: clear ? "" : annBody });
      if (!error) { if (clear) { setAnnTitle(""); setAnnBody(""); } setAnnSaved(true); setTimeout(() => setAnnSaved(false), 2500); }
    } catch (e) {}
    finally { setAnnBusy(false); }
  };
  return (
    <div className="ca-anim" style={{ paddingBottom: 84 }}>
      <ProHead title="Profil de l'enseigne" sub="Vos infos commerce — reprises sur la boutique, la carte contact et les commandes" />
      <div style={card()}>
        <Section>Bandeau d'annonce (boutique)</Section>
        <div style={{ fontSize: 12.5, color: C.soft, marginBottom: 10, lineHeight: 1.45 }}>Message affiché en haut de la boutique. Quand un client le touche, il arrive directement sur la page pour commander.</div>
        <Field label="Titre" value={annTitle} onChange={setAnnTitle} />
        <div style={{ marginBottom: 12 }}><Lbl>Message</Lbl><textarea value={annBody} onChange={(e) => setAnnBody(e.target.value)} rows={2} style={{ ...inp(), resize: "vertical", lineHeight: 1.5, marginTop: 5 }} /></div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => saveAnn(false)} disabled={annBusy} className="ca-tap" style={{ flex: 1, background: C.ok, color: "#fff", border: "none", borderRadius: 11, padding: "12px", fontWeight: 700, cursor: annBusy ? "default" : "pointer", fontSize: 13.5 }}>{annBusy ? "…" : annSaved ? "Publié" : "Publier l'annonce"}</button>
          <button onClick={() => saveAnn(true)} disabled={annBusy} className="ca-tap" style={{ border: `1px solid ${C.line}`, background: "transparent", color: C.jam, borderRadius: 11, padding: "12px 14px", fontWeight: 600, cursor: annBusy ? "default" : "pointer", fontSize: 13 }}>Retirer</button>
        </div>
      </div>
      <div style={card()}>
        <Section>Identité</Section>
        <Field label="Nom de l'enseigne" value={draft.name} onChange={set("name")} />
        <Field label="Sous-titre" value={draft.tag} onChange={set("tag")} />
        <div style={{ marginBottom: 12 }}><Lbl>Signature</Lbl><textarea value={draft.tagline} onChange={(e) => set("tagline")(e.target.value)} rows={2} style={{ ...inp(), resize: "vertical", lineHeight: 1.5, marginTop: 5 }} /></div>
      </div>
      <div style={card()}>
        <Section>Contact</Section>
        <div className="pro-cols2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Téléphone" value={draft.tel} onChange={set("tel")} type="tel" />
          <Field label="WhatsApp" value={draft.wa} onChange={set("wa")} type="tel" />
        </div>
        <div style={{ fontSize: 12, color: C.soft, margin: "-4px 0 10px", lineHeight: 1.4 }}>WhatsApp au format international sans « + » ni espaces — ex. 33613545224.</div>
        <Field label="Email" value={draft.email} onChange={set("email")} type="email" />
        <Field label="Site internet" value={draft.site || ""} onChange={set("site")} />
      </div>
      <div style={card()}>
        <Section>Accès commerçant</Section>
        <button onClick={onLogout} className="ca-tap" style={{ marginTop: 2, border: `1px solid ${C.line}`, background: "transparent", color: C.jam, borderRadius: 11, padding: "11px 16px", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}><Lock size={15} /> Se déconnecter</button>
      </div>
      <div style={{ position: "sticky", bottom: 0, paddingTop: 10, background: `linear-gradient(transparent, ${C.cream} 30%)` }}>
        <button onClick={save} disabled={!dirty} className="ca-tap"
          style={{ width: "100%", background: dirty ? C.ok : C.line, color: dirty ? "#fff" : C.soft, border: "none", borderRadius: 13, padding: "15px 18px", fontWeight: 700, fontSize: 15, cursor: dirty ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", gap: 9 }}>
          <Check size={18} /> {saved ? "Modifications enregistrées" : dirty ? "Valider les modifications" : "Aucune modification"}
        </button>
      </div>
    </div>
  );
}

function ProLogin({ pin, onOk }) {
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [rester, setRester] = useState(false);
  const submit = async () => {
    if (!code || busy) return;
    setBusy(true); setErr("");
    try {
      if (supabase) {
        const { data, error } = await supabase.rpc("admin_check", { pass: code });
        if (error) throw error;
        if (data === true) { onOk(code, rester); return; }
        setErr("Mot de passe incorrect"); setCode("");
      } else {
        if (code === pin) onOk(code, rester); else { setErr("Mot de passe incorrect"); setCode(""); }
      }
    } catch (e) { setErr("Connexion impossible, réessayez"); }
    finally { setBusy(false); }
  };
  return (
    <div style={{ padding: "56px 24px", display: "grid", placeItems: "center", background: C.cream, minHeight: 620 }}>
      <div style={{ width: "100%", maxWidth: 350, background: C.paper, border: `1px solid ${C.line}`, borderRadius: 18, padding: 28, textAlign: "center" }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: C.board, display: "grid", placeItems: "center", margin: "0 auto 14px" }}><Lock size={26} color={C.chalk} /></div>
        <h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 26, margin: "0 0 4px", color: C.jam }}>Espace commerçant</h2>
        <p style={{ fontSize: 13, color: C.soft, lineHeight: 1.5, margin: "0 0 18px" }}>Réservé à l'enseigne. Les clients qui scannent le QR code n'y ont pas accès.</p>
        <input type="password" value={code} onChange={(e) => { setCode(e.target.value); setErr(""); }} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="Mot de passe" style={{ ...inp(), textAlign: "center", letterSpacing: ".05em" }} />
        {err && <div style={{ fontSize: 12.5, color: C.jam, fontWeight: 600, margin: "8px 0 0" }}>{err}</div>}
        <button onClick={() => setRester((v) => !v)} className="ca-tap" style={{ width: "100%", marginTop: 12, display: "flex", alignItems: "center", gap: 9, background: "transparent", border: "none", cursor: "pointer", textAlign: "left", padding: 0 }}>
          <span style={{ width: 19, height: 19, borderRadius: 6, border: `2px solid ${rester ? C.jam : C.soft}`, background: rester ? C.jam : "transparent", display: "grid", placeItems: "center", flexShrink: 0 }}>{rester && <Check size={12} color="#fff" />}</span>
          <span style={{ fontSize: 12.5, color: C.ink, fontWeight: 600 }}>Rester connecté sur cet appareil<span style={{ display: "block", fontSize: 12, color: C.soft, fontWeight: 400 }}>À n'activer que sur votre téléphone ou tablette. « Se déconnecter » (onglet Enseigne) annule.</span></span>
        </button>
        <div style={{ marginTop: 12 }}><BigBtn onClick={submit}>{busy ? "Connexion…" : <>Entrer <ChevronRight size={16} /></>}</BigBtn></div>
      </div>
    </div>
  );
}

/* ---------------- Helpers ---------------- */
const card = () => ({ background: C.paper, border: `1px solid ${C.line}`, borderRadius: 14, padding: 16, marginBottom: 11 });
const h2 = { fontSize: 13, letterSpacing: ".05em", textTransform: "uppercase", color: C.caramel, fontWeight: 700, marginBottom: 12 };
// Une valeur saisie doit se lire d'un coup d'oeil : noir, gras. Le gris est reserve aux
// placeholders (::placeholder reste gris et maigre), sinon on ne distingue plus rempli et vide.
const inp = () => ({ width: "100%", padding: "10px 12px", borderRadius: 10, border: `1.5px solid ${C.jam}22`, background: "#ffffff", fontSize: 14, color: C.ink, fontWeight: 600, boxShadow: "inset 0 1px 2px #241f1708" });
const sel = (s) => ({ padding: "8px 10px", borderRadius: 9, border: `1px solid ${C.line}`, background: s === "Livrée" || s === "Retirée" ? "#3F7A4B14" : C.cream, fontSize: 12.5, fontWeight: 600, color: C.ink, cursor: "pointer" });
const backBtn = () => ({ display: "inline-flex", alignItems: "center", gap: 4, border: "none", background: "transparent", color: C.soft, fontSize: 12.5, fontWeight: 600, cursor: "pointer", padding: 0 });
function Sq({ children, onClick }) { return <button onClick={onClick} className="ca-tap" style={{ width: 38, height: 38, borderRadius: 9, border: "none", background: "transparent", display: "grid", placeItems: "center", cursor: "pointer" }}>{children}</button>; }
// Pictogrammes a la place des symboles et emojis (regle du proprietaire : jamais d'emoji)
function Warn({ size = 13 }) { return <AlertTriangle size={size} style={{ verticalAlign: "-2px", flexShrink: 0 }} />; }
function Ok({ size = 13 }) { return <Check size={size} style={{ verticalAlign: "-2px", flexShrink: 0 }} />; }
function Pill({ children }) { return <span style={{ fontSize: 12.5, fontWeight: 600, color: C.soft2, background: C.cream, padding: "6px 10px", borderRadius: 9, flexShrink: 0 }}>{children}</span>; }
function Stars({ value, size = 16, onChange, color }) {
  return <span style={{ display: "inline-flex", gap: size > 24 ? 8 : 3 }}>{[1, 2, 3, 4, 5].map((n) => (
    <span key={n} onClick={onChange ? () => onChange(n) : undefined} style={{ cursor: onChange ? "pointer" : "default", color: n <= value ? (color || C.jam) : (color ? "#ffffff44" : "#DDD3C1"), fontSize: size, lineHeight: 1, transition: "color .15s" }}>♥</span>
  ))}</span>;
}
function ShareBtn({ cust, label = "Partager Comme Avant", tile }) {
  const ref = cust?.email ? "?ref=" + encodeURIComponent(cust.email) : "";
  const url = "https://confiture-et-gourmandise.vercel.app/" + ref;
  const msg = `J'ai découvert cette petite fabrique locale, Comme Avant\nIl faut que tu essayes, c'est trop bon !\nConfitures, gourmandises & produits locaux : ${url}`;
  const share = async () => {
    try { if (navigator.share) { await navigator.share({ title: "Comme Avant", text: msg, url }); return; } } catch (e) { return; }
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
  };
  if (tile) return <ActionTile icon={<Send size={20} />} label="Partager" onClick={share} color="#2F6E8F" />;
  return <GhostBtn onClick={share}><Send size={15} /> {label}</GhostBtn>;
}
function Reviews({ setStep, setIntent, reviews, addReview, cust }) {
  const registered = !!(cust && cust.prenom && cust.prenom.trim() && cust.tel && cust.tel.replace(/\D/g, "").length >= 6);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const prenom = (cust?.prenom || "").trim();
  const submit = async () => {
    if (!rating || busy) return;
    setBusy(true);
    await addReview({ prenom: prenom || "Client", rating, comment: comment.trim() });
    setBusy(false); setDone(true); setRating(0); setComment("");
  };
  const avg = reviews && reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) : 0;
  const ReviewList = () => (reviews && reviews.length > 0) ? (
    <div style={{ marginTop: 22 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, letterSpacing: ".05em", textTransform: "uppercase", color: C.caramel, fontWeight: 700 }}>Ils ont aimé</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13.5, color: C.soft2 }}><Stars value={Math.round(avg)} size={13} /> {avg.toFixed(1)} · {reviews.length} avis</span>
      </div>
      {reviews.slice(0, 20).map((r) => (
        <div key={r.id} style={{ borderTop: `1px solid ${C.line}`, padding: "10px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <b style={{ fontSize: 15 }}>{r.prenom || "Client"}</b>
            <Stars value={r.rating} size={13} />
          </div>
          {r.comment && <div style={{ fontSize: 14, color: C.ink, lineHeight: 1.45, marginTop: 3 }}>{r.comment}</div>}
        </div>
      ))}
    </div>
  ) : null;
  return (
    <div className="ca-anim" style={{ padding: "6px 22px 28px" }}>
      <StepHead onBack={() => setStep("welcome")} title="Votre avis" />
      {!registered ? (
        <div style={{ textAlign: "center", padding: "14px 0 4px" }}>
          <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 22, color: C.jam, marginBottom: 8 }}>Faisons connaissance</div>
          <p style={{ fontSize: 15, color: C.ink, lineHeight: 1.5, margin: "0 0 14px" }}>Pour laisser un avis, créez d'abord votre fiche (prénom et contact). C'est rapide, et ça nous permet de vous reconnaître à chaque visite.</p>
          <BigBtn onClick={() => { if (setIntent) setIntent("lead"); setStep("coords"); }}>M'inscrire <ChevronRight size={16} /></BigBtn>
          <ReviewList />
        </div>
      ) : done ? (
        <div style={{ textAlign: "center", padding: "10px 0 4px" }}>
          <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 25, color: C.jam, marginBottom: 6 }}>Merci {prenom} !</div>
          <p style={{ fontSize: 15, color: C.ink, lineHeight: 1.5, margin: "0 0 4px" }}>Votre avis nous touche. Découvrez nos <b>saveurs et compositions du moment</b> :</p>
          <div style={{ marginTop: 14 }}><BigBtn onClick={() => setStep("shop")}>Commander nos saveurs du moment <ChevronRight size={16} /></BigBtn></div>
          <button onClick={() => setDone(false)} className="ca-tap" style={{ width: "100%", marginTop: 10, background: "transparent", border: `1.5px solid ${C.line}`, color: C.ink, borderRadius: 13, padding: "11px", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>Laisser un autre avis</button>
          <div style={{ marginTop: 8 }}><ShareBtn cust={cust} label="Faire découvrir à un proche" /></div>
          <ReviewList />
        </div>
      ) : (
        <>
          <div style={{ textAlign: "center", margin: "6px 0 18px" }}>
            <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 22, color: C.jam, marginBottom: 12 }}>Votre niveau de plaisir</div>
            <Stars value={rating} size={40} onChange={setRating} />
          </div>
          <div style={{ background: C.cream, border: `1px solid ${C.line}`, borderRadius: 11, padding: "10px 14px", marginBottom: 14, fontSize: 15 }}>Avis publié au nom de <b style={{ color: C.jam }}>{prenom}</b></div>
          <Lbl htmlFor="rv_com">Commentaire</Lbl>
          <textarea id="rv_com" value={comment} onChange={(e) => setComment(e.target.value)} rows={4} placeholder="Un mot sur ce que vous avez aimé…" style={{ ...inp(), resize: "vertical", lineHeight: 1.5, marginBottom: 14 }} />
          <BigBtn onClick={submit} disabled={!rating || busy}>{busy ? "Envoi…" : "Publier mon avis"}</BigBtn>
          <ReviewList />
        </>
      )}
    </div>
  );
}
function ReviewsCarousel({ reviews, setStep, title = "Ils ont aimé" }) {
  const list = reviews || [];
  const avg = list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0;
  return (
    <div style={{ marginTop: 30, background: C.board, padding: "26px 0 24px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -18, left: 18, fontFamily: TITRE, fontWeight: 800, fontSize: 110, color: C.jam, opacity: .22, lineHeight: 1, pointerEvents: "none" }}>&ldquo;</div>
      <div style={{ padding: "0 22px", marginBottom: 16, textAlign: "center", position: "relative" }}>
        <div style={{ fontSize: 13.5, letterSpacing: ".22em", textTransform: "uppercase", color: C.caramel, fontWeight: 700, marginBottom: 4 }}>Paroles de gourmands</div>
        <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 28, color: C.chalk, lineHeight: 1.15 }}>{title}</div>
        {list.length > 0 ? (
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: 10, background: C.jam, borderRadius: 999, padding: "7px 16px" }}>
            <Stars value={Math.round(avg)} size={15} color="#fff" />
            <span style={{ fontSize: 15.5, fontWeight: 700, color: "#fff" }}>{avg.toFixed(1)}</span>
            <span style={{ fontSize: 13.5, color: "#ffffffcc" }}>· {list.length} avis</span>
          </div>
        ) : (
          <div style={{ fontSize: 14, color: "#F3ECD699", marginTop: 8 }}>Aucun avis pour l'instant — soyez le premier !</div>
        )}
      </div>
      <div style={{ display: "flex", gap: 12, overflowX: "auto", padding: "0 22px 6px", scrollSnapType: "x mandatory", WebkitOverflowScrolling: "touch" }}>
        {list.map((r) => (
          <div key={r.id} style={{ flex: "0 0 78%", maxWidth: 292, scrollSnapAlign: "start", background: C.paper, borderRadius: 16, padding: "15px 16px", boxShadow: "0 10px 28px -12px #000" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 8 }}>
              <div style={{ width: 33, height: 33, borderRadius: "50%", background: C.jam, color: "#fff", display: "grid", placeItems: "center", fontFamily: TITRE, fontWeight: 800, fontSize: 15, flexShrink: 0, paddingTop: 2 }}>{(r.prenom || "C").charAt(0).toUpperCase()}</div>
              <div style={{ minWidth: 0 }}>
                <b style={{ fontSize: 15, display: "block", color: C.ink }}>{r.prenom || "Client"}</b>
                <Stars value={r.rating} size={12} />
              </div>
            </div>
            {r.comment && <div style={{ fontSize: 15, color: C.ink, lineHeight: 1.5, fontStyle: "italic" }}>« {r.comment} »</div>}
          </div>
        ))}
        <button onClick={() => setStep("avis")} className="ca-tap" style={{ flex: "0 0 auto", scrollSnapAlign: "start", background: C.jam, color: "#fff", border: "none", borderRadius: 16, padding: "16px 22px", fontWeight: 700, fontSize: 15, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 9, minWidth: 155, boxShadow: "0 10px 28px -12px #000" }}>
          <Stars value={5} size={18} color="#fff" /> {list.length ? "Donner mon avis" : "Soyez le premier"}
        </button>
      </div>
    </div>
  );
}
function BigBtn({ children, onClick, disabled }) { return <button onClick={onClick} disabled={disabled} className="ca-tap" style={{ width: "100%", background: disabled ? C.line : C.board, color: disabled ? C.soft2 : C.chalk, border: "none", borderRadius: 14, padding: "17px 18px", fontWeight: 800, fontSize: 17, cursor: disabled ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>{children}</button>; }
function GhostBtn({ children, onClick }) { return <button onClick={onClick} className="ca-tap" style={{ width: "100%", marginTop: 10, background: "transparent", color: C.jam, border: `1.5px solid ${C.line}`, borderRadius: 13, padding: "13px 18px", fontWeight: 600, fontSize: 15.5, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>{children}</button>; }
function JamBtn({ children, onClick }) { return <button onClick={onClick} className="ca-tap" style={{ width: "100%", marginTop: 10, background: C.jam, color: "#fff", border: "none", borderRadius: 13, padding: "14px 18px", fontWeight: 600, fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>{children}</button>; }
function StepHead({ onBack, title, sub }) {
  return (
    <div style={{ padding: "6px 0 14px" }}>
      <button onClick={onBack} className="ca-tap" style={{ ...backBtn(), marginBottom: 10 }}><ChevronLeft size={16} /> Retour</button>
      <h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 24, margin: 0, color: C.jam }}>{title}</h2>
      {sub ? <div style={{ fontSize: 13.5, color: C.soft2, marginTop: 2 }}>{sub}</div> : null}
    </div>
  );
}
function ProHead({ title, sub }) { return <div style={{ marginBottom: 18 }}><h2 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 24, margin: 0, color: C.jam }}>{title}</h2><div style={{ fontSize: 14, color: C.soft2, marginTop: 3 }}>{sub}</div></div>; }
function Section({ children }) { return <div style={{ fontSize: 13.5, letterSpacing: ".05em", textTransform: "uppercase", color: C.caramel, fontWeight: 700, marginBottom: 10 }}>{children}</div>; }
function Lbl({ children, htmlFor }) { return <label htmlFor={htmlFor} style={{ display: "block", marginBottom: 4, fontSize: 13.5, letterSpacing: ".06em", textTransform: "uppercase", fontWeight: 600, color: C.soft2 }}>{children}</label>; }
function Field({ label, value, onChange, type = "text", ph, autoComplete, name, error, onBlur, enterKeyHint, autoFocus }) {
  const email = type === "email";
  const tel = type === "tel";
  return (
    <div style={{ marginBottom: 12 }}>
      <Lbl htmlFor={name}>{label}</Lbl>
      <input
        type={type}
        id={name}
        name={name}
        value={value}
        placeholder={ph}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        enterKeyHint={enterKeyHint}
        aria-invalid={error ? true : undefined}
        inputMode={tel ? "tel" : email ? "email" : undefined}
        autoCapitalize={email ? "none" : undefined}
        autoCorrect={email ? "off" : undefined}
        spellCheck={email ? false : undefined}
        style={{ ...inp(), fontSize: 16, padding: "13px 14px", minHeight: 46, borderColor: error ? "#a6482a" : undefined }}
      />
      {error && <div style={{ fontSize: 12, color: "#a6482a", fontWeight: 600, marginTop: 4 }}>{error}</div>}
    </div>
  );
}
function MiniLabel({ children }) { return <div style={{ fontSize: 13.5, letterSpacing: ".05em", textTransform: "uppercase", fontWeight: 600, color: C.soft, marginBottom: 4 }}>{children}</div>; }
function Totals({ sub, discount, total }) {
  return (
    <div style={{ background: C.cream, borderRadius: 13, padding: 14, border: `1px solid ${C.line}` }}>
      <Row l="Sous-total" v={eur(sub)} />
      {discount > 0 && <Row l="Remise" v={"−" + eur(discount)} c={C.ok} />}
      <div style={{ borderTop: `1px solid ${C.line}`, marginTop: 8, paddingTop: 8 }}><Row l={<b>Total</b>} v={<span style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 18, color: C.jam }}>{eur(total)}</span>} /></div>
    </div>
  );
}
function Row({ l, v, c }) { return <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, padding: "3px 0", color: c || C.ink }}><span>{l}</span><span>{v}</span></div>; }
function Switch({ on, onClick }) {
  return <button onClick={onClick} className="ca-tap" style={{ width: 52, height: 30, borderRadius: 30, border: "none", cursor: "pointer", background: on ? C.jam : "#16140f26", position: "relative", flexShrink: 0 }}><span style={{ position: "absolute", top: 3, left: on ? 25 : 3, width: 24, height: 24, borderRadius: "50%", background: "#fff", transition: "left .2s", boxShadow: "0 1px 3px #0003" }} /></button>;
}

/* ---------------- Conteneurs séparés (1 site, 2 espaces) ---------------- */
const SEED_PROMOS = [{ code: "SAVEURS10", pct: 10, active: true }];
const SEED_PROFILE = { name: "Comme Avant", tag: "Confitures, gourmandises & produits locaux", tagline: "Des goûts et des saveurs d'antan, par amour du goût du vrai.", tel: "06 13 54 52 24", email: "confituresetgourmandise@gmail.com", wa: "33613545224", site: "https://confiture-et-gourmandise.vercel.app", pin: "1234" };

// Filet de sécurité : si un fragment JS périmé (après déploiement) échoue à charger, on recharge une seule fois au lieu de laisser l'écran blanc.
function useChunkErrorRecovery() {
  useEffect(() => {
    const t = setTimeout(() => { try { sessionStorage.removeItem("ca_chunk_reload"); } catch (e) {} }, 8000);
    const isChunkError = (msg) => typeof msg === "string" && /Loading chunk|ChunkLoadError|dynamically imported module|Importing a module script failed/i.test(msg);
    const reloadOnce = () => {
      try { if (sessionStorage.getItem("ca_chunk_reload") === "1") return; sessionStorage.setItem("ca_chunk_reload", "1"); } catch (e) {}
      window.location.reload();
    };
    const onError = (e) => { if (isChunkError(e && e.message)) reloadOnce(); };
    const onRejection = (e) => { const msg = (e && e.reason && e.reason.message) || String((e && e.reason) || ""); if (isChunkError(msg)) reloadOnce(); };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => { clearTimeout(t); window.removeEventListener("error", onError); window.removeEventListener("unhandledrejection", onRejection); };
  }, []);
}

function Header({ profile, badge }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 18px", borderBottom: `1px solid ${C.line}`, background: C.paper }}>
      {/* minWidth: 0 sur le groupe de gauche : sans lui il refuse de rétrécir et pousse le badge
          hors de l'écran — 13 px de débordement horizontal sur un téléphone de 390 px. */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flex: 1 }}>
        <div style={{ width: 32, height: 32, borderRadius: 9, background: C.board, display: "grid", placeItems: "center", flexShrink: 0 }}><Store size={16} color={C.chalk} /></div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: LOGOFONT, fontSize: 22, lineHeight: 1.1, color: C.jam, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{profile.name}</div>
          <div className="hdr-tag" style={{ fontSize: 13, fontWeight: 600, letterSpacing: ".04em", lineHeight: 1.35, marginTop: 3, textTransform: "uppercase", color: C.soft2, maxWidth: 290 }}>{profile.tag}</div>
        </div>
      </div>
      {badge && <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13.5, fontWeight: 600, color: C.soft2, flexShrink: 0, whiteSpace: "nowrap", marginLeft: 10 }}><Lock size={13} /> {badge}</span>}
    </div>
  );
}

export function BoutiquePublique() {
  useChunkErrorRecovery();
  const [products, setProducts] = useState(SEED_PRODUCTS);
  const [promos] = useState(SEED_PROMOS);
  const [profile] = useState(SEED_PROFILE);
  const [announce, setAnnounce] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [parrain, setParrain] = useState("");
  useEffect(() => {
    let refCode = "";
    try { const r = new URLSearchParams(window.location.search).get("ref"); if (r) { setParrain(r); refCode = r; } } catch (e) {}
    if (!supabase) return;
    try {
      const key = "ca_visit_" + new Date().toISOString().slice(0, 10);
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, "1");
        const src = document.referrer ? "web" : "direct";
        supabase.rpc("track_visit", { p_path: window.location.pathname || "/", p_ref: refCode, p_source: src }).then(() => {}, () => {});
      }
    } catch (e) {}
    supabase.from("profile").select("announce_title, announce_body").eq("id", 1).maybeSingle().then(({ data }) => {
      if (data) setAnnounce({ title: data.announce_title || "", body: data.announce_body || "" });
    }, () => {});
    supabase.from("reviews").select("id, prenom, rating, comment, created_at").order("created_at", { ascending: false }).limit(50).then(({ data }) => {
      if (Array.isArray(data)) setReviews(data);
    }, () => {});
    supabase.from("products").select("*").order("sort", { ascending: true }).then(({ data }) => {
      if (Array.isArray(data) && data.length) setProducts(data.map(mapProduct));
    }, () => {});
  }, []);
  const addReview = async (r) => {
    setReviews((l) => [{ id: "tmp" + Date.now(), prenom: r.prenom, rating: r.rating, comment: r.comment, created_at: new Date().toISOString() }, ...l]);
    if (supabase) { try { await supabase.from("reviews").insert({ prenom: r.prenom, rating: r.rating, comment: r.comment }); } catch (e) {} }
  };
  const paymentEnabled = false;
  const [orders, setOrders] = useState([]);
  const [clients, setClients] = useState([]);
  const [step, setStep] = useState("welcome");
  const [intent, setIntent] = useState("order");
  const [shopFocus, setShopFocus] = useState(null);
  const [cust, setCust] = useState({ prenom: "", nom: "", tel: "", email: "" });
  const [returning, setReturning] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("ca_cust");
      // tout le monde arrive sur l'accueil (offres de Noël, box) ; la fiche est demandée au moment de commander
      if (saved) { const c = JSON.parse(saved); if (c && c.prenom) { setCust(c); setReturning(true); } }
    } catch (e) {}
  }, []);
  const [cart, setCart] = useState({});
  const [mode, setMode] = useState("retrait");
  const [pickupDay, setPickupDay] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [applied, setApplied] = useState(null);
  const [lastOrder, setLastOrder] = useState(null);
  const cartLines = useMemo(() => Object.entries(cart).map(([id, q]) => ({ ...products.find((p) => p.id === id), qty: q })).filter((l) => l.qty > 0), [cart, products]);
  const sub = cartLines.reduce((s, l) => s + l.price * l.qty, 0);
  const discount = applied ? sub * (applied.pct / 100) : 0;
  const total = sub - discount;
  const count = cartLines.reduce((s, l) => s + l.qty, 0);
  // pas de plafond sur le stock : un produit epuise reste commandable ("sur commande"), et le stock n'est jamais expose au client
  const add = (id) => { if (!products.find((x) => x.id === id)) return; setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 })); };
  const sub1 = (id) => setCart((c) => ({ ...c, [id]: Math.max((c[id] || 0) - 1, 0) }));
  const [placing, setPlacing] = useState(false);
  const upsertClient = async (c) => {
    try { localStorage.setItem("ca_cust", JSON.stringify(c)); } catch (e) {}
    setReturning(true);
    setClients((list) => list.find((x) => x.email === c.email) ? list : [{ email: c.email, prenom: c.prenom, nom: c.nom, tel: c.tel, orders: 0, spent: 0, optin: !!c.optin }, ...list]);
    // le formulaire ne demande que prenom + nom + telephone : la fiche est enregistrée même sans email (RPC save_lead)
    if (supabase && (c.email || (c.tel || "").replace(/\D/g, "").length >= 6)) {
      try {
        const { error } = await supabase.rpc("save_lead", { p_prenom: c.prenom || "", p_nom: c.nom || "", p_tel: c.tel || "", p_email: c.email || "", p_opt_in: !!c.optin });
        if (error) { try { localStorage.setItem("ca_cust_pending", JSON.stringify(c)); } catch (e2) {} return false; }
        try { localStorage.removeItem("ca_cust_pending"); } catch (e3) {}
        return true;
      } catch (e) {
        try { localStorage.setItem("ca_cust_pending", JSON.stringify(c)); } catch (e4) {}
        return false;
      }
    }
    return true;
  };
  // un contact dont l'enregistrement avait échoué (réseau instable) est rejoué à la prochaine ouverture
  useEffect(() => { try { const raw = localStorage.getItem("ca_cust_pending"); if (raw) upsertClient(JSON.parse(raw)); } catch (e) {} }, []);
  // La commande est transmise par WhatsApp : prenom + nom + telephone suffisent (email facultatif, cf. CLAUDE.md 6.1)
  const custOk = !!(cust.prenom && cust.prenom.trim() && cust.nom && cust.nom.trim() && cust.tel && cust.tel.replace(/\D/g, "").length >= 6);
  const placeOrder = async () => {
    if (!custOk) { setStep("coords"); return; }
    if (placing) return;
    const id = "C-" + (1043 + orders.length);
    const oid = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : (Date.now() + "-" + Math.random().toString(36).slice(2));
    const o = { id, oid, name: `${cust.prenom} ${cust.nom}`.trim(), email: cust.email, tel: cust.tel, items: count, total, mode: "retrait", pickup: pickupDay, date: "Auj.", status: "À préparer", paid: false, lines: cartLines.map((l) => ({ pid: l.id, name: l.name, unit: l.unit, qty: l.qty, price: l.price })) };
    setOrders((l) => [o, ...l]);
    setLastOrder({ ...o, lines: cartLines });
    setPlacing(true);
    if (supabase) {
      try {
        await supabase.rpc("save_lead", { p_prenom: cust.prenom || "", p_nom: cust.nom || "", p_tel: cust.tel || "", p_email: cust.email || "", p_opt_in: !!cust.optin });
        const recapTxt = `COMMANDE ${o.id}\n${o.name} · ${o.tel} · ${o.email}\n${cartLines.map((l) => `${l.qty}x ${l.name} (${l.unit}) — ${eur(l.price * l.qty)}`).join("\n")}\nTotal : ${eur(total)}\nRetrait : ${pickupDay || "à convenir"}`;
        const { error } = await supabase.from("orders").insert({ id: oid, name: o.name, email: o.email, tel: o.tel, items_count: count, total, mode: "retrait", pickup: pickupDay, status: "À préparer", paid: false, parrain: parrain || "", recap: recapTxt, wa_sent: false });
        if (!error) {
          // on enregistre l'identifiant du produit : c'est lui qui permettra de sortir le bon article du stock à la remise
          await supabase.from("order_items").insert(cartLines.map((l) => ({ order_id: oid, product_id: l.id || null, product_name: l.name, unit: l.unit, qty: l.qty, unit_price: l.price })));
        } else {
          try { localStorage.setItem("ca_order_pending", JSON.stringify({ o, lines: cartLines, pickupDay, parrain })); } catch (e5) {}
        }
      } catch (e) {
        try { localStorage.setItem("ca_order_pending", JSON.stringify({ o, lines: cartLines, pickupDay, parrain })); } catch (e6) {}
      }
    }
    setPlacing(false);
    setStep("done");
  };
  const resetClient = () => { setStep("welcome"); setIntent("order"); setCart({}); setApplied(null); setPromoInput(""); setCust({ prenom: "", nom: "", tel: "", email: "" }); setMode("retrait"); setPickupDay(""); };
  return (
    <div style={{ fontFamily: SANS, background: C.cream, color: C.ink, minHeight: "100vh" }}>
      <style>{FONT}</style>
      {step !== "coords" && <Announce title={announce?.title} body={announce?.body} onOpen={() => { setIntent("order"); setShopFocus(/no[eë]l|f[eê]te|cadeau|pain d/i.test(((announce && announce.title) || "") + " " + ((announce && announce.body) || "")) ? "fetes:" + Date.now() : null); setStep("shop"); }} />}
      <Header profile={profile} />
      <ClientView {...{ shopFocus, setShopFocus, step, setStep, intent, setIntent, cust, setCust, products, cartLines, cart, add, sub1, sub, discount, total, count, mode, setMode, pickupDay, setPickupDay, promoInput, setPromoInput, applied, setApplied, promos, paymentEnabled, placeOrder, placing, upsertClient, lastOrder, resetClient, profile, returning, reviews, addReview }} />
    </div>
  );
}

const mapProduct = (p) => ({ id: p.id, name: p.name, cat: p.cat, unit: p.unit, price: Number(p.price) || 0, cost: Number(p.cost) || 0, coef: Number(p.coef) || 0, stock: p.stock == null ? 0 : p.stock, illu: p.illu, col: p.col, soon: !!p.soon, active: p.active !== false });
const mapOrderRow = (o) => {
  const d = new Date(o.created_at);
  const sameDay = d.toDateString() === new Date().toDateString();
  const date = sameDay ? "Auj." : d.toLocaleDateString("fr-FR", { weekday: "short", day: "2-digit", month: "short" });
  return { id: o.ref, oid: o.id, name: o.name, email: o.email, tel: o.tel, items: o.items_count, total: Number(o.total) || 0, pickup: o.pickup, date, ts: new Date(o.created_at).getTime(), status: o.status, paid: o.paid, parrain: o.parrain || "", waSent: !!o.wa_sent, recap: o.recap || "", lines: (o.items || []).map((i) => ({ pid: i.pid || null, name: i.name, unit: i.unit, qty: i.qty, price: Number(i.price) || 0 })) };
};

export function EspacePro() {
  useChunkErrorRecovery();
  const [products, setProducts] = useState(SEED_PRODUCTS);
  const [orders, setOrders] = useState(SEED_ORDERS);
  const [sales, setSales] = useState(SEED_SALES);
  const [clients, setClients] = useState(SEED_CLIENTS);
  const [promos, setPromos] = useState(SEED_PROMOS);
  const [visits, setVisits] = useState([]);
  const [batches, setBatches] = useState([]);
  const [rendement, setRendement] = useState(64.3);
  const [paymentEnabled, setPaymentEnabled] = useState(false);
  const [profile, setProfile] = useState(SEED_PROFILE);
  const [proAuth, setProAuth] = useState(false);
  const [pass, setPass] = useState(null);
  const [loading, setLoading] = useState(false);
  // sansProduits : utilisé par le rafraîchissement automatique, pour ne jamais écraser un stock
  // en cours d'écriture (fermeture de vente, validation de fournée) par une version périmée
  const refresh = async (p, sansProduits) => {
    const key = p || pass;
    if (!supabase || !key) return;
    setLoading(true);
    try {
      const [ro, rc, rs, rp, rv, rb] = await Promise.all([
        supabase.rpc("admin_orders", { pass: key }),
        supabase.rpc("admin_customers", { pass: key }),
        supabase.rpc("admin_sales", { pass: key }),
        supabase.from("products").select("*").order("sort", { ascending: true }),
        supabase.rpc("admin_visits", { pass: key }),
        supabase.rpc("admin_batches", { pass: key }),
      ]);
      if (ro && Array.isArray(ro.data)) setOrders(ro.data.map(mapOrderRow));
      if (rc && Array.isArray(rc.data)) setClients(rc.data.map((c) => ({ email: c.email || "", prenom: c.prenom, nom: c.nom, tel: c.tel, orders: c.orders, spent: Number(c.spent) || 0, optin: c.opt_in, adresse: c.adresse || "", cp: c.cp || "", ville: c.ville || "", notes: c.notes || "", created_at: c.created_at || null })));
      // on conserve pid et offert : ce sont eux qui permettent d'agréger par produit (et non par nom, cf. CLAUDE.md 8) et de sortir les offerts du CA
      if (rs && Array.isArray(rs.data)) setSales(rs.data.map((s) => ({ id: s.id, ts: new Date(s.ts).getTime(), total: Number(s.total) || 0, count: s.count, items: (s.items || []).map((i) => ({ pid: i.pid || null, name: i.name, qty: i.qty, price: Number(i.price) || 0, cost: Number(i.cost) || 0, offert: !!i.offert, unit: i.unit || "", ...(i.stockOut != null ? { stockOut: Number(i.stockOut) || 0 } : {}) })) })));
      if (!sansProduits && rp && Array.isArray(rp.data) && rp.data.length) setProducts(rp.data.map(mapProduct));
      if (rv && Array.isArray(rv.data)) setVisits(rv.data.map((v) => ({ ts: new Date(v.ts).getTime(), path: v.path, ref: v.ref, source: v.source })));
      if (rb && rb.data && Array.isArray(rb.data.batches)) setBatches(rb.data.batches);
      if (rb && rb.data && rb.data.rendement != null) setRendement(Number(rb.data.rendement) || 64.3);
    } catch (e) {}
    finally { setLoading(false); }
  };
  const onAuth = (p, rester) => {
    if (rester) { try { localStorage.setItem("ca_admin_pass", p); } catch (e) {} }
    setPass(p); setProAuth(true); refresh(p);
  };
  const logout = () => { try { localStorage.removeItem("ca_admin_pass"); } catch (e) {} setProAuth(false); setPass(null); };
  // reconnexion silencieuse si « rester connecté » a été coché sur cet appareil
  useEffect(() => {
    let p = null;
    try { p = localStorage.getItem("ca_admin_pass"); } catch (e) {}
    if (!p || !supabase) return;
    supabase.rpc("admin_check", { pass: p }).then(({ data }) => { if (data === true) onAuth(p); else { try { localStorage.removeItem("ca_admin_pass"); } catch (e) {} } }, () => {});
  }, []);
  useEffect(() => {
    if (!proAuth || !pass) return;
    const onFocus = () => refresh(pass);
    const onVis = () => { if (!document.hidden) refresh(pass); };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVis);
    const iv = setInterval(() => { if (!document.hidden) refresh(pass, true); }, 60000);
    return () => { window.removeEventListener("focus", onFocus); document.removeEventListener("visibilitychange", onVis); clearInterval(iv); };
  }, [proAuth, pass]);
  return (
    <div style={{ fontFamily: SANS, background: C.cream, color: C.ink, minHeight: "100vh" }}>
      <style>{FONT}</style>
      <Header profile={profile} badge="Espace commerçant" />
      {proAuth
        ? <ProView {...{ sales, setSales, orders, setOrders, products, setProducts, clients, promos, setPromos, paymentEnabled, setPaymentEnabled, profile, setProfile, onLogout: logout, onRefresh: () => refresh(), loading, pass, visits, batches, rendement }} />
        : <ProLogin pin={profile.pin} onOk={onAuth} />}
      <InstallBanner admin />
    </div>
  );
}

/* ---------------- Extras : retour client, WhatsApp, install, nouveauté ---------------- */
// Annonce "nouveauté" (modifiable plus tard depuis l'espace pro / Supabase)

function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

function WhatsAppBtn({ profile, tile }) {
  const mounted = useMounted();
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const check = () => { const h = new Date().getHours(); setOpen(h >= 9 && h < 18); };
    check();
    const id = setInterval(check, 60000);
    return () => clearInterval(id);
  }, []);
  if (!mounted) return null;
  if (tile) return <ActionTile icon={<MessageCircle size={20} />} label={open ? "WhatsApp" : "9h-18h"} color="#1FA855" href={open ? `https://wa.me/${profile.wa}?text=${encodeURIComponent(profile.name + " — Bonjour ! J'ai une question au sujet de vos confitures et gourmandises.")}` : undefined} onClick={() => {}} />;
  if (open) {
    return (
      <a href={`https://wa.me/${profile.wa}?text=${encodeURIComponent(profile.name + " — Bonjour ! J'ai une question au sujet de vos confitures et gourmandises.")}`} target="_blank" rel="noreferrer" className="ca-tap"
        style={{ width: "100%", marginTop: 12, background: "#1FA855", color: "#fff", borderRadius: 13, padding: "13px 18px", fontWeight: 600, fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 9, textDecoration: "none", boxSizing: "border-box" }}>
        <MessageCircle size={16} /> Nous écrire sur WhatsApp
      </a>
    );
  }
  return (
    <div style={{ width: "100%", marginTop: 12, background: C.cream, color: C.soft2, border: `1px solid ${C.line}`, borderRadius: 13, padding: "13px 18px", fontWeight: 600, fontSize: 13.5, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxSizing: "border-box" }}>
      <MessageCircle size={15} /> WhatsApp · disponible de 9h à 18h
    </div>
  );
}

function InstallTip() {
  const mounted = useMounted();
  const [deferred, setDeferred] = useState(null);
  const [ios, setIos] = useState(false);
  const [showIos, setShowIos] = useState(false);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    try {
      const ua = navigator.userAgent || "";
      const isIos = /iphone|ipad|ipod/i.test(ua) && !/crios|fxios/i.test(ua);
      const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
      setIos(isIos);
      setInstalled(standalone);
    } catch (e) {}
    const handler = (e) => { e.preventDefault(); setDeferred(e); };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);
  if (!mounted || installed) return null;
  const btn = { width: "100%", marginTop: 10, background: "transparent", color: C.soft2, border: `1.5px dashed ${C.line}`, borderRadius: 13, padding: "12px 16px", fontWeight: 600, fontSize: 13.5, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 };
  if (deferred) {
    return (
      <button className="ca-tap" style={btn} onClick={async () => { deferred.prompt(); try { await deferred.userChoice; } catch (e) {} setDeferred(null); }}>
        <Smartphone size={15} /> Installer l'appli sur mon écran d'accueil
      </button>
    );
  }
  if (ios) {
    return (
      <>
        <button className="ca-tap" style={btn} onClick={() => setShowIos((s) => !s)}>
          <Smartphone size={15} /> Ajouter à l'écran d'accueil
        </button>
        {showIos && (
          <div style={{ marginTop: 8, background: C.cream, border: `1px solid ${C.line}`, borderRadius: 12, padding: "11px 13px", fontSize: 13.5, color: C.ink, lineHeight: 1.5, textAlign: "left" }}>
            Touchez <b>Partager</b> <Send size={12} /> en bas de Safari, puis <b>« Sur l'écran d'accueil »</b>. L'icône Comme Avant apparaîtra comme une appli.
          </div>
        )}
      </>
    );
  }
  return null;
}

function Announce({ title, body, onOpen }) {
  const mounted = useMounted();
  const [show, setShow] = useState(false);
  // plus de texte de repli : un bandeau retiré (titre et texte vides) ne doit rien afficher
  const t = title || ""; const b = body || "";
  let h = 0; const brut = t + "|" + b; for (let i = 0; i < brut.length; i++) h = (h * 31 + brut.charCodeAt(i)) | 0;
  const key = "ca_seen_" + h;
  useEffect(() => { try { if (localStorage.getItem(key) !== "1") setShow(true); else setShow(false); } catch (e) { setShow(true); } }, [key]);
  if (!mounted || !show || (!t && !b)) return null;
  const close = (e) => { if (e) e.stopPropagation(); try { localStorage.setItem(key, "1"); } catch (e2) {} setShow(false); };
  return (
    <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 90, display: "flex", justifyContent: "center", padding: "max(10px, env(safe-area-inset-top)) 12px 0", pointerEvents: "none" }}>
      <div className="ca-anim" onClick={() => { if (onOpen) { onOpen(); setShow(false); } }} role={onOpen ? "button" : undefined} style={{ pointerEvents: "auto", width: "100%", maxWidth: 460, background: C.board, color: C.chalk, borderRadius: 15, padding: "14px 14px 14px 16px", display: "flex", gap: 12, alignItems: "flex-start", boxShadow: "0 16px 34px -14px #16140fcc", cursor: onOpen ? "pointer" : "default" }}>
        <div style={{ width: 40, height: 40, borderRadius: 11, background: C.jam, display: "grid", placeItems: "center", flexShrink: 0 }}><Sparkles size={20} color={C.chalk} /></div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 15.5 }}>{t}</div>
          <div style={{ fontSize: 15, opacity: .9, lineHeight: 1.45, marginTop: 2 }}>{b}</div>
          {onOpen && <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 9, display: "inline-flex", alignItems: "center", gap: 5, background: C.jam, color: "#fff", borderRadius: 20, padding: "5px 12px" }}>Commander <ChevronRight size={14} /></div>}
        </div>
        <button onClick={close} aria-label="Fermer" style={{ background: "transparent", border: "none", color: C.chalk, cursor: "pointer", opacity: .7, padding: 2, lineHeight: 0, flexShrink: 0 }}><X size={18} /></button>
      </div>
    </div>
  );
}

// Bannière d'installation automatique (Android : invite native ; iOS : instructions)
function InstallBanner({ admin = false }) {
  const mounted = useMounted();
  const [deferred, setDeferred] = useState(null);
  const [show, setShow] = useState(false);
  const [plat, setPlat] = useState(null);
  const [steps, setSteps] = useState(false);
  const KEY = admin ? "ca_install_dismiss_admin" : "ca_install_dismiss";
  useEffect(() => {
    if ("serviceWorker" in navigator) { navigator.serviceWorker.register("/sw.js").catch(() => {}); }
    let t, t2, gotPrompt = false;
    try {
      const ua = navigator.userAgent || "";
      const isIos = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      const isAndroid = /android/i.test(ua);
      const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
      const dismissed = localStorage.getItem(KEY) === "1";
      if (!standalone && !dismissed) {
        if (isIos) { setPlat("ios"); t = setTimeout(() => setShow(true), admin ? 600 : 1400); }
        else if (isAndroid) { setPlat("android"); t2 = setTimeout(() => { if (admin || !gotPrompt) setShow(true); }, admin ? 600 : 3500); }
      }
    } catch (e) {}
    if (!admin) {
      const handler = (e) => { e.preventDefault(); gotPrompt = true; setDeferred(e); try { if (localStorage.getItem(KEY) !== "1") setShow(true); } catch (_) {} };
      window.addEventListener("beforeinstallprompt", handler);
      return () => { window.removeEventListener("beforeinstallprompt", handler); if (t) clearTimeout(t); if (t2) clearTimeout(t2); };
    }
    return () => { if (t) clearTimeout(t); if (t2) clearTimeout(t2); };
  }, []);
  if (!mounted || !show) return null;
  const close = () => { try { localStorage.setItem(KEY, "1"); } catch (e) {} setShow(false); setSteps(false); };
  const install = async () => { try { deferred.prompt(); await deferred.userChoice; } catch (e) {} setDeferred(null); setShow(false); };
  const ShareGlyph = ({ s = 20, c = C.jam }) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12" /><path d="M8 7l4-4 4 4" /><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /></svg>
  );
  const title = admin ? "Installer l'Espace Pro" : "Installer l'appli Comme Avant";
  const sub = admin
    ? <>Ajoutez le raccourci <b>Espace Pro</b> à votre écran d'accueil.</>
    : deferred ? <>Accès direct depuis votre écran d'accueil.</>
      : plat === "ios" ? <>Ajoutez la boutique à votre écran d'accueil en 3 étapes.</>
        : <>Menu <b>⋮</b> du navigateur puis <b>« Installer l'application »</b>.</>;
  const iosSteps = [
    <>Touchez l'icône <b>Partager</b> en bas de Safari <span style={{ verticalAlign: "middle", display: "inline-flex" }}><ShareGlyph s={16} /></span> (en haut sur iPad).</>,
    <>Faites défiler et choisissez <b>« Sur l'écran d'accueil »</b>.</>,
    <>Touchez <b>Ajouter</b> — l'icône apparaît sur votre écran d'accueil.</>,
  ];
  const androidSteps = [
    <>Touchez le menu <b>⋮</b> en haut à droite de Chrome.</>,
    <>Choisissez <b>« Ajouter à l'écran d'accueil »</b>.</>,
    <>Touchez <b>Ajouter</b> — le raccourci apparaît sur votre écran.</>,
  ];
  const stepsList = plat === "ios" ? iosSteps : androidSteps;
  const showStepsBtn = admin || plat === "ios";
  return (
    <>
      {steps && (
        <div onClick={() => setSteps(false)} style={{ position: "fixed", inset: 0, zIndex: 80, background: "#16140fcc", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px 12px", overflowY: "auto" }}>
          <div className="ca-anim" onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 460, background: C.paper, color: C.ink, borderRadius: 20, padding: "20px 18px", boxShadow: "0 24px 60px -16px #000" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 22, color: C.jam }}>{admin ? "Raccourci Espace Pro" : "Installer"} · {plat === "ios" ? "iPhone" : "Android"}</div>
              <button onClick={() => setSteps(false)} aria-label="Fermer" style={{ background: "transparent", border: "none", color: C.soft2, cursor: "pointer", padding: 2, lineHeight: 0 }}><X size={20} /></button>
            </div>
            {stepsList.map((row, i) => (
              <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 12 }}>
                <div style={{ width: 26, height: 26, borderRadius: 13, background: C.jam, color: "#fff", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 14, flexShrink: 0 }}>{i + 1}</div>
                <div style={{ fontSize: 15, lineHeight: 1.45, paddingTop: 2 }}>{row}</div>
              </div>
            ))}
            <div style={{ fontSize: 13.5, color: C.soft2, lineHeight: 1.45, background: C.cream, borderRadius: 10, padding: "10px 12px", marginTop: 4 }}>
              {plat === "ios"
                ? <>Cette option n'existe que dans <b>Safari</b>. Si vous avez ouvert le lien depuis Instagram, un mail ou Chrome, ouvrez-le d'abord dans Safari (menu <b>···</b> → <b>Ouvrir dans Safari</b>).</>
                : <>{admin ? "Le raccourci ouvrira directement votre Espace Pro." : "Si le menu ne propose pas l'option, ouvrez la page dans Chrome."}</>}
            </div>
          </div>
        </div>
      )}
      <div style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 70, display: "flex", justifyContent: "center", padding: "0 12px max(12px, env(safe-area-inset-bottom))", pointerEvents: "none" }}>
        <div className="ca-anim" style={{ pointerEvents: "auto", width: "100%", maxWidth: 460, background: C.paper, color: C.ink, border: `1px solid ${C.line}`, borderRadius: 16, padding: "13px 13px 13px 15px", display: "flex", gap: 12, alignItems: "center", boxShadow: "0 18px 40px -16px #16140f88" }}>
          <div style={{ width: 42, height: 42, borderRadius: 11, background: admin ? C.board : C.jam, display: "grid", placeItems: "center", flexShrink: 0 }}>{admin ? <Lock size={18} color="#fff" /> : <Smartphone size={20} color="#fff" />}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 15.5 }}>{title}</div>
            <div style={{ fontSize: 14, color: C.soft2, marginTop: 1, lineHeight: 1.4 }}>{sub}</div>
          </div>
          {(!admin && deferred)
            ? <button onClick={install} className="ca-tap" style={{ background: C.jam, color: "#fff", border: "none", borderRadius: 11, padding: "10px 16px", fontWeight: 700, fontSize: 15, cursor: "pointer", flexShrink: 0 }}>Installer</button>
            : showStepsBtn
              ? <button onClick={() => setSteps(true)} className="ca-tap" style={{ background: C.jam, color: "#fff", border: "none", borderRadius: 11, padding: "10px 14px", fontWeight: 700, fontSize: 14, cursor: "pointer", flexShrink: 0 }}>Comment ?</button>
              : <Send size={18} color={C.jam} style={{ flexShrink: 0 }} />}
          <button onClick={close} aria-label="Fermer" style={{ background: "transparent", border: "none", color: C.soft2, cursor: "pointer", padding: 2, lineHeight: 0, flexShrink: 0 }}><X size={18} /></button>
        </div>
      </div>
    </>
  );
}

/* ---------------- STOCK : mouvements relatifs, partagés par la Caisse et l'onglet Commandes ---------------- */
const MSG_NON_ENREGISTRE = "Non enregistré — vérifiez la connexion";
const memeNomCaisse = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
// Même règle que cleProduit (ProStats), au niveau module : on résout d'abord la fiche (pid, sinon nom sans casse),
// jamais `pid || nom` qui coupe un même produit en deux lignes (CLAUDE.md 8).
function cleProduitDe(i, products) {
  const list = products || [];
  const p = (i.pid ? list.find((x) => x.id === i.pid) : null) || list.find((x) => memeNomCaisse(x.name, i.name)) || null;
  return p ? p.id : (String(i.name || "").trim().toLowerCase() || "—");
}
// Quantité qui sort du stock pour une ligne : hors offerts, hors article libre sans fiche (pas de pid).
const quantiteSortie = (it) => (it && it.pid && !it.offert && it.qty > 0 ? it.qty : 0);
// Quantité à REMETTRE : ce que la ligne a réellement sorti. Le plancher à 0 a pu en retenir une partie
// (stock 2, vente de 5 : 2 sortis, `stockOut: 2` mémorisé sur la ligne) ; rendre 5 créerait 3 unités fantômes.
const quantiteRendue = (it) => { const q = quantiteSortie(it); return it && it.stockOut != null ? Math.min(q, Math.max(0, Number(it.stockOut) || 0)) : q; };
const cumulParPid = (items, f) => { const d = {}; (items || []).forEach((it) => { const q = f(it); if (q) d[it.pid] = (d[it.pid] || 0) + q; }); return d; };
const retoursDe = (items) => cumulParPid(items, quantiteRendue);
const fusionneDeltas = (...maps) => { const acc = {}; maps.forEach((m) => Object.entries(m || {}).forEach(([k, v]) => { acc[k] = (acc[k] || 0) + v; })); Object.keys(acc).forEach((k) => { if (acc[k] === 0) delete acc[k]; }); return acc; };
const stockDe = (products) => { const m = {}; (products || []).forEach((p) => { m[p.id] = Number(p.stock) || 0; }); return m; };
// Plancher à 0 (la boutique teste `stock === 0` pour « sur commande » : un stock négatif la casserait).
// Renvoie les lignes annotées (`stockOut` seulement si une partie a été retenue) et les deltas négatifs.
function planSortie(items, stockInitial) {
  const reste = { ...stockInitial };
  const deltas = {};
  const out = (items || []).map((it) => {
    const n = { ...it }; delete n.stockOut;
    const q = quantiteSortie(n);
    if (!q || !Object.prototype.hasOwnProperty.call(reste, n.pid)) return n;
    const dispo = Math.max(0, Number(reste[n.pid]) || 0);
    const sortie = Math.min(q, dispo);
    reste[n.pid] = dispo - sortie;
    if (sortie > 0) deltas[n.pid] = (deltas[n.pid] || 0) - sortie;
    if (sortie < q) n.stockOut = sortie;
    return n;
  });
  return { items: out, deltas };
}
// supabase.rpc ne LÈVE PAS d'exception : il renvoie { error }. Un `catch {}` muet laissait croire
// qu'une écriture refusée avait réussi. Renvoie l'erreur, ou null.
async function appelerRpc(nom, args) {
  try { const r = await supabase.rpc(nom, args); return r && r.error ? r.error : null; } catch (e) { return e || new Error("réseau"); }
}
// Mouvement de stock RELATIF et atomique (admin_adjust_stock), jamais l'écriture absolue d'une valeur périmée.
// La base renvoie le nouveau stock : c'est lui qu'on affiche.
async function appliquerStock({ pass, deltas, products, setProducts }) {
  const ids = Object.keys(deltas || {}).filter((id) => deltas[id] !== 0);
  const echecs = [];
  if (ids.length === 0) return { ok: true, echecs };
  const nomDe = (id) => ((products || []).find((p) => p.id === id) || {}).name || id;
  const relatif = (id) => setProducts && setProducts((l) => l.map((p) => p.id === id ? { ...p, stock: Math.max(0, (Number(p.stock) || 0) + deltas[id]) } : p));
  const poser = (id, v) => setProducts && setProducts((l) => l.map((p) => p.id === id ? { ...p, stock: v } : p));
  for (const id of ids) {
    if (!(supabase && pass)) { relatif(id); continue; }
    let res = null; let err = null;
    try { res = await supabase.rpc("admin_adjust_stock", { pass, p_id: id, p_delta: deltas[id] }); err = res && res.error; } catch (e) { err = e || new Error("réseau"); }
    if (err) { echecs.push(nomDe(id)); continue; }
    let ns = res && res.data != null ? Number(res.data) : null;
    if (ns != null && !isNaN(ns) && ns < 0) {
      // stock local périmé : la base est descendue sous 0. On la ramène à 0 par un second mouvement relatif.
      const e2 = await appelerRpc("admin_adjust_stock", { pass, p_id: id, p_delta: -ns });
      if (!e2) ns = 0;
    }
    if (ns != null && !isNaN(ns)) poser(id, Math.max(0, ns)); else relatif(id);
  }
  return { ok: echecs.length === 0, echecs };
}
const MSG_STOCK = (echecs) => `Stock non mis à jour pour ${echecs.join(", ")} — corrigez-le dans Produits (${MSG_NON_ENREGISTRE.toLowerCase()}).`;
// UNE SEULE fonction pour tout ce qui touche une commande ET son stock (Caisse « Valider le retrait »,
// onglet Commandes, modification, suppression). Règle : seules les commandes « Remise » sont sorties du stock.
//   -> passer à Remise sort les articles ; quitter Remise ou supprimer une Remise les remet ;
//   -> modifier les lignes d'une Remise applique la seule différence ;
//   -> idempotente : l'état de départ est relu au moment de l'appel et un verrou refuse le double appui,
//      donc une commande déjà Remise ne redécrémente JAMAIS.
// Limite connue : order_items n'a pas de colonne pour mémoriser un plancher à 0 ; pour une commande, un
// retour rend donc la quantité commandée (écart possible seulement si le stock avait été retenu à 0).
const _verrousCommandes = new Set();
async function enregistrerCommande({ pass, o, patch, ordersRef, productsRef, setOrders, setProducts }) {
  if (_verrousCommandes.has(o.id)) return { ok: false, occupe: true };
  _verrousCommandes.add(o.id);
  try {
    const courante = (ordersRef.current || []).find((x) => x.id === o.id) || o;
    const avant = { status: courante.status, lines: courante.lines || [] };
    const supprimer = !!patch.supprimer;
    const apres = supprimer ? null : { status: patch.status != null ? patch.status : avant.status, lines: patch.lines != null ? patch.lines : avant.lines };
    const sortiAvant = avant.status === "Remise";
    const sortiApres = !!apres && apres.status === "Remise";
    const cle = (l) => JSON.stringify((l || []).map((i) => [i.pid || i.name, i.qty]));
    const memesLignes = !!apres && cle(avant.lines) === cle(apres.lines);
    const rien = !supprimer && apres.status === avant.status && patch.lines == null && patch.pickup == null;
    if (rien) return { ok: true, rien: true };
    // mouvements de stock
    let deltas = {}; let lignes = apres ? apres.lines : [];
    if (!(sortiAvant && sortiApres && memesLignes)) {
      const retours = sortiAvant ? retoursDe(avant.lines) : {};
      const stock = stockDe(productsRef.current);
      Object.entries(retours).forEach(([k, v]) => { if (k in stock) stock[k] += v; });
      const plan = sortiApres ? planSortie(apres.lines, stock) : { items: lignes, deltas: {} };
      lignes = plan.items; deltas = fusionneDeltas(retours, plan.deltas);
    }
    const total = (apres ? apres.lines : []).reduce((a, i) => a + (Number(i.price) || 0) * i.qty, 0);
    const count = (apres ? apres.lines : []).reduce((a, i) => a + i.qty, 0);
    // affichage immédiat, annulé si la base refuse
    setOrders((l) => supprimer ? l.filter((x) => x.id !== o.id) : l.map((x) => x.id === o.id ? { ...x, status: apres.status, paid: (sortiApres && !sortiAvant) ? true : x.paid, ...(patch.lines != null ? { lines: apres.lines, total, items: count } : {}), ...(patch.pickup != null ? { pickup: patch.pickup } : {}) } : x));
    if (supabase && pass && o.oid) {
      let err = null;
      if (supprimer) err = await appelerRpc("admin_delete_order", { pass, p_oid: o.oid });
      else if (patch.lines != null || patch.pickup != null) {
        err = await appelerRpc("admin_update_order", { pass, p_oid: o.oid, p_items: apres.lines, p_total: total, p_count: count, p_pickup: patch.pickup != null ? patch.pickup : (courante.pickup || ""), p_status: apres.status });
        if (!err && sortiApres && !sortiAvant) err = await appelerRpc("admin_validate_order", { pass, p_oid: o.oid });
      } else if (sortiApres && !sortiAvant) err = await appelerRpc("admin_validate_order", { pass, p_oid: o.oid });
      else err = await appelerRpc("admin_set_order_status", { pass, p_oid: o.oid, p_status: apres.status });
      if (err) {
        setOrders((l) => l.some((x) => x.id === o.id) ? l.map((x) => x.id === o.id ? courante : x) : [courante, ...l]);
        return { ok: false, erreur: MSG_NON_ENREGISTRE };
      }
    }
    const r = await appliquerStock({ pass, deltas, products: productsRef.current, setProducts });
    return r.ok ? { ok: true } : { ok: true, avertissement: MSG_STOCK(r.echecs) };
  } finally { _verrousCommandes.delete(o.id); }
}
function BandeauErreur({ msg, onClose }) {
  if (!msg) return null;
  return (
    <div role="alert" style={{ position: "sticky", top: 8, zIndex: 120, background: "#FBEDE8", border: `1.5px solid ${C.jam}`, color: C.jam, borderRadius: 12, padding: "10px 12px", marginBottom: 12, display: "flex", alignItems: "flex-start", gap: 9, fontSize: 13.5, fontWeight: 700, lineHeight: 1.35, boxShadow: "0 8px 20px -12px #16140f88" }}>
      <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
      <span style={{ flex: 1, minWidth: 0 }}>{msg}</span>
      <button onClick={onClose} aria-label="Fermer" style={{ background: "transparent", border: "none", color: C.jam, cursor: "pointer", padding: 2, lineHeight: 0, flexShrink: 0 }}><X size={16} /></button>
    </div>
  );
}

function ProCaisse({ products, setProducts, sales, setSales, pass, orders, setOrders }) {
  const ticketRef = useRef(null);
  const ordersRef = useRef(orders); ordersRef.current = orders;
  const productsRef = useRef(products); productsRef.current = products;
  const [erreur, setErreur] = useState(null);
  const [ticket, setTicket] = useState({});
  const ticketFirstSave = useRef(true);
  useEffect(() => {
    try { const raw = localStorage.getItem("ca_caisse_ticket"); if (raw) setTicket(JSON.parse(raw) || {}); } catch (e) {}
  }, []);
  useEffect(() => {
    if (ticketFirstSave.current) { ticketFirstSave.current = false; return; }
    try { localStorage.setItem("ca_caisse_ticket", JSON.stringify(ticket)); } catch (e) {}
  }, [ticket]);
  const [justClosed, setJustClosed] = useState(false);
  const [cat, setCat] = useState(null);
  // tiroirs repliés : « cmd » (commandes en cours), « refaire » (réassort), « jour » (date rétroactive)
  const [tiroir, setTiroir] = useState(null);
  const basculer = (k) => setTiroir((t) => (t === k ? null : k));
  const [histTout, setHistTout] = useState(false);
  const [retro, setRetro] = useState(false);
  const [saleDate, setSaleDate] = useState("");
  const [saleTime, setSaleTime] = useState("10:00");
  const retroFirstSave = useRef(true);
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem("ca_caisse_retro") || "{}");
      const today = new Date().toISOString().slice(0, 10);
      if (v.saleDate && v.saleDate !== today) {
        // date périmée (session d'un autre jour) : on repart sur aujourd'hui pour ne pas dater une vraie vente du jour sous la mauvaise date
        localStorage.removeItem("ca_caisse_retro");
      } else {
        if (v.retro) setRetro(true);
        if (v.saleDate) setSaleDate(v.saleDate);
        if (v.saleTime) setSaleTime(v.saleTime);
      }
    } catch (e) {}
  }, []);
  useEffect(() => {
    if (retroFirstSave.current) { retroFirstSave.current = false; return; }
    try { localStorage.setItem("ca_caisse_retro", JSON.stringify({ retro, saleDate, saleTime })); } catch (e) {}
  }, [retro, saleDate, saleTime]);
  const tsFor = () => {
    if (!retro || !saleDate) return Date.now();
    const d = new Date(saleDate + "T" + (saleTime || "10:00") + ":00");
    return isNaN(d.getTime()) ? Date.now() : d.getTime();
  };
  const sellable = products.filter((p) => !p.soon && p.active !== false);
  // réassort : mêmes règles que l'onglet Produits (en vente, pas « bientôt », 5 ou moins), le plus bas d'abord
  const aRefaire = sellable.filter((p) => (Number(p.stock) || 0) <= 5).sort((a, b) => (Number(a.stock) || 0) - (Number(b.stock) || 0));
  const epuises = aRefaire.filter((p) => (Number(p.stock) || 0) === 0);
  const cats = CAT_ORDER.filter((c) => sellable.some((p) => p.cat === c));
  const activeCat = cat && cats.includes(cat) ? cat : null; // null = « Tout »
  const catItems = activeCat ? sellable.filter((p) => p.cat === activeCat) : sellable;

  const add = (p, offert) => {
    setTicket((t) => ({ ...t, [p.id]: { name: p.name, unit: p.unit, price: p.price, offert: offert != null ? offert : (t[p.id]?.offert || false), custom: t[p.id]?.custom || p.custom || false, qty: (t[p.id]?.qty || 0) + 1 } }));
  };
  const dec = (pid) => setTicket((t) => { const cur = t[pid]; if (!cur) return t; const q = cur.qty - 1; const n = { ...t }; if (q <= 0) delete n[pid]; else n[pid] = { ...cur, qty: q }; return n; });
  const removeLine = (pid) => setTicket((t) => { const n = { ...t }; delete n[pid]; return n; });
  const addCustomLine = () => {
    const id = "custom-" + Date.now();
    setTicket((t) => ({ ...t, [id]: { name: "Article libre", unit: "pièce", price: 0, qty: 1, custom: true } }));
  };
  const setLineName = (pid, name) => setTicket((t) => { const cur = t[pid]; if (!cur) return t; return { ...t, [pid]: { ...cur, name } }; });
  const setLinePrice = (pid, price) => setTicket((t) => { const cur = t[pid]; if (!cur) return t; return { ...t, [pid]: { ...cur, price } }; });
  const toggleOffert = (pid) => setTicket((t) => { const cur = t[pid]; if (!cur) return t; return { ...t, [pid]: { ...cur, offert: !cur.offert } }; });
  const lines = Object.entries(ticket);
  const tCount = lines.reduce((a, [, l]) => a + l.qty, 0);
  const tTotal = lines.reduce((a, [, l]) => a + (l.offert ? 0 : l.qty * pfNum(l.price)), 0);
  const closingRef = useRef(false);
  const verrousVentes = useRef(new Set());
  const stockApres = async (deltas) => {
    const r = await appliquerStock({ pass, deltas, products: productsRef.current, setProducts });
    if (!r.ok) setErreur(MSG_STOCK(r.echecs));
  };
  const montrer = (r) => { if (!r) return; if (r.erreur) setErreur(r.erreur); else if (r.avertissement) setErreur(r.avertissement); };
  const ctxCmd = { pass, ordersRef, productsRef, setOrders, setProducts };

  const closeOrder = async () => {
    if (tCount === 0 || closingRef.current) return;
    closingRef.current = true;
    try {
      // on fige le conditionnement et le prix d'achat du jour sur la ligne : les fiches produit évoluent, pas l'historique
      const brut = lines.map(([pid, l]) => ({ pid, name: l.name, unit: l.unit || "", qty: l.qty, price: pfNum(l.price), offert: !!l.offert, cost: (products.find((p) => p.id === pid)?.cost) || 0 }));
      const { items, deltas } = planSortie(brut, stockDe(productsRef.current));
      const sid = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : (Date.now() + "-" + Math.random().toString(36).slice(2, 6));
      const ts = tsFor();
      const ticketAvant = ticket;
      setSales((o) => [{ id: sid, items, total: tTotal, count: tCount, ts }, ...o]);
      setTicket({});
      if (supabase) {
        let err = null;
        try { const r = await supabase.from("sales").insert({ id: sid, total: tTotal, count: tCount, items, ts: new Date(ts).toISOString() }); err = r && r.error; } catch (e) { err = e || new Error("réseau"); }
        if (err) {
          // la base a refusé : la vente n'existe pas. On la retire et on rend le ticket, rien ne sort du stock.
          setSales((o) => o.filter((x) => x.id !== sid));
          setTicket((t) => (Object.keys(t).length === 0 ? ticketAvant : t));
          setErreur("Vente non enregistrée — vérifiez la connexion. Le ticket est conservé, réessayez.");
          return;
        }
      }
      setJustClosed(true); setTimeout(() => setJustClosed(false), 1800);
      await stockApres(deltas);
    } finally { closingRef.current = false; }
  };
  const cancelOrder = async (id) => {
    const v = sales.find((x) => x.id === id);
    if (!v || verrousVentes.current.has(id)) return;
    if (!window.confirm(`Annuler cette vente de ${eur(v.total)} ?\n\nElle sera supprimée et le stock des articles vendus sera remis.`)) return;
    verrousVentes.current.add(id);
    try {
      setSales((o) => o.filter((x) => x.id !== id));
      if (supabase && pass) {
        const err = await appelerRpc("admin_delete_sale", { pass, p_sid: id });
        if (err) { setSales((o) => [v, ...o].sort((a, b) => b.ts - a.ts)); setErreur("Annulation non enregistrée — vérifiez la connexion. La vente est conservée."); return; }
      }
      // on rend exactement ce que la vente a réellement sorti (stockOut), pas davantage
      await stockApres(retoursDe(v.items));
    } finally { verrousVentes.current.delete(id); }
  };
  const [edit, setEdit] = useState(null);
  const [ebusy, setEbusy] = useState(false);
  const pad = (n) => String(n).padStart(2, "0");
  const openEdit = (s) => { const d = new Date(s.ts); setEdit({ id: s.id, items: s.items.map((i) => ({ ...i })), date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, time: `${pad(d.getHours())}:${pad(d.getMinutes())}` }); };
  const eTotal = edit ? edit.items.reduce((a, i) => a + i.price * i.qty, 0) : 0;
  const eQty = (k, d) => setEdit((e) => ({ ...e, items: e.items.map((i, idx) => idx === k ? { ...i, qty: Math.max(0, i.qty + d) } : i) }));
  const eRm = (k) => setEdit((e) => ({ ...e, items: e.items.filter((_, idx) => idx !== k) }));
  const eAdd = (p) => setEdit((e) => { const idx = e.items.findIndex((i) => i.pid ? i.pid === p.id : i.name === p.name); if (idx >= 0) return { ...e, items: e.items.map((i, k) => k === idx ? { ...i, qty: i.qty + 1 } : i) }; return { ...e, items: [...e.items, { pid: p.id, name: p.name, unit: p.unit, qty: 1, price: p.price, cost: p.cost || 0 }] }; });
  const eSave = async () => {
    if (ebusy || verrousVentes.current.has(edit.id)) return;
    setEbusy(true); verrousVentes.current.add(edit.id);
    try {
      const saisis = edit.items.filter((i) => i.qty > 0);
      const total = saisis.reduce((a, i) => a + i.price * i.qty, 0);
      const cnt = saisis.reduce((a, i) => a + i.qty, 0);
      const ts = new Date(edit.date + "T" + (edit.time || "10:00") + ":00").getTime();
      const avantVente = sales.find((x) => x.id === edit.id);
      const avant = (avantVente || {}).items || [];
      // retour exact de l'ancienne composition, puis nouvelle sortie plafonnée au stock disponible APRÈS ce retour
      const retours = retoursDe(avant);
      const stock = stockDe(productsRef.current);
      Object.entries(retours).forEach(([k, v]) => { if (k in stock) stock[k] += v; });
      const plan = planSortie(saisis, stock);
      const items = plan.items;
      const deltas = fusionneDeltas(retours, plan.deltas);
      if (saisis.length === 0) {
        setSales((l) => l.filter((x) => x.id !== edit.id));
        if (supabase && pass) {
          const err = await appelerRpc("admin_delete_sale", { pass, p_sid: edit.id });
          if (err) { if (avantVente) setSales((l) => [avantVente, ...l].sort((a, b) => b.ts - a.ts)); setErreur(MSG_NON_ENREGISTRE + ". La vente est conservée."); return; }
        }
        await stockApres(deltas);
        setEdit(null); return;
      }
      setSales((l) => l.map((x) => x.id === edit.id ? { ...x, items, total, count: cnt, ts } : x));
      if (supabase && pass) {
        const err = await appelerRpc("admin_update_sale", { pass, p_sid: edit.id, p_items: items, p_total: total, p_count: cnt, p_ts: new Date(ts).toISOString() });
        if (err) { if (avantVente) setSales((l) => l.map((x) => x.id === edit.id ? avantVente : x)); setErreur(MSG_NON_ENREGISTRE + ". La vente n'a pas été modifiée."); return; }
      }
      // on applique au stock la seule différence entre l'ancienne et la nouvelle composition
      await stockApres(deltas);
      setEdit(null);
    } finally { setEbusy(false); verrousVentes.current.delete(edit ? edit.id : ""); }
  };

  // « Valider le retrait » : même fonction partagée que le statut « Remise » de l'onglet Commandes.
  // Garde : une commande déjà Remise (ou en cours de traitement) ne bouge pas le stock une seconde fois.
  const validateOrder = async (o) => {
    const courante = (ordersRef.current || []).find((x) => x.id === o.id) || o;
    if (courante.status === "Remise") return;
    montrer(await enregistrerCommande({ ...ctxCmd, o, patch: { status: "Remise" } }));
  };
  const pending = (orders || []).filter((o) => o.status !== "Remise");
  const pendingByDate = {};
  pending.forEach((o) => { const k = o.date || "—"; (pendingByDate[k] = pendingByDate[k] || []).push(o); });
  const [oEdit, setOEdit] = useState(null);
  const [obusy, setObusy] = useState(false);
  const oOpen = (o) => setOEdit({ id: o.id, oid: o.oid, name: o.name, items: (o.lines || []).map((l) => ({ ...l })), pickup: o.pickup || "", status: o.status || "À préparer" });
  const oTotal = oEdit ? oEdit.items.reduce((a, i) => a + i.price * i.qty, 0) : 0;
  const oQ = (k, d) => setOEdit((e) => ({ ...e, items: e.items.map((i, idx) => idx === k ? { ...i, qty: Math.max(0, i.qty + d) } : i) }));
  const oRm = (k) => setOEdit((e) => ({ ...e, items: e.items.filter((_, idx) => idx !== k) }));
  const oAdd = (p) => setOEdit((e) => { const idx = e.items.findIndex((i) => i.pid ? i.pid === p.id : (i.name === p.name && i.unit === p.unit)); if (idx >= 0) return { ...e, items: e.items.map((i, k) => k === idx ? { ...i, qty: i.qty + 1 } : i) }; return { ...e, items: [...e.items, { pid: p.id, name: p.name, unit: p.unit, price: p.price, qty: 1 }] }; });
  const oSave = async () => {
    if (obusy) return; setObusy(true);
    try {
      const items = oEdit.items.filter((i) => i.qty > 0);
      const r = await enregistrerCommande({ ...ctxCmd, o: { id: oEdit.id, oid: oEdit.oid }, patch: { lines: items, pickup: oEdit.pickup, status: oEdit.status } });
      montrer(r);
      if (!r || r.ok) setOEdit(null);
    } finally { setObusy(false); }
  };
  const dayKey = (ts) => new Date(ts).toLocaleDateString("fr-FR", { weekday: "short", day: "2-digit", month: "short" });
  const hhmm = (ts) => new Date(ts).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  // Le récap suit le jour choisi dans le calendrier (aujourd'hui par défaut)
  const focusTs = (retro && saleDate) ? new Date(saleDate + "T12:00:00").getTime() : Date.now();
  const focusIsToday = !(retro && saleDate);
  const todayK = dayKey(focusTs);
  const todayOrders = sales.filter((o) => dayKey(o.ts) === todayK);
  // CA du jour = définition unique (caPeriode) : ventes en caisse + commandes en ligne retirées ce jour-là
  const jourDeb = new Date(focusTs); jourDeb.setHours(0, 0, 0, 0);
  const jourFin = new Date(jourDeb); jourFin.setDate(jourDeb.getDate() + 1);
  const caJour = caPeriode(sales, orders, jourDeb, jourFin);
  const todayTotal = caJour.total;

  // agrégé par fiche produit (cleProduitDe), jamais par nom : 15 noms sont partagés par plusieurs produits
  const byProd = {};
  todayOrders.forEach((o) => o.items.forEach((it) => {
    const k = cleProduitDe(it, products);
    byProd[k] = byProd[k] || { name: ((products.find((p) => p.id === k) || {}).name) || it.name, qty: 0, sum: 0 };
    byProd[k].qty += it.qty; byProd[k].sum += it.offert ? 0 : it.qty * it.price;
  }));
  const prodRows = Object.entries(byProd).sort((a, b) => b[1].sum - a[1].sum);

  const byHour = Array(24).fill(0);
  todayOrders.forEach((o) => { byHour[new Date(o.ts).getHours()] += o.total; });
  const maxHour = Math.max(1, ...byHour);
  const hoursActive = byHour.map((v, h) => [h, v]).filter(([h]) => h >= 7 && h <= 20);

  const byDay = {};
  sales.forEach((o) => { const k = dayKey(o.ts); byDay[k] = byDay[k] || { count: 0, sum: 0, ts: 0 }; byDay[k].count++; byDay[k].sum += o.total; byDay[k].ts = Math.max(byDay[k].ts, o.ts); });
  const dayRowsTous = Object.entries(byDay).sort((a, b) => b[1].ts - a[1].ts);
  const dayRows = histTout ? dayRowsTous : dayRowsTous.slice(0, 7);

  const card = { background: C.paper, border: `1px solid ${C.line}`, borderRadius: 14, padding: 16, marginBottom: 14 };
  const h2 = { fontSize: 13, letterSpacing: ".05em", textTransform: "uppercase", color: C.caramel, fontWeight: 700, marginBottom: 10 };
  const jourLabel = retro && saleDate ? new Date(saleDate + "T12:00:00").toLocaleDateString("fr-FR", { day: "2-digit", month: "long" }) : "aujourd'hui";
  const pastille = (actif, accent) => ({ display: "inline-flex", alignItems: "center", gap: 6, border: `1px solid ${actif ? (accent || C.jam) : C.line}`, background: actif ? "#fff" : C.paper, color: accent || C.ink, borderRadius: 999, padding: "8px 12px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", minHeight: 36 });
  const chev = (ouvert) => <ChevronDown size={14} color={C.soft} style={{ transform: ouvert ? "rotate(180deg)" : "none", transition: "transform .2s", flexShrink: 0 }} />;

  return (
    <div className="ca-anim caisse-root" style={{ paddingBottom: 24 }}>
      <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 40, color: C.jam, lineHeight: 1.15 }}>Caisse</div>
      <div className="caisse-sub" style={{ fontSize: 15, color: C.soft, marginBottom: 4, fontVariantNumeric: "lining-nums tabular-nums" }}>{focusIsToday ? "Aujourd'hui" : todayK} · <b style={{ fontWeight: 700 }}>{caJour.nbVentes} vente{caJour.nbVentes > 1 ? "s" : ""}</b> · <b style={{ fontWeight: 700 }}>{eur(todayTotal)}</b> <span style={{ fontSize: 12.5 }}>({caJour.articles} art.)</span></div>
      <div style={{ fontSize: 12, color: C.soft, marginBottom: 6, fontVariantNumeric: "lining-nums tabular-nums" }}>Caisse {eurF(caJour.caisse)} + commandes retirées {eurF(caJour.enLigne)}</div>
      <div className="caisse-hint" style={{ fontSize: 13, color: C.soft, marginBottom: 14 }}>Touchez les produits, puis « Encaisser » pour enregistrer la vente.</div>
      <BandeauErreur msg={erreur} onClose={() => setErreur(null)} />
      {justClosed && <div role="status" style={{ background: "#3F7A4B14", border: "1px solid #3F7A4B33", color: C.ok, borderRadius: 12, padding: "10px 14px", fontWeight: 700, fontSize: 13.5, marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}><Check size={16} /> Vente enregistrée</div>}

      <div className="caisse-work">
        <div className="caisse-products">
          {!activeCat ? (
            <div className="caisse-cats" role="list">
              {cats.map((c) => {
                const items = sellable.filter((p) => p.cat === c);
                const nSel = items.reduce((a, p) => a + (ticket[p.id] ? ticket[p.id].qty : 0), 0);
                return (
                  <button key={c} role="listitem" className="ccat ca-tap" onClick={() => setCat(c)} aria-label={`Ouvrir ${c}`}>
                    {nSel > 0 && <span className="ccat-badge">{nSel}</span>}
                    <span className="ccat-img"><Illu k={illuDe(items[0])} col={couleurDe(items[0])} s={128} /></span>
                    <span className="ccat-name">{c}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="caisse-seg" role="tablist">
              <button role="tab" aria-selected="false" className="ca-tap" onClick={() => setCat(null)}><LayoutGrid size={16} />Catégories</button>
              {cats.map((c) => (
                <button key={c} role="tab" aria-selected={c === activeCat} className={"ca-tap" + (c === activeCat ? " on" : "")} onClick={() => setCat(c)}><Illu k={illuDe(sellable.find((p) => p.cat === c))} col={couleurDe(sellable.find((p) => p.cat === c))} s={22} />{c}</button>
              ))}
            </div>
          )}
          {tCount > 0 && <button className="caisse-bar ca-tap" onClick={() => ticketRef.current && ticketRef.current.scrollIntoView({ behavior: "smooth", block: "start" })}><span>Vente en cours · {tCount} art.</span><span>{eur(tTotal)}</span></button>}
          {activeCat && <div className="caisse-grid" style={{ marginBottom: 14 }}>
            {catItems.map((p) => {
              const stockVal = p.stock == null ? null : Number(p.stock);
              const epuise = stockVal === 0;
              const q = ticket[p.id] ? ticket[p.id].qty : 0;
              return (
                <div key={p.id} className={q ? "cprod cprod-sel" : "cprod"}>
                  <button onClick={() => add(p)} className="cprod-main ca-tap" aria-label={`Ajouter ${p.name}`}>
                    <span className="cprod-img"><Illu k={illuDe(p)} col={couleurDe(p)} s={104} /></span>
                    <span className="cprod-name">{p.name}</span>
                    <span className="cprod-unit">
                      {(p.unit || "").split(/(\d+)/).map((t, i) => (i % 2 ? <b key={i}>{t}</b> : t))}
                      {/* le stock ne s'affiche que lorsqu'il compte : 5 ou moins */}
                      {stockVal != null && stockVal <= 5 && <span style={{ color: "#a6482a", fontWeight: 800, display: "inline-flex", alignItems: "center", gap: 3 }}><AlertTriangle size={13} />{epuise ? "sur commande" : `reste ${stockVal}`}</span>}
                    </span>
                    <span className="cprod-price">{p.price > 0 ? eur(p.price) : "—"}</span>
                  </button>
                  <div className="cprod-step">
                    {q > 0 && (
                      <span className="cprod-stepper">
                        <button onClick={() => dec(p.id)} aria-label={`Retirer un ${p.name}`} className="ca-tap"><Minus size={15} /></button>
                        <span>{q}</span>
                        <button onClick={() => add(p)} aria-label={`Ajouter un ${p.name}`} className="ca-tap"><Plus size={15} /></button>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>}

          {/* Gestion repliée : les produits d'abord. Un toucher ouvre le tiroir correspondant. */}
          <div className="caisse-pills" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            {pending.length > 0 && <button onClick={() => basculer("cmd")} className="ca-tap" style={pastille(tiroir === "cmd", C.caramel)}>{pending.length} commande{pending.length > 1 ? "s" : ""} à préparer {chev(tiroir === "cmd")}</button>}
            {aRefaire.length > 0 && <button onClick={() => basculer("refaire")} className="ca-tap" style={pastille(tiroir === "refaire", epuises.length ? C.jam : C.caramel)}><Package size={14} /> {aRefaire.length} à refaire {chev(tiroir === "refaire")}</button>}
            <button onClick={() => basculer("jour")} className="ca-tap" style={pastille(tiroir === "jour" || (retro && saleDate), retro && saleDate ? C.jam : C.ink)}><Calendar size={14} color={C.jam} /> Jour : {jourLabel} {chev(tiroir === "jour")}</button>
            <button onClick={addCustomLine} className="ca-tap" style={{ ...pastille(false, C.jam), borderStyle: "dashed" }}><Plus size={14} /> Article libre</button>
          </div>

          {tiroir === "refaire" && aRefaire.length > 0 && (
            <div style={{ ...card, border: `1px solid ${epuises.length ? C.jam + "55" : C.line}`, padding: "6px 14px 12px" }}>
              {aRefaire.slice(0, 12).map((p) => (
                <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 0", borderTop: `1px solid ${C.line}` }}>
                  <span style={{ flex: 1, minWidth: 0, fontSize: 13, color: C.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name} <span style={{ color: C.soft }}>· {p.unit}</span></span>
                  <span style={{ fontSize: 12.5, fontWeight: 800, color: "#fff", background: (Number(p.stock) || 0) === 0 ? C.jam : C.caramel, borderRadius: 6, padding: "3px 8px", flexShrink: 0 }}>{(Number(p.stock) || 0) === 0 ? "épuisé" : `reste ${p.stock}`}</span>
                </div>
              ))}
              {aRefaire.length > 12 && <div style={{ fontSize: 12.5, color: C.soft, paddingTop: 8 }}>+ {aRefaire.length - 12} autre(s) — voir l'onglet Produits.</div>}
            </div>
          )}

          {tiroir === "jour" && (
            <div style={{ background: retro ? "#7A2B330D" : C.paper, border: `1px solid ${retro ? C.jam + "66" : C.line}`, borderRadius: 14, padding: "13px 14px", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: C.ink, display: "flex", alignItems: "center", gap: 7 }}><Calendar size={16} color={C.jam} /> Jour de la vente · <span style={{ color: retro ? C.jam : C.ok }}>{jourLabel}</span></div>
                {retro && <button onClick={() => { setRetro(false); setSaleDate(""); }} className="ca-tap" style={{ border: `1px solid ${C.jam}`, background: C.jam, color: "#fff", borderRadius: 999, padding: "6px 13px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Aujourd'hui</button>}
              </div>
              <div style={{ marginTop: 12 }}><CalGrid sales={sales} selected={retro ? saleDate : ""} onPick={(iso) => { const today = new Date().toISOString().slice(0, 10); if (iso === today) { setRetro(false); setSaleDate(""); } else { setRetro(true); setSaleDate(iso); if (!saleTime) setSaleTime("10:00"); } }} /></div>
              {retro && saleDate && (
                <div style={{ marginTop: 11, paddingTop: 11, borderTop: `1px solid ${C.line}` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ flex: 1, fontSize: 12.5, color: C.jam, fontWeight: 700, lineHeight: 1.4 }}>Vente enregistrée pour le {new Date(saleDate + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "2-digit", month: "long" })}</div>
                    <div style={{ width: 104 }}><input type="time" value={saleTime} onChange={(e) => setSaleTime(e.target.value)} style={{ ...inp(), padding: "8px 10px", fontSize: 13 }} /></div>
                  </div>
                </div>
              )}
            </div>
          )}

          {tiroir === "cmd" && pending.length > 0 && (
            <div style={{ ...card, border: `1.5px solid ${C.caramel}66` }}>
              <div style={{ fontSize: 12, color: C.soft, marginBottom: 6 }}>Par date. « Modifier » pour ajouter/retirer un article ; « Valider le retrait » quand le client repart (remise + payée).</div>
              {Object.keys(pendingByDate).map((d) => (
                <div key={d} style={{ marginBottom: 6 }}>
                  <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 16, color: C.jam, textTransform: "capitalize", margin: "6px 0 2px" }}>{d}</div>
                  {pendingByDate[d].map((o) => (
                    <div key={o.id} style={{ padding: "9px 0", borderBottom: `1px solid ${C.line}` }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13.5, fontWeight: 700, color: C.ink }}>{o.name} <span style={{ color: C.soft, fontWeight: 500 }}>· {o.id}</span>{o.waSent === false && <span style={{ marginLeft: 6, fontSize: 12, fontWeight: 700, color: "#fff", background: C.caramel, borderRadius: 5, padding: "2px 5px", verticalAlign: "middle" }}>NON TRANSMISE</span>}</div>
                          <div style={{ fontSize: 12, color: C.soft, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{o.lines && o.lines.length ? o.lines.map((l) => `${l.qty}× ${l.name}`).join(", ") : `${o.items} art.`}</div>
                        </div>
                        <span style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 16, color: C.jam, flexShrink: 0 }}>{eur(o.total)}</span>
                      </div>
                      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                        <button onClick={() => oOpen(o)} className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.line}`, color: C.jam, borderRadius: 9, padding: "7px 12px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}><Settings size={13} /> Modifier</button>
                        <button onClick={() => validateOrder(o)} className="ca-tap" style={{ background: C.ok, color: "#fff", border: "none", borderRadius: 9, padding: "7px 12px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}><Check size={14} /> Valider le retrait</button>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="caisse-ticket" ref={ticketRef}>
          <div className="caisse-tkt">
            <div className="caisse-tkt-h"><span>Vente en cours</span>{tCount > 0 && <span style={{ fontSize: 12, fontWeight: 600, color: C.ok, display: "inline-flex", alignItems: "center", gap: 4, textTransform: "none", letterSpacing: 0 }}><Check size={12} /> sauvegardée</span>}</div>
            {tCount === 0 && <div style={{ fontSize: 13, color: C.soft, padding: "10px 0 2px" }}>Touchez un produit pour commencer une vente.</div>}
            {lines.map(([pid, l]) => (
              <div key={pid} className="caisse-tkt-l">
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {l.custom ? (
                    <input value={l.name || ""} onChange={(e) => setLineName(pid, e.target.value)} placeholder="Nom de l'article" style={{ flex: 1, minWidth: 0, fontSize: 14, fontWeight: 600, color: C.ink, border: `1px solid ${C.line}`, borderRadius: 7, padding: "5px 7px", background: "#fff" }} />
                  ) : (
                    <span style={{ flex: 1, fontSize: 15, color: C.ink, minWidth: 0 }}><b style={{ fontWeight: 700 }}>{l.qty}</b> × {l.name}{l.offert && <span style={{ marginLeft: 6, fontSize: 12, fontWeight: 800, color: "#fff", background: PF.good, borderRadius: 5, padding: "2px 6px", verticalAlign: "middle" }}>OFFERT</span>}</span>
                  )}
                  <span style={{ fontWeight: 700, fontSize: 15, color: l.offert ? C.soft : C.ink, flexShrink: 0 }}>{eur(l.offert ? 0 : l.qty * pfNum(l.price))}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
                  <button onClick={() => dec(pid)} aria-label="Retirer un" className="ca-tap" style={{ width: 28, height: 28, borderRadius: 8, border: `1px solid ${C.line}`, background: "#fff", cursor: "pointer", display: "grid", placeItems: "center" }}><Minus size={13} /></button>
                  <span style={{ minWidth: 16, textAlign: "center", fontWeight: 700, fontSize: 13.5 }}>{l.qty}</span>
                  <button onClick={() => add({ id: pid, name: l.name, unit: l.unit, price: l.price }, l.offert)} aria-label="Ajouter un" className="ca-tap" style={{ width: 28, height: 28, borderRadius: 8, border: `1px solid ${C.line}`, background: "#fff", cursor: "pointer", display: "grid", placeItems: "center" }}><Plus size={13} /></button>
                  <span style={{ fontSize: 12.5, color: C.soft, marginLeft: 4 }}>Prix unitaire</span>
                  <input inputMode="decimal" disabled={l.offert} value={l.price == null ? "" : String(l.price).replace(".", ",")} onChange={(e) => setLinePrice(pid, e.target.value.replace(",", "."))} aria-label="Prix unitaire" style={{ width: 54, minWidth: 0, border: `1px solid ${C.line}`, borderRadius: 7, padding: "4px 6px", fontSize: 13, fontWeight: 700, color: l.offert ? C.soft : C.ink, background: l.offert ? "#f3ede0" : "#fff", textDecoration: l.offert ? "line-through" : "none" }} />
                  <span style={{ fontSize: 12.5, color: C.soft }}>€</span>
                  <button onClick={() => toggleOffert(pid)} className="ca-tap" style={{ marginLeft: "auto", background: l.offert ? PF.good : "#fff", color: l.offert ? "#fff" : C.soft, border: `1px solid ${l.offert ? PF.good : C.line}`, borderRadius: 7, padding: "4px 9px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}>{l.offert && <Check size={12} />}{l.offert ? "Offert" : "Offrir"}</button>
                  <button onClick={() => removeLine(pid)} aria-label="Retirer la ligne" className="ca-tap" style={{ background: "#fff", border: `1px solid ${C.jam}`, color: C.jam, borderRadius: 8, padding: "4px 7px", cursor: "pointer", display: "flex", alignItems: "center" }}><X size={12} /></button>
                </div>
              </div>
            ))}
            <div className="caisse-tkt-total">{eur(tTotal)}</div>
            <button onClick={closeOrder} disabled={tCount === 0} className="caisse-encaisser caisse-closebtn ca-tap">{retro && saleDate ? `Enregistrer pour le ${new Date(saleDate + "T" + (saleTime || "10:00")).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" })}` : "Encaisser"}</button>
            {tCount > 0 && <button onClick={() => setTicket({})} className="ca-tap" style={{ width: "100%", marginTop: 8, background: "transparent", border: "none", color: C.soft, fontSize: 12.5, fontWeight: 600, cursor: "pointer", textDecoration: "underline" }}>Vider la vente</button>}
            <div style={{ fontSize: 13.5, color: C.soft, marginTop: 14, lineHeight: 1.5 }}>
              {pending.length > 0 && <button onClick={() => basculer("cmd")} className="ca-tap" style={{ background: "none", border: "none", padding: 0, font: "inherit", color: "inherit", cursor: "pointer", textAlign: "left" }}><b style={{ color: C.ink }}>{pending.length}</b> commande{pending.length > 1 ? "s" : ""} à préparer</button>}
              {pending.length > 0 && aRefaire.length > 0 && " · "}
              {aRefaire.length > 0 && <button onClick={() => basculer("refaire")} className="ca-tap" style={{ background: "none", border: "none", padding: 0, font: "inherit", color: "inherit", cursor: "pointer", textAlign: "left" }}><b style={{ color: C.ink }}>{aRefaire.length}</b> produit{aRefaire.length > 1 ? "s" : ""} à refaire</button>}
            </div>
          </div>
        </div>
      </div>

      {/* La barre du bas EST le bouton d'encaissement (au-dessus de .pro-nav, cf. §7.2) */}
      {tCount > 0 && (
        <button onClick={closeOrder} className="caisse-mobilebar ca-tap" aria-label="Encaisser">
          <span style={{ fontSize: 15, fontWeight: 700, fontVariantNumeric: "lining-nums tabular-nums" }}>{tCount} article{tCount > 1 ? "s" : ""} · {eur(tTotal)}</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 15, fontWeight: 700 }}>{retro && saleDate ? `Enregistrer le ${new Date(saleDate + "T" + (saleTime || "10:00")).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" })}` : "Encaisser"} <Check size={17} /></span>
        </button>
      )}

      <div style={card}>
        <div style={h2}>{focusIsToday ? "Ventes du jour" : "Ventes du " + new Date(focusTs).toLocaleDateString("fr-FR", { weekday: "long", day: "2-digit", month: "long" })}</div>
        {todayOrders.length === 0 ? (
          <div style={{ fontSize: 13, color: C.soft, padding: "6px 0" }}>Aucune vente fermée aujourd'hui.</div>
        ) : todayOrders.map((o) => (
          <div key={o.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: `1px solid ${C.line}` }}>
            <span style={{ fontSize: 12, color: C.soft, width: 46, flexShrink: 0, fontVariantNumeric: "lining-nums tabular-nums" }}>{hhmm(o.ts)}</span>
            <span style={{ flex: 1, fontSize: 13.5, color: C.ink, minWidth: 0 }}>{o.count} article{o.count > 1 ? "s" : ""} <span style={{ color: C.soft }}>· {o.items.map((it) => it.name + " ×" + it.qty).join(", ")}</span></span>
            <span style={{ fontWeight: 700, color: C.jam, fontSize: 13.5, fontVariantNumeric: "lining-nums tabular-nums" }}>{eur(o.total)}</span>
            <button onClick={() => openEdit(o)} aria-label="Modifier la vente" className="ca-tap" style={{ background: C.paper, border: `1px solid ${C.line}`, color: C.jam, borderRadius: 9, padding: "6px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, flexShrink: 0 }}><Settings size={13} /><span className="caisse-lbl"> Modifier</span></button>
            <button onClick={() => cancelOrder(o.id)} aria-label="Annuler la vente" className="ca-tap" style={{ background: "#fff", border: `1.5px solid ${C.jam}`, color: C.jam, borderRadius: 9, padding: "6px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, flexShrink: 0 }}><X size={13} /><span className="caisse-lbl"> Annuler</span></button>
          </div>
        ))}
      </div>

      <div style={card}>
        <div style={h2}>Par produit · aujourd'hui</div>
        {prodRows.length === 0 ? <div style={{ fontSize: 13, color: C.soft }}>—</div> : prodRows.map(([k, v]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 13.5, padding: "6px 0", borderBottom: `1px solid ${C.line}` }}>
            <span style={{ color: C.ink, minWidth: 0 }}>{v.name} <span style={{ color: C.soft }}>× {v.qty}</span></span>
            <span style={{ fontWeight: 700, color: C.jam, fontVariantNumeric: "lining-nums tabular-nums" }}>{eur(v.sum)}</span>
          </div>
        ))}
      </div>

      <div style={card}>
        <div style={h2}>Par heure · aujourd'hui</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 90, paddingTop: 6 }}>
          {hoursActive.map(([h, v]) => (
            <div key={h} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <div style={{ width: "100%", height: Math.round((v / maxHour) * 70) || 2, background: v ? C.jam : C.line, borderRadius: 4 }} />
              <span style={{ fontSize: 9, color: C.soft }}>{h}h</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ ...card, marginBottom: 0 }}>
        <div style={{ ...h2, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <span>{histTout ? "Historique par jour" : "Historique · 7 derniers jours"}</span>
          {dayRowsTous.length > 7 && <button onClick={() => setHistTout((v) => !v)} className="ca-tap" style={{ background: "transparent", border: "none", color: C.jam, fontSize: 12, fontWeight: 700, cursor: "pointer", textDecoration: "underline", textTransform: "none", letterSpacing: 0, padding: 0 }}>{histTout ? "Réduire" : `Voir tout (${dayRowsTous.length} jours)`}</button>}
        </div>
        {dayRows.length === 0 ? <div style={{ fontSize: 13, color: C.soft }}>—</div> : dayRows.map(([k, v]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, padding: "7px 0", borderBottom: `1px solid ${C.line}` }}>
            <span style={{ color: C.ink, textTransform: "capitalize" }}>{k} <span style={{ color: C.soft }}>· {v.count} cmd</span></span>
            <span style={{ fontWeight: 700, color: C.jam, fontVariantNumeric: "lining-nums tabular-nums" }}>{eur(v.sum)}</span>
          </div>
        ))}
      </div>
      {edit && (
        <div onClick={() => !ebusy && setEdit(null)} style={{ position: "fixed", inset: 0, zIndex: 100, background: "#16140fcc", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px 12px", overflowY: "auto" }}>
          <div className="ca-anim" onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 460, background: C.paper, borderRadius: 20, padding: "18px 16px", maxHeight: "min(90vh, 880px)", margin: "auto", overflowY: "auto", boxShadow: "0 24px 60px -16px #000" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 22, color: C.jam }}>Modifier la vente</div>
              <button onClick={() => !ebusy && setEdit(null)} aria-label="Fermer" style={{ background: "transparent", border: "none", color: C.soft, cursor: "pointer", padding: 2, lineHeight: 0 }}><X size={20} /></button>
            </div>
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              <div style={{ flex: 1 }}><Lbl>Date</Lbl><input type="date" value={edit.date} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setEdit({ ...edit, date: e.target.value })} style={{ ...inp(), marginTop: 4 }} /></div>
              <div style={{ width: 120 }}><Lbl>Heure</Lbl><input type="time" value={edit.time} onChange={(e) => setEdit({ ...edit, time: e.target.value })} style={{ ...inp(), marginTop: 4 }} /></div>
            </div>
            <Lbl>Articles</Lbl>
            <div style={{ marginTop: 6 }}>
              {edit.items.length === 0 ? <div style={{ fontSize: 13, color: C.soft, padding: "8px 0" }}>Plus aucun article — la vente sera supprimée.</div> : edit.items.map((i, k) => (
                <div key={k} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: `1px solid ${C.line}` }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, color: C.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{i.name}</div>
                    <div style={{ fontSize: 12.5, color: C.soft }}>{eur(i.price)} l'unité · {eur(i.price * i.qty)}</div>
                  </div>
                  <button onClick={() => eQty(k, -1)} className="ca-tap" style={{ width: 30, height: 30, borderRadius: 8, border: `1px solid ${C.line}`, background: "#fff", color: C.jam, cursor: "pointer", fontSize: 17, lineHeight: 1 }}>−</button>
                  <span style={{ minWidth: 20, textAlign: "center", fontWeight: 700 }}>{i.qty}</span>
                  <button onClick={() => eQty(k, 1)} className="ca-tap" style={{ width: 30, height: 30, borderRadius: 8, border: `1px solid ${C.line}`, background: "#fff", color: C.jam, cursor: "pointer", fontSize: 16, lineHeight: 1 }}>+</button>
                  <button onClick={() => eRm(k)} aria-label="Retirer" className="ca-tap" style={{ width: 30, height: 30, borderRadius: 8, border: "none", background: "transparent", color: C.soft, cursor: "pointer", lineHeight: 0 }}><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
            <select value="" onChange={(e) => { const p = sellable.find((x) => x.id === e.target.value); if (p) eAdd(p); e.target.value = ""; }} style={{ ...inp(), marginTop: 12, color: C.jam, fontWeight: 600 }}>
              <option value="">+ Ajouter un article…</option>
              {sellable.map((p) => <option key={p.id} value={p.id} style={{ color: C.ink, fontWeight: 400 }}>{p.name} · {p.unit} · {eur(p.price)}</option>)}
            </select>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "14px 0", fontSize: 15 }}>
              <span style={{ color: C.soft }}>Total</span><span style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 22, color: C.jam }}>{eur(eTotal)}</span>
            </div>
            <button onClick={eSave} disabled={ebusy} className="ca-tap" style={{ width: "100%", background: C.ok, color: "#fff", border: "none", borderRadius: 13, padding: "14px", fontWeight: 700, fontSize: 15, cursor: ebusy ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Check size={18} /> {ebusy ? "…" : "Valider les modifications"}</button>
          </div>
        </div>
      )}
      {oEdit && (
        <div onClick={() => !obusy && setOEdit(null)} style={{ position: "fixed", inset: 0, zIndex: 100, background: "#16140fcc", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px 12px", overflowY: "auto" }}>
          <div className="ca-anim" onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 460, background: C.paper, borderRadius: 20, padding: "18px 16px", maxHeight: "min(90vh, 880px)", margin: "auto", overflowY: "auto", boxShadow: "0 24px 60px -16px #000" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
              <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 22, color: C.jam }}>Modifier la commande</div>
              <button onClick={() => !obusy && setOEdit(null)} aria-label="Fermer" style={{ background: "transparent", border: "none", color: C.soft, cursor: "pointer", padding: 2, lineHeight: 0 }}><X size={20} /></button>
            </div>
            <div style={{ fontSize: 12.5, color: C.soft, marginBottom: 12 }}>{oEdit.name} · {oEdit.id}</div>
            <Lbl>Articles</Lbl>
            <div style={{ marginTop: 6 }}>
              {oEdit.items.length === 0 ? <div style={{ fontSize: 13, color: C.soft, padding: "8px 0" }}>Plus aucun article.</div> : oEdit.items.map((i, k) => (
                <div key={k} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: `1px solid ${C.line}` }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, color: C.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{i.name}{i.unit ? <span style={{ color: C.soft }}> · {i.unit}</span> : null}</div>
                    <div style={{ fontSize: 12.5, color: C.soft }}>{eur(i.price)} l'unité · {eur(i.price * i.qty)}</div>
                  </div>
                  <button onClick={() => oQ(k, -1)} className="ca-tap" style={{ width: 30, height: 30, borderRadius: 8, border: `1px solid ${C.line}`, background: "#fff", color: C.jam, cursor: "pointer", fontSize: 17, lineHeight: 1 }}>−</button>
                  <span style={{ minWidth: 20, textAlign: "center", fontWeight: 700 }}>{i.qty}</span>
                  <button onClick={() => oQ(k, 1)} className="ca-tap" style={{ width: 30, height: 30, borderRadius: 8, border: `1px solid ${C.line}`, background: "#fff", color: C.jam, cursor: "pointer", fontSize: 16, lineHeight: 1 }}>+</button>
                  <button onClick={() => oRm(k)} aria-label="Retirer" className="ca-tap" style={{ width: 30, height: 30, borderRadius: 8, border: "none", background: "transparent", color: C.soft, cursor: "pointer", lineHeight: 0 }}><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
            <select value="" onChange={(e) => { const p = sellable.find((x) => x.id === e.target.value); if (p) oAdd(p); e.target.value = ""; }} style={{ ...inp(), marginTop: 12, color: C.jam, fontWeight: 600 }}>
              <option value="">+ Ajouter un article…</option>
              {sellable.map((p) => <option key={p.id} value={p.id} style={{ color: C.ink, fontWeight: 400 }}>{p.name} · {p.unit} · {eur(p.price)}</option>)}
            </select>
            <div style={{ marginTop: 14 }}><Lbl>Jour de retrait</Lbl><input value={oEdit.pickup} onChange={(e) => setOEdit({ ...oEdit, pickup: e.target.value })} placeholder="ex. Samedi 14 juin" style={{ ...inp(), marginTop: 4 }} /></div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "14px 0", fontSize: 15 }}>
              <span style={{ color: C.soft }}>Total</span><span style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 22, color: C.jam }}>{eur(oTotal)}</span>
            </div>
            <button onClick={oSave} disabled={obusy} className="ca-tap" style={{ width: "100%", background: C.ok, color: "#fff", border: "none", borderRadius: 13, padding: "14px", fontWeight: 700, fontSize: 15, cursor: obusy ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Check size={18} /> {obusy ? "…" : "Enregistrer la commande"}</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- HUB : une page d'entrée, deux vignettes (client / commerçant) ---------------- */
function HubVignette({ href, titre, sous, Ic, fonce }) {
  return (
    <a href={href} className="ca-tap" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", textDecoration: "none", borderRadius: 22, padding: "22px 12px 18px", background: fonce ? C.board : C.paper, color: fonce ? C.chalk : C.ink, border: `1px solid ${fonce ? C.board : C.line}`, boxShadow: "0 14px 34px -22px #16140f88", minWidth: 0 }}>
      <div style={{ width: 72, height: 72, borderRadius: 22, background: fonce ? "#F3D9A8" : C.jam, display: "grid", placeItems: "center" }}><Ic size={36} color={fonce ? C.board : "#fff"} strokeWidth={1.8} /></div>
      <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 24, lineHeight: 1.2, marginTop: 12, color: fonce ? "#F3D9A8" : C.jam }}>{titre}</div>
      <div style={{ fontSize: 14, lineHeight: 1.35, marginTop: 4, color: fonce ? "#D9CFB8" : C.soft2 }}>{sous}</div>
    </a>
  );
}

/* QR code + lien de la boutique, à montrer ou envoyer aux clients */
const LIEN_BOUTIQUE = "https://confiture-et-gourmandise.vercel.app/";
function HubPartage() {
  const [copie, setCopie] = useState(false);
  const partager = async () => {
    try { if (navigator.share) { await navigator.share({ title: "Comme Avant", text: "Commandez nos confitures et gourmandises :", url: LIEN_BOUTIQUE }); return; } } catch (e) { return; }
    try { await navigator.clipboard.writeText(LIEN_BOUTIQUE); setCopie(true); setTimeout(() => setCopie(false), 2500); } catch (e) {}
  };
  return (
    <div style={{ marginTop: 16, background: C.paper, border: `1px solid ${C.line}`, borderRadius: 22, padding: "18px 18px 20px", textAlign: "center", boxShadow: "0 14px 34px -22px #16140f88" }}>
      <div style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 26, color: C.jam, lineHeight: 1.2 }}>Partager la boutique</div>
      <div style={{ fontSize: 15, color: C.soft2, marginTop: 4, lineHeight: 1.4 }}>Faites scanner ce QR code à vos clients, ou envoyez-leur le lien.</div>
      <img src="/qr-boutique.svg" alt="QR code de la boutique Comme Avant" width={210} height={210} style={{ display: "block", margin: "14px auto 10px", width: 210, height: 210, borderRadius: 12, background: "#fff", padding: 8, border: `1px solid ${C.line}` }} />
      <div style={{ fontSize: 15, fontWeight: 600, color: C.ink, wordBreak: "break-all" }}>confiture-et-gourmandise.vercel.app</div>
      <button onClick={partager} className="ca-tap" style={{ marginTop: 14, width: "100%", border: "none", borderRadius: 13, padding: "14px 16px", background: C.jam, color: "#fff", fontWeight: 700, fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Send size={18} /> {copie ? "Lien copié" : "Envoyer le lien"}</button>
    </div>
  );
}

export function Hub() {
  // le code commerçant n'est jamais dans le site : il reste sur l'appareil (case « Rester connecté » de l'admin)
  const [codeIci, setCodeIci] = useState(false);
  useEffect(() => { try { setCodeIci(!!localStorage.getItem("ca_admin_pass")); } catch (e) {} }, []);
  return (
    <div style={{ fontFamily: SANS, background: `radial-gradient(120% 70% at 80% -10%, ${C.jam}10, transparent 55%), ${C.cream}`, color: C.ink, minHeight: "100vh", padding: "28px 16px 40px", boxSizing: "border-box" }}>
      <style>{FONT}</style>
      <div style={{ maxWidth: 460, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 22 }}>
          <div style={{ width: 78, height: 78, borderRadius: "50%", background: C.jam, color: "#fff", display: "grid", placeItems: "center", margin: "0 auto 12px", boxShadow: "0 3px 10px #7A2B3340" }}>
            <span style={{ fontFamily: LOGOFONT, fontSize: 27, lineHeight: 1, whiteSpace: "nowrap", letterSpacing: "-.5px", transform: "translate(-2px, -3px)" }}>C&amp;G</span>
          </div>
          <div style={{ fontSize: 12, color: C.caramel }}>✦ &nbsp; ✦ &nbsp; ✦</div>
          <h1 style={{ fontFamily: TITRE, fontWeight: 800, fontSize: 38, lineHeight: 1.22, margin: "6px 0 0", color: C.jam }}>Comme Avant</h1>
          <div style={{ fontSize: 13.5, fontWeight: 700, letterSpacing: ".05em", textTransform: "uppercase", color: C.soft2, marginTop: 4 }}>Choisissez votre accès</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <HubVignette href="/" titre="Client" sous="La boutique, les box, la commande" Ic={ShoppingBag} />
          <HubVignette href="/admin" titre="Admin" sous={codeIci ? "Code enregistré : accès direct" : "Caisse, stock, commandes"} Ic={Lock} fonce />
        </div>
        <HubPartage />
      </div>
    </div>
  );
}
