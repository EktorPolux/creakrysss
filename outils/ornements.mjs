// Génère les matières et ornements du grimoire (SVG procéduraux) : node outils/ornements.mjs
// Tout est calculé : grain du parchemin, cuir, barbes du papier, coins de planche, fleurons dorés, sceau de cire,
// écriture elfique inventée (aucun alphabet existant), fond de lettrine.
import { writeFileSync, mkdirSync } from 'node:fs';
const OUT = new URL('../public/grimoire/', import.meta.url);
// les matières à filtres (grain, lumière, flou) sont lourdes à peindre pour un téléphone : leurs sources SVG vont
// dans outils/textures/, et outils/cuire.mjs les « cuit » en images légères dans public/grimoire/
const SRC = new URL('./textures/', import.meta.url);
mkdirSync(SRC, { recursive: true });
const LOURDS = /^(parchemin|cuir|barbe-|coin-|sceau)/;
const save = (name, svg) => writeFileSync(new URL(name, LOURDS.test(name) ? SRC : OUT), svg.replace(/\n\s*/g, '\n').trim() + '\n');
const rng = seed => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const f = n => (Math.round(n * 100) / 100).toString();
const TAU = Math.PI * 2;

// ——— parchemin : grain fin, fibres couchées, marbrures du temps (calque transparent, se pose sur la couleur du papier)
save('parchemin.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
<filter id="p" x="0" y="0" width="512" height="512" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="3" stitchTiles="stitch" result="a"/>
<feColorMatrix in="a" values="0 0 0 0 .4  0 0 0 0 .31  0 0 0 0 .18  .85 0 0 0 -.45" result="grain"/>
<feTurbulence type="fractalNoise" baseFrequency=".045 .26" numOctaves="2" seed="11" stitchTiles="stitch" result="b"/>
<feColorMatrix in="b" values="0 0 0 0 .55  0 0 0 0 .44  0 0 0 0 .28  0 .45 0 0 -.25" result="fibres"/>
<feTurbulence type="fractalNoise" baseFrequency=".0039" numOctaves="4" seed="5" stitchTiles="stitch" result="c"/>
<feColorMatrix in="c" values="0 0 0 0 .58  0 0 0 0 .44  0 0 0 0 .24  0 0 .5 0 -.23" result="taches"/>
<feMerge><feMergeNode in="taches"/><feMergeNode in="fibres"/><feMergeNode in="grain"/></feMerge>
</filter>
<rect width="512" height="512" filter="url(#p)"/>
</svg>`);

// ——— cuir : petites bosses du grain, pores fins, plis ; éclairé de haut à gauche (ombres et reflets seulement)
save('cuir.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 360 360">
<filter id="c" x="0" y="0" width="360" height="360" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".2" numOctaves="2" seed="4" stitchTiles="stitch"/>
<feColorMatrix values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="bosses"/>
<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="1" seed="9" stitchTiles="stitch"/>
<feColorMatrix values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="pores"/>
<feTurbulence type="turbulence" baseFrequency=".016 .028" numOctaves="2" seed="2" stitchTiles="stitch"/>
<feColorMatrix values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="plis"/>
<feComposite in="bosses" in2="pores" operator="arithmetic" k2=".72" k3=".28" result="h1"/>
<feComposite in="h1" in2="plis" operator="arithmetic" k2="1" k3="-.3" k4=".09" result="h2"/>
<feColorMatrix in="h2" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="relief"/>
<feDiffuseLighting in="relief" surfaceScale="2.1" diffuseConstant="1" lighting-color="#fff" result="L"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting>
<feColorMatrix in="L" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 .02  -1.05 0 0 0 .84" result="ombre"/>
<feColorMatrix in="L" values="0 0 0 0 1  0 0 0 0 .96  0 0 0 0 .82  .8 0 0 0 -.64" result="reflet"/>
<feMerge><feMergeNode in="ombre"/><feMergeNode in="reflet"/></feMerge>
</filter>
<rect width="360" height="360" filter="url(#c)"/>
</svg>`);

