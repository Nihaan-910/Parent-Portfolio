/* =========================================================
   NOIR & CO. — CASCADE
   Client page: card opens into dossier
   ========================================================= */

(() => {
  const clients = window.NOIR_CLIENTS;
  const slug = document.body.dataset.slug;
  const idx = clients.findIndex(c => c.slug === slug);
  if (idx < 0) return;

  const client = clients[idx];
  const prev = clients[(idx - 1 + clients.length) % clients.length];
  const next = clients[(idx + 1) % clients.length];

  // Fill in mini-deck nav labels
  const miniLabel = document.getElementById('mini-label');
  if (miniLabel) miniLabel.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(clients.length).padStart(2, '0')}`;

  const prevBtn = document.getElementById('btn-prev');
  const nextBtn = document.getElementById('btn-next');
  const randBtn = document.getElementById('btn-random');
  if (prevBtn) prevBtn.addEventListener('click', () => go(prev.slug));
  if (nextBtn) nextBtn.addEventListener('click', () => go(next.slug));
  if (randBtn) randBtn.addEventListener('click', () => {
    let target;
    do { target = clients[Math.floor(Math.random() * clients.length)]; }
    while (target.slug === slug);
    go(target.slug);
  });

  const go = (targetSlug) => {
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position: fixed; inset: 0; z-index: 999;
      background: radial-gradient(ellipse at center, ${client.color}22, #000 80%);
      opacity: 0; pointer-events: none;
    `;
    document.body.appendChild(overlay);
    gsap.to(overlay, {
      opacity: 1, duration: 0.5, ease: 'power2.in',
      onComplete: () => { window.location.href = `${targetSlug}.html`; }
    });
  };

  // Keyboard nav
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(prev.slug); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(next.slug); }
    if (e.key === 'Escape') { e.preventDefault(); window.location.href = '../index.html'; }
  });

  // ---------- Hero card entrance: rise up and settle ----------
  const heroCard = document.querySelector('.hero-card');
  if (heroCard && window.gsap) {
    gsap.set(heroCard, { y: 400, rotationX: 30, opacity: 0, scale: 0.9 });
    gsap.to(heroCard, {
      y: 0, rotationX: 0, opacity: 1, scale: 1,
      duration: 1.4, ease: 'expo.out', delay: 0.15
    });

    // Subtle float loop
    gsap.to(heroCard, {
      y: -8,
      duration: 3.2,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
      delay: 1.6
    });

    // Mouse parallax
    const heroWrap = heroCard.parentElement;
    heroWrap.addEventListener('mousemove', (e) => {
      const rect = heroWrap.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      gsap.to(heroCard, {
        rotationY: x * 18,
        rotationX: -y * 18,
        duration: 0.5,
        ease: 'power2.out'
      });
    });
    heroWrap.addEventListener('mouseleave', () => {
      gsap.to(heroCard, { rotationY: 0, rotationX: 0, duration: 0.8, ease: 'power3.out' });
    });

    // Click flips card
    heroCard.addEventListener('click', () => {
      const cur = gsap.getProperty(heroCard, 'rotationY');
      gsap.to(heroCard, {
        rotationY: cur >= 180 ? 0 : 180,
        duration: 1, ease: 'power3.inOut'
      });
    });
  }

  // ---------- Hero name reveal ----------
  const heroName = document.querySelector('.hero-name');
  if (heroName && window.gsap) {
    gsap.from(heroName, {
      y: 80, opacity: 0, duration: 1.3, ease: 'expo.out', delay: 0.4
    });
  }

  const heroEyebrow = document.querySelector('.hero-eyebrow');
  if (heroEyebrow) {
    gsap.from(heroEyebrow, { y: 20, opacity: 0, duration: 0.9, ease: 'expo.out', delay: 0.3 });
  }

  const heroSub = document.querySelectorAll('.hero-sub, .hero-meta');
  if (heroSub.length) {
    gsap.from(heroSub, { y: 30, opacity: 0, duration: 1, ease: 'expo.out', delay: 0.7, stagger: 0.1 });
  }

  // ---------- Smooth reveal on scroll (simple IntersectionObserver) ----------
  const reveals = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });
  reveals.forEach(el => io.observe(el));

  // ---------- Deliverable tilt on hover ----------
  document.querySelectorAll('.deliverable').forEach((d) => {
    d.addEventListener('mousemove', (e) => {
      const r = d.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(d, {
        rotationY: x * 12,
        rotationX: -y * 12,
        translateZ: 10,
        duration: 0.4,
        ease: 'power2.out'
      });
    });
    d.addEventListener('mouseleave', () => {
      gsap.to(d, {
        rotationY: 0, rotationX: 0, translateZ: 0,
        duration: 0.6, ease: 'power3.out'
      });
    });
  });

  // ---------- Metric count-up ----------
  document.querySelectorAll('.m-val').forEach((el) => {
    const text = el.textContent;
    const num = text.match(/[\d.]+/);
    if (!num) return;
    const n = parseFloat(num[0]);
    const prefix = text.substring(0, num.index);
    const suffix = text.substring(num.index + num[0].length);

    const obj = { n: 0 };
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          el.innerHTML = prefix + '<span>' + 0 + '</span>' + suffix;
          gsap.to(obj, {
            n,
            duration: 1.8,
            ease: 'expo.out',
            onUpdate: () => {
              const display = text.includes('M') ? obj.n.toFixed(1) : Math.round(obj.n);
              el.innerHTML = prefix + '<span>' + display + '</span>' + suffix;
            }
          });
          io2.unobserve(el);
        }
      });
    }, { threshold: 0.3 });
    io2.observe(el);
  });

  // ---------- Mini-deck stack animation on scroll ----------
  const miniStack = document.querySelector('.mini-stack');
  if (miniStack) {
    miniStack.addEventListener('mouseenter', () => {
      gsap.to(miniStack.children[0], { x: -14, rotation: -16, duration: 0.5, ease: 'power3.out' });
      gsap.to(miniStack.children[1], { x: 0, rotation: 0, duration: 0.5, ease: 'power3.out' });
      gsap.to(miniStack.children[2], { x: 14, rotation: 8, duration: 0.5, ease: 'power3.out' });
    });
    miniStack.addEventListener('mouseleave', () => {
      gsap.to(miniStack.children[0], { x: 0, rotation: -8, duration: 0.5, ease: 'power3.out' });
      gsap.to(miniStack.children[1], { x: 6, rotation: -3, duration: 0.5, ease: 'power3.out' });
      gsap.to(miniStack.children[2], { x: 12, rotation: 4, duration: 0.5, ease: 'power3.out' });
    });
  }

})();
