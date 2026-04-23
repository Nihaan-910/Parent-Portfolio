/* =========================================================
   NOIR & CO. — CASCADE
   Home page: physics-driven card deck
   ========================================================= */

(() => {
  const clients = window.NOIR_CLIENTS;
  const deckEl = document.getElementById('deck');
  const ringFg = document.getElementById('ring-fg');
  const ringCurrent = document.getElementById('ring-current');
  const ringTotal = document.getElementById('ring-total');
  const btnShuffle = document.getElementById('btn-shuffle');
  const btnFanout = document.getElementById('btn-fanout');
  const btnRestack = document.getElementById('btn-restack');
  const counterLabel = document.getElementById('counter-label');
  const instructions = document.getElementById('instructions');
  const yearEl = document.getElementById('year');

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  let order = clients.map((_, i) => i);          // shuffle-able order
  let currentIndex = 0;                          // where we are in the deck (top card)
  let mode = 'stack';                            // 'stack' | 'fan' | 'fanned'
  let flippedCard = null;                        // DOM element of flipped card
  let busy = false;                              // animation-lock
  let fanHoverTimer = null;
  let isHoveringDeck = false;
  let cardEls = [];
  let cardData = [];

  const TOTAL = clients.length;
  ringTotal.textContent = String(TOTAL).padStart(2, '0');

  // ---------- helpers ----------
  const rand = (min, max) => Math.random() * (max - min) + min;
  const clamp = (v, mn, mx) => Math.max(mn, Math.min(mx, v));
  const hexToRgb = (hex) => {
    const h = hex.replace('#', '');
    const v = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    return { r: (v >> 16) & 255, g: (v >> 8) & 255, b: v & 255 };
  };
  const hexRgba = (hex, a) => {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  };

  // Build card DOM for a given client
  const makeCardDOM = (client, i) => {
    const el = document.createElement('div');
    el.className = 'card';
    el.dataset.index = i;
    el.innerHTML = `
      <div class="card-face front" style="--client-color:${client.color}">
        <div class="card-color-wash" style="background:linear-gradient(135deg, ${hexRgba(client.color, 0.6)}, ${hexRgba(client.color, 0.1)})"></div>
        <div class="card-stripe"></div>
        <div class="card-border"></div>
        <div class="card-corner tl"></div>
        <div class="card-corner tr"></div>
        <div class="card-corner bl"></div>
        <div class="card-corner br"></div>
        <div class="card-seal">N&amp;C</div>
        <div class="card-inner">
          <div class="card-head">
            <div class="card-number">${client.id}</div>
            <div class="card-id-block">
              <div>N° ${client.id} / ${String(TOTAL).padStart(2,'0')}</div>
              <div class="sub">${client.year}</div>
              <div>${client.region.toUpperCase()}</div>
            </div>
          </div>
          <div class="card-body">
            <div class="card-divider"></div>
            <div class="card-name">${client.name}</div>
            <div class="card-tagline">${client.tagline}</div>
            <div class="card-meta">
              <span><strong>${client.location.toUpperCase()}</strong></span>
              <span>${client.industry.toUpperCase()}</span>
            </div>
          </div>
          <div class="card-foot">
            <span class="mark">NOIR &amp; CO.</span>
            <span>THE STACK · ${client.id}</span>
          </div>
        </div>
      </div>
      <div class="card-face back">
        <div class="card-border"></div>
        <div class="card-corner tl"></div>
        <div class="card-corner tr"></div>
        <div class="card-corner bl"></div>
        <div class="card-corner br"></div>
        <div class="card-inner-back">
          <div>
            <div class="back-label">DOSSIER · ${client.id}</div>
            <div class="back-name" style="margin-top:18px">${client.name}</div>
            <div class="back-label" style="margin-top:6px;color:${client.color}">${client.region.toUpperCase()}</div>
          </div>
          <div>
            <div class="back-tag">"${client.tagline}"</div>
            <div style="margin-top:22px" class="back-desc">${client.description}</div>
          </div>
          <div>
            <div class="back-services">
              ${client.services.map(s => `<span class="back-chip">${s.toUpperCase()}</span>`).join('')}
            </div>
            <div class="back-cta">
              OPEN DOSSIER
              <span class="arrow"></span>
            </div>
          </div>
        </div>
      </div>
    `;
    return el;
  };

  // Build all cards, position in stack
  const buildDeck = () => {
    deckEl.innerHTML = '';
    cardEls = [];
    cardData = [];
    order.forEach((clientIdx, stackPos) => {
      const client = clients[clientIdx];
      const el = makeCardDOM(client, clientIdx);
      deckEl.appendChild(el);
      cardEls.push(el);
      cardData.push({ el, client, clientIdx });
    });
    layoutStack(0);
    bindDrag();
  };

  // Arrange cards in a stack (current on top)
  const layoutStack = (anim = 0.7) => {
    cardData.forEach((c, i) => {
      const offset = i - currentIndex;
      if (offset < 0) {
        // thrown cards — hidden / off-screen
        gsap.set(c.el, { x: -1600, y: -600, rotation: -40, rotationY: 0, opacity: 0, zIndex: 0 });
        return;
      }

      // depth: top card at depth 0, next deeper
      const depth = offset;
      const visible = depth < 8; // only render top 8 cards visibly
      const y = depth * 6;
      const x = depth * 2.5;
      const rot = (depth * -0.6) + (c.clientIdx % 3 - 1) * 0.8;  // slight stable wobble
      const z = -depth * 22;
      const scale = 1 - depth * 0.012;
      const opacity = visible ? 1 : 0;
      const zIndex = TOTAL - depth;

      if (anim <= 0) {
        gsap.set(c.el, { x, y, z, rotation: rot, rotationY: 0, scale, opacity, zIndex });
      } else {
        gsap.to(c.el, {
          x, y, z, rotation: rot, rotationY: 0,
          scale, opacity,
          zIndex,
          duration: anim,
          ease: 'expo.out',
          overwrite: 'auto'
        });
      }
    });
    updateCounter();
  };

  const updateCounter = () => {
    const circumference = 2 * Math.PI * 44;
    const progress = (currentIndex + 1) / TOTAL;
    ringFg.style.strokeDashoffset = circumference * (1 - progress);
    const cur = currentIndex < TOTAL ? cardData[currentIndex].client.id : '—';
    ringCurrent.textContent = cur;
    counterLabel.textContent = `${String(TOTAL - currentIndex).padStart(2,'0')} CLIENTS IN THE STACK`;
  };

  // Throw the top card off (dir: -1 left, 1 right)
  const throwCard = (dir = 1, velocity = 1400) => {
    if (busy) return;
    if (currentIndex >= TOTAL) return;
    busy = true;
    const top = cardData[currentIndex];
    const distance = 1600 * dir;
    const rot = dir * 35 + rand(-10, 10);
    const yDrop = rand(-100, 160);

    gsap.to(top.el, {
      x: distance,
      y: yDrop,
      rotation: rot,
      rotationY: rand(-25, 25),
      scale: 0.92,
      opacity: 0,
      duration: 0.9,
      ease: 'expo.out',
      onComplete: () => {
        currentIndex++;
        busy = false;
        if (currentIndex >= TOTAL) {
          // reached the end — loop or show end state
          setTimeout(() => {
            currentIndex = 0;
            order = shuffleArr(clients.map((_, i) => i));
            buildDeck();
          }, 600);
        } else {
          layoutStack(0.55);
        }
      }
    });

    // Rise the next card
    if (currentIndex + 1 < TOTAL) {
      const next = cardData[currentIndex + 1];
      gsap.to(next.el, {
        y: 0, x: 0, scale: 1,
        duration: 0.55, ease: 'expo.out',
        delay: 0.12
      });
    }
  };

  // Fisher-Yates shuffle
  const shuffleArr = (a) => {
    const arr = a.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  // Shuffle: animate cards out and back in random order
  const shuffleDeck = () => {
    if (busy) return;
    busy = true;
    // explode outward
    cardData.forEach((c, i) => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 400 + Math.random() * 300;
      gsap.to(c.el, {
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        rotation: rand(-60, 60),
        scale: 0.85,
        duration: 0.5,
        ease: 'power2.out',
        delay: i * 0.008
      });
    });

    setTimeout(() => {
      order = shuffleArr(clients.map((_, i) => i));
      currentIndex = 0;
      buildDeck();
      busy = false;
    }, 800);
  };

  // Fan out: spread all 32 cards as a grid
  const fanOut = () => {
    if (busy) return;
    mode = 'fan';
    busy = true;
    deckEl.classList.add('fanned');

    // instructions fade out
    instructions.classList.remove('visible');

    const cols = 8;
    const rows = Math.ceil(TOTAL / cols);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const availW = vw - 160;
    const availH = vh - 300;
    const slotW = availW / cols;
    const slotH = availH / rows;
    const cardScale = Math.min(slotW / 420, slotH / 600, 0.27);

    cardData.forEach((c, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = (col - (cols - 1) / 2) * slotW;
      const y = (row - (rows - 1) / 2) * slotH + 40;

      gsap.to(c.el, {
        x, y, z: 0,
        rotation: rand(-3, 3),
        rotationY: 0,
        scale: cardScale,
        opacity: 1,
        zIndex: 100 + i,
        duration: 0.9,
        ease: 'expo.out',
        delay: i * 0.015
      });
    });

    setTimeout(() => {
      busy = false;
      mode = 'fanned';
      btnFanout.hidden = true;
      btnRestack.hidden = false;
    }, 1200);
  };

  // Restack from fanned
  const restack = () => {
    if (busy) return;
    busy = true;
    mode = 'stack';
    deckEl.classList.remove('fanned');
    currentIndex = 0;
    cardData.forEach((c, i) => {
      const depth = i;
      const y = depth * 6;
      const x = depth * 2.5;
      const rot = (depth * -0.6);
      gsap.to(c.el, {
        x, y, z: -depth * 22,
        rotation: rot, rotationY: 0,
        scale: 1 - depth * 0.012,
        opacity: depth < 8 ? 1 : 0,
        zIndex: TOTAL - depth,
        duration: 0.9,
        ease: 'expo.out',
        delay: (TOTAL - i) * 0.012
      });
    });
    setTimeout(() => {
      busy = false;
      btnFanout.hidden = false;
      btnRestack.hidden = true;
      updateCounter();
    }, 1200);
  };

  // Fan hover: spread top ~7 cards like a hand
  const fanHover = () => {
    if (mode !== 'stack' || busy) return;
    const visible = 7;
    for (let i = 0; i < Math.min(visible, TOTAL - currentIndex); i++) {
      const c = cardData[currentIndex + i];
      const angle = (i - (visible - 1) / 2) * 8;
      const offsetX = (i - (visible - 1) / 2) * 60;
      const offsetY = Math.abs(i - (visible - 1) / 2) * 14;
      gsap.to(c.el, {
        x: offsetX,
        y: offsetY + i * 2,
        z: -i * 22,
        rotation: angle,
        rotationY: 0,
        scale: 0.96,
        duration: 0.6,
        ease: 'expo.out',
        delay: i * 0.03
      });
    }
  };

  const fanCollapse = () => {
    if (mode !== 'stack' || busy) return;
    layoutStack(0.6);
  };

  // Flip top card
  const flipTop = () => {
    if (busy || mode !== 'stack') return;
    if (currentIndex >= TOTAL) return;
    const top = cardData[currentIndex];
    if (flippedCard === top.el) {
      // second click → navigate
      navigateToClient(top.client);
      return;
    }
    flippedCard = top.el;
    gsap.to(top.el, {
      rotationY: 180,
      scale: 1.03,
      y: -10,
      duration: 0.85,
      ease: 'power3.inOut'
    });
  };

  // Un-flip if card lost focus
  const unflip = () => {
    if (flippedCard) {
      gsap.to(flippedCard, {
        rotationY: 0,
        scale: 1,
        y: 0,
        duration: 0.7,
        ease: 'power3.inOut'
      });
      flippedCard = null;
    }
  };

  // Navigate to client page with cinematic transition
  const navigateToClient = (client) => {
    if (busy) return;
    busy = true;
    const top = cardData[currentIndex].el;

    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = 'transition-overlay';
    document.body.appendChild(overlay);

    gsap.to(overlay, { opacity: 1, duration: 0.6, ease: 'power2.inOut' });

    // Fly the top card toward camera
    gsap.to(top, {
      rotationY: 0,
      scale: 2.4,
      z: 400,
      y: 0,
      duration: 0.9,
      ease: 'power3.in',
      onComplete: () => {
        window.location.href = `clients/${client.slug}.html`;
      }
    });

    // Rest of deck falls back
    cardData.forEach((c, i) => {
      if (i <= currentIndex) return;
      const curY = gsap.getProperty(c.el, 'y') || 0;
      gsap.to(c.el, {
        y: curY + 200,
        opacity: 0,
        duration: 0.5,
        ease: 'power2.in'
      });
    });
  };

  // ---------- drag logic (custom) ----------
  const bindDrag = () => {
    let pointerId = null;
    let startX = 0, startY = 0;
    let lastX = 0, lastY = 0;
    let lastT = 0;
    let vx = 0, vy = 0;
    let dragging = false;
    let activeCard = null;

    const onDown = (e) => {
      if (busy) return;
      if (mode === 'fanned') {
        // clicking a fanned card selects it
        const target = e.target.closest('.card');
        if (target) {
          const idx = cardData.findIndex(c => c.el === target);
          if (idx >= 0) {
            const client = cardData[idx].client;
            navigateToClient(client);
          }
        }
        return;
      }

      if (currentIndex >= TOTAL) return;
      const top = cardData[currentIndex].el;
      const hitTop = e.target.closest('.card');
      if (!hitTop || hitTop !== top) return;

      activeCard = top;
      pointerId = e.pointerId;
      startX = lastX = e.clientX;
      startY = lastY = e.clientY;
      lastT = performance.now();
      vx = vy = 0;
      dragging = false;
      try { activeCard.setPointerCapture(pointerId); } catch(_) {}
    };

    const onMove = (e) => {
      if (!activeCard) return;
      if (pointerId !== null && e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!dragging && Math.hypot(dx, dy) > 5) dragging = true;
      if (!dragging) return;

      const now = performance.now();
      const dt = Math.max(1, now - lastT);
      vx = (e.clientX - lastX) / dt * 16.67;  // px / frame (~60fps)
      vy = (e.clientY - lastY) / dt * 16.67;
      lastX = e.clientX; lastY = e.clientY; lastT = now;

      const rot = dx * 0.06;
      gsap.set(activeCard, {
        x: dx,
        y: dy * 0.5,
        rotation: rot,
        rotationY: dx * 0.05,
        zIndex: 9999
      });
    };

    const onUp = (e) => {
      if (!activeCard) return;
      try { activeCard.releasePointerCapture(pointerId); } catch(_) {}
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const movedFar = Math.abs(dx) > 160 || Math.abs(vx) > 18;

      if (!dragging) {
        // click / tap
        flipTop();
      } else if (movedFar) {
        const dir = dx >= 0 ? 1 : -1;
        const speed = Math.max(1200, Math.abs(vx) * 60);
        throwCardWithVelocity(dir, speed, vy);
      } else {
        // snap back
        gsap.to(activeCard, {
          x: 0, y: 0, rotation: 0, rotationY: 0,
          duration: 0.7, ease: 'elastic.out(1, 0.55)',
          zIndex: TOTAL - currentIndex
        });
      }

      activeCard = null;
      pointerId = null;
      dragging = false;
    };

    // throw with actual physics velocity
    const throwCardWithVelocity = (dir, speed, vy) => {
      busy = true;
      const top = cardData[currentIndex];
      const distance = dir * (window.innerWidth + 800);
      const rot = dir * 45 + rand(-15, 15);
      const yDrop = vy * 40 + rand(-50, 100);

      gsap.to(top.el, {
        x: distance,
        y: yDrop,
        rotation: rot,
        rotationY: rand(-30, 30),
        opacity: 0,
        duration: Math.max(0.6, 1200 / speed),
        ease: 'expo.out',
        onComplete: () => {
          currentIndex++;
          busy = false;
          if (currentIndex >= TOTAL) {
            setTimeout(() => {
              currentIndex = 0;
              order = shuffleArr(clients.map((_, i) => i));
              buildDeck();
            }, 600);
          } else {
            layoutStack(0.55);
          }
        }
      });

      if (currentIndex + 1 < TOTAL) {
        const next = cardData[currentIndex + 1];
        gsap.to(next.el, {
          y: 0, x: 0, scale: 1, rotation: cardData[currentIndex + 1] ? ((currentIndex + 1) * -0.6) : 0,
          duration: 0.5, ease: 'expo.out',
          delay: 0.1
        });
      }
    };

    deckEl.addEventListener('pointerdown', onDown);
    deckEl.addEventListener('pointermove', onMove);
    deckEl.addEventListener('pointerup', onUp);
    deckEl.addEventListener('pointercancel', onUp);
  };

  // ---------- keyboard ----------
  window.addEventListener('keydown', (e) => {
    if (busy) return;
    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        throwCard(-1);
        break;
      case 'ArrowRight':
        e.preventDefault();
        throwCard(1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        fanHover();
        break;
      case 'ArrowDown':
        e.preventDefault();
        fanCollapse();
        break;
      case ' ':
      case 'Enter':
        e.preventDefault();
        flipTop();
        break;
      case 'Escape':
        e.preventDefault();
        if (mode === 'fanned') restack();
        else unflip();
        break;
      case 's':
      case 'S':
        shuffleDeck();
        break;
    }
  });

  // ---------- hover ----------
  deckEl.addEventListener('pointerenter', () => {
    if (mode !== 'stack' || busy) return;
    isHoveringDeck = true;
    clearTimeout(fanHoverTimer);
    fanHoverTimer = setTimeout(() => {
      if (isHoveringDeck && !busy && mode === 'stack') fanHover();
    }, 700);
  });

  deckEl.addEventListener('pointerleave', () => {
    isHoveringDeck = false;
    clearTimeout(fanHoverTimer);
    setTimeout(() => {
      if (!isHoveringDeck) fanCollapse();
    }, 120);
    unflip();
  });

  // ---------- button hooks ----------
  btnShuffle.addEventListener('click', shuffleDeck);
  btnFanout.addEventListener('click', fanOut);
  btnRestack.addEventListener('click', restack);

  // ---------- init ----------
  buildDeck();
  setTimeout(() => instructions.classList.add('visible'), 900);

  // entrance animation: cards rise from below
  const animateIn = () => {
    cardData.forEach((c, i) => {
      gsap.from(c.el, {
        y: 600 + i * 3,
        rotation: rand(-30, 30),
        opacity: 0,
        duration: 1.2,
        ease: 'expo.out',
        delay: (TOTAL - i) * 0.018,
        overwrite: false
      });
    });
  };
  animateIn();

  // Window resize handling
  let resizeRaf;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      if (mode === 'fanned') fanOut();
      else layoutStack(0.3);
    });
  });

})();
