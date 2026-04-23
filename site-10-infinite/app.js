/* ================================================================
   NOIR & CO. — INFINITE
   Pan/zoom canvas + minimap + custom cursor
   ================================================================ */

// ---------- Data injected by index.html ----------
// Expected: window.CLIENTS = [...]
const CLIENTS = window.CLIENTS || [];

// Deterministic pseudo-random placement seeded by client id
function seedPos(id, i) {
  const n = parseInt(id, 10);
  const a = Math.sin(n * 12.9898) * 43758.5453;
  const b = Math.sin(n * 78.233) * 43758.5453;
  const rx = a - Math.floor(a);
  const ry = b - Math.floor(b);
  // Mostly spread across 6400x4400 canvas, with some clustering
  return {
    x: 400 + rx * 5600,
    y: 400 + ry * 3600,
  };
}

// Manually curated positions for a constellation feel — clusters by region
const POSITIONS = {
  // North America cluster (top-left)
  '01': { x: 900, y: 700 },
  '02': { x: 1300, y: 1100 },
  '03': { x: 650, y: 1450 },
  '04': { x: 1700, y: 600 },
  // Middle East cluster (center)
  '05': { x: 2800, y: 900 },
  '06': { x: 3200, y: 1300 },
  '07': { x: 2600, y: 1600 },
  '08': { x: 3500, y: 1700 },
  '09': { x: 3900, y: 1000 },
  '10': { x: 4100, y: 1500 },
  '11': { x: 3600, y: 2100 },
  '12': { x: 4300, y: 1900 },
  '13': { x: 4500, y: 2400 },
  // Oceania cluster (far right)
  '14': { x: 5600, y: 800 },
  '15': { x: 5800, y: 1400 },
  '16': { x: 5400, y: 1900 },
  '17': { x: 5900, y: 2300 },
  // South Asia — big cluster (bottom)
  '18': { x: 1400, y: 2400 },
  '19': { x: 900, y: 2800 },
  '20': { x: 1800, y: 2800 },
  '21': { x: 2300, y: 2500 },
  '22': { x: 2200, y: 3100 },
  '23': { x: 1400, y: 3200 },
  '24': { x: 700, y: 3400 },
  '25': { x: 2800, y: 3300 },
  '26': { x: 3300, y: 2900 },
  '27': { x: 3800, y: 3200 },
  '28': { x: 4400, y: 3000 },
  '29': { x: 4700, y: 3500 },
  '30': { x: 5200, y: 3100 },
  '31': { x: 5500, y: 3700 },
  '32': { x: 4100, y: 3800 },
};

function getPos(id, i) {
  if (POSITIONS[id]) return POSITIONS[id];
  return seedPos(id, i);
}

// =============== STATE ===============
const state = {
  scale: 0.6,
  tx: 0,
  ty: 0,
  minScale: 0.2,
  maxScale: 2,
  stageW: 0,
  stageH: 0,
  canvasW: 6400,
  canvasH: 4400,
  isPanning: false,
  lastX: 0,
  lastY: 0,
  nodes: [],
};

const stage = document.querySelector('.stage');
const canvas = document.querySelector('.canvas');
const minimapEl = document.querySelector('.minimap-inner');
const minimapViewport = document.querySelector('.minimap-viewport');
const zoomLevel = document.querySelector('.zoom-level b');
const cursor = document.querySelector('.cursor');
const cursorCoords = document.querySelector('.cursor-coords');

// =============== INIT ===============
function measureStage() {
  state.stageW = stage.clientWidth;
  state.stageH = stage.clientHeight;
}

function applyTransform(animate = false) {
  const { tx, ty, scale } = state;
  if (animate && window.gsap) {
    gsap.to(canvas, {
      x: tx, y: ty, scale,
      duration: 0.7,
      ease: 'power3.inOut',
      onUpdate: updateMinimap,
      onComplete: updateGridClasses,
    });
  } else {
    canvas.style.transform = `translate3d(calc(-50% + ${tx}px), calc(-50% + ${ty}px), 0) scale(${scale})`;
  }
  updateMinimap();
  updateGridClasses();
  if (zoomLevel) zoomLevel.textContent = `${Math.round(scale * 100)}%`;
}

