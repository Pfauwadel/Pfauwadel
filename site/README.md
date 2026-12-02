# pavonox.com

Site de présentation de **Pavonox** (*pavo* + *nox* : le paon noir).

Site statique, sans étape de build : HTML, CSS et JavaScript natifs.

## Pages

| Fichier | Rôle |
| --- | --- |
| `index.html` | Le site : roue de plumes animée, une plume par application, approche, contact |
| `charte.html` | La charte graphique : logo, couleurs, typographie, motifs, composants, mouvement, ton |

## Structure

```
assets/
  css/tokens.css     jetons de la charte (couleurs, polices, durées) : la source de vérité
  css/site.css       styles du site
  css/charte.css     mise en page de la charte
  js/feathers.js     générateur SVG de plumes de paon (rachis, barbes, ocelle)
  js/main.js         roue du héros, parallaxe, filtres, apparitions
  img/               logo, emblème, favicon, image de partage, captures des applications (WebP)
```

## Ajouter une application

1. Déposer une capture 1280×800 dans `assets/img/apps/` (format WebP, 960 px de large suffit).
2. Copier un bloc `<article class="plume">` dans `index.html`, dans le bon univers (`data-cat` : `quotidien`, `jeux` ou `metier`).
3. Mettre à jour les compteurs des filtres et le chiffre « applications en ligne ».

La roue du héros se construit à partir des articles : une plume y apparaît automatiquement pour chaque application.

## Aperçu local

```bash
cd site
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

## Déploiement (Vercel)

Importer le dépôt dans Vercel, choisir `site` comme *Root Directory*, preset « Other », sans commande de build.
Ajouter ensuite le domaine `pavonox.com` (et `www.pavonox.com` en redirection) dans *Settings → Domains*,
puis reporter chez le registraire les enregistrements DNS indiqués par Vercel.
