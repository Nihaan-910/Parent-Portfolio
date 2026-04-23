/* ============================================================
   NOIR & CO. — CHRONOS · Site 06
   Scroll-driven timeline journey
   ============================================================ */

(function () {
  'use strict';

  // ---------- Lenis smooth scroll ----------
  const lenis = new Lenis({
    duration: 1.25,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.6,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Hook Lenis into GSAP ScrollTrigger
  if (window.gsap) {
    gsap.registerPlugin(ScrollTrigger);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // ---------- Grain + starfield ----------
  function injectGrain() {
    if (document.querySelector('.grain')) return;
    const g = document.createElement('div');
    g.className = 'grain';
    document.body.appendChild(g);
  }

  function buildStarfield() {
    const root = document.querySelector('.starfield');
    if (!root) return;
    const layers = 3;
    for (let L = 0; L < layers; L++) {
      const layer = document.createElement('div');
      layer.className = 'starfield-layer';
      layer.dataset.depth = (L + 1) * 0.3;
      const count = L === 0 ? 60 : L === 1 ? 40 : 22;
      for (let i = 0; i < count; i++) {
        const s = document.createElement('span');
        s.className = 'star' + (Math.random() > 0.85 ? ' lg' : '');
        s.style.left = (Math.random() * 100).toFixed(2) + '%';
        s.style.top = (Math.random() * 200).toFixed(2) + '%';
        s.style.opacity = (0.25 + Math.random() * 0.55).toFixed(2);
        layer.appendChild(s);
      }
      root.appendChild(layer);
    }
  }

  function parallaxStars() {
    const layers = document.querySelectorAll('.starfield-layer');
    if (!layers.length) return;
    layers.forEach((layer) => {
      const depth = parseFloat(layer.dataset.depth || '0.3');
      gsap.to(layer, {
        y: () => -window.innerHeight * depth * 1.1,
        ease: 'none',
        scrollTrigger: {
          trigger: 'body',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.5,
        },
      });
    });
  }

  // ---------- Year indicator (right side) ----------
  function initYearIndicator() {
    const el = document.querySelector('.year-indicator .live-year');
    const ticks = document.querySelectorAll('.year-indicator .ticks span');
    if (!el) return;

    const sections = Array.from(document.querySelectorAll('[data-year-section]'));
    if (!sections.length) return;

    ScrollTrigger.create({
      trigger: 'body',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate() {
        // find the section currently most in view
        let current = sections[0].dataset.yearSection;
        const mid = window.scrollY + window.innerHeight * 0.4;
        sections.forEach((s) => {
          const top = s.offsetTop;
          if (top <= mid) current = s.dataset.yearSection;
        });
        if (el.textContent !== current) {
          // chunky number transition
          gsap.to(el, {
            duration: 0.18,
            y: -24,
            opacity: 0,
            ease: 'power2.in',
            onComplete: () => {
              el.textContent = current;
              gsap.fromTo(el, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' });
            },
          });
          ticks.forEach((t) => {
            const y = t.textContent.trim();
            t.classList.remove('is-active', 'is-past');
            if (y === current) t.classList.add('is-active');
            else if (parseInt(y) < parseInt(current)) t.classList.add('is-past');
          });
        }
      },
    });

    // init
    ticks.forEach((t) => {
      const y = t.textContent.trim();
      if (y === sections[0].dataset.yearSection) t.classList.add('is-active');
    });
  }

  // ---------- Overture intro animation ----------
  function animateOverture() {
    const overture = document.querySelector('.overture');
    if (!overture) return;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from(overture.querySelector('.eyebrow'), { opacity: 0, y: 12, duration: 0.8 })
      .from(overture.querySelectorAll('h1 > span, h1 > em, h1 > .rule'), { opacity: 0, y: 40, duration: 1.1, stagger: 0.08 }, '-=0.4')
      .from(overture.querySelector('.sub'), { opacity: 0, y: 20, duration: 1 }, '-=0.6')
      .from(overture.querySelector('.dateline'), { opacity: 0, duration: 0.8 }, '-=0.4')
      .from(overture.querySelector('.scroll-cue'), { opacity: 0, duration: 0.8 }, '-=0.3');
  }

  // ---------- Entries reveal on scroll ----------
  function animateEntries() {
    const entries = document.querySelectorAll('.entry');
    if (!entries.length) return;

    entries.forEach((e) => {
      ScrollTrigger.create({
        trigger: e,
        start: 'top 82%',
        end: 'bottom 15%',
        onEnter: () => e.classList.add('is-live'),
        onEnterBack: () => e.classList.add('is-live'),
      });
    });
  }

  // ---------- Year dividers ----------
  function animateYearDividers() {
    const dividers = document.querySelectorAll('.year-divider');
    dividers.forEach((d) => {
      const big = d.querySelector('.big-year');
      const bracket = d.querySelector('.bracket');
      const summary = d.querySelector('.summary');
      const counts = d.querySelector('.counts');
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: d,
          start: 'top 60%',
          end: 'bottom 40%',
          toggleActions: 'play none none reverse',
        },
      });
      tl.from(bracket, { opacity: 0, y: 20, duration: 0.8, ease: 'power3.out' })
        .from(big, { opacity: 0, y: 60, scale: 0.96, duration: 1.2, ease: 'power3.out' }, '-=0.5')
        .from(summary, { opacity: 0, y: 20, duration: 0.9, ease: 'power2.out' }, '-=0.7')
        .from(counts, { opacity: 0, y: 20, duration: 0.9, ease: 'power2.out' }, '-=0.6');

      // scrub a subtle scale pulse
      gsap.to(big, {
        scale: 1.04,
        ease: 'none',
        scrollTrigger: {
          trigger: d,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.8,
        },
      });
    });
  }

  // ---------- Client journey phases ----------
  function animatePhases() {
    const phases = document.querySelectorAll('.phase');
    phases.forEach((p) => {
      ScrollTrigger.create({
        trigger: p,
        start: 'top 70%',
        end: 'bottom 30%',
        onEnter: () => p.classList.add('is-live'),
        onEnterBack: () => p.classList.add('is-live'),
      });

      const tl = gsap.timeline({
        scrollTrigger: { trigger: p, start: 'top 72%', toggleActions: 'play none none reverse' },
      });
      tl.from(p.querySelectorAll('.phase-marker > *'), { opacity: 0, y: 24, duration: 0.8, stagger: 0.08, ease: 'power3.out' })
        .from(p.querySelector('h2'), { opacity: 0, y: 30, duration: 1, ease: 'power3.out' }, '-=0.5')
        .from(p.querySelector('.narrative'), { opacity: 0, y: 20, duration: 0.9, ease: 'power2.out' }, '-=0.7')
        .from(p.querySelectorAll('.artifact'), { opacity: 0, y: 40, duration: 0.9, stagger: 0.12, ease: 'power3.out' }, '-=0.6');
    });
  }

  // ---------- Client page hero ----------
  function animateDateHero() {
    const hero = document.querySelector('.date-hero');
    if (!hero) return;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from(hero.querySelector('.entry-n'), { opacity: 0, y: 14, duration: 0.8 })
      .from(hero.querySelector('.big-date'), { opacity: 0, y: 40, duration: 1.2 }, '-=0.4')
      .from(hero.querySelector('.client-name'), { opacity: 0, y: 20, duration: 1 }, '-=0.7')
      .from(hero.querySelector('.client-sub'), { opacity: 0, duration: 0.9 }, '-=0.6')
      .from(hero.querySelector('.dateline'), { opacity: 0, duration: 0.8 }, '-=0.4');

    // subtle parallax on the big date
    gsap.to(hero.querySelector('.big-date'), {
      yPercent: -18,
      ease: 'none',
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: 1.2,
      },
    });
  }

  // ---------- Results metric reveal ----------
  function animateResults() {
    const slab = document.querySelector('.results-slab');
    if (!slab) return;
    gsap.from(slab.querySelector('h3'), {
      opacity: 0, y: 40, duration: 1.1, ease: 'power3.out',
      scrollTrigger: { trigger: slab, start: 'top 70%' },
    });
    gsap.from(slab.querySelectorAll('.metric'), {
      opacity: 0, y: 40, duration: 0.9, stagger: 0.15, ease: 'power3.out',
      scrollTrigger: { trigger: slab.querySelector('.results-grid'), start: 'top 80%' },
    });
    // count up numbers
    slab.querySelectorAll('.m-value').forEach((n) => {
      const raw = n.textContent;
      const match = raw.match(/([+-]?)([\d.]+)([%\w]*)/);
      if (!match) return;
      const sign = match[1];
      const end = parseFloat(match[2]);
      const suffix = match[3];
      const obj = { v: 0 };
      ScrollTrigger.create({
        trigger: n,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          gsap.to(obj, {
            v: end,
            duration: 1.6,
            ease: 'power2.out',
            onUpdate: () => {
              const val = obj.v >= 10 ? Math.round(obj.v) : obj.v.toFixed(1);
              n.textContent = sign + val + suffix;
            },
          });
        },
      });
    });
  }

  // ---------- Letter / testimonial reveal ----------
  function animateLetter() {
    const letter = document.querySelector('.letter');
    if (!letter) return;
    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      scrollTrigger: { trigger: letter, start: 'top 70%' },
    });
    tl.from(letter.querySelector('.letter-head'), { opacity: 0, y: 14, duration: 0.8 })
      .from(letter.querySelector('.quote-mark'), { opacity: 0, scale: 0.8, duration: 0.9 }, '-=0.4')
      .from(letter.querySelector('blockquote'), { opacity: 0, y: 24, duration: 1.1 }, '-=0.5')
      .from(letter.querySelector('.sig'), { opacity: 0, y: 20, duration: 0.9 }, '-=0.6');
  }

  // ---------- Page transition on entry click ----------
  function initPageTransition() {
    const entries = document.querySelectorAll('.entry-card[data-href]');
    if (!entries.length) return;

    let overlay = document.querySelector('.page-transition');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'page-transition';
      overlay.innerHTML = '<div class="veil"></div><div class="pulse"></div>';
      document.body.appendChild(overlay);
    }
    const veil = overlay.querySelector('.veil');
    const pulse = overlay.querySelector('.pulse');

    entries.forEach((card) => {
      card.addEventListener('click', (ev) => {
        ev.preventDefault();
        const href = card.dataset.href;
        const dot = card.parentElement.querySelector('.dot');
        const dotRect = dot ? dot.getBoundingClientRect() : null;

        // position pulse on clicked entry's dot
        if (dotRect) {
          pulse.style.left = (dotRect.left + dotRect.width / 2 - 6) + 'px';
          pulse.style.top = (dotRect.top + dotRect.height / 2 - 6) + 'px';
          pulse.style.position = 'fixed';
        }

        const tl = gsap.timeline({
          onComplete: () => { window.location.href = href; },
        });
        tl.to(pulse, { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out' })
          .to(pulse, { scale: 60, duration: 0.9, ease: 'power3.in' }, '-=0.1')
          .to(veil, { scaleY: 1, duration: 0.6, ease: 'power3.inOut' }, '-=0.5');
      });
    });
  }

  // ---------- Entry hover micro-interaction ----------
  function initEntryHover() {
    const entries = document.querySelectorAll('.entry-card');
    entries.forEach((e) => {
      const thumb = e.querySelector('.thumb');
      if (!thumb) return;
      e.addEventListener('mousemove', (ev) => {
        const rect = e.getBoundingClientRect();
        const x = (ev.clientX - rect.left) / rect.width - 0.5;
        const y = (ev.clientY - rect.top) / rect.height - 0.5;
        gsap.to(thumb, { rotateY: x * 3, rotateX: -y * 3, duration: 0.6, ease: 'power2.out', transformPerspective: 900 });
      });
      e.addEventListener('mouseleave', () => {
        gsap.to(thumb, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'power3.out' });
      });
    });
  }

  // ---------- Smooth anchor scroll ----------
  function initAnchorScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (ev) => {
        const target = document.querySelector(a.getAttribute('href'));
        if (target) {
          ev.preventDefault();
          lenis.scrollTo(target, { offset: -40, duration: 1.4 });
        }
      });
    });
  }

  // ---------- Init ----------
  function init() {
    injectGrain();
    buildStarfield();
    parallaxStars();
    animateOverture();
    animateEntries();
    animateYearDividers();
    animatePhases();
    animateDateHero();
    animateResults();
    animateLetter();
    initYearIndicator();
    initPageTransition();
    initEntryHover();
    initAnchorScroll();

    // refresh ScrollTrigger after fonts/images settle
    window.addEventListener('load', () => { ScrollTrigger.refresh(); });
    setTimeout(() => ScrollTrigger.refresh(), 500);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