// Direct transform application (no GSAP) with proper offset math
function setTransform() {
  canvas.style.transform =
    `translate3d(calc(-50% + ${state.tx}px), calc(-50% + ${state.ty}px), 0) scale(${state.scale})`;
  if (zoomLevel) zoomLevel.textContent = `${Math.round(state.scale * 100)}%`;
  updateMinimap();
  updateGridClasses();
}

function updateGridClasses() {
  stage.classList.remove('zoom-high', 'zoom-mid', 'zoom-low');
  if (state.scale >= 1.2) stage.classList.add('zoom-high');
  else if (state.scale >= 0.55) stage.classList.add('zoom-mid');
  else stage.classList.add('zoom-low');
}

// =============== NODES ===============
function buildNodes() {
  const connectionsSvg = document.querySelector('.connections');
  const connectionsGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  connectionsSvg.setAttribute('viewBox', `0 0 ${state.canvasW} ${state.canvasH}`);
  connectionsSvg.setAttribute('preserveAspectRatio', 'none');
  connectionsSvg.style.width = state.canvasW + 'px';
  connectionsSvg.style.height = state.canvasH + 'px';
  connectionsSvg.appendChild(connectionsGroup);

  // Build connections between clients sharing region or industry
  const edges = [];
  for (let i = 0; i < CLIENTS.length; i++) {
    for (let j = i + 1; j < CLIENTS.length; j++) {
      const a = CLIENTS[i], b = CLIENTS[j];
      if (a.region === b.region || a.industry === b.industry) {
        const pa = getPos(a.id, i);
        const pb = getPos(b.id, j);
        const dist = Math.hypot(pa.x - pb.x, pa.y - pb.y);
        // Only draw shorter connections (prevents visual clutter)
        if (dist < 1800) {
          edges.push({ pa, pb, a, b });
        }
      }
    }
  }

  edges.forEach(({ pa, pb }) => {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', pa.x);
    line.setAttribute('y1', pa.y);
    line.setAttribute('x2', pb.x);
    line.setAttribute('y2', pb.y);
    connectionsGroup.appendChild(line);
  });

  // Build nodes
  const frag = document.createDocumentFragment();
  CLIENTS.forEach((client, i) => {
    const pos = getPos(client.id, i);
    const tilt = (parseInt(client.id) % 2 === 0 ? 0.5 : -0.5) + 'deg';

    const node = document.createElement('a');
    node.className = 'node';
    node.href = `clients/${client.slug}.html`;
    node.dataset.id = client.id;
    node.style.left = pos.x + 'px';
    node.style.top = pos.y + 'px';
    node.style.setProperty('--accent', client.color);
    node.style.setProperty('--tilt', tilt);

    node.innerHTML = `
      <div class="node-head">
        <span>NO. ${client.id}</span>
        <span class="node-dot"></span>
      </div>
      <div class="node-name">${client.name}</div>
      <div class="node-meta">
        <span>${client.location}</span>
        <span class="dot-sep">·</span>
        <span>${client.industry}</span>
      </div>
      <div class="node-bar"></div>
      <div class="node-preview">${client.id} — ${client.name.toUpperCase()} · ${client.location} · ${client.industry}</div>
    `;

    node.addEventListener('click', (e) => {
      e.preventDefault();
      zoomIntoNode(client, pos);
    });

    node.addEventListener('mouseenter', () => highlightEdges(client.id, true));
    node.addEventListener('mouseleave', () => highlightEdges(client.id, false));

    frag.appendChild(node);
    state.nodes.push({ client, pos, el: node });
  });
  canvas.appendChild(frag);

  buildMinimap();
}

function highlightEdges(id, on) {
  const lines = document.querySelectorAll('.connections line');
  const client = CLIENTS.find(c => c.id === id);
  if (!client) return;
  const pos = getPos(id);
  lines.forEach(line => {
    const x1 = parseFloat(line.getAttribute('x1'));
    const y1 = parseFloat(line.getAttribute('y1'));
    const x2 = parseFloat(line.getAttribute('x2'));
    const y2 = parseFloat(line.getAttribute('y2'));
    const onNode = (Math.abs(x1 - pos.x) < 1 && Math.abs(y1 - pos.y) < 1) ||
                   (Math.abs(x2 - pos.x) < 1 && Math.abs(y2 - pos.y) < 1);
    if (on && onNode) line.classList.add('active');
    else line.classList.remove('active');
  });
}

