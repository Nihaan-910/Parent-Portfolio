/* =========================================================
   NOIR & CO. — SITE 09: DEPTH
   Cinematic multi-layer parallax
   ========================================================= */

(function () {
  'use strict';

  const doc = document;
  const root = doc.documentElement;
  const body = doc.body;

  // --------------- Custom cursor ---------------
  const cursor = doc.querySelector('.cursor');
  const cursorDot = doc.querySelector('.cursor-dot');
  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let cx = mx, cy = my, dx = mx, dy = my;

  function onMouseMove(e) {
    mx = e.clientX; my = e.clientY;
  }
  window.addEventListener('mousemove', onMouseMove, { passive: true });

  // hover effect
  doc.addEventListener('mouseover', (e) => {
    if (e.target.closest('a, button, .room-card, .room-nav-card, [data-hover]')) {
      if (cursor) cursor.classList.add('is-hover');
    }
  });
  doc.addEventListener('mouseout', (e) => {
    if (e.target.closest('a, button, .room-card, .room-nav-card, [data-hover]')) {
      if (cursor) cursor.classList.remove('is-hover');
    }
  });

  // --------------- Parallax state ---------------
  const layerSpeeds = [0.015, 0.03, 0.05, 0.075, 0.1]; // cursor parallax multipliers
  let parallaxNodes = [];
  let targetX = 0, targetY = 0;
  let curX = 0, curY = 0;

  function setupParallax() {
    parallaxNodes = Array.from(doc.querySelectorAll('[data-layer]'));
  }

  // Lerp
  function lerp(a, b, t) { return a + (b - a) * t; }

  // --------------- Lenis smooth scroll ---------------
  let lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      smoothTouch: false,
      touchMultiplier: 2,
      wheelMultiplier: 1
    });
    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      function rafLenis(time) {
        lenis.raf(time);
        requestAnimationFrame(rafLenis);
      }
      requestAnimationFrame(rafLenis);
    }
  }

  // --------------- Render loop (cursor parallax) ---------------
  function render() {
    targetX = (mx / window.innerWidth - 0.5) * 2;   // -1..1
    targetY = (my / window.innerHeight - 0.5) * 2;

    curX = lerp(curX, targetX, 0.08);
    curY = lerp(curY, targetY, 0.08);

    cx = lerp(cx, mx, 0.25); cy = lerp(cy, my, 0.25);
    dx = lerp(dx, mx, 0.5);  dy = lerp(dy, my, 0.5);

    if (cursor) cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%,-50%)`;
    if (cursorDot) cursorDot.style.transform = `translate(${dx}px, ${dy}px) translate(-50%,-50%)`;

    // Vignette follow
    root.style.setProperty('--mx', (mx / window.innerWidth * 100) + '%');
    root.style.setProperty('--my', (my / window.innerHeight * 100) + '%');

    // Cursor-based parallax: shift layers horizontally + slight vertical
    for (let i = 0; i < parallaxNodes.length; i++) {
      const n = parallaxNodes[i];
      const idx = parseInt(n.dataset.layer, 10) || 1;
      const depth = layerSpeeds[idx - 1] || 0.02;
      const tx = -curX * window.innerWidth * depth;
      const ty = -curY * window.innerHeight * depth * 0.5;
      const sc = n.dataset.scale || 1;
      const tz = n.dataset.tz || 0;
      n.style.transform = `translate3d(${tx}px, ${ty}px, ${tz}px) scale(${sc})`;
    }

    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);

  // --------------- Starfield ---------------
  function buildStars(el, count) {
    if (!el) return;
    let html = '';
    for (let i = 0; i < count; i++) {
      const sz = Math.random();
      const cls = sz > 0.92 ? 'star big' : sz < 0.4 ? 'star tiny' : 'star';
      const x = Math.random() * 100;
      const y = Math.random() * 100;
      const d = (Math.random() * 3 + 1).toFixed(2);
      html += `<span class="${cls}" style="left:${x}%;top:${y}%;animation: twinkle ${d}s ease-in-out ${-Math.random() * 3}s infinite"></span>`;
    }
    el.innerHTML = html;
  }
  // twinkle keyframe injection
  (function injectKF(){
    const s = doc.createElement('style');
    s.textContent = `@keyframes twinkle{0%,100%{opacity:.2}50%{opacity:.9}}`;
    doc.head.appendChild(s);
  })();

  // Expose globally
  window.NOIR = window.NOIR || {};
  window.NOIR.buildStars = buildStars;
  window.NOIR.setupParallax = setupParallax;

  // --------------- Preloader ---------------
  window.addEventListener('load', () => {
    const pre = doc.querySelector('.preloader');
    if (pre) {
      setTimeout(() => pre.classList.add('is-out'), 700);
    }
  });

  // --------------- Page-specific initializers ---------------
  // Home page
  if (doc.querySelector('[data-page="home"]')) {
    initHome();
  }
  if (doc.querySelector('[data-page="client"]')) {
    initClient();
  }

  // --------------- HOME ---------------
  function initHome() {
    const stars = doc.querySelector('.starfield');
    buildStars(stars, 180);
    setupParallax();

    const clients = window.NOIR_CLIENTS || [];
    const total = clients.length;
    const fill = doc.querySelector('.depth-meter-fill');
    const counter = doc.querySelector('.room-counter .current');
    const roomTitle = doc.querySelector('.room-title');
    const roomTitleCard = doc.querySelector('.room-card');
    const roomIdxEl = doc.querySelector('.room-idx');
    const roomNameEl = doc.querySelector('.room-name');
    const roomMetaEl = doc.querySelector('.room-meta');
    const roomTaglineEl = doc.querySelector('.room-tagline');
    const stage = doc.querySelector('.stage');
    const sun = doc.querySelector('.sun');
    const sunDisc = doc.querySelector('.sun-disc');
    const heroTitle = doc.querySelector('.hero-title');

    let currentRoomIndex = -1;

    // Update room title card content
    function updateRoomContent(i) {
      if (i < 0 || i >= clients.length) return;
      const c = clients[i];
      roomIdxEl.textContent = `ROOM ${c.id} / 32`;
      roomNameEl.textContent = c.name;
      roomMetaEl.textContent = `${c.industry} — ${c.location}`;
      roomTaglineEl.textContent = c.tagline;
      roomTitleCard.dataset.slug = c.slug;
      // Tint
      const tint = hexToRgba(c.color, 0.22);
      stage.style.setProperty('--tint-soft', tint);
      stage.style.setProperty('--tint', c.color);
      // Sun color tint
      if (sun) sun.style.background = `radial-gradient(circle, ${hexToRgba(c.color, 0.35)} 0%, ${hexToRgba(c.color, 0.08)} 30%, transparent 60%)`;
      if (sunDisc) sunDisc.style.borderColor = hexToRgba(c.color, 0.5);
    }

    // Click monolith → dive
    roomTitleCard.addEventListener('click', () => {
      const slug = roomTitleCard.dataset.slug;
      if (!slug) return;
      triggerDive(() => {
        window.location.href = `clients/${slug}.html`;
      });
    });

    // Scroll-driven room switching
    const scrollEl = doc.querySelector('.room-scroller');
    // Set scroll height dynamically: 100vh for each room + intro
    scrollEl.style.height = `${(total + 1) * 100}vh`;

    function onScroll() {
      const scrollY = window.scrollY;
      const vh = window.innerHeight;
      const progress = scrollY / (vh * total); // 0..1
      const clamped = Math.max(0, Math.min(0.999, progress));
      // Depth meter
      if (fill) fill.style.width = (clamped * 100) + '%';

      // Current room index
      const idx = Math.floor(scrollY / vh) - 0; // first screen is intro, rooms start at screen 1? We'll map directly.
      // Map: screen 0 = intro hero, screens 1..total = rooms
      let roomIdx = idx - 0; // allow room 0 to show at scroll start but prefer intro
      if (scrollY < vh * 0.4) {
        // Intro phase — hide room title
        if (roomTitle) roomTitle.classList.remove('is-active');
        currentRoomIndex = -1;
        // Slightly fade hero title back in
        if (heroTitle) heroTitle.style.opacity = '';
      } else {
        // compute room index from scroll position
        const adj = (scrollY - vh * 0.4) / vh;
        roomIdx = Math.floor(adj);
        roomIdx = Math.max(0, Math.min(total - 1, roomIdx));
        if (roomIdx !== currentRoomIndex) {
          currentRoomIndex = roomIdx;
          updateRoomContent(currentRoomIndex);
          if (counter) counter.textContent = String(currentRoomIndex + 1).padStart(2, '0');
        }
        if (roomTitle) roomTitle.classList.add('is-active');
      }

      // Camera dolly effect — move layers based on scroll within each room
      const within = (scrollY / vh) % 1; // 0..1 within one room
      const layers = doc.querySelectorAll('.layer');
      for (let i = 0; i < layers.length; i++) {
        const n = layers[i];
        const idx0 = i;
        const speed = (idx0 + 1) * 0.15;
        // Each layer drifts outward (scale up) through the room
        const baseScale = 1 + within * speed;
        const opacity = Math.max(0, 1 - within * (0.3 + i * 0.05));
        const currentTransform = n.style.transform || '';
        // Append the dolly transform. Preserve cursor parallax from render().
        // We'll apply dolly via a CSS variable read in render(). Simpler: set data attrs.
        n.dataset.scale = baseScale.toFixed(3);
        n.dataset.tz = (within * -250 * (i + 1)).toFixed(1);
        n.style.opacity = opacity;
      }

      // Hero title fade out as scroll progresses
      if (heroTitle) {
        const fade = Math.max(0, 1 - scrollY / (vh * 0.8));
        heroTitle.style.opacity = fade;
        heroTitle.style.transform = `translateY(${-scrollY * 0.3}px) scale(${1 + scrollY / vh * 0.2})`;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Initialize first room at load
    updateRoomContent(0);
  }

  // --------------- CLIENT ---------------
  function initClient() {
    const stars = doc.querySelector('.starfield');
    buildStars(stars, 160);
    setupParallax();

    // Depth meter for client
    const fill = doc.querySelector('.depth-meter-fill');
    const counter = doc.querySelector('.room-counter .current');

    function onScroll() {
      const scrollY = window.scrollY;
      const max = doc.body.scrollHeight - window.innerHeight;
      const p = scrollY / Math.max(1, max);
      if (fill) fill.style.width = (p * 100) + '%';

      // Dolly layers based on scroll
      const vh = window.innerHeight;
      const progress = scrollY / vh;
      const layers = doc.querySelectorAll('.stage .layer');
      for (let i = 0; i < layers.length; i++) {
        const n = layers[i];
        const idx0 = i;
        const speed = (idx0 + 1) * 0.08;
        const baseScale = 1 + Math.min(progress, 5) * speed;
        n.dataset.scale = baseScale.toFixed(3);
        n.dataset.tz = (Math.min(progress, 5) * -80 * (i + 1)).toFixed(1);
        const op = Math.max(0.15, 1 - progress * 0.12);
        n.style.opacity = op;
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Reveal with IntersectionObserver
    const reveals = doc.querySelectorAll('.reveal');
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    reveals.forEach(r => io.observe(r));

    // Metrics room rotation
    const pillars = doc.querySelector('.metrics-pillars');
    if (pillars && window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      window.gsap.to(pillars, {
        rotateY: 20,
        scrollTrigger: {
          trigger: pillars.closest('.metrics-room'),
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1
        }
      });
      // Individual pillar rise animation
      window.gsap.from(pillars.querySelectorAll('.pillar'), {
        y: 120,
        opacity: 0,
        duration: 1.2,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: pillars.closest('.metrics-room'),
          start: 'top 70%',
          toggleActions: 'play none none reverse'
        }
      });
    }

    // Diorama float parallax
    const dioramas = doc.querySelectorAll('.diorama');
    if (dioramas.length && window.gsap && window.ScrollTrigger) {
      dioramas.forEach(d => {
        window.gsap.to(d, {
          yPercent: -15,
          scrollTrigger: {
            trigger: d.closest('.station'),
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8
          }
        });
      });
    }

    // Exit room card navigation
    doc.querySelectorAll('.room-nav-card').forEach(card => {
      card.addEventListener('click', (e) => {
        e.preventDefault();
        const target = card.dataset.href;
        if (target) {
          triggerDive(() => { window.location.href = target; });
        }
      });
    });

    // Exit link back to home: dive in reverse
    const exitLink = doc.querySelector('.exit-link');
    if (exitLink) {
      exitLink.addEventListener('click', (e) => {
        e.preventDefault();
        triggerDive(() => { window.location.href = exitLink.getAttribute('href'); }, true);
      });
    }
  }

  // --------------- DIVE transition ---------------
  function triggerDive(cb, reverse = false) {
    const ov = doc.querySelector('.dive-overlay');
    const fl = doc.querySelector('.dive-flash');
    if (ov) ov.classList.add('is-diving');
    if (fl) fl.classList.add('is-flash');

    // Accelerate layer scale
    const layers = doc.querySelectorAll('.stage .layer');
    layers.forEach((n, i) => {
      n.style.transition = 'transform 3s cubic-bezier(0.7,0,0.84,0), opacity 3s ease';
      n.style.transform = `translate3d(0,0,${reverse ? -1500 : (i + 1) * 800}px) scale(${reverse ? 0.3 : 4 + i})`;
      n.style.opacity = '0';
    });

    setTimeout(() => {
      if (cb) cb();
    }, 2600);
  }

  // --------------- hexToRgba ---------------
  function hexToRgba(hex, a) {
    if (!hex) return `rgba(212,175,55,${a})`;
    hex = hex.replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    return `rgba(${r},${g},${b},${a})`;
  }

  window.NOIR.hexToRgba = hexToRgba;
})();
