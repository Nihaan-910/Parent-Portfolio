/* ==============================================================
   NOIR & CO. — FLOW
   - Flow-by-Google inspired generative mesh on <canvas>
   - Cursor hover response (warm gold attractor)
   - Smooth transition into the 4x8 portfolio grid
   - Cell-to-fullscreen expansion on click
   ============================================================== */

(function () {
  'use strict';

  /* ------------------------------
     Custom cursor
     ------------------------------ */
  const dot = document.createElement('div');
  dot.className = 'cursor-dot';
  const ring = document.createElement('div');
  ring.className = 'cursor-ring';
  document.body.appendChild(dot);
  document.body.appendChild(ring);

  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    if (!dot.classList.contains('visible')) {
      dot.classList.add('visible');
      ring.classList.add('visible');
    }
  });

  window.addEventListener('mouseleave', () => {
    dot.classList.remove('visible');
    ring.classList.remove('visible');
  });

  // Ring follows dot with easing
  function tickRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(tickRing);
  }
  tickRing();

  // Ring expansion on interactive targets
  const ringExpand = 'a, button, .grid-cell, .flow-enter-btn, .close, .grid-back-btn, .client-nav a';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(ringExpand)) {
      ring.style.width = '60px';
      ring.style.height = '60px';
      ring.style.borderColor = 'rgba(212,175,55,0.8)';
    }
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(ringExpand)) {
      ring.style.width = '38px';
      ring.style.height = '38px';
      ring.style.borderColor = 'rgba(212,175,55,0.4)';
    }
  });

  /* ------------------------------
     FLOW CANVAS — mesh gradient
     Layered radial blobs on a dark field.
     Cursor acts as an attractor.
     ------------------------------ */
  const canvas = document.getElementById('flow-canvas');
  let heroCanvas = null;
  let mouseTarget = { x: 0, y: 0, active: false };

  function createFlow(cvs, opts = {}) {
    if (!cvs) return null;
    const ctx = cvs.getContext('2d', { alpha: true });
    let w = cvs.offsetWidth, h = cvs.offsetHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cvs.width = w * dpr;
    cvs.height = h * dpr;
    ctx.scale(dpr, dpr);

    const settings = Object.assign({
      accent: '#D4AF37',
      accentSoft: '#8a6d1a',
      count: 6,
      attractor: true,
      intensity: 1.0,
      speed: 1.0,
    }, opts);

    const rand = (a, b) => a + Math.random() * (b - a);

    const blobs = [];
    for (let i = 0; i < settings.count; i++) {
      blobs.push({
        bx: rand(0, w),
        by: rand(0, h),
        cx: rand(0, w),
        cy: rand(0, h),
        r: rand(Math.min(w, h) * 0.28, Math.min(w, h) * 0.62),
        a: rand(0, Math.PI * 2),
        speed: rand(0.0003, 0.0011) * settings.speed,
        offset: rand(0, 1000),
        color: i % 3 === 0 ? settings.accent : settings.accentSoft,
        alpha: rand(0.18, 0.34) * settings.intensity,
      });
    }

    function resize() {
      w = cvs.offsetWidth; h = cvs.offsetHeight;
      cvs.width = w * dpr;
      cvs.height = h * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    }
    window.addEventListener('resize', resize);

    const startT = performance.now();

    function hexToRgba(hex, a) {
      const v = hex.replace('#', '');
      const n = parseInt(v, 16);
      return `rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${a})`;
    }

    function frame() {
      const t = (performance.now() - startT) / 1000;

      // Fade background lightly — persistent trails create the "flow" look
      ctx.fillStyle = 'rgba(10, 10, 10, 0.14)';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      blobs.forEach((b, i) => {
        // Organic drift
        const nx = Math.sin(t * b.speed * 120 + b.offset) * 0.5 + 0.5;
        const ny = Math.cos(t * b.speed * 90 + b.offset * 1.3) * 0.5 + 0.5;
        let tx = nx * w;
        let ty = ny * h;

        // Cursor attraction
        if (settings.attractor && mouseTarget.active) {
          const pull = 0.22 + (i % 2) * 0.08;
          tx = tx * (1 - pull) + mouseTarget.x * pull;
          ty = ty * (1 - pull) + mouseTarget.y * pull;
        }

        b.bx += (tx - b.bx) * 0.035;
        b.by += (ty - b.by) * 0.035;

        const grad = ctx.createRadialGradient(b.bx, b.by, 0, b.bx, b.by, b.r);
        grad.addColorStop(0, hexToRgba(b.color, b.alpha));
        grad.addColorStop(0.55, hexToRgba(b.color, b.alpha * 0.18));
        grad.addColorStop(1, 'rgba(10,10,10,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.bx, b.by, b.r, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();

      // Ultra-subtle horizontal flow lines
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.04)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      const lineCount = 14;
      for (let i = 0; i <= lineCount; i++) {
        const y = (i / lineCount) * h;
        ctx.moveTo(0, y + Math.sin(t * 0.6 + i * 0.4) * 6);
        ctx.bezierCurveTo(
          w * 0.33, y + Math.sin(t * 0.8 + i) * 12,
          w * 0.66, y + Math.cos(t * 0.7 + i * 0.9) * 12,
          w, y + Math.cos(t * 0.5 + i * 0.4) * 6
        );
      }
      ctx.stroke();

      raf = requestAnimationFrame(frame);
    }

    let raf = requestAnimationFrame(frame);

    return {
      destroy() { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); },
      blobs,
    };
  }

  // Attach mouse tracking for attractor
  window.addEventListener('mousemove', (e) => {
    mouseTarget.x = e.clientX;
    mouseTarget.y = e.clientY;
    mouseTarget.active = true;
  });
  window.addEventListener('mouseleave', () => { mouseTarget.active = false; });

  /* ------------------------------
     HOME — init
     ------------------------------ */
  const isHome = document.body.classList.contains('home-page');
  const isClient = document.body.classList.contains('client-page');

  if (isHome) {
    createFlow(canvas, { count: 7, intensity: 1.0, speed: 1.0 });

    // Enter transition
    const enterBtn = document.querySelector('.flow-enter-btn');
    const stage = document.querySelector('.flow-stage');
    const gridStage = document.querySelector('.grid-stage');
    const scrim = document.querySelector('.flow-scrim');

    enterBtn && enterBtn.addEventListener('click', () => {
      if (!window.gsap) return goGrid();
      const tl = gsap.timeline({ onComplete: goGrid });
      tl.to('.flow-mark', { y: -30, opacity: 0, duration: 0.7, ease: 'power3.in' }, 0)
        .to('.flow-enter', { y: 30, opacity: 0, duration: 0.5, ease: 'power3.in' }, 0)
        .to('.flow-header, .flow-footer', { opacity: 0, duration: 0.4 }, 0)
        .to(scrim, { opacity: 1, duration: 0.75, ease: 'power2.inOut' }, 0.15)
        .to(canvas, { filter: 'blur(18px)', scale: 1.08, duration: 1.2, ease: 'power3.inOut' }, 0);
    });

    function goGrid() {
      if (!gridStage) return;
      gridStage.classList.add('visible');
      document.querySelector('.grid-back-btn').classList.add('show');
      if (stage) stage.style.display = 'none';
      if (scrim) scrim.style.opacity = 0;
      // Animate cells in
      if (window.gsap) {
        gsap.fromTo('.grid-cell', {
          opacity: 0,
          y: 20,
        }, {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: {
            grid: [8, 4],
            from: 'start',
            amount: 0.8,
          },
          ease: 'power3.out',
        });
      }
    }

    // Grid-back button returns to preloader
    const back = document.querySelector('.grid-back-btn');
    back && back.addEventListener('click', () => {
      if (stage) stage.style.display = 'block';
      gridStage.classList.remove('visible');
      back.classList.remove('show');
      if (window.gsap) {
        gsap.set(canvas, { filter: 'blur(0px)', scale: 1 });
        gsap.set(scrim, { opacity: 0 });
        gsap.fromTo('.flow-mark', { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out' });
        gsap.fromTo('.flow-enter', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out' });
        gsap.to('.flow-header, .flow-footer', { opacity: 1, duration: 0.6 });
      }
    });

    // Grid cell click -> expanding transition to client page
    const cells = document.querySelectorAll('.grid-cell');
    cells.forEach((cell) => {
      cell.addEventListener('click', (e) => {
        const href = cell.getAttribute('data-href');
        const color = cell.getAttribute('data-color') || '#D4AF37';
        const name = cell.getAttribute('data-name') || '';
        if (!href) return;
        expandCellTo(cell, href, color, name);
      });
    });

    function expandCellTo(cell, href, color, name) {
      const rect = cell.getBoundingClientRect();
      const overlay = document.createElement('div');
      overlay.className = 'cell-overlay';
      overlay.style.left = rect.left + 'px';
      overlay.style.top = rect.top + 'px';
      overlay.style.width = rect.width + 'px';
      overlay.style.height = rect.height + 'px';
      overlay.style.background = color;
      overlay.style.opacity = '0.9';

      const logo = document.createElement('div');
      logo.className = 'cell-logo';
      logo.textContent = name;
      overlay.appendChild(logo);

      const bar = document.createElement('div');
      bar.className = 'loader-bar';
      bar.innerHTML = '<span></span>';
      overlay.appendChild(bar);

      document.body.appendChild(overlay);

      if (window.gsap) {
        const tl = gsap.timeline({
          onComplete: () => { window.location.href = href; }
        });
        tl.to(overlay, {
          left: 0, top: 0,
          width: window.innerWidth,
          height: window.innerHeight,
          background: '#0a0a0a',
          opacity: 1,
          duration: 0.75,
          ease: 'power3.inOut',
        })
        .to(logo, { opacity: 1, duration: 0.4, ease: 'power2.out' }, '-=0.25')
        .to(bar, { opacity: 1, duration: 0.3 }, '-=0.25')
        .to({}, { duration: 0.55 });
      } else {
        overlay.style.transition = 'all 0.7s ease';
        requestAnimationFrame(() => {
          overlay.style.left = '0'; overlay.style.top = '0';
          overlay.style.width = '100vw'; overlay.style.height = '100vh';
          overlay.style.background = '#0a0a0a';
        });
        setTimeout(() => { window.location.href = href; }, 900);
      }
    }
  }

  /* ------------------------------
     CLIENT PAGE — init
     ------------------------------ */
  if (isClient) {
    heroCanvas = document.getElementById('hero-canvas');
    const accent = document.body.getAttribute('data-accent') || '#D4AF37';
    createFlow(heroCanvas, { accent: accent, accentSoft: '#6d561b', count: 5, intensity: 0.85, speed: 0.7 });

    // Reveal on scroll via IntersectionObserver
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal-up, .reveal-x, .rise-letters').forEach((el) => io.observe(el));

    // Hero letter rise
    const heroName = document.querySelector('.hero-name');
    if (heroName && window.gsap) {
      const txt = heroName.textContent.trim();
      heroName.innerHTML = '';
      // Wrap each word in span, then each letter for rise
      txt.split(' ').forEach((word, wi, arr) => {
        const wordWrap = document.createElement('span');
        wordWrap.style.display = 'inline-block';
        wordWrap.style.overflow = 'hidden';
        wordWrap.style.whiteSpace = 'nowrap';
        word.split('').forEach((ch) => {
          const s = document.createElement('span');
          s.style.display = 'inline-block';
          s.textContent = ch;
          s.style.transform = 'translateY(110%)';
          wordWrap.appendChild(s);
        });
        heroName.appendChild(wordWrap);
        if (wi < arr.length - 1) heroName.appendChild(document.createTextNode(' '));
      });
      gsap.to('.hero-name span span', {
        y: 0,
        duration: 1.1,
        ease: 'power4.out',
        stagger: 0.022,
        delay: 0.35,
      });
    }

    // Entry animation: watermark, industry, tagline, meta
    if (window.gsap) {
      gsap.from('.hero-watermark, .hero-year', { opacity: 0, y: -12, duration: 0.9, delay: 0.2, stagger: 0.08, ease: 'power3.out' });
      gsap.from('.hero-industry', { opacity: 0, y: 14, duration: 0.9, delay: 0.3, ease: 'power3.out' });
      gsap.from('.hero-tagline', { opacity: 0, y: 14, duration: 0.9, delay: 1.0, ease: 'power3.out' });
      gsap.from('.hero-meta span', { opacity: 0, y: 10, duration: 0.9, delay: 1.15, stagger: 0.07, ease: 'power3.out' });
      gsap.from('.hero-scroll', { opacity: 0, y: 10, duration: 0.8, delay: 1.4 });
      gsap.from('.client-topbar > *', { opacity: 0, y: -8, duration: 0.8, delay: 0.1, stagger: 0.06 });
    }

    // Results: count up numbers when visible
    const numEls = document.querySelectorAll('[data-countup]');
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        cio.unobserve(el);
        const raw = el.getAttribute('data-countup'); // e.g. "+284%" or "12.4M" or "+147%"
        const m = raw.match(/^([+\-]?)([\d.]+)([A-Za-z%]*)$/);
        if (!m) { el.textContent = raw; return; }
        const sign = m[1], target = parseFloat(m[2]), suffix = m[3] || '';
        const dur = 1800;
        const start = performance.now();
        const isFloat = (m[2].indexOf('.') !== -1);
        function step(now) {
          const t = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - t, 3);
          const v = target * eased;
          el.textContent = sign + (isFloat ? v.toFixed(1) : Math.round(v)) + suffix;
          if (t < 1) requestAnimationFrame(step);
          else el.textContent = raw;
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    numEls.forEach((e) => cio.observe(e));

    // Subtle parallax on hero name
    const hero = document.querySelector('.client-hero');
    if (hero) {
      hero.addEventListener('mousemove', (e) => {
        const rect = hero.getBoundingClientRect();
        const px = ((e.clientX - rect.left) / rect.width - 0.5);
        const py = ((e.clientY - rect.top) / rect.height - 0.5);
        const n = document.querySelector('.hero-name');
        if (n) n.style.transform = `translate(${px * 12}px, ${py * 8}px)`;
      });
      hero.addEventListener('mouseleave', () => {
        const n = document.querySelector('.hero-name');
        if (n) n.style.transform = '';
      });
    }

    // Results bars
    const bars = document.querySelectorAll('.result-col .bar');
    const bio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const b = en.target;
        b.style.transform = 'scaleX(0)';
        bio.unobserve(b);
        requestAnimationFrame(() => {
          b.style.transition = 'transform 1.4s cubic-bezier(0.16, 1, 0.3, 1)';
          b.style.transform = 'scaleX(1)';
        });
      });
    }, { threshold: 0.4 });
    bars.forEach((b) => bio.observe(b));
  }
})();
