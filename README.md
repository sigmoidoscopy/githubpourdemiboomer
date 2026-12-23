# GitHub pour mon boomer

Site pédagogique en français qui explique GitHub et le suivi des versions à des médecins généralistes qui utilisent déjà des chats IA, sans nécessairement savoir coder.

Le guide utilise des exemples administratifs fictifs pour montrer concrètement comment conserver, comparer, relire et partager une fiche, une procédure ou un petit outil créé avec une IA.

## Contenu du guide

- définition simple de GitHub comme classeur partagé avec historique ;
- intérêt des onglets Code et GitHub des chatbots par rapport au chat seul ;
- trois comparaisons avant/après : retrouver, faire relire et restaurer ;
- différence entre une conversation IA et un projet GitHub ;
- démonstration interactive de trois versions d’une fiche ;
- distinction entre la version du modèle d’IA et la version du fichier ;
- cas d’usage pour un cabinet de médecine générale ;
- lexique : dépôt, commit, branche et pull request ;
- création guidée d’un premier dépôt privé dans le navigateur ;
- rappel sur la confidentialité et l’absence de données patients identifiables ;
- questions fréquentes, impression et partage du guide.

## Technologie

Le site est entièrement statique et ne nécessite ni compilation, ni gestionnaire de paquets, ni service externe.

- `index.html` : contenu sémantique et métadonnées de partage ;
- `styles.css` : identité visuelle, responsive, accessibilité et impression ;
- `script.js` : menu mobile, onglets, check-list locale, copie et partage ;
- `assets/` : favicon et carte de prévisualisation SVG/PNG ;
- `tests/` : contrôles structurels avec la bibliothèque standard Python ;
- `.github/workflows/pages.yml` : publication avec GitHub Actions et GitHub Pages ;
- `.github/workflows/ci.yml` : tests automatiques sur les pull requests et sur `main`.

Aucun traceur, aucune police distante et aucune requête vers un service tiers ne sont utilisés par le site.

## Lancer le site localement

Depuis la racine du dépôt :

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvrir ensuite `http://127.0.0.1:8000` dans un navigateur.

## Vérifications

```bash
python3 -m unittest discover -s tests -v
node --check script.js
```

Les tests vérifient notamment l’unicité des identifiants, les ancres et références ARIA, les ressources locales, la correspondance des onglets et les dimensions de la carte sociale. Ils sont également exécutés automatiquement par GitHub Actions sur chaque pull request.

Le rendu a également été contrôlé dans Chromium à 320, 390, 768, 1024 et 1440 pixels de large, avec les interactions clavier et un audit axe-core des règles WCAG A/AA.

## Publier avec GitHub Pages

L’adresse prévue du site est :

`https://sigmoidoscopy.github.io/githubpourdemiboomer/`

Dans les paramètres du dépôt GitHub, ouvrir **Settings → Pages → Build and deployment** et choisir **GitHub Actions** comme source.

Après fusion sur `main`, le workflow :

1. récupère le dépôt ;
2. copie uniquement les fichiers du site dans `_site` ;
3. téléverse cet ensemble comme artefact Pages ;
4. déploie l’artefact avec `actions/deploy-pages`.

La progression est visible dans l’onglet **Actions** du dépôt. Le workflow peut aussi être lancé manuellement avec **Run workflow**.

## Modifier le guide

Modifier directement `index.html` pour les textes, `styles.css` pour la présentation et `script.js` pour les interactions. Conserver les exemples fictifs et exécuter les vérifications avant toute publication.

La carte `assets/social-card.svg` est la source modifiable de la carte de partage. Après une modification, régénérer `assets/social-card.png` au format 1200 × 630 pixels afin que les métadonnées Open Graph restent cohérentes.

## Confidentialité

GitHub n’est pas un dossier médical. Ne jamais ajouter de données de santé identifiantes, de secrets, de mots de passe ou de clés API dans le dépôt, les exemples ou les conversations IA. Un dépôt privé ne suffit pas, à lui seul, à garantir la conformité d’un usage professionnel. Les contenus et outils doivent être relus et validés selon les règles de la structure concernée.
