# Créakrysss — Mon univers féerique

En ligne : <https://ektorpolux.github.io/creakrysss/>

Site vitrine de l’atelier de Krysss (Krystell Droniou, Thoiry) : lanternes et petits mondes faits main.
Le site prend l’allure d’un grimoire doux : couverture de cuir vert, pages de parchemin aux bords à la cuve,
planches tenues par des coins, conte lu dans un livre ouvert la nuit, sceau de cire au dos.

## Voir le site en local

Depuis ce dossier :

```
python -m http.server 8765 --bind 127.0.0.1
```

puis ouvrir <http://127.0.0.1:8765/>.

## Ce que contient le dossier

- `index.html` : les textes, les huit planches, le conte, l’atelier, le contact.
- `css/grimoire.css` : la mise en page, du téléphone au grand écran.
- `js/site.js` : la visionneuse des planches (flèches, glisser du doigt, lien direct `#univers-broceland`), le sommaire sur téléphone, les apparitions douces.
- `js/foret.js` : les lucioles et les esprits de la forêt.
- `public/images/` : les photographies du book.
- `public/grimoire/` : les matières et ornements. Tout est calculé par `outils/ornements.mjs` (`node outils/ornements.mjs`) : écriture elfique inventée, fleurons et lettrine restent en SVG ; les matières lourdes à peindre pour un téléphone (cuir, parchemin, barbes du papier, coins, sceau) ont leurs sources dans `outils/textures/` et sont « cuites » en images légères par `node outils/cuire.mjs` (demande Playwright). C’est ce qui garde le défilement fluide sur mobile.
- `public/partage.jpg` et `public/icone-180.png` : l’aperçu quand on partage le lien, et l’icône d’écran d’accueil (tirés de `outils/carte.html`).

## Les esprits de la forêt

Ils ne se montrent qu’à qui s’attarde : quelques secondes sans défiler, et l’un d’eux vient s’asseoir au bord
d’un cadre, regarde passer une luciole, cligne des yeux, balance les jambes. Un défilement brusque ou une main
trop vive les fait s’effacer. Jamais plus de deux à la fois. Le bouton « Esprits de la forêt » du pied de page
les endort ; ils restent immobiles si le visiteur a demandé moins d’animations.

## Pour modifier

- Une planche : son texte dans `index.html`, ses photos et sa fiche dans `UNIVERS` au début de `js/site.js`.
- Les coordonnées : dans `index.html` (pied de page, mentions légales), `js/site.js` (`MAIL`) et le bloc `application/ld+json`.
- Adresse du site : https://ektorpolux.github.io/creakrysss/ (reprise dans `og:url`, `og:image`, `canonical`, le bloc `application/ld+json` et `sitemap.xml`).

Le book PDF n’est pas publié : il contient des informations personnelles.