// ——— barbes du papier (bords déchirés à la cuve) : bande raccordable, haut et bas
function barbe(bas) {
  const W = 640, H = 22, R = rng(bas ? 77 : 41), N = 320, ph = [R() * TAU, R() * TAU, R() * TAU, R() * TAU];
  const jit = Array.from({ length: N }, () => R() - 0.5);
  const sm = i => (jit[(i + N - 1) % N] + 2 * jit[i] + jit[(i + 1) % N]) / 4;
  const e = (x, i) => 11 + 1.7 * Math.sin(TAU * 2 * x / W + ph[0]) + 1.1 * Math.sin(TAU * 5 * x / W + ph[1]) + 0.6 * Math.sin(TAU * 11 * x / W + ph[2]) + 2.2 * sm(i) + 0.9 * jit[(i * 7) % N] * (R() < 0.12 ? 2 : 1);
  const pts = []; for (let i = 0; i <= N; i++) { const x = (i / N) * W; pts.push([x, e(x, i % N)]); }
  pts[N][1] = pts[0][1];
  const line = (dy, k) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(bas ? H - y + dy : y + dy)}`).join('');
  const close = bas ? `L${W} 0L0 0Z` : `L${W} ${H}L0 ${H}Z`;
  const frange = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(bas ? H - y + 1.4 + Math.abs(jit[(i * 3) % N]) * 1.6 : y - 1.4 - Math.abs(jit[(i * 3) % N]) * 1.6)}`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
<defs><filter id="o" x="-5%" y="-50%" width="110%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter>
<filter id="g" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .4  0 0 0 0 .31  0 0 0 0 .18  .85 0 0 0 -.45"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>
<path d="${line(bas ? 2 : -2.2)}${close}" fill="#000" opacity=".5" filter="url(#o)"/>
<path d="${frange}${close}" fill="#f2e8d0" opacity=".55"/>
<path d="${line(0)}${close}" fill="#eee2c7"/>
<path d="${line(0)}${close}" fill="#000" filter="url(#g)"/>
</svg>`;
}
save('barbe-haut.svg', barbe(false));
save('barbe-bas.svg', barbe(true));

// ——— coins de planche (comme dans les vieux albums) : quatre orientations
function coin(rot, name) {
  save(name, `<svg xmlns="http://www.w3.org/2000/svg" width="34" height="34" viewBox="-2 -2 34 34">
<defs><linearGradient id="d" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2c17f"/><stop offset=".5" stop-color="#a97c3a"/><stop offset="1" stop-color="#6e4e22"/></linearGradient>
<filter id="s" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx=".8" dy="1.1" stdDeviation=".9" flood-color="#2a1d0c" flood-opacity=".7"/></filter></defs>
<g transform="rotate(${rot} 15 15)"><g filter="url(#s)">
<path d="M0 0H27L0 27Z" fill="url(#d)"/>
<path d="M26 1.5 1.5 26" stroke="#fff3cf" stroke-opacity=".6" stroke-width=".8"/>
<path d="M27 .4 .4 27" stroke="#5e4320" stroke-opacity=".7" stroke-width=".7"/>
<path d="M3.5 3.5H16M3.5 3.5V16" stroke="#7d5c2a" stroke-opacity=".35" stroke-width=".6"/>
</g></g></svg>`);
}
coin(0, 'coin-hg.svg'); coin(90, 'coin-hd.svg'); coin(270, 'coin-bg.svg'); coin(180, 'coin-bd.svg');

// ——— fleuron doré, poussé au fer dans le cuir : coin de cadre, quatre orientations
const FLEURON = `M6 6C22 6 32 13 32 25c0 8-7 11-12 7-4-3-2-9 3-8
M6 6c0 16 7 26 19 26 8 0 11-7 7-12-3-4-9-2-8 3
M12 12c3 11 10 18 22 21-3-12-10-19-22-21Z
M40 7c5-3 10-3 14 1-5 2-10 2-14-1Zm18 0h20M7 40c-3 5-3 10 1 14 2-5 2-10-1-14Zm0 18v20
M40 40l3 0M40 40l0 3`;
function fleuron(rot, name) {
  save(name, `<svg xmlns="http://www.w3.org/2000/svg" width="84" height="84" viewBox="0 0 84 84">
