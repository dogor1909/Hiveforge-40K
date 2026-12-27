# HiveForge 40K — prototype v0.1

Prototype PWA statique, pensée pour GitHub Pages et un futur branchement Supabase.

## Déploiement
1. Décompresser l'archive.
2. Envoyer le contenu du dossier `HiveForge40K` à la racine d'un nouveau dépôt GitHub.
3. Dans Settings → Pages, choisir `Deploy from a branch`, `main`, `/(root)`.
4. Ouvrir l'URL HTTPS dans Chrome puis utiliser le menu ⋮ → Installer l'application / Ajouter à l'écran d'accueil.

## État fonctionnel
- Interface responsive et navigation.
- Création de listes et sauvegarde locale sur l'appareil.
- Import/export JSON de listes.
- Modèle JSON de catalogue.
- Filtrage strict à l'import : seules les unités `status: verified`, avec coût numérique et `isLegend: false` entrent dans le catalogue.
- Les entrées personnalisées sont marquées non validées et ne peuvent pas être considérées comme légales en tournoi.
- Service worker pour le shell hors ligne.

## Limites assumées
Ce prototype ne contient pas encore le catalogue officiel des unités, les coûts complets, les règles de composition, les détachements ni le moteur tactique. Aucune liste n'est déclarée valide en tournoi. Les données officielles doivent être structurées et vérifiées avant activation.

## Sources de référence à intégrer
- Warhammer Community downloads: https://www.warhammer-community.com/en-gb/downloads/warhammer-40000/
- Tyranids Faction Pack v1.4 (9 Dec 2026): https://assets.warhammer-community.com/eng_09-12_warhammer_40000_faction_pack_tyranids-yy7qi2avxd-rbuenp5xtj.pdf
- Munitorum Field Manual: https://mfm.warhammer-community.com/en/tyranids
- Event Companion: via Warhammer Community downloads.

Projet de fan non affilié à Games Workshop. Ne redistribue pas les textes ou images protégés des publications officielles.
