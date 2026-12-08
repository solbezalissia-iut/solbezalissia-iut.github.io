/* Portfolio Alissia Solbez · interactions (sans bibliothèque) */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Navigation : fond au défilement, menu mobile, lien actif ── */
  const nav = $('#nav');
  const burger = $('.nav__burger');
  const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 30);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('.nav__links a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', false);
  }));
  const liens = new Map($$('.nav__links a').map(a => [a.getAttribute('href').slice(1), a]));
  const ioNav = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    liens.forEach(a => a.classList.remove('is-active'));
    liens.get(e.target.id)?.classList.add('is-active');
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('section[id]').forEach(s => ioNav.observe(s));

  /* ── Apparition des blocs + compteurs ── */
  const compter = el => {
    const fin = parseFloat(el.dataset.count);
    const dec = +(el.dataset.decimals || 0);
    const suf = el.dataset.suffix || '';
    if (calme || fin === 0) { el.textContent = fin.toLocaleString('fr-FR', { minimumFractionDigits: dec }) + suf; return; }
    const t0 = performance.now(), duree = 1400;
    const pas = t => {
      const p = Math.min((t - t0) / duree, 1);
      const v = fin * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toLocaleString('fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
      if (p < 1) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  };
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    $$('[data-count]', e.target).forEach(compter);
    io.unobserve(e.target);
  }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  const enAttente = new Set($$('.reveal, .gitem'));
  enAttente.forEach(el => io.observe(el));
  io.unobserve = (orig => el => { enAttente.delete(el); orig.call(io, el); })(io.unobserve);
  /* Filet de sécurité : tout bloc déjà passé à l'écran s'affiche, même si l'observateur l'a manqué */
  let rafRev = 0;
  const verifier = () => {
    rafRev = 0;
    enAttente.forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight) {
        el.classList.add('is-in');
        $$('[data-count]', el).forEach(compter);
        enAttente.delete(el);
      }
    });
  };
  addEventListener('scroll', () => { if (!rafRev) rafRev = requestAnimationFrame(verifier); }, { passive: true });
  addEventListener('load', verifier);
  setTimeout(verifier, 800);

  /* Délai en cascade pour les grilles */
  $$('.skills__grid, .fiche__grid, .life__grid, .acc').forEach(g =>
    [...g.children].forEach((c, i) => c.style.transitionDelay = `${i * 80}ms`));

  /* ── Héro : les objets suivent la souris et le défilement ── */
  const scene = $('.hero__stage');
  const flotteurs = $$('.float', scene);
  const moi = $('.hero__me');
  let mx = 0, my = 0, sy = 0, rafHero = 0;
  const peindre = () => {
    rafHero = 0;
    flotteurs.forEach(f => {
      const d = parseFloat(f.dataset.depth);
      f.style.transform = `translate3d(${mx * 22 * d}px, ${my * 18 * d - sy * .25 * d}px, 0)`;
    });
    moi.style.translate = `calc(-50% + ${mx * -8}px) ${sy * .12}px`;
  };
  const demander = () => { if (!rafHero) rafHero = requestAnimationFrame(peindre); };
  if (!calme) {
    addEventListener('pointermove', e => {
      if (scrollY > innerHeight) return;
      mx = e.clientX / innerWidth - .5;
      my = e.clientY / innerHeight - .5;
      demander();
    }, { passive: true });
    addEventListener('scroll', () => {
      if (scrollY > innerHeight) return;
      sy = scrollY;
      demander();
    }, { passive: true });
  }

  /* ── Projets : filtres + glisser à la souris ── */
  const rail = $('.rail');
  $$('[data-filter]').forEach(b => b.addEventListener('click', () => {
    $$('[data-filter]').forEach(x => x.classList.toggle('is-on', x === b));
    const f = b.dataset.filter;
    $$('.pcard', rail).forEach(c => c.hidden = f !== 'all' && c.dataset.cat !== f);
    rail.scrollTo({ left: 0, behavior: 'smooth' });
  }));
  let down = false, startX = 0, startL = 0, bouge = false;
  rail.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') return;
    down = true; bouge = false; startX = e.clientX; startL = rail.scrollLeft;
  });
  addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 5) { bouge = true; rail.classList.add('is-drag'); }
    rail.scrollLeft = startL - dx;
  });
  addEventListener('pointerup', () => {
    down = false;
    setTimeout(() => rail.classList.remove('is-drag'), 0);
  });
  rail.addEventListener('click', e => { if (bouge) { e.preventDefault(); bouge = false; } }, true);

  /* ── Galerie : filtres + visionneuse ── */
  const photos = $$('.gitem');
  $$('[data-gfilter]').forEach(b => b.addEventListener('click', () => {
    $$('[data-gfilter]').forEach(x => x.classList.toggle('is-on', x === b));
    const f = b.dataset.gfilter;
    photos.forEach(p => p.classList.toggle('is-hidden', f !== 'all' && p.dataset.cat !== f));
  }));

  const lb = $('.lightbox'), lbImg = $('img', lb), lbCap = $('figcaption', lb);
  let courant = 0;
  const visibles = () => photos.filter(p => !p.classList.contains('is-hidden'));
  const montrer = i => {
    const liste = visibles();
    courant = (i + liste.length) % liste.length;
    const img = $('img', liste[courant]);
    lbImg.src = img.src; lbImg.alt = img.alt;
    lbCap.textContent = $('figcaption', liste[courant])?.textContent || '';
  };
  photos.forEach(p => {
    p.tabIndex = 0;
    p.setAttribute('role', 'button');
    const ouvrir = () => { montrer(visibles().indexOf(p)); ouvrirBoite(lb); };
    p.addEventListener('click', ouvrir);
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrir(); } });
  });
  $('.lightbox__prev').addEventListener('click', () => montrer(courant - 1));
  $('.lightbox__next').addEventListener('click', () => montrer(courant + 1));

  /* ── Vidéo de présentation ── */
  const vb = $('.videobox'), video = $('video', vb);
  $$('[data-video]').forEach(b => b.addEventListener('click', () => { ouvrirBoite(vb); video.play().catch(() => {}); }));

  /* ── Ouverture / fermeture des visionneuses ── */
  let retour = null;
  function ouvrirBoite(box) {
    retour = document.activeElement;
    box.hidden = false;
    document.body.style.overflow = 'hidden';
    $('.lightbox__close', box).focus();
  }
  function fermer() {
    [lb, vb].forEach(b => b.hidden = true);
    video.pause();
    document.body.style.overflow = '';
    retour?.focus();
  }
  $$('.lightbox__close').forEach(b => b.addEventListener('click', fermer));
  [lb, vb].forEach(b => b.addEventListener('click', e => { if (e.target === b) fermer(); }));
  addEventListener('keydown', e => {
    if (lb.hidden && vb.hidden) return;
    if (e.key === 'Escape') fermer();
    if (!lb.hidden && e.key === 'ArrowRight') montrer(courant + 1);
    if (!lb.hidden && e.key === 'ArrowLeft') montrer(courant - 1);
  });
})();
