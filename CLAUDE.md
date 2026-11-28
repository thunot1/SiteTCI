# Site public du Tennis Club Issois

`https://tennisclubissois.fr` : site **statique** (HTML, CSS, JS sans framework),
servi par nginx dans Docker, déployé par Coolify (VPS OVH) depuis `main` du dépôt
`thunot1/SiteTCI`. **Le dépôt est public.**

Documentation détaillée : `LISEZMOI.md`. Contrat avec MyTCI : `ZONES.md`.

## Principe : aucune étape de compilation

Ce qui est dans le dépôt est exactement ce qui est servi. Ne pas introduire de
bundler, de framework, de préprocesseur CSS ni de `npm install` nécessaire à la
publication. Une modification de contenu doit rester un simple fichier modifié.

## Aperçu local

```bash
python -m http.server 8899      # puis http://127.0.0.1:8899
```

Tests : `node tests/test_tarifs.js` (tarifs et simulateur d'inscription). Les
montants sont des **prix promis aux futurs adhérents** : toute modification de
`js/tarifs.js` ou `js/simulateur.js` doit garder ce test vert, et les montants
doivent correspondre à la fiche d'inscription de la saison.

## Organisation

- Une page = un fichier `.html` à la racine. `404.html` garde sa balise `noindex`.
- Toute la mise en forme dans `css/style.css`. Scripts par page dans `js/`.
- Images dans `img/` : photos de bandeau en **WebP** (≤ 500 Ko, 1920 px de large
  maximum). Les photos publiées par MyTCI (équipe, galerie, juges, logos
  partenaires) sont nommées par MyTCI. Depuis novembre 2026, MyTCI les publie en
  **WebP**, les plus anciennes restent en JPEG. Le code du site doit accepter les
  deux formats (voir le repli de `js/galerie.js` et l'attribut `data-format`).
- `_source/`, `ressources/` et `tests/` ne sont **pas publiés** (retirés par le
  `Dockerfile`). `ressources/` est hors dépôt.
- Nouvelle page : l'ajouter à `sitemap.xml` et au menu de toutes les pages.

## Zones éditées par MyTCI : ne pas casser

MyTCI (`../myTCI`) réécrit certaines parties des pages et les republie sur GitHub :

```html
<h1><!--z:hero.titre-->…<!--/z--></h1>          zone simple
<div class="actus"><!--zl:actus-->…<!--/zl--></div>   liste
```

- **Ne jamais supprimer, renommer, déplacer ni imbriquer** un repère sans mettre
  à jour `ZONES.md` **et** le code de publication de MyTCI (`server.py`).
- La balise porteuse et ses classes restent **hors** de la zone.
- Des commits « depuis MyTCI » arrivent directement sur `main` : faire un
  `git pull` avant de modifier une page.

## Choix délibérés à respecter

- **Aucune ressource tierce** : ni Google Fonts, ni CDN, ni police externe. Ce
  serait un transfert d'adresse IP hors UE, contraire à la politique de
  confidentialité. Utiliser les polices système.
- **Aucun outil de mesure d'audience ni cookie non essentiel.** En ajouter un
  imposerait un bandeau de consentement et la réécriture de `cookies.html`.
- **CSP stricte** dans `nginx.conf` (`script-src 'self'`) : pas de script inline
  ni de `onclick=`. Tester `nginx -t` (le build Docker le fait) après toute
  modification de `nginx.conf`. HSTS n'est **pas** encore activé : ne pas
  l'ajouter sans accord, l'en-tête est irréversible côté navigateur.
- **Ne rien inventer** : une information manquante est signalée par une pastille
  « à préciser » ou « à compléter », jamais remplacée par un contenu plausible.
- **Données personnelles et droit à l'image** : aucune photo d'adhérent (surtout
  de mineurs) sans autorisation vérifiée par le club. Toute publication de noms
  (résultats, équipes) est une décision du club, à lui soumettre.
- Accessibilité : contraste suffisant, textes alternatifs, navigation au clavier,
  respect de `prefers-reduced-motion` (déjà en place pour les animations).

## DNS (OVH)

Ne jamais modifier les enregistrements **MX** ni **TXT** du domaine : ils font
fonctionner les e-mails du club (et SPF/DKIM).

## Style

- Contenu, code, commentaires et commits **en français**.
- Ton du site : chaleureux, simple, lisible par des parents et des seniors.
