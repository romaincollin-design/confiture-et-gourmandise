# Comme Avant : l'essentiel (chargé à chaque session)

**Qui** : Romain, propriétaire, non développeur, pressé. Français simple, réponses de 10 lignes max. « Fait » = preuve ; sinon « non vérifié ». Pas de questions déductibles. Pas d'emoji : pictogrammes lucide.
**Produit** : POS + production + boutique (Next.js, un fichier `app/boutique-ui.js`, Supabase, Vercel auto sur `main`). Boutique `/`, admin `/admin` (PIN).

## Au démarrage
1. Lis ton fichier dans `docs/claude/univers/` (nom de ta session), la section utile de `docs/claude/univers/COMMUN.md`, et tes lignes de `docs/claude/kit/A-FAIRE.md`. Rien d'autre. Détail à la demande : `grep -n` dans `docs/claude/kit/ARCHIVE-CLAUDE.md` (renvois §).
2. Une session = une section, plusieurs demandes d'affilée. Pas de session vide.
3. **Passage au bloc suivant, automatique (Romain, 29/12).** Une conversation par section, en blocs numérotés ; on continue dans le dernier. Quand elle est presque pleine (~60 % de contexte), sans le demander à Romain : (a) écrire la fiche de passage dans le fichier de la section : fait, reste à faire, décisions, liens des maquettes, artefacts et PR, branches, lien de la conversation actuelle ; (b) pousser, et dire sur quelle branche est la fiche si elle n'est pas sur `main` ; (c) créer UN seul bloc suivant (`create_session`, titre « Comme Avant · <Section> bloc N »), dont la consigne est de lire cette fiche, pas de tout relire ; vérifier avec `list_sessions` qu'il n'y en a qu'un ; (d) donner son lien à Romain. Si `create_session` manque : donner à Romain le titre et la consigne à coller.
4. **On n'archive aucune conversation (Romain, 29/12).** Les anciens blocs restent ouverts et visibles, pour relire le contexte et retrouver les artefacts. Interdit d'archiver, supprimer ou renommer une conversation, même vide, pleine, finie ou en double, sauf si Romain a validé que le travail est terminé ET le demande pour cette conversation-là, par son nom.

## Règles qui ne bougent pas
1. Jamais de suppression de données Supabase ; désactiver (`active=false`). Aucune écriture en base sans accord.
2. Auditer avant de modifier ; refaire un écran ne retire aucune fonction.
3. `npm run lint` puis `npm run build` verts avant tout push ; vérifier le déploiement avant d'annoncer « en ligne ».
4. Une maquette validée se reproduit à l'identique ; on compare image contre image avant de pousser (`docs/claude/kit/MAQUETTES.md`).
5. Prix de vente jamais recalculé. Le CA se calcule seulement par `caPeriode` (règles d'argent : `univers/Gestion.md`).
6. Aucun email exigé côté client. Le stock n'est jamais affiché au client.
7. Rien ne sort à l'extérieur (mail, SMS, réseaux) sans validation de Romain.
8. Jamais de secret ni de PIN dans le dépôt.
9. Travail en parallèle : plusieurs sessions poussent sur ce dépôt. Avant tout push ou fusion : `git fetch origin` puis `git log origin/main --oneline -10` ; si `main` a bougé, fusionner `main` dans ta branche et relancer lint et build. Une branche par session : `claude/<section>-<sujet>`, jamais la branche d'une autre session.
10. Tout visuel validé (maquette, capture) est copié dans `docs/maquettes/` le jour même.

## Retours de Romain
Il écrit `[Section] écran — problème — capture`. La session « Entrée » classe dans `A-FAIRE.md` ; elle ne corrige rien.
