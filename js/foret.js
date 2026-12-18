// Créakrysss : la vie de la forêt. Quelques lucioles dans la nuit, et de petits esprits timides (nos Kodama).
// « En ouvrant son capuchon, tu peux y ajouter une rare petite créature, lorsque tu la rencontreras. »
// Les esprits ne se montrent qu’à qui s’attarde : ils s’assoient au bord d’un cadre, regardent une luciole,
// clignent des yeux, balancent un peu les jambes ; un défilement brusque ou une main trop vive les fait s’effacer.
(() => {
  const reduit = matchMedia('(prefers-reduced-motion: reduce)');
  const rnd = (a, b) => a + Math.random() * (b - a);
  const borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const etroit = () => innerWidth < 680;

  // ——— les lucioles : leur vol et leur scintillement sont des animations CSS, que la carte graphique joue seule,
  // même pendant un défilement rapide ; le script ne fait que les poser, une fois.
  const NOMBRE = { couverture: [9, 6], conte: [7, 5], dos: [4, 3] };
  const essaims = {};

  class Essaim {
    constructor(boite) {
      this.boite = boite; this.nom = boite.dataset.lucioles; this.lieu = boite.parentElement; this.visible = false;
      const [n, nm] = NOMBRE[this.nom] || [4, 3];
      const total = etroit() ? nm : n;
      for (let i = 0; i < total; i++) {
        const el = document.createElement('span');
        el.className = 'luciole';
        el.style.cssText = `left:${rnd(6, 94).toFixed(1)}%;top:${rnd(14, 88).toFixed(1)}%;--t:${rnd(.7, 1.1).toFixed(2)};` +
          `--derive:derive-${1 + (i % 4)};--d1:${rnd(16, 28).toFixed(1)}s;--d2:${rnd(4.5, 9).toFixed(1)}s;--r1:-${rnd(0, 28).toFixed(1)}s;--r2:-${rnd(0, 9).toFixed(1)}s`;
        boite.append(el);
      }
      // la compagne : une luciole qui vient tourner près de l’esprit quand il est là ; il la suit des yeux
      this.compagne = document.createElement('span');
      this.compagne.className = 'luciole compagne';
      boite.append(this.compagne);
    }
    accompagne(x, y) {
      const c = this.compagne;
      if (c.classList.contains('pres')) return;
      c.style.left = `${x.toFixed(0)}px`; c.style.top = `${(y - 30).toFixed(0)}px`;
      c.classList.add('pres');
    }
    libere() { this.compagne.classList.remove('pres'); }
    position() { const r = this.compagne.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  }

  // ——— les esprits
  let serie = 0;
  const BRINS = [
    '<path d="M20.6 6c.2-3 2.3-4.8 5.6-5.2-.6 3-2.7 4.9-5.6 5.2Z" fill="#9aa86a"/><path d="M20 6.2c-.2-2.3-1.6-3.6-3.8-4 .1 2.2 1.5 3.6 3.8 4Z" fill="#b4ba7f"/>',
    '<path d="M20.3 6c.5-2.7 1.6-4.3 3.6-5.6M22.3 3.5l-2.6-1.8M23.2 2.4l2.6-.6" fill="none" stroke="#8a7650" stroke-width=".9" stroke-linecap="round"/>',
    '<path d="M20.2 6c0-2.6-.8-3.6-2.2-4.8" fill="none" stroke="#8a7650" stroke-width=".8" stroke-linecap="round"/><circle cx="17.6" cy="1.6" r="1.5" fill="#d6ad78"/>'
  ];
  function dessinEsprit() {
    const id = ++serie;
    return `<svg viewBox="0 0 40 52" aria-hidden="true" focusable="false">
<defs><radialGradient id="kt${id}" cx=".4" cy=".34" r=".8"><stop offset="0" stop-color="#fffdf5"/><stop offset=".72" stop-color="#efe7d0"/><stop offset="1" stop-color="#d2c7a3"/></radialGradient>
<radialGradient id="kh${id}"><stop offset="0" stop-color="#fff0c4" stop-opacity=".42"/><stop offset="1" stop-color="#fff0c4" stop-opacity="0"/></radialGradient></defs>
<circle class="k-halo" cx="20" cy="22" r="23" fill="url(#kh${id})"/>
<g class="k-souffle" fill="url(#kt${id})">
<g class="k-jambe k-jambe-g"><path class="k-trait" d="M16.2 38.6c-.3 3.1-.5 5.8-1 8.4-.3 1.3.4 2.1 1.5 2 1.1 0 1.6-.8 1.7-2l.5-8.3Z"/></g>
<g class="k-jambe k-jambe-d"><path class="k-trait" d="M21.6 38.7l.5 8.3c.1 1.2.6 2 1.7 2 1.1.1 1.8-.7 1.5-2-.5-2.6-.7-5.3-1-8.4Z"/></g>
<path class="k-trait" d="M14.3 40.2c-.7-4.8.5-9.6 3.1-12.5h5.4c2.7 2.9 3.8 7.7 3 12.5-3.5 1.1-8 1.1-11.5 0Z"/>
<path class="k-trait" d="M17.6 30.5c-2 2.4-3 5.4-3.3 8.5.9.6 1.8.6 2.4 0 .3-2.6 1-4.8 2.2-6.7Zm4.8 0c2 2.4 3 5.4 3.3 8.5-.9.6-1.8.6-2.4 0-.3-2.6-1-4.8-2.2-6.7Z"/>
<g class="k-tete">${BRINS[id % 3]}
<path class="k-trait" d="M8.4 17C8.4 10 13.4 5.4 20.1 5.4c6.9 0 12 4.7 12 11.4 0 7.1-5.2 11.5-12 11.5C13.2 28.3 8.3 23.8 8.4 17Z"/>
<path d="M11.2 15.4c.9-4.4 4.4-7.2 9-7.8" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.2" stroke-linecap="round"/>
<g class="k-yeux" fill="#3f3b2c"><ellipse class="k-oeil" cx="15.6" cy="17.2" rx="1.65" ry="2.35"/><ellipse class="k-oeil" cx="24.4" cy="16.8" rx="1.8" ry="2.5"/></g>
</g></g></svg>`;
  }

  // où ils aiment s’asseoir : x = intervalle le long du bord haut, y = décalage du bord (fraction de la hauteur)
  const PERCHOIRS = [
    { nom: 'couverture', sel: '[data-perchoir="couverture"]', x: [.64, .84], y: 0, fonce: true, essaim: 'couverture', attente: 2400 },
    { nom: 'planches', sel: '.planches .planche-image', x: [.24, .76], y: 0, fonce: false, attente: 4200 },
    { nom: 'conte', sel: '[data-perchoir="conte"]', x: [.7, .88], y: 0, fonce: true, essaim: 'conte', attente: 3000, lit: true },
    { nom: 'dos', sel: '[data-perchoir="dos"]', x: [.47, .53], y: .1, fonce: true, essaim: 'dos', attente: 2400 }
  ];

  let actifs = true;
  try { actifs = localStorage.getItem('creakrysss-esprits') !== 'off'; } catch (e) { /* stockage indisponible : ils restent présents */ }
  let dernierDefilement = performance.now(), vitesse = 0, yPrec = scrollY, tPrec = performance.now();
  let souris = null, sourisVite = 0, gesteVif = -1e9;

  class Esprit {
    constructor(def) {
      this.def = def; this.etat = 'absent'; this.lieu = null; this.repos = performance.now() + rnd(400, 1800);
      this.el = document.createElement('div');
      this.el.className = 'kodama' + (def.fonce ? ' sur-fonce' : '');
      this.el.innerHTML = dessinEsprit();
      this.tete = this.el.querySelector('.k-tete'); this.yeux = this.el.querySelector('.k-yeux');
      this.rot = 0; this.ex = 0; this.ey = 0; this.regard = { x: 0, y: 0 }; this.prochainRegard = 0;
      this.prochainClin = 0; this.prochainBalance = 0;
    }
    candidats() {
      const h = innerHeight;
      return [...document.querySelectorAll(this.def.sel)].filter(el => {
        const r = el.getBoundingClientRect();
        const haut = r.top + r.height * this.def.y;
        return r.width > 0 && haut > h * .14 && haut < h * .82 && r.left >= -2 && r.right <= innerWidth + 2;
      });
    }
    apparait(lieu, now) {
      this.lieu = lieu;
      this.el.style.setProperty('--kx', `${(rnd(...this.def.x) * 100).toFixed(1)}%`);
      this.el.style.setProperty('--ky', `${this.def.y * 100}%`);
      this.el.style.top = `calc(${this.def.y * 100}% - var(--k))`;
      this.el.classList.remove('est-la', 'fuit', 'balance', 'cligne');
      lieu.append(this.el);
      this.etat = 'present'; this.depuis = now;
      this.prochainClin = now + rnd(1800, 4000); this.prochainBalance = now + rnd(6000, 14000); this.prochainRegard = 0;
      requestAnimationFrame(() => requestAnimationFrame(() => this.el.classList.add('est-la')));
      reveille();
    }
    fuit(now, repos) {
      if (this.etat !== 'present') return;
      this.etat = 'fuite'; this.el.classList.remove('est-la', 'balance'); this.el.classList.add('fuit');
      this.repos = now + repos;
      setTimeout(() => { if (this.etat === 'fuite') { this.etat = 'absent'; this.el.remove(); } }, 900);
      this.libere();
    }
    efface(now, repos) { this.etat = 'absent'; this.el.classList.remove('est-la', 'fuit', 'balance'); this.el.remove(); this.repos = now + repos; this.libere(); }
    libere() { const e = this.def.essaim && essaims[this.def.essaim]; if (e) e.libere(); }
    tete_() { const r = this.el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * .33, r }; }
    // le regard : la main si elle approche doucement, sinon la luciole compagne, sinon un peu partout, sans hâte
    vit(now, dt) {
      if (now - dernierDefilement < 250) return; // pendant qu’on défile, l’esprit reste immobile : rien à repeindre
      const { x, y } = this.tete_();
      const e = this.def.essaim && essaims[this.def.essaim];
      if (e) { const s = e.lieu.getBoundingClientRect(); e.accompagne(x - s.left, y - s.top); }
      let cible = null;
      if (souris && Math.hypot(souris.x - x, souris.y - y) < 220) cible = souris;
      else if (e && e.visible && !reduit.matches) {
        const f = e.position();
        if (Math.hypot(f.x - x, f.y - y) < 300 && !(this.def.lit && now % 20000 < 9000)) cible = f;
      }
      if (!cible) {
        if (now > this.prochainRegard) {
          this.regard = this.def.lit ? { x: rnd(-140, -40), y: rnd(60, 160) } : { x: rnd(-130, 130), y: rnd(-30, 70) };
          this.prochainRegard = now + rnd(3500, 8000);
        }
        cible = { x: x + this.regard.x, y: y + this.regard.y };
      }
      const dx = cible.x - x, dy = cible.y - y;
      const k = 1 - Math.exp(-dt * 1.8);
      this.rot += (borne(dx / 110, -1, 1) * 13 + borne(dy / 160, -1, 1) * 3 - this.rot) * k;
      this.ex += (borne(dx / 90, -1, 1) * 1.6 - this.ex) * k;
      this.ey += (borne(dy / 90, -1, 1) * 1.2 - this.ey) * k;
      this.tete.style.transform = `rotate(${this.rot.toFixed(2)}deg)`;
      this.yeux.style.transform = `translate(${this.ex.toFixed(2)}px,${this.ey.toFixed(2)}px)`;
      if (now > this.prochainClin) {
        this.el.classList.add('cligne');
        setTimeout(() => this.el.classList.remove('cligne'), 140);
        if (Math.random() < .2) setTimeout(() => { this.el.classList.add('cligne'); setTimeout(() => this.el.classList.remove('cligne'), 130); }, 320);
        this.prochainClin = now + rnd(3500, 8500);
      }
      if (now > this.prochainBalance) {
        const b = !this.el.classList.contains('balance');
        this.el.classList.toggle('balance', b);
        this.prochainBalance = now + (b ? rnd(6000, 11000) : rnd(12000, 26000));
      }
    }
  }
  const esprits = PERCHOIRS.map(d => new Esprit(d));

  // décider qui se montre : seulement si l’on s’attarde, jamais plus de deux à la fois, et pas toujours
  function veille() {
    if (document.hidden) return;
    const now = performance.now();
    vitesse *= .5;
    sourisVite *= .5; // un geste vif s’oublie en une seconde ou deux
    const presents = esprits.filter(s => s.etat === 'present').length;
    for (const s of esprits) {
      if (!actifs) { if (s.etat !== 'absent') s.efface(now, 0); continue; }
      if (s.etat === 'present') {
        const r = s.lieu.getBoundingClientRect(), haut = r.top + r.height * s.def.y;
        if (!s.lieu.isConnected || haut < -40 || haut > innerHeight + 40) s.efface(now, rnd(3000, 8000));
        else if (vitesse > 1300) s.fuit(now, rnd(9000, 16000));
        continue;
      }
      if (s.etat !== 'absent' || now < s.repos || presents >= 2 || document.querySelector('dialog[open]')) continue;
      if (now - dernierDefilement < s.def.attente || now - gesteVif < 1800) continue;
      const c = s.candidats();
      if (!c.length) continue;
      if (Math.random() < .7) s.apparait(c[(Math.random() * c.length) | 0], now);
      else s.repos = now + rnd(1500, 4000);
      break;
    }
  }

  // ——— une petite boucle, seulement quand un esprit est là (son regard) ; sinon, rien ne tourne
  const listeEssaims = [...document.querySelectorAll('[data-lucioles]')].map(c => (essaims[c.dataset.lucioles] = new Essaim(c)));
  let enMarche = false, tPrecBoucle = 0;
  function boucle(now) {
    const dt = Math.min(.1, (now - tPrecBoucle) / 1000); tPrecBoucle = now;
    const vivants = esprits.filter(s => s.etat === 'present');
    for (const s of vivants) s.vit(now, dt);
    if (!document.hidden && vivants.length) setTimeout(() => requestAnimationFrame(boucle), 30); // trente images par seconde suffisent
    else enMarche = false;
  }
  function reveille() {
    if (enMarche || reduit.matches || document.hidden || !esprits.some(s => s.etat === 'present')) return;
    enMarche = true; tPrecBoucle = performance.now(); requestAnimationFrame(boucle);
  }

  // hors de l’écran, les lucioles se mettent en pause
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => {
      for (const en of es) {
        const e = listeEssaims.find(x => x.lieu === en.target);
        if (e) { e.visible = en.isIntersecting; e.boite.classList.toggle('endormies', !en.isIntersecting); }
      }
    });
    listeEssaims.forEach(e => io.observe(e.lieu));
  } else listeEssaims.forEach(e => { e.visible = true; });

  addEventListener('scroll', () => {
    const now = performance.now(), dy = Math.abs(scrollY - yPrec), dtt = Math.max(16, now - tPrec);
    vitesse = Math.max(vitesse, dy / dtt * 1000); yPrec = scrollY; tPrec = now; dernierDefilement = now;
    // un défilement brusque : l’esprit s’est déjà caché (sans fondu, il n’y a rien à repeindre pendant qu’on défile)
    if (vitesse > 1300) for (const s of esprits) if (s.etat !== 'absent') s.efface(now, rnd(9000, 16000));
    for (const s of esprits) if (s.etat === 'present') s.el.classList.add('immobile');
    clearTimeout(finDefilement);
    finDefilement = setTimeout(() => { for (const s of esprits) s.el.classList.remove('immobile'); }, 250);
  }, { passive: true });
  let finDefilement = 0;
  let sourisT = 0;
  addEventListener('pointermove', e => {
    const now = performance.now();
    if (souris) sourisVite = Math.hypot(e.clientX - souris.x, e.clientY - souris.y) / Math.max(16, now - sourisT) * 1000;
    souris = { x: e.clientX, y: e.clientY }; sourisT = now;
    if (sourisVite > 900) gesteVif = now;
    for (const s of esprits) if (s.etat === 'present' && sourisVite > 1100) {
      const { x, y } = s.tete_();
      if (Math.hypot(x - souris.x, y - souris.y) < 90) s.fuit(now, rnd(8000, 14000)); // une main trop vive : il s’efface
    }
  }, { passive: true });
  addEventListener('pointerleave', () => { souris = null; });
  document.addEventListener('visibilitychange', reveille);
  reduit.addEventListener?.('change', reveille);
  setInterval(veille, 400);
  reveille();

  // ——— l’interrupteur, au pied de page
  const bouton = document.getElementById('esprits');
  function etat() {
    document.documentElement.classList.toggle('esprits-endormis', !actifs);
    bouton.setAttribute('aria-pressed', String(actifs));
    bouton.querySelector('span').textContent = actifs ? 'présents' : 'endormis';
  }
  bouton.addEventListener('click', () => {
    actifs = !actifs;
    try { localStorage.setItem('creakrysss-esprits', actifs ? 'on' : 'off'); } catch (e) { /* facultatif */ }
    etat(); veille();
  });
  etat();
})();