<defs><linearGradient id="or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e2a6"/><stop offset=".35" stop-color="#c9a15a"/><stop offset=".6" stop-color="#f0d593"/><stop offset="1" stop-color="#9b7335"/></linearGradient></defs>
<g transform="rotate(${rot} 42 42)" fill="none" stroke-linecap="round" stroke-linejoin="round">
<path d="${FLEURON}" stroke="#050b07" stroke-opacity=".75" stroke-width="2.1" transform="translate(-.7 -.7)"/>
<path d="${FLEURON}" stroke="#c8d9b0" stroke-opacity=".16" stroke-width="1.6" transform="translate(.8 .8)"/>
<path d="${FLEURON}" stroke="url(#or)" stroke-width="1.5"/>
<circle cx="6" cy="6" r="2.6" fill="url(#or)"/><circle cx="41" cy="41" r="1.9" fill="url(#or)"/>
</g></svg>`);
}
fleuron(0, 'fleuron-hg.svg'); fleuron(90, 'fleuron-hd.svg'); fleuron(270, 'fleuron-bg.svg'); fleuron(180, 'fleuron-bd.svg');

// ——— sceau de cire : bord irrégulier, bourrelet, clé du gardien imprimée, lustre
{
  const R = rng(1789), n = 140, a = [R() * TAU, R() * TAU, R() * TAU];
  const blob = Array.from({ length: n }, (_, i) => {
    const t = (i / n) * TAU, r = 62 + 2.6 * Math.sin(5 * t + a[0]) + 1.8 * Math.sin(9 * t + a[1]) + 1.1 * Math.sin(17 * t + a[2]) + (R() - 0.5) * 1.4;
    return `${i ? 'L' : 'M'}${f(80 + r * Math.cos(t))} ${f(80 + r * Math.sin(t))}`;
  }).join('') + 'Z';
  const cle = 'M80 44c-9 0-15 7-15 15 0 6 3 10 9 13v22l6 5 6-5v-6h-6v-6h6v-10c6-3 9-7 9-13 0-8-6-15-15-15Zm0 24c-7-4-8-10 0-16 8 6 7 12 0 16Z';
  save('sceau.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
<defs>
<radialGradient id="cire" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#a1352a"/><stop offset=".55" stop-color="#7a2119"/><stop offset="1" stop-color="#4c120d"/></radialGradient>
<filter id="lustre" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
<feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="b"/>
<feSpecularLighting in="b" surfaceScale="5" specularConstant=".85" specularExponent="22" lighting-color="#ffe0c8" result="s"><fePointLight x="40" y="20" z="140"/></feSpecularLighting>
<feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
<feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k2="1" k3=".55"/>
</filter>
<filter id="ombre" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="1.5" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".55"/></filter>
</defs>
<g filter="url(#ombre)"><path d="${blob}" fill="url(#cire)" filter="url(#lustre)"/></g>
<circle cx="80" cy="80" r="44" fill="#5a1610" opacity=".55"/>
<circle cx="80" cy="80" r="44" fill="none" stroke="#c2574a" stroke-opacity=".45" stroke-width="1.4" transform="translate(.8 .9)"/>
<circle cx="80" cy="80" r="44" fill="none" stroke="#2c0805" stroke-opacity=".6" stroke-width="1.4" transform="translate(-.6 -.7)"/>
<circle cx="80" cy="80" r="38" fill="none" stroke="#2c0805" stroke-opacity=".35" stroke-width=".8" stroke-dasharray="1.5 3.2"/>
<path d="${cle}" fill="#2a0704" opacity=".55" transform="translate(-.9 -.9)"/>
<path d="${cle}" fill="#c4594a" opacity=".55" transform="translate(.9 1)"/>
<path d="${cle}" fill="#6c1c14"/>
</svg>`);
}

