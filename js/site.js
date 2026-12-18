// Créakrysss : la collection, la visionneuse des planches, le sommaire, les apparitions douces.
(() => {
  const MAIL = 'stellkry@hotmail.com';
  const CLE = 'Sa clé ancienne : la clé du gardien';
  const FICHE_POT = ['Pot en verre de Ø 12 cm sur 13 cm de haut', 'Lumière LED à piles, fournies', 'Matériaux naturels et éléments de maquettiste', 'Fond enchanté : une image transférée sur le verre', 'Couvercle habillé de tissu et de dentelle', CLE];
  const UV = 'Des éléments phosphorescents et fluorescents, qui s’éveillent sous la lumière ultraviolette';
  const FICHE_BOUTEILLE = ['Bouteille en verre de récupération, Ø 8 cm sur 22 cm de haut', 'Lumière LED à piles, fournies', 'Neige artificielle', 'Fond enchanté : une image transférée sur le verre', 'Bouchon chiné', CLE];
  const FICHE_SILHOUETTES = ['Pot en verre de récupération, de différentes tailles', 'Lumière LED à piles, fournies', 'Silhouettes en papier découpé, ou peintes sur le verre', 'Fermeture : éléments glanés en forêt'];

  const UNIVERS = {
    purpleland: { num: 'Planche I', nom: 'Purpleland', genre: 'Pot lumineux', photos: [40, 44, 42], fiche: FICHE_POT,
      desc: 'Un petit jardin de fleurs violettes et de mousse, abrité sous un couvercle de tissu et de dentelle.' },
    broceland: { num: 'Planche II', nom: 'Brocéland', genre: 'Forêt miniature', photos: [50, 46, 48], fiche: FICHE_POT,
      desc: 'Une clairière sous verre, où mousse, fleurs et champignons se révèlent à la lumière.' },
    magicpathland: { num: 'Planche III', nom: 'Magicpathland', genre: 'Sentier de forêt', photos: [55, 59, 57], fiche: FICHE_POT,
      desc: 'Un sentier en miniature, fait de rondins, de pommes de pin et de matières glanées.' },
    fireflytreeland: { num: 'Planche IV', nom: 'Firefly treeland', genre: 'Forêt au crépuscule', photos: [61, 65, 63], fiche: FICHE_POT,
      desc: 'Des teintes chaudes et un jardin de poche illuminé, comme une forêt à l’heure des lucioles.' },
    secretcascadland: { num: 'Planche V', nom: 'Secret Cascadland', genre: 'Cascade sous verre', photos: [99, 103, 101], fiche: [...FICHE_POT, UV],
      desc: 'Une cascade secrète, entre mousse et coquillages, aux nuances d’eau, éclairée de l’intérieur.' },
    rainbowland: { num: 'Planche VI', nom: 'Rainbowland', genre: 'Couleurs sous ultraviolet', photos: [105, 109, 107, 111], fiche: [...FICHE_POT, UV],
      desc: 'Des champignons et des fleurs éclatants, qui s’éveillent aussi sous la lumière ultraviolette.' },
    fairybottle: { num: 'Planche VII', nom: 'Fairy Bottle', genre: 'Bouteille lumineuse', photos: [148, 146, 150, 152], fiche: FICHE_BOUTEILLE,
      desc: 'Une bouteille de verre recyclé, où la silhouette d’une fée se dessine dans la neige et la lumière.' },
    silhouettes: { num: 'Planche VIII', nom: 'Silhouettes de forêt', genre: 'Lanternes à silhouettes', photos: [189, 187, 191, 193, 195, 197], fiche: FICHE_SILHOUETTES,
      desc: 'Des silhouettes découpées ou peintes sur le verre, coiffées de trésors glanés en forêt.' }
  };
  const photo = id => `public/images/piece-${id}.jpeg`;
  const $ = s => document.querySelector(s);

  // ——— la visionneuse
  const dlg = $('#visionneuse');
  const img = $('#v-photo');
  let cle = null, n = 0, ouvertePar = null, poussee = false, reinitZoom = () => {};

  function montre(i, immediat) {
    const u = UNIVERS[cle];
    n = (i + u.photos.length) % u.photos.length;
    reinitZoom();
    const src = photo(u.photos[n]);
    const alt = `${u.nom}, photographie ${n + 1} sur ${u.photos.length}`;
    if (immediat || !img.getAttribute('src')) { img.src = src; img.alt = alt; }
    else {
      img.classList.add('change');
      const pre = new Image(); pre.src = src;
      const pose = () => { img.src = src; img.alt = alt; img.classList.remove('change'); };
      setTimeout(() => (pre.complete ? pose() : (pre.onload = pre.onerror = pose)), 180);
    }
    $('#v-compte').textContent = `Photographie ${n + 1} sur ${u.photos.length}`;
  }

  function ouvre(k, { pousser = true } = {}) {
    const u = UNIVERS[k];
    if (!u) return;
    cle = k;
    $('#v-num').textContent = u.num;
    $('#v-titre').textContent = u.nom;
    $('#v-genre').textContent = u.genre;
    $('#v-desc').textContent = u.desc;
    $('#v-fiche').innerHTML = u.fiche.map(l => `<li>${l}</li>`).join('');
    $('#v-demander').href = `mailto:${MAIL}?subject=${encodeURIComponent('Renseignements sur ' + u.nom)}`;
    img.removeAttribute('src');
    montre(0, true);
    u.photos.forEach(p => { const pre = new Image(); pre.src = photo(p); });
    if (!dlg.open) {
      ouvertePar = document.activeElement;
      dlg.showModal();
      document.documentElement.classList.add('visionneuse-ouverte');
    }
    if (pousser) { history.pushState({ univers: k }, '', `#univers-${k}`); poussee = true; }
  }

  function ferme() { if (dlg.open) dlg.close(); }
  dlg.addEventListener('close', () => {
    document.documentElement.classList.remove('visionneuse-ouverte');
    if (poussee && history.state && history.state.univers) { poussee = false; history.back(); }
    else if (location.hash.startsWith('#univers-')) history.replaceState(null, '', location.pathname + location.search);
    if (ouvertePar && document.contains(ouvertePar)) ouvertePar.focus({ preventScroll: true });
  });
  window.addEventListener('popstate', e => {
    const k = e.state && e.state.univers;
    if (k && UNIVERS[k]) ouvre(k, { pousser: false });
    else if (dlg.open) { poussee = false; dlg.close(); }
  });

  document.addEventListener('click', e => {
    const b = e.target.closest('.planche-ouvrir');
    if (b) ouvre(b.dataset.univers);
  });
  $('.v-prec').addEventListener('click', () => montre(n - 1));
  $('.v-suiv').addEventListener('click', () => montre(n + 1));
  $('.v-fermer').addEventListener('click', () => ferme());
  dlg.addEventListener('click', e => { if (e.target === dlg) ferme(); });
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); montre(n + (e.key === 'ArrowLeft' ? -1 : 1)); }
  });
  // ——— la photo se manipule du bout des doigts : pincer pour agrandir, toucher deux fois (ou double-clic)
  // pour zoomer à cet endroit, faire glisser la photo agrandie ; sans zoom, un glissé d’un doigt change de photo.
  // La page, elle, ne zoome plus : seul le cadre de la photo s’agrandit.
  const cadre = $('.v-cadre');
  const doigts = new Map();
  let z = 1, tx = 0, ty = 0, pince = null, geste = null, dernierToucher = { t: 0, x: 0, y: 0 };
  const borneZ = v => Math.max(1, Math.min(4, v));
  function applique(anime) {
    const w = cadre.clientWidth, hh = cadre.clientHeight;
    if (z <= 1.01) { z = 1; tx = 0; ty = 0; }
    tx = Math.min(0, Math.max(w - z * w, tx)); ty = Math.min(0, Math.max(hh - z * hh, ty));
    img.style.transition = anime ? 'transform .3s ease, opacity .35s ease' : 'opacity .35s ease';
    img.style.transform = z === 1 ? '' : `translate(${tx}px, ${ty}px) scale(${z})`;
    cadre.classList.toggle('zoome', z > 1);
  }
  function zoomeEn(nz, px, py, anime) { // garde le point (px, py) du cadre sous le doigt
    const cx = (px - tx) / z, cy = (py - ty) / z;
    z = borneZ(nz); tx = px - z * cx; ty = py - z * cy;
    applique(anime);
  }
  reinitZoom = () => { z = 1; tx = 0; ty = 0; applique(false); };
  const local = e => { const r = cadre.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  cadre.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    cadre.setPointerCapture?.(e.pointerId);
    doigts.set(e.pointerId, local(e));
    if (doigts.size === 2) {
      const [a, b] = [...doigts.values()];
      pince = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z, cx: ((a.x + b.x) / 2 - tx) / z, cy: ((a.y + b.y) / 2 - ty) / z };
      geste = null;
    } else if (doigts.size === 1) geste = { x: local(e).x, y: local(e).y, tx, ty, multi: false, souris: e.pointerType === 'mouse' };
  });
  cadre.addEventListener('pointermove', e => {
    if (!doigts.has(e.pointerId)) return;
    doigts.set(e.pointerId, local(e));
    if (pince && doigts.size >= 2) {
      const [a, b] = [...doigts.values()];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      z = borneZ(pince.z * Math.hypot(a.x - b.x, a.y - b.y) / pince.d);
      tx = mx - z * pince.cx; ty = my - z * pince.cy;
      applique(false);
    } else if (geste && z > 1) { // faire glisser la photo agrandie
      const q = local(e); tx = geste.tx + q.x - geste.x; ty = geste.ty + q.y - geste.y; applique(false);
    }
  });
  function fin(e) {
    if (!doigts.has(e.pointerId)) return;
    const q = local(e);
    doigts.delete(e.pointerId);
    if (pince) { if (doigts.size < 2) { pince = null; geste = null; if (z < 1.05) reinitZoom(); } return; }
    if (!geste || e.type === 'pointercancel') { geste = null; return; }
    const dx = q.x - geste.x, dy = q.y - geste.y, g = geste; geste = null;
    if (Math.hypot(dx, dy) < 10) { // un toucher : deux de suite, et l’on zoome (ou l’on revient)
      const t = performance.now();
      if (t - dernierToucher.t < 320 && Math.hypot(q.x - dernierToucher.x, q.y - dernierToucher.y) < 30) {
        if (z > 1) { z = 1; applique(true); } else zoomeEn(2.5, q.x, q.y, true);
        dernierToucher.t = 0;
      } else dernierToucher = { t, x: q.x, y: q.y };
      return;
    }
    if (z === 1 && !g.souris && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) montre(n + (dx < 0 ? 1 : -1));
  }
  cadre.addEventListener('pointerup', fin);
  cadre.addEventListener('pointercancel', fin);
  // Safari : empêcher le zoom de toute la page quand on pince la photo
  cadre.addEventListener('gesturestart', e => e.preventDefault());
  cadre.addEventListener('touchmove', e => { if (e.touches.length > 1 || z > 1) e.preventDefault(); }, { passive: false });
  addEventListener('resize', () => { if (dlg.open) reinitZoom(); });

  // un lien direct vers une planche (#univers-brocéland) l’ouvre à l’arrivée
  const h = location.hash.match(/^#univers-([a-z]+)$/);
  if (h && UNIVERS[h[1]]) {
    $('#univers').scrollIntoView();
    ouvre(h[1], { pousser: false });
  }

  // ——— les liens vers un chapitre : la page glisse jusqu’à lui, sans laisser d’ancre dans l’adresse
  // (sinon, à la réouverture du site, le navigateur redescendait tout seul jusqu’à ce chapitre)
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey) return;
    const cible = document.getElementById(a.getAttribute('href').slice(1));
    if (!cible) return;
    e.preventDefault();
    cible.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    if (!cible.hasAttribute('tabindex')) cible.setAttribute('tabindex', '-1');
    cible.focus({ preventScroll: true });
  });

  // ——— le sommaire (téléphones)
  const menu = $('.menu-bouton'), nav = $('#navigation');
  const fermeMenu = () => { menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('ouverte'); };
  menu.addEventListener('click', () => {
    const o = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(o));
    nav.classList.toggle('ouverte', o);
  });
  nav.addEventListener('click', e => { if (e.target.closest('a')) fermeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fermeMenu(); });
  document.addEventListener('click', e => { if (!e.target.closest('.entete')) fermeMenu(); });

  // ——— les apparitions douces, une seule fois
  const aReveler = document.querySelectorAll('.revele');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => {
      for (const e of es) if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    aReveler.forEach(el => io.observe(el));
  } else aReveler.forEach(el => el.classList.add('vu'));
})();