// =============== ZOOM INTO NODE ===============
function zoomIntoNode(client, pos) {
  const overlay = document.querySelector('.zoom-overlay');
  const targetScale = 2;
  const targetTx = -(pos.x - state.canvasW / 2) * targetScale;
  const targetTy = -(pos.y - state.canvasH / 2) * targetScale;

  if (window.gsap) {
    gsap.to(state, {
      scale: targetScale,
      tx: targetTx,
      ty: targetTy,
      duration: 1.0,
      ease: 'power3.inOut',
      onUpdate: setTransform,
      onComplete: () => {
        overlay.classList.add('active');
        setTimeout(() => {
          window.location.href = `clients/${client.slug}.html`;
        }, 400);
      },
    });
  } else {
    state.scale = targetScale;
    state.tx = targetTx;
    state.ty = targetTy;
    setTransform();
    overlay.classList.add('active');
    setTimeout(() => {
      window.location.href = `clients/${client.slug}.html`;
    }, 400);
  }
}

// =============== PAN / ZOOM ===============
function onWheel(e) {
  e.preventDefault();
  const rect = stage.getBoundingClientRect();
  const cx = e.clientX - rect.left - rect.width / 2;
  const cy = e.clientY - rect.top - rect.height / 2;

  const delta = -e.deltaY * 0.0015;
  const prevScale = state.scale;
  const nextScale = Math.max(state.minScale, Math.min(state.maxScale, prevScale * (1 + delta)));
  const ratio = nextScale / prevScale;

  // Zoom toward cursor
  state.tx = cx - (cx - state.tx) * ratio;
  state.ty = cy - (cy - state.ty) * ratio;
  state.scale = nextScale;
  setTransform();
}

function onPointerDown(e) {
  if (e.target.closest('.node')) return;
  if (e.target.closest('.zoom-ctl')) return;
  if (e.target.closest('.minimap')) return;
  state.isPanning = true;
  state.lastX = e.clientX;
  state.lastY = e.clientY;
  document.body.classList.add('grabbing');
  stage.setPointerCapture && stage.setPointerCapture(e.pointerId);
}

function onPointerMove(e) {
  updateCursor(e.clientX, e.clientY);

  if (!state.isPanning) return;
  const dx = e.clientX - state.lastX;
  const dy = e.clientY - state.lastY;
  state.tx += dx;
  state.ty += dy;
  state.lastX = e.clientX;
  state.lastY = e.clientY;
  setTransform();
}

function onPointerUp() {
  state.isPanning = false;
  document.body.classList.remove('grabbing');
}

// Keyboard pan
function onKey(e) {
  const step = 80;
  let handled = true;
  switch (e.key.toLowerCase()) {
    case 'arrowleft': case 'a': state.tx += step; break;
    case 'arrowright': case 'd': state.tx -= step; break;
    case 'arrowup': case 'w': state.ty += step; break;
    case 'arrowdown': case 's': state.ty -= step; break;
    case '+': case '=': zoomBy(1.15); break;
    case '-': case '_': zoomBy(0.87); break;
    case 'f': fitAll(); break;
    default: handled = false;
  }
  if (handled) { e.preventDefault(); setTransform(); }
}

function zoomBy(factor) {
  const prev = state.scale;
  const next = Math.max(state.minScale, Math.min(state.maxScale, prev * factor));
  const ratio = next / prev;
  // Zoom around center
  state.tx = state.tx * ratio;
  state.ty = state.ty * ratio;
  state.scale = next;

  if (window.gsap) {
    gsap.to(state, {
      scale: next,
      duration: 0.35,
      ease: 'power2.out',
      onUpdate: setTransform,
    });
  } else {
    setTransform();
  }
}

function fitAll() {
  // Zoom to show all clients
  const padding = 200;
  const w = state.canvasW;
  const h = state.canvasH;
  const sx = (state.stageW - padding * 2) / w;
  const sy = (state.stageH - padding * 2) / h;
  const target = Math.max(state.minScale, Math.min(1, Math.min(sx, sy)));

  if (window.gsap) {
    gsap.to(state, {
      scale: target,
      tx: 0,
      ty: 0,
      duration: 0.9,
      ease: 'power3.inOut',
      onUpdate: setTransform,
    });
  } else {
    state.scale = target;
    state.tx = 0;
    state.ty = 0;
    setTransform();
  }
}