// ——— écriture elfique inventée : glyphes faits de hampes à crochet, panses, arches et queues, à la plume large
// (purement décorative : elle n'imite aucun alphabet existant)
function elfique(seed, w, col, name) {
  const R = rng(seed), b = 21; let x = 8, d = '', marks = '';
  const P = {
    hampe: x => `M${f(x)} ${b}C${f(x + 2)} ${b - 5} ${f(x - 2)} ${b - 10} ${f(x + 1)} ${b - 15}c1.6-2 4.2-1.4 3.8 1.2`,
    panse: x => `M${f(x)} ${b - 1}C${f(x)} ${b - 7} ${f(x + 6)} ${b - 7.5} ${f(x + 6)} ${b - 3.5}C${f(x + 6)} ${b + .4} ${f(x + 2)} ${b + .6} ${f(x)} ${b - 1}`,
    queue: x => `M${f(x)} ${b}C${f(x + .5)} ${b + 5} ${f(x - 2.5)} ${b + 7.5} ${f(x - 4.5)} ${b + 4.8}`,
    arche: x => `M${f(x)} ${b}C${f(x + .8)} ${b - 6.5} ${f(x + 5.2)} ${b - 6.5} ${f(x + 6)} ${b}`,
    vague: x => `M${f(x - 1)} ${b - 10}q1.6-2.2 3.2 0t3.2 0`,
    lien: x => `M${f(x - 3.4)} ${b}c1.1.7 2.3.7 3.4 0`,
  };
  const formes = [['hampe', 'panse'], ['hampe', 'queue'], ['arche', 'panse'], ['panse'], ['arche'], ['hampe'], ['panse', 'vague'], ['queue', 'arche'], ['arche', 'vague'], ['hampe', 'arche']];
  let n = 0;
  while (x < w - 18) {
    const g = formes[(R() * formes.length) | 0];
    for (const part of g) d += P[part](part === 'panse' && g[0] === 'hampe' ? x + 1.2 : x);
    if (n > 0 && R() < 0.45) d += P.lien(x);
    if (R() < 0.22) marks += R() < 0.6 ? `<circle cx="${f(x + 3)}" cy="${f(b - 12 - R() * 2)}" r=".95"/>` : `<circle cx="${f(x + 3)}" cy="${f(b - 12)}" r="1.6" fill="none"/>`;
    x += 8 + R() * 2.5; n++;
    if (n >= 3 && R() < 0.3) { x += 7 + R() * 5; n = 0; }
  }
  save(name, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="34" viewBox="0 0 ${w} 34">
<g transform="skewX(-10) translate(5 0)" stroke="${col}" fill="${col}" stroke-linecap="round" stroke-linejoin="round">
<g fill="none" stroke-width=".95"><path d="${d}"/><path d="${d}" transform="translate(.65 -.45)" stroke-opacity=".8"/></g>
<g stroke-width=".7">${marks}</g>
</g></svg>`);
}
elfique(7, 300, '#7a5c2c', 'elfique-1.svg');
elfique(23, 260, '#7a5c2c', 'elfique-2.svg');
elfique(41, 300, '#c9a35c', 'elfique-or.svg');


// ——— fond de lettrine : double filet d'or, rinceaux aux angles, semis de points
{
  const coinV = 'M9 9c10 0 15 4 15 11 0 5-4 7-7 5-2-2-1-5 1-4M9 9c0 10 4 15 11 15 5 0 7-4 5-7-2-2-5-1-4 1M9 9l4 4';
  const coins = [0, 90, 180, 270].map(r => `<path d="${coinV}" transform="rotate(${r} 50 50)"/>`).join('');
  const R = rng(5); let dots = '';
  for (let i = 0; i < 14; i++) { const x = 18 + R() * 64, y = 18 + R() * 64; if (Math.hypot(x - 50, y - 50) > 30) dots += `<circle cx="${f(x)}" cy="${f(y)}" r=".9"/>`; }
  save('lettrine.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
<defs><linearGradient id="or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dc9e"/><stop offset=".5" stop-color="#c39a52"/><stop offset="1" stop-color="#e8c97f"/></linearGradient></defs>
<rect x="2.5" y="2.5" width="95" height="95" fill="none" stroke="url(#or)" stroke-width="1.6"/>
<rect x="6" y="6" width="88" height="88" fill="none" stroke="url(#or)" stroke-width=".7" stroke-opacity=".8"/>
<g fill="none" stroke="url(#or)" stroke-width="1" stroke-linecap="round" opacity=".8">${coins}</g>
<g fill="#d9b874" opacity=".55">${dots}</g>
</svg>`);
}
console.log('ornements générés');
