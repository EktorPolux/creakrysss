// « Cuit » les matières lourdes (outils/textures/*.svg) en images légères pour public/grimoire/ : node outils/cuire.mjs
// Un SVG à filtres se repeint à chaque fois qu’un téléphone en a besoin (100 à 150 ms par tuile) ; une image, presque rien.
// Demande Playwright (Chromium) pour la pixellisation.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const SRC = new URL('./textures/', import.meta.url), OUT = new URL('../public/grimoire/', import.meta.url);

// nom, échelle, fond (null = transparent → WebP, ou PNG pour les tout petits ; sinon JPEG opaque), voile posé par-dessus
const RECETTES = [
  ['parchemin', 1.5, '#ffffff', null], // grain sur blanc : il se multiplie avec la couleur du papier (voir grimoire.css)
  ['cuir', 1.5, '#1f3529', 'rgba(30,52,40,.46)'], // le voile adoucit le grain, comme avant
  ['barbe-haut', 2, null, null], ['barbe-bas', 2, null, null],
  ['coin-hg', 2, null, null], ['coin-hd', 2, null, null], ['coin-bg', 2, null, null], ['coin-bd', 2, null, null],
  ['sceau', 2, null, null]
];
const b = await chromium.launch(); const p = await b.newPage();
for (const [nom, k, fond, voile] of RECETTES) {
  const svg = readFileSync(new URL(nom + '.svg', SRC), 'utf8');
  const url = await p.evaluate(async ([svg, k, fond, voile]) => {
    const im = new Image(); im.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg))); await im.decode();
    const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
    const g = c.getContext('2d');
    if (fond) { g.fillStyle = fond; g.fillRect(0, 0, c.width, c.height); }
    g.drawImage(im, 0, 0, c.width, c.height);
    if (voile) { g.fillStyle = voile; g.fillRect(0, 0, c.width, c.height); }
    return fond ? c.toDataURL('image/jpeg', fond === '#ffffff' ? .62 : .74) : c.width * c.height > 20000 ? c.toDataURL('image/webp', .82) : c.toDataURL('image/png');
  }, [svg, k, fond, voile]);
  const ext = url.startsWith('data:image/jpeg') ? 'jpg' : url.startsWith('data:image/webp') ? 'webp' : 'png', buf = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(new URL(`${nom}.${ext}`, OUT), buf);
  console.log(`${nom}.${ext}`.padEnd(16), Math.round(buf.length / 1024), 'Ko');
}
await b.close();