// =============== MINIMAP ===============
function buildMinimap() {
  if (!minimapEl) return;
  const frag = document.createDocumentFragment();
  state.nodes.forEach(({ client, pos }) => {
    const d = document.createElement('div');
    d.className = 'minimap-dot';
    d.style.left = (pos.x / state.canvasW * 100) + '%';
    d.style.top = (pos.y / state.canvasH * 100) + '%';
    d.style.setProperty('--accent', client.color);
    frag.appendChild(d);
  });
  minimapEl.appendChild(frag);
  updateMinimap();
}

function updateMinimap() {
  if (!minimapViewport) return;
  const mw = minimapEl.clientWidth;
  const mh = minimapEl.clientHeight;

  // Viewport in canvas coords
  const scale = state.scale;
  const viewWorldW = state.stageW / scale;
  const viewWorldH = state.stageH / scale;
  const viewCenterX = state.canvasW / 2 - state.tx / scale;
  const viewCenterY = state.canvasH / 2 - state.ty / scale;

  const vx = (viewCenterX - viewWorldW / 2) / state.canvasW * mw;
  const vy = (viewCenterY - viewWorldH / 2) / state.canvasH * mh;
  const vw = viewWorldW / state.canvasW * mw;
  const vh = viewWorldH / state.canvasH * mh;

  minimapViewport.style.left = vx + 'px';
  minimapViewport.style.top = vy + 'px';
  minimapViewport.style.width = vw + 'px';
  minimapViewport.style.height = vh + 'px';
}

function onMinimapClick(e) {
  const rect = minimapEl.getBoundingClientRect();
  const px = (e.clientX - rect.left) / rect.width;
  const py = (e.clientY - rect.top) / rect.height;
  const targetWorldX = px * state.canvasW;
  const targetWorldY = py * state.canvasH;
  const targetTx = -(targetWorldX - state.canvasW / 2) * state.scale;
  const targetTy = -(targetWorldY - state.canvasH / 2) * state.scale;
  if (window.gsap) {
    gsap.to(state, {
      tx: targetTx, ty: targetTy,
      duration: 0.7,
      ease: 'power3.out',
      onUpdate: setTransform,
    });
  } else {
    state.tx = targetTx;
    state.ty = targetTy;
    setTransform();
  }
}

// =============== CUSTOM CURSOR ===============
function updateCursor(cx, cy) {
  if (!cursor) return;
  cursor.style.transform = `translate(${cx}px, ${cy}px)`;
  // Convert screen coord → world coord
  const rect = stage.getBoundingClientRect();
  const sx = cx - rect.left - rect.width / 2;
  const sy = cy - rect.top - rect.height / 2;
  const worldX = Math.round((sx - state.tx) / state.scale);
  const worldY = Math.round((sy - state.ty) / state.scale);
  if (cursorCoords) cursorCoords.textContent = `x: ${worldX}  y: ${worldY}`;
}

// =============== BOOT ===============
function init() {
  measureStage();
  buildNodes();
  fitAll();

  window.addEventListener('resize', () => {
    measureStage();
    updateMinimap();
  });

  stage.addEventListener('wheel', onWheel, { passive: false });
  stage.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('keydown', onKey);
  window.addEventListener('mousemove', (e) => updateCursor(e.clientX, e.clientY));

  document.querySelector('.zoom-in').addEventListener('click', () => zoomBy(1.25));
  document.querySelector('.zoom-out').addEventListener('click', () => zoomBy(0.8));
  document.querySelector('.zoom-fit').addEventListener('click', fitAll);

  minimapEl.addEventListener('click', onMinimapClick);

  // Hide native cursor
  document.body.style.cursor = 'none';

  // Touch support — basic pinch zoom
  let lastTouchDist = 0;
  stage.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      lastTouchDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    }
  });
  stage.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const factor = d / lastTouchDist;
      zoomBy(factor);
      lastTouchDist = d;
    }
  }, { passive: false });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
