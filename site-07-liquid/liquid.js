/* =====================================================================
   NOIR & CO. — SITE 07: LIQUID
   Liquid gold morphing engine.
   Custom SVG path interpolation (no paid plugins) + GSAP for timelines.
   ===================================================================== */

(() => {
  'use strict';

  // -----------------------------------------------------------------
  // 1. PATH INTERPOLATION
  //    Blob shapes are built from N points in a closed cubic-bezier loop.
  //    We tween by interpolating control points between two arrays.
  // -----------------------------------------------------------------

  /**
   * Generate a closed blob path as an array of control points.
   * Returns { cx, cy, points: [{x,y}, ...] } — a ring of points
   * that we render as a smooth closed cubic curve.
   */
  function makeBlobPoints(cx, cy, radius, count, wobble = 0.28, seed = 0) {
    const pts = [];
    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 2;
      // pseudo-random per-point offset (stable with seed)
      const n = Math.sin(seed + i * 1.37) * 0.5 + Math.cos(seed * 0.43 + i * 2.17) * 0.5;
      const r = radius * (1 + n * wobble);
      pts.push({
        x: cx + Math.cos(t) * r,
        y: cy + Math.sin(t) * r
      });
    }
    return pts;
  }

  /**
   * Build an SVG path `d` string from a list of points as a smooth closed curve.
   * Uses Catmull-Rom-like tangents converted to cubic beziers.
   */
  function pointsToSmoothPath(pts, tension = 0.5) {
    const n = pts.length;
    if (n < 3) return '';
    let d = `M${pts[0].x.toFixed(2)},${pts[0].y.toFixed(2)} `;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % n];
      const p3 = pts[(i + 2) % n];
      const cp1x = p1.x + (p2.x - p0.x) * tension / 3;
      const cp1y = p1.y + (p2.y - p0.y) * tension / 3;
      const cp2x = p2.x - (p3.x - p1.x) * tension / 3;
      const cp2y = p2.y - (p3.y - p1.y) * tension / 3;
      d += `C${cp1x.toFixed(2)},${cp1y.toFixed(2)} ${cp2x.toFixed(2)},${cp2y.toFixed(2)} ${p2.x.toFixed(2)},${p2.y.toFixed(2)} `;
    }
    return d + 'Z';
  }

  /**
   * Lerp two point arrays of the same length.
   */
  function lerpPoints(a, b, t) {
    const out = [];
    for (let i = 0; i < a.length; i++) {
      out.push({
        x: a[i].x + (b[i].x - a[i].x) * t,
        y: a[i].y + (b[i].y - a[i].y) * t
      });
    }
    return out;
  }

  // -----------------------------------------------------------------
  // 2. SHARED SVG FILTERS (injected once)
  // -----------------------------------------------------------------
  function injectFilters() {
    if (document.getElementById('liquid-filters-host')) return;
    const host = document.createElement('div');
    host.id = 'liquid-filters-host';
    host.className = 'filters-host';
    host.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg">
        <defs>
          <!-- Gooey blending for nearby shapes -->
          <filter id="gooey">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur"/>
            <feColorMatrix in="blur" mode="matrix" values="
              1 0 0 0 0
              0 1 0 0 0
              0 0 1 0 0
              0 0 0 24 -12" result="goo"/>
            <feComposite in="SourceGraphic" in2="goo" operator="atop"/>
          </filter>

          <!-- Stronger gooey for takeover moments -->
          <filter id="gooeyStrong">
            <feGaussianBlur in="SourceGraphic" stdDeviation="12" result="blur"/>
            <feColorMatrix in="blur" mode="matrix" values="
              1 0 0 0 0
              0 1 0 0 0
              0 0 1 0 0
              0 0 0 32 -14"/>
          </filter>

          <!-- Liquid displacement for metric digits -->
          <filter id="liquidMetric">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.022" numOctaves="2" seed="3" result="noise">
              <animate attributeName="baseFrequency" dur="11s" values="0.012 0.022; 0.018 0.016; 0.012 0.022" repeatCount="indefinite"/>
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="7"/>
          </filter>

          <!-- Gold gradient -->
          <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#F4D35E"/>
            <stop offset="45%" stop-color="#D4AF37"/>
            <stop offset="100%" stop-color="#8b6914"/>
          </linearGradient>

          <linearGradient id="goldGradDeep" x1="0%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stop-color="#F4D35E"/>
            <stop offset="30%" stop-color="#D4AF37"/>
            <stop offset="75%" stop-color="#8b6914"/>
            <stop offset="100%" stop-color="#3a2c0c"/>
          </linearGradient>

          <radialGradient id="goldRad" cx="35%" cy="30%" r="75%">
            <stop offset="0%" stop-color="#F4D35E"/>
            <stop offset="35%" stop-color="#D4AF37"/>
            <stop offset="80%" stop-color="#8b6914"/>
            <stop offset="100%" stop-color="#3a2c0c"/>
          </radialGradient>

          <radialGradient id="goldRadLight" cx="40%" cy="35%" r="70%">
            <stop offset="0%" stop-color="#FFE49A"/>
            <stop offset="30%" stop-color="#F4D35E"/>
            <stop offset="70%" stop-color="#D4AF37"/>
            <stop offset="100%" stop-color="#8b6914"/>
          </radialGradient>
        </defs>
      </svg>
    `;
    document.body.appendChild(host);
  }

  // -----------------------------------------------------------------
  // 3. CUSTOM CURSOR — mercury droplet with trailing tail
  // -----------------------------------------------------------------
  function initCursor() {
    if (matchMedia('(hover: none)').matches) return;

    const layer = document.createElement('div');
    layer.className = 'cursor-layer';
    layer.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="cursorGoo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur"/>
            <feColorMatrix in="blur" mode="matrix" values="
              1 0 0 0 0
              0 1 0 0 0
              0 0 1 0 0
              0 0 0 28 -12"/>
          </filter>
        </defs>
        <g filter="url(#cursorGoo)" id="cursor-group">
          <circle id="cursor-tail-3" cx="0" cy="0" r="3" fill="#D4AF37" opacity="0.4"/>
          <circle id="cursor-tail-2" cx="0" cy="0" r="4" fill="#D4AF37" opacity="0.7"/>
          <circle id="cursor-tail-1" cx="0" cy="0" r="5" fill="#F4D35E" opacity="0.9"/>
          <circle id="cursor-head" cx="0" cy="0" r="6" fill="#F4D35E"/>
        </g>
      </svg>
    `;
    document.body.appendChild(layer);

    const head = layer.querySelector('#cursor-head');
    const t1 = layer.querySelector('#cursor-tail-1');
    const t2 = layer.querySelector('#cursor-tail-2');
    const t3 = layer.querySelector('#cursor-tail-3');

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let p1 = { x: mx, y: my };
    let p2 = { x: mx, y: my };
    let p3 = { x: mx, y: my };
    let p4 = { x: mx, y: my };

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
    });
    window.addEventListener('mouseleave', () => {
      gsap.to([head, t1, t2, t3], { attr: { cx: -50, cy: -50 }, duration: 0.4 });
    });

    // Manually rAF animate for smoother trailing
    function tick() {
      p1.x += (mx - p1.x) * 0.35;
      p1.y += (my - p1.y) * 0.35;
      p2.x += (p1.x - p2.x) * 0.28;
      p2.y += (p1.y - p2.y) * 0.28;
      p3.x += (p2.x - p3.x) * 0.22;
      p3.y += (p2.y - p3.y) * 0.22;
      p4.x += (p3.x - p4.x) * 0.17;
      p4.y += (p3.y - p4.y) * 0.17;

      head.setAttribute('cx', p1.x);
      head.setAttribute('cy', p1.y);
      t1.setAttribute('cx', p2.x);
      t1.setAttribute('cy', p2.y);
      t2.setAttribute('cx', p3.x);
      t2.setAttribute('cy', p3.y);
      t3.setAttribute('cx', p4.x);
      t3.setAttribute('cy', p4.y);

      requestAnimationFrame(tick);
    }
    tick();

    // Grow on hoverables
    const grow = () => gsap.to(head, { attr: { r: 11 }, duration: 0.35, ease: 'power2.out' });
    const shrink = () => gsap.to(head, { attr: { r: 6 }, duration: 0.4, ease: 'power2.out' });
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest('a, button, .droplet, .work-item, .nav-droplet, .liquid-link')) {
        grow();
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest('a, button, .droplet, .work-item, .nav-droplet, .liquid-link')) {
        shrink();
      }
    });
  }

  // -----------------------------------------------------------------
  // 4. MORPHING BLOB — animated per-frame
  //    Uses a set of pre-generated point arrays, tweens between them.
  // -----------------------------------------------------------------
  class MorphingBlob {
    constructor(pathEl, opts = {}) {
      this.path = pathEl;
      this.cx = opts.cx ?? 400;
      this.cy = opts.cy ?? 400;
      this.radius = opts.radius ?? 200;
      this.count = opts.count ?? 9;
      this.wobble = opts.wobble ?? 0.24;
      this.frames = opts.frames ?? 6;
      this.speed = opts.speed ?? 0.0018;
      this.tension = opts.tension ?? 0.55;
      this.extraDrift = opts.extraDrift ?? null;

      // pre-generate frame states
      this.states = [];
      for (let i = 0; i < this.frames; i++) {
        this.states.push(makeBlobPoints(this.cx, this.cy, this.radius, this.count, this.wobble, i * 7.13 + Math.random() * 2));
      }
      this.t0 = performance.now();
    }

    update(now) {
      const t = (now - this.t0) * this.speed;
      const f = this.frames;
      const phase = (t % f + f) % f;
      const i = Math.floor(phase);
      const frac = phase - i;
      const a = this.states[i];
      const b = this.states[(i + 1) % f];
      const pts = lerpPoints(a, b, smoothstep(frac));

      // optional drift (subtle breathing)
      if (this.extraDrift) {
        const dx = this.extraDrift.x(now);
        const dy = this.extraDrift.y(now);
        for (const p of pts) {
          p.x += dx;
          p.y += dy;
        }
      }
      this.path.setAttribute('d', pointsToSmoothPath(pts, this.tension));
    }
  }

  function smoothstep(t) {
    return t * t * (3 - 2 * t);
  }

  // -----------------------------------------------------------------
  // 5. HOME PAGE — pool
  // -----------------------------------------------------------------
  async function initHome() {
    injectFilters();
    initCursor();

    const pool = document.querySelector('.pool');
    if (!pool) return;

    // load clients
    const clients = await fetch('../_shared/clients.json').then(r => r.json()).then(d => d.clients);
    const canvas = document.querySelector('.pool-canvas');

    const W = window.innerWidth;
    const H = window.innerHeight;

    // Main blob at center
    canvas.innerHTML = `
      <svg id="pool-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
        <defs>
          <filter id="poolDisplace">
            <feTurbulence type="fractalNoise" baseFrequency="0.006 0.010" numOctaves="2" seed="7" result="n">
              <animate attributeName="baseFrequency" dur="22s" values="0.006 0.010; 0.010 0.006; 0.006 0.010" repeatCount="indefinite"/>
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="n" scale="22"/>
          </filter>
          <filter id="poolGoo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="b"/>
            <feColorMatrix in="b" mode="matrix" values="
              1 0 0 0 0
              0 1 0 0 0
              0 0 1 0 0
              0 0 0 28 -14"/>
          </filter>
        </defs>

        <!-- faint reflection below -->
        <g id="reflection" opacity="0.25" transform="translate(0 ${H * 0.9}) scale(1 -0.25)" style="mix-blend-mode:screen">
          <path id="mainBlobReflect" fill="url(#goldRadLight)" opacity="0.5"/>
        </g>

        <!-- main blob -->
        <g filter="url(#poolDisplace)">
          <path id="mainBlobGlow" fill="url(#goldRadLight)" opacity="0.18" transform="translate(${W/2} ${H/2}) scale(1.35) translate(${-W/2} ${-H/2})"/>
          <path id="mainBlob" fill="url(#goldRadLight)"/>
        </g>

        <!-- sheen -->
        <ellipse id="mainSheen" cx="${W/2 - 30}" cy="${H/2 - 30}" rx="45" ry="22" fill="#fff7d8" opacity="0.35" transform="rotate(-28 ${W/2 - 30} ${H/2 - 30})"/>

        <!-- droplets orbit group -->
        <g id="droplets"></g>
      </svg>
    `;

    const svg = document.getElementById('pool-svg');
    const mainBlob = document.getElementById('mainBlob');
    const mainBlobGlow = document.getElementById('mainBlobGlow');
    const mainBlobReflect = document.getElementById('mainBlobReflect');
    const mainSheen = document.getElementById('mainSheen');
    const dropletsGroup = document.getElementById('droplets');

    const cx = W / 2;
    const cy = H / 2;
    const baseR = Math.min(W, H) * 0.15;

    const mainBlobAnim = new MorphingBlob(mainBlob, {
      cx, cy, radius: baseR, count: 11, wobble: 0.18, frames: 7, speed: 0.0004, tension: 0.55
    });
    const mainBlobGlowAnim = new MorphingBlob(mainBlobGlow, {
      cx, cy, radius: baseR, count: 11, wobble: 0.22, frames: 7, speed: 0.00035, tension: 0.55
    });
    const mainBlobReflectAnim = new MorphingBlob(mainBlobReflect, {
      cx, cy, radius: baseR, count: 11, wobble: 0.20, frames: 7, speed: 0.00043, tension: 0.55
    });

    // droplets orbit
    const orbits = [
      { r: Math.min(W, H) * 0.30, dir: 1, speed: 0.000062, count: 8, offset: 0 },
      { r: Math.min(W, H) * 0.38, dir: -1, speed: 0.000048, count: 10, offset: 0.2 },
      { r: Math.min(W, H) * 0.44, dir: 1, speed: 0.000036, count: 14, offset: 0.45 }
    ];

    // distribute 32 clients across orbits
    const droplets = [];
    const allocs = [8, 10, 14];
    let idx = 0;
    for (let o = 0; o < orbits.length; o++) {
      const orbit = orbits[o];
      const n = allocs[o];
      for (let i = 0; i < n; i++) {
        if (idx >= clients.length) break;
        const client = clients[idx++];
        const angleBase = (i / n) * Math.PI * 2 + orbit.offset;
        const sizeR = 12 + Math.random() * 8;

        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', 'droplet-g');
        g.setAttribute('data-slug', client.slug);
        g.setAttribute('data-name', client.name);
        g.setAttribute('data-id', client.id);
        g.style.cursor = 'none';

        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('fill', 'url(#goldRadLight)');
        path.setAttribute('class', 'droplet-path');
        g.appendChild(path);

        const sheen = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        sheen.setAttribute('r', Math.max(3, sizeR * 0.3));
        sheen.setAttribute('fill', '#fff7d8');
        sheen.setAttribute('opacity', '0.55');
        sheen.setAttribute('class', 'droplet-sheen');
        g.appendChild(sheen);

        const num = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        num.setAttribute('class', 'droplet-num');
        num.setAttribute('text-anchor', 'middle');
        num.setAttribute('dy', '4');
        num.setAttribute('fill', '#050505');
        num.setAttribute('font-size', '9');
        num.setAttribute('font-family', 'Inter, sans-serif');
        num.setAttribute('font-weight', '600');
        num.setAttribute('letter-spacing', '0.15em');
        num.textContent = client.id;
        g.appendChild(num);

        dropletsGroup.appendChild(g);

        const blob = new MorphingBlob(path, {
          cx: 0, cy: 0, radius: sizeR, count: 8, wobble: 0.22, frames: 5, speed: 0.0008 + Math.random() * 0.0005, tension: 0.55
        });

        droplets.push({
          el: g,
          path,
          sheen,
          num,
          blob,
          client,
          orbit,
          angleBase,
          size: sizeR,
          hovering: false,
          cursorDx: 0,
          cursorDy: 0
        });
      }
    }

    // Label on hover
    const label = document.createElement('div');
    label.className = 'droplet-label';
    document.body.appendChild(label);

    let cursorX = W / 2, cursorY = H / 2;
    window.addEventListener('mousemove', (e) => {
      cursorX = e.clientX;
      cursorY = e.clientY;
    });

    // attach hover events
    droplets.forEach((d) => {
      d.el.addEventListener('mouseenter', () => {
        d.hovering = true;
        label.innerHTML = `<span class="num">CLIENT ${d.client.id}</span>${d.client.name}`;
        gsap.to(label, { opacity: 1, duration: 0.45, ease: 'power2.out' });
      });
      d.el.addEventListener('mouseleave', () => {
        d.hovering = false;
        gsap.to(label, { opacity: 0, duration: 0.35, ease: 'power2.out' });
      });
      d.el.addEventListener('click', (e) => {
        e.preventDefault();
        triggerConsume(d);
      });
    });

    // takeover transition
    function triggerConsume(d) {
      // freeze orbit, animate this droplet toward center and merge into main
      d.consuming = true;

      // create takeover svg
      const take = document.createElement('div');
      take.className = 'takeover';
      take.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
          <defs>
            <filter id="takeoverGoo">
              <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="b"/>
              <feColorMatrix in="b" mode="matrix" values="
                1 0 0 0 0
                0 1 0 0 0
                0 0 1 0 0
                0 0 0 28 -12"/>
            </filter>
          </defs>
          <g filter="url(#takeoverGoo)">
            <path id="takeBlob" fill="url(#goldRad)"/>
          </g>
        </svg>
      `;
      document.body.appendChild(take);
      const takeBlob = take.querySelector('#takeBlob');
      const takeAnim = new MorphingBlob(takeBlob, {
        cx: cx, cy: cy, radius: baseR * 0.5, count: 13, wobble: 0.25, frames: 6, speed: 0.001, tension: 0.55
      });
      // start outside the DOM tick so we animate size ourselves
      let takeR = baseR * 0.5;
      let takeAlive = true;
      function takeTick(now) {
        if (!takeAlive) return;
        takeAnim.cx = cx;
        takeAnim.cy = cy;
        takeAnim.radius = takeR;
        // regen states while radius grows
        takeAnim.states = [];
        for (let i = 0; i < takeAnim.frames; i++) {
          takeAnim.states.push(makeBlobPoints(cx, cy, takeR, takeAnim.count, 0.25 + Math.min(takeR / 3000, 0.08), i * 7.13));
        }
        takeAnim.update(now);
        requestAnimationFrame(takeTick);
      }
      requestAnimationFrame(takeTick);

      gsap.to({}, {
        duration: 0.1,
        onComplete: () => {
          // fade droplets
          gsap.to(dropletsGroup, { opacity: 0.3, duration: 0.6, ease: 'power2.out' });
          gsap.to(label, { opacity: 0, duration: 0.25 });
        }
      });

      // expand takeover blob to cover screen
      gsap.to({ r: baseR * 0.5 }, {
        r: Math.max(W, H) * 1.3,
        duration: 1.2,
        ease: 'power3.inOut',
        onUpdate: function() {
          takeR = this.targets()[0].r;
        },
        onComplete: () => {
          window.location.href = `clients/${d.client.slug}.html`;
        }
      });
    }

    // orbit animation loop
    const t0 = performance.now();
    function loop() {
      const now = performance.now();
      const elapsed = now - t0;

      // main blob slow breathing
      const breathe = 1 + Math.sin(elapsed * 0.0003) * 0.04;
      mainBlobAnim.radius = baseR * breathe;
      mainBlobAnim.states = [];
      for (let i = 0; i < mainBlobAnim.frames; i++) {
        mainBlobAnim.states.push(makeBlobPoints(cx, cy, mainBlobAnim.radius, mainBlobAnim.count, 0.18, i * 7.13));
      }
      mainBlobAnim.update(now);

      mainBlobGlowAnim.radius = baseR * breathe * 1.1;
      mainBlobGlowAnim.states = [];
      for (let i = 0; i < mainBlobGlowAnim.frames; i++) {
        mainBlobGlowAnim.states.push(makeBlobPoints(cx, cy, mainBlobGlowAnim.radius, mainBlobGlowAnim.count, 0.25, i * 7.13 + 1.2));
      }
      mainBlobGlowAnim.update(now);

      mainBlobReflectAnim.radius = baseR * breathe;
      mainBlobReflectAnim.states = [];
      for (let i = 0; i < mainBlobReflectAnim.frames; i++) {
        mainBlobReflectAnim.states.push(makeBlobPoints(cx, cy, mainBlobReflectAnim.radius, mainBlobReflectAnim.count, 0.22, i * 7.13 + 0.4));
      }
      mainBlobReflectAnim.update(now);

      // update droplets
      for (const d of droplets) {
        if (d.consuming) continue;
        const ang = d.angleBase + elapsed * d.orbit.speed * d.orbit.dir;
        let px = cx + Math.cos(ang) * d.orbit.r;
        let py = cy + Math.sin(ang) * d.orbit.r;

        // mercury stretch toward cursor when hovering
        if (d.hovering) {
          const dx = cursorX - px;
          const dy = cursorY - py;
          const dist = Math.sqrt(dx*dx + dy*dy);
          const pull = Math.min(dist * 0.55, 90);
          const a = Math.atan2(dy, dx);
          d.cursorDx += (Math.cos(a) * pull - d.cursorDx) * 0.15;
          d.cursorDy += (Math.sin(a) * pull - d.cursorDy) * 0.15;
          px += d.cursorDx;
          py += d.cursorDy;

          // grow
          d.blob.radius += (d.size * 1.55 - d.blob.radius) * 0.12;
          d.blob.wobble = 0.35;
        } else {
          d.cursorDx += (0 - d.cursorDx) * 0.08;
          d.cursorDy += (0 - d.cursorDy) * 0.08;
          px += d.cursorDx * 0.2;
          py += d.cursorDy * 0.2;

          d.blob.radius += (d.size - d.blob.radius) * 0.08;
          d.blob.wobble = 0.22;
        }

        // regen frames with current radius (only every few frames to save perf)
        if (Math.floor(elapsed / 90) % 1 === 0) {
          d.blob.states = [];
          for (let i = 0; i < d.blob.frames; i++) {
            d.blob.states.push(makeBlobPoints(0, 0, d.blob.radius, d.blob.count, d.blob.wobble, i * 7.13));
          }
        }
        d.blob.update(now);

        d.el.setAttribute('transform', `translate(${px.toFixed(2)} ${py.toFixed(2)})`);
        d.sheen.setAttribute('cx', -d.blob.radius * 0.3);
        d.sheen.setAttribute('cy', -d.blob.radius * 0.35);

        if (d.hovering) {
          // label follow cursor
          label.style.transform = `translate(${cursorX + 24}px, ${cursorY - 30}px)`;
        }
      }

      // animate main sheen slight wander
      const sw = Math.sin(elapsed * 0.0007) * 14;
      const sh = Math.cos(elapsed * 0.0009) * 10;
      mainSheen.setAttribute('cx', cx - baseR * 0.35 + sw);
      mainSheen.setAttribute('cy', cy - baseR * 0.35 + sh);

      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    // resize handling
    window.addEventListener('resize', () => {
      // reload to recompute everything cleanly
      clearTimeout(window.__liquidResize);
      window.__liquidResize = setTimeout(() => window.location.reload(), 400);
    });

    // intro: liquid retreats from edges
    introReveal();
  }

  // -----------------------------------------------------------------
  // 6. INTRO REVEAL — liquid retreating from edges
  // -----------------------------------------------------------------
  function introReveal() {
    const W = window.innerWidth;
    const H = window.innerHeight;

    const reveal = document.createElement('div');
    reveal.className = 'page-reveal';
    reveal.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
        <defs>
          <filter id="revealGoo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="b"/>
            <feColorMatrix in="b" mode="matrix" values="
              1 0 0 0 0
              0 1 0 0 0
              0 0 1 0 0
              0 0 0 24 -10"/>
          </filter>
        </defs>
        <g filter="url(#revealGoo)">
          <path id="rv-top" fill="url(#goldRad)" d="M0,0 L${W},0 L${W},${H*1.1} L0,${H*1.1} Z"/>
        </g>
      </svg>
    `;
    document.body.appendChild(reveal);

    const path = reveal.querySelector('#rv-top');
    // start fully covering, retreat to nothing as a morphing edge
    const state = { p: 0 };
    gsap.to(state, {
      p: 1,
      duration: 1.5,
      ease: 'power3.inOut',
      onUpdate: () => {
        const p = state.p;
        const topY = H * 1.2 * p - 20;
        // wavy bottom edge as drips
        const n = 14;
        const pts = [`M0,0`, `L${W},0`, `L${W},${topY}`];
        for (let i = n; i >= 0; i--) {
          const x = (i / n) * W;
          const wave = Math.sin((i / n) * Math.PI * 3 + p * Math.PI * 2) * 40 * (1 - p);
          const drip = Math.sin((i / n) * Math.PI * 7) * 80 * Math.max(0, 1 - p * 1.3);
          pts.push(`L${x.toFixed(2)},${(topY + wave + drip).toFixed(2)}`);
        }
        pts.push(`L0,${topY}`, 'Z');
        path.setAttribute('d', pts.join(' '));
      },
      onComplete: () => {
        reveal.remove();
      }
    });
  }

  // -----------------------------------------------------------------
  // 7. CLIENT PAGE
  // -----------------------------------------------------------------
  async function initClient() {
    injectFilters();
    initCursor();

    const body = document.querySelector('.client-body');
    if (!body) return;

    // Dynamically populate the work grid from the embedded data (if present)
    populateWorkGrid();

    // intro reveal
    introReveal();
    gsap.to(body, { opacity: 1, duration: 0.6, delay: 0.3, ease: 'power2.out' });

    // HERO BLOB
    const heroBlobSvg = document.querySelector('.hero-blob svg');
    if (heroBlobSvg) {
      const path = heroBlobSvg.querySelector('path.hb');
      const pathG = heroBlobSvg.querySelector('path.hb-glow');
      const pathSh = heroBlobSvg.querySelector('path.hb-shadow');

      const vbSize = 900;
      const heroBlob = new MorphingBlob(path, {
        cx: vbSize / 2, cy: vbSize / 2, radius: 280, count: 12, wobble: 0.22, frames: 7, speed: 0.00045, tension: 0.55
      });
      const heroBlobG = new MorphingBlob(pathG, {
        cx: vbSize / 2, cy: vbSize / 2, radius: 330, count: 12, wobble: 0.28, frames: 7, speed: 0.00038, tension: 0.55
      });
      const heroBlobSh = pathSh ? new MorphingBlob(pathSh, {
        cx: vbSize / 2, cy: vbSize / 2, radius: 300, count: 12, wobble: 0.25, frames: 7, speed: 0.00042, tension: 0.55
      }) : null;
      function heroTick(now) {
        heroBlob.update(now);
        heroBlobG.update(now);
        if (heroBlobSh) heroBlobSh.update(now);
        requestAnimationFrame(heroTick);
      }
      requestAnimationFrame(heroTick);
    }

    // WORK DROPLETS — animate each droplet wrapper path
    document.querySelectorAll('.work-item').forEach((item, i) => {
      const path = item.querySelector('path.work-blob');
      if (!path) return;
      const size = 400;
      const blob = new MorphingBlob(path, {
        cx: size / 2, cy: size / 2, radius: 175, count: 10, wobble: 0.18, frames: 6, speed: 0.0005 + Math.random() * 0.0003, tension: 0.55
      });
      let hovering = false;
      let wobbleBoost = 0;

      item.addEventListener('mouseenter', () => { hovering = true; });
      item.addEventListener('mouseleave', () => { hovering = false; });

      function tick(now) {
        wobbleBoost += ((hovering ? 0.22 : 0) - wobbleBoost) * 0.08;
        blob.wobble = 0.18 + wobbleBoost;
        blob.radius = 175 + (hovering ? 8 : 0);
        blob.states = [];
        for (let i = 0; i < blob.frames; i++) {
          blob.states.push(makeBlobPoints(size / 2, size / 2, blob.radius, blob.count, blob.wobble, i * 7.13));
        }
        blob.update(now);
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });

    // FLOW DIVIDERS — gold blob flowing down
    document.querySelectorAll('.flow-divider').forEach((div) => {
      const path = div.querySelector('path.fd-blob');
      if (!path) return;
      const W = 1000;
      const H = 160;
      const blob = new MorphingBlob(path, {
        cx: W / 2, cy: H / 2, radius: 50, count: 10, wobble: 0.4, frames: 5, speed: 0.0008, tension: 0.55
      });
      function tick(now) {
        // make it wander horizontally
        const dx = Math.sin(now * 0.0005) * (W * 0.3);
        blob.cx = W / 2 + dx;
        blob.radius = 40 + Math.sin(now * 0.0007) * 10;
        blob.states = [];
        for (let i = 0; i < blob.frames; i++) {
          blob.states.push(makeBlobPoints(blob.cx, H / 2, blob.radius, blob.count, 0.35, i * 7.13));
        }
        blob.update(now);
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });

    // TESTIMONIAL BLOB
    const testiSvg = document.querySelector('.testimonial-blob svg');
    if (testiSvg) {
      const path = testiSvg.querySelector('path.ts-blob');
      const pathG = testiSvg.querySelector('path.ts-glow');
      const VB_W = 1050;
      const VB_H = 720;
      const blob = new MorphingBlob(path, {
        cx: VB_W / 2, cy: VB_H / 2, radius: 340, count: 13, wobble: 0.14, frames: 6, speed: 0.0003, tension: 0.5
      });
      const blobG = new MorphingBlob(pathG, {
        cx: VB_W / 2, cy: VB_H / 2, radius: 380, count: 13, wobble: 0.18, frames: 6, speed: 0.00028, tension: 0.5
      });
      function tick(now) {
        // slight squash for wider blob
        blob.radius = 340 + Math.sin(now * 0.0004) * 10;
        blob.states = [];
        for (let i = 0; i < blob.frames; i++) {
          const pts = makeBlobPoints(VB_W / 2, VB_H / 2, blob.radius, blob.count, 0.14, i * 7.13);
          // scale Y slightly less for elongated look
          for (const p of pts) {
            p.x = (p.x - VB_W / 2) * 1.2 + VB_W / 2;
            p.y = (p.y - VB_H / 2) * 0.82 + VB_H / 2;
          }
          blob.states.push(pts);
        }
        blob.update(now);

        blobG.states = [];
        for (let i = 0; i < blobG.frames; i++) {
          const pts = makeBlobPoints(VB_W / 2, VB_H / 2, blobG.radius, blobG.count, 0.18, i * 7.13 + 0.8);
          for (const p of pts) {
            p.x = (p.x - VB_W / 2) * 1.25 + VB_W / 2;
            p.y = (p.y - VB_H / 2) * 0.85 + VB_H / 2;
          }
          blobG.states.push(pts);
        }
        blobG.update(now);

        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }

    // NAV DROPLETS
    document.querySelectorAll('.nav-droplet').forEach((nav) => {
      const path = nav.querySelector('path.nav-blob');
      if (!path) return;
      const size = 200;
      const blob = new MorphingBlob(path, {
        cx: size / 2, cy: size / 2, radius: 45, count: 9, wobble: 0.2, frames: 5, speed: 0.0009, tension: 0.55
      });
      let hovering = false;
      nav.addEventListener('mouseenter', () => { hovering = true; });
      nav.addEventListener('mouseleave', () => { hovering = false; });
      nav.addEventListener('click', (e) => {
        e.preventDefault();
        const href = nav.getAttribute('data-href');
        if (href) triggerPageTransition(href);
      });

      let rTarget = 45;
      function tick(now) {
        rTarget += ((hovering ? 70 : 45) - rTarget) * 0.1;
        blob.radius = rTarget;
        blob.states = [];
        for (let i = 0; i < blob.frames; i++) {
          blob.states.push(makeBlobPoints(size / 2, size / 2, blob.radius, blob.count, 0.2 + (hovering ? 0.08 : 0), i * 7.13));
        }
        blob.update(now);
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });

    // RETURN DRIP
    const ret = document.querySelector('.return-drip');
    if (ret) {
      const path = ret.querySelector('path.ret-blob');
      if (path) {
        const size = 100;
        const blob = new MorphingBlob(path, {
          cx: size / 2, cy: size / 2, radius: 18, count: 8, wobble: 0.18, frames: 5, speed: 0.0009, tension: 0.55
        });
        let hovering = false;
        ret.addEventListener('mouseenter', () => { hovering = true; });
        ret.addEventListener('mouseleave', () => { hovering = false; });

        let rTarget = 18;
        function tick(now) {
          rTarget += ((hovering ? 28 : 18) - rTarget) * 0.1;
          blob.radius = rTarget;
          blob.states = [];
          for (let i = 0; i < blob.frames; i++) {
            blob.states.push(makeBlobPoints(size / 2, size / 2, blob.radius, blob.count, 0.2 + (hovering ? 0.1 : 0), i * 7.13));
          }
          blob.update(now);
          requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      }

      ret.addEventListener('click', (e) => {
        e.preventDefault();
        triggerPageTransition('../index.html');
      });
    }
  }

  // -----------------------------------------------------------------
  // 7b. WORK GRID POPULATION
  //     If the page embeds a <script type="application/json" id="work-data">
  //     array of artifacts, render them into `.work-grid`.
  // -----------------------------------------------------------------
  function populateWorkGrid() {
    const grid = document.querySelector('.work-grid');
    const dataEl = document.getElementById('work-data');
    if (!grid || !dataEl) return;
    let items;
    try { items = JSON.parse(dataEl.textContent); } catch { return; }
    if (!Array.isArray(items)) return;

    const frag = document.createDocumentFragment();
    items.forEach((w) => {
      const art = document.createElement('div');
      art.className = 'work-item';
      art.innerHTML = `
        <svg class="droplet-wrap" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet">
          <path class="work-blob" fill="url(#goldRadLight)"/>
          <g style="mix-blend-mode: screen;">
            <ellipse cx="150" cy="135" rx="45" ry="22" fill="#fff7d8" opacity="0.5" transform="rotate(-28 150 135)"/>
            <ellipse cx="175" cy="120" rx="14" ry="7" fill="#fff7d8" opacity="0.85" transform="rotate(-28 175 120)"/>
          </g>
        </svg>
        <div class="inside">
          <div class="num">${w.n} &middot; ARTIFACT</div>
          <div class="kind">${w.kind}</div>
          <div class="ttl">${w.ttl}</div>
        </div>`;
      frag.appendChild(art);
    });
    grid.innerHTML = '';
    grid.appendChild(frag);
  }

  // -----------------------------------------------------------------
  // 8. PAGE TRANSITION — liquid takeover
  // -----------------------------------------------------------------
  function triggerPageTransition(href) {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const cx = W / 2;
    const cy = H / 2;

    const take = document.createElement('div');
    take.className = 'takeover';
    take.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
        <defs>
          <filter id="ptGoo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="b"/>
            <feColorMatrix in="b" mode="matrix" values="
              1 0 0 0 0
              0 1 0 0 0
              0 0 1 0 0
              0 0 0 28 -12"/>
          </filter>
        </defs>
        <g filter="url(#ptGoo)">
          <path id="ptBlob" fill="url(#goldRad)"/>
        </g>
      </svg>
    `;
    document.body.appendChild(take);

    const takeBlob = take.querySelector('#ptBlob');
    const anim = new MorphingBlob(takeBlob, {
      cx, cy, radius: 80, count: 13, wobble: 0.25, frames: 6, speed: 0.0012, tension: 0.55
    });

    const state = { r: 80 };
    function tick(now) {
      anim.cx = cx; anim.cy = cy;
      anim.radius = state.r;
      anim.states = [];
      for (let i = 0; i < anim.frames; i++) {
        anim.states.push(makeBlobPoints(cx, cy, state.r, anim.count, 0.22, i * 7.13));
      }
      anim.update(now);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    gsap.to(state, {
      r: Math.max(W, H) * 1.4,
      duration: 1.1,
      ease: 'power3.inOut',
      onComplete: () => {
        window.location.href = href;
      }
    });
  }

  // -----------------------------------------------------------------
  // 9. BOOT
  // -----------------------------------------------------------------
  window.addEventListener('DOMContentLoaded', () => {
    if (document.body.classList.contains('home-body')) initHome();
    else if (document.body.classList.contains('client-page')) initClient();
  });

  // expose for other uses
  window.__liquid = {
    makeBlobPoints, pointsToSmoothPath, lerpPoints, MorphingBlob,
    triggerPageTransition, injectFilters, initCursor
  };
})();
