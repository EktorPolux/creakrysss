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
  const vignette = id => `public/images/piece-${id}-360.jpeg`;
  const $ = s => document.querySelector(s);

  // ——— la visionneuse
  const dlg = $('#visionneuse');
  const img = $('#v-photo'), vign = $('#v-vignettes');
  let cle = null, n = 0, ouvertePar = null, poussee = false;

  function montre(i, immediat) {
    const u = UNIVERS[cle];
    n = (i + u.photos.length) % u.photos.length;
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
    vign.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-current', String(k === n)));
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
    vign.innerHTML = u.photos.map((p, i) => `<li><button type="button" aria-label="Photographie ${i + 1}"><img src="${vignette(p)}" alt="" loading="lazy"></button></li>`).join('');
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
    else if (location.hash.startsWith('#univers-')) history.replaceState(null, '', '#univers');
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
  vign.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) montre([...vign.querySelectorAll('button')].indexOf(b));
  });
  dlg.addEventListener('click', e => { if (e.target === dlg) ferme(); });
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); montre(n + (e.key === 'ArrowLeft' ? -1 : 1)); }
  });
  // feuilleter du doigt
  let x0 = null, y0 = 0;
  const zone = $('.v-image');
  zone.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; } });
  zone.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) montre(n + (dx < 0 ? 1 : -1));
  });
  zone.addEventListener('pointercancel', () => { x0 = null; });

  // un lien direct vers une planche (#univers-brocéland) l’ouvre à l’arrivée
  const h = location.hash.match(/^#univers-([a-z]+)$/);
  if (h && UNIVERS[h[1]]) {
    $('#univers').scrollIntoView();
    ouvre(h[1], { pousser: false });
  }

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
