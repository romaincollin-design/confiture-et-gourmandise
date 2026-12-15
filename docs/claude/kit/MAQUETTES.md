# Index des visuels
**Constat (25/11/2026) : les maquettes v8 étaient dans le dossier temporaire d'une session, jamais dans le dépôt ; le conteneur a été remplacé et elles ont disparu.** Quatre ont pu être récupérées depuis le journal de la conversation et sont maintenant dans `docs/maquettes/`. Les autres (v8-4 Nouveau produit, v8-5 Stock, v8-6 Caisse, v6-10/13/14/15 Production entrée, CRM, Commandes) sont perdues.
**Règle désormais** : tout visuel validé est copié dans `docs/maquettes/` du dépôt le jour de sa validation, et ajouté ici.

| Écran | Visuel | Statut |
|---|---|---|
| Menu latéral + Tableau de bord | `docs/maquettes/v8-3-tableau-de-bord.png` | production alignée le 24/11 |
| Production, accueil | `docs/maquettes/v8-1-production-accueil.png` | |
| Fiche de production | `docs/maquettes/v8-2-fiche-production.png` | |
| Caisse | maquette 6 (perdue) | conforme, contrôle du 24/11 |
| Coffrets | `docs/maquettes/v8-17-coffrets.png` | conforme, contrôle du 24/11 |
| Autres écrans | voir `docs/CONFORMITE.md` | |

**Référence de remplacement** : captures de l'écran en production, générées par `node scripts/verif-ecran.js <écran> --out docs/maquettes` (1280 et 390 px). Elles servent de base de comparaison pour détecter une régression ; une nouvelle maquette validée par Romain les remplace.

## Captures de référence (15/12/2026)
Les maquettes perdues (v8-4 Nouveau produit, v8-5 Stock, v8-6 Caisse, v6 Production entrée, CRM, Commandes) et les scripts qui les produisaient ne sont **pas récupérables** : elles n'existaient que dans un dossier temporaire, et le journal de session ne les a pas conservées. À la place, `docs/maquettes/captures/` contient l'état réel de 10 écrans de l'admin en 1280 et 390 px (aujourdhui, caisse, production, fiche, coffret, produits, stats, commandes, crm, stock), produits par `node scripts/verif-ecran.js <écran> --out docs/maquettes/captures` avec les données d'essai. Elles servent à repérer une régression ; elles ne remplacent pas une maquette validée. Les ré-générer après chaque écran validé.
