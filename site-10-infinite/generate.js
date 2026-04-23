#!/usr/bin/env node
/**
 * NOIR & CO. — Site 10 INFINITE
 * Generator: emits index.html (with injected data) + 32 client pages.
 */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const CLIENTS_JSON = path.join(ROOT, '..', '_shared', 'clients.json');
const OUT_INDEX = path.join(ROOT, 'index.html');
const OUT_DIR = path.join(ROOT, 'clients');

const data = JSON.parse(fs.readFileSync(CLIENTS_JSON, 'utf8'));
const clients = data.clients;

// Curated canvas positions — match app.js
const POSITIONS = {
  '01': { x: 900, y: 700 }, '02': { x: 1300, y: 1100 }, '03': { x: 650, y: 1450 }, '04': { x: 1700, y: 600 },
  '05': { x: 2800, y: 900 }, '06': { x: 3200, y: 1300 }, '07': { x: 2600, y: 1600 }, '08': { x: 3500, y: 1700 },
  '09': { x: 3900, y: 1000 }, '10': { x: 4100, y: 1500 }, '11': { x: 3600, y: 2100 }, '12': { x: 4300, y: 1900 },
  '13': { x: 4500, y: 2400 },
  '14': { x: 5600, y: 800 }, '15': { x: 5800, y: 1400 }, '16': { x: 5400, y: 1900 }, '17': { x: 5900, y: 2300 },
  '18': { x: 1400, y: 2400 }, '19': { x: 900, y: 2800 }, '20': { x: 1800, y: 2800 }, '21': { x: 2300, y: 2500 },
  '22': { x: 2200, y: 3100 }, '23': { x: 1400, y: 3200 }, '24': { x: 700, y: 3400 }, '25': { x: 2800, y: 3300 },
  '26': { x: 3300, y: 2900 }, '27': { x: 3800, y: 3200 }, '28': { x: 4400, y: 3000 }, '29': { x: 4700, y: 3500 },
  '30': { x: 5200, y: 3100 }, '31': { x: 5500, y: 3700 }, '32': { x: 4100, y: 3800 },
};

// ========== INDEX.HTML — inject data ==========
const indexTpl = fs.readFileSync(OUT_INDEX, 'utf8');
const injected = indexTpl.replace(
  /window\.CLIENTS = \/\*CLIENTS_JSON\*\/\[\];/,
  `window.CLIENTS = ${JSON.stringify(clients)};`
).replace(
  /window\.CLIENTS = .*;/,
  `window.CLIENTS = ${JSON.stringify(clients)};`
);
fs.writeFileSync(OUT_INDEX, injected);
console.log('[ok] index.html data injected');

// ========== Neighbors by distance ==========
function nearest(client, n = 4) {
  const p = POSITIONS[client.id];
  return clients
    .filter(c => c.id !== client.id)
    .map(c => ({ c, d: Math.hypot(POSITIONS[c.id].x - p.x, POSITIONS[c.id].y - p.y) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map(x => x.c);
}

function prevNext(client) {
  const i = clients.findIndex(c => c.id === client.id);
  const prev = clients[(i - 1 + clients.length) % clients.length];
  const next = clients[(i + 1) % clients.length];
  return { prev, next };
}

// ========== Artifact types ==========
const ARTIFACT_LAYOUTS = [
  // x, y, type, label
  { x: 60, y: 120, type: 'website', label: '01 · WEBSITE' },
  { x: 520, y: 80, type: 'social', label: '02 · SOCIAL' },
  { x: 800, y: 360, type: 'dashboard', label: '03 · DASHBOARD' },
  { x: 1220, y: 100, type: 'mobile', label: '04 · MOBILE' },
  { x: 1440, y: 400, type: 'ad', label: '05 · AD CAMPAIGN' },
  { x: 1800, y: 140, type: 'brand', label: '06 · BRAND' },
  { x: 2120, y: 400, type: 'email', label: '07 · EMAIL' },
  { x: 60, y: 440, type: 'analytics', label: '08 · ANALYTICS' },
  { x: 2460, y: 80, type: 'strategy', label: '09 · STRATEGY' },
  { x: 2460, y: 400, type: 'video', label: '10 · VIDEO' },
  { x: 780, y: 80, type: 'tile', label: '11 · OOH', n: '01' },
  { x: 1040, y: 80, type: 'tile', label: '12 · PRINT', n: '02' },
];

function buildArtifact(a, color) {
  const style = `left: ${a.x}px; top: ${a.y}px;`;
  switch (a.type) {
    case 'website':
      return `<div class="artifact art-website" style="${style}">
        <div class="artifact-label"><b>${a.label}</b></div>
        <div class="bar"><span></span><span></span><span></span></div>
        <div class="body">
          <h3>Crafted for reach.</h3>
          <div class="row"><div style="width:60%"></div><div style="width:30%"></div></div>
          <div class="row"><div style="width:40%"></div><div style="width:50%"></div></div>
          <div class="row"><div style="width:70%"></div><div style="width:20%"></div></div>
          <div class="row"><div style="width:35%"></div><div style="width:45%"></div></div>
        </div>
      </div>`;
    case 'social':
      return `<div class="artifact art-social" style="${style}">
        <div class="artifact-label"><b>${a.label}</b></div>
        <div class="avatar"><div class="img"></div><div class="name">@noirco</div></div>
        <div class="img-area"></div>
        <div class="cap" style="width:80%"></div>
        <div class="cap" style="width:60%"></div>
        <div class="cap" style="width:70%"></div>
      </div>`;
    case 'dashboard':
      return `<div class="artifact art-dashboard" style="${style}">
        <div class="artifact-label"><b>${a.label}</b></div>
        <h4>CAMPAIGN PERFORMANCE</h4>
        <div class="stats">
          <div class="stat"><div class="n">24.8K</div><div class="l">IMP</div></div>
          <div class="stat"><div class="n">3.2%</div><div class="l">CTR</div></div>
          <div class="stat"><div class="n">$1.4</div><div class="l">CPC</div></div>
        </div>
        <div class="chart">
          <svg viewBox="0 0 320 100" preserveAspectRatio="none">
            <polyline points="0,80 40,60 80,70 120,40 160,50 200,30 240,45 280,20 320,25"
              fill="none" stroke="currentColor" stroke-width="1.5" style="color:${color}" />
            <polyline points="0,80 40,60 80,70 120,40 160,50 200,30 240,45 280,20 320,25 320,100 0,100"
              fill="${color}" fill-opacity="0.15" stroke="none" />
          </svg>
        </div>
      </div>`;
    case 'mobile':
      return `<div class="artifact art-mobile" style="${style}">
        <div class="artifact-label"><b>${a.label}</b></div>
        <div class="notch"></div>
        <div class="hero-img"></div>
        <div class="line" style="width:90%"></div>
        <div class="line" style="width:70%"></div>
        <div class="line" style="width:80%"></div>
        <div class="line" style="width:50%"></div>
        <div class="line" style="width:60%"></div>
      </div>`;
    case 'ad':
      return `<div class="artifact art-ad" style="${style}">
        <div class="artifact-label"><b>${a.label}</b></div>
        <div class="content">
          <h3>The quiet<br/>is the message.</h3>
          <div class="cta">LEARN MORE →</div>
        </div>
      </div>`;
    case 'brand':
      return `<div class="artifact art-brand" style="${style}">
        <div class="artifact-label"><b>${a.label}</b></div>
        <div class="mark">N</div>
        <div class="tag">IDENTITY SYSTEM</div>
      </div>`;
    case 'email':
      return `<div class="artifact art-email" style="${style}">
        <div class="artifact-label"><b>${a.label}</b></div>
        <div class="from">FROM — THE STUDIO</div>
        <h3>A season, in review.</h3>
        <div class="line" style="width:100%"></div>
        <div class="line" style="width:90%"></div>
        <div class="line" style="width:95%"></div>
        <div class="line" style="width:70%"></div>
        <div class="btn">READ NOW</div>
      </div>`;
    case 'analytics':
      return `<div class="artifact art-analytics" style="${style}">
        <div class="artifact-label"><b>${a.label}</b></div>
        <h4>MONTHLY REACH</h4>
        <div class="num">+287%</div>
        <div class="sub">YEAR OVER YEAR</div>
        <div class="bars">
          <div style="height:30%"></div>
          <div style="height:55%"></div>
          <div style="height:45%"></div>
          <div style="height:70%"></div>
          <div style="height:60%"></div>
          <div style="height:85%"></div>
          <div style="height:100%"></div>
        </div>
      </div>`;
    case 'strategy':
      return `<div class="artifact art-strategy" style="${style}">
        <div class="artifact-label"><b>${a.label}</b></div>
        <h4>ROLLOUT PHASES</h4>
        <div class="phase"><div class="n">01</div><div class="t">Foundation & Research</div></div>
        <div class="phase"><div class="n">02</div><div class="t">Positioning & Voice</div></div>
        <div class="phase"><div class="n">03</div><div class="t">Brand System</div></div>
        <div class="phase"><div class="n">04</div><div class="t">Digital Surface</div></div>
        <div class="phase"><div class="n">05</div><div class="t">Ongoing Content</div></div>
      </div>`;
    case 'video':
      return `<div class="artifact art-video" style="${style}">
        <div class="artifact-label"><b>${a.label}</b></div>
        <div class="play"></div>
        <div class="meta">01:24 · 4K</div>
      </div>`;
    case 'tile':
      return `<div class="artifact art-tile" style="${style}" data-n="${a.n}">
        <div class="artifact-label"><b>${a.label}</b></div>
      </div>`;
  }
  return '';
}

// ========== Constellation SVG ==========
function constellationSvg(client) {
  const neighbors = nearest(client, 6);
  const all = [client, ...neighbors];
  const cx = 700, cy = 30;
  const width = 1400, height = 60;
  // Plot nodes linearly with current node centered
  const positions = all.map((c, i) => {
    if (c.id === client.id) {
      return { x: cx, y: cy, c };
    }
    const idx = i > 0 ? i - 1 : i;
    const offset = (idx % 2 === 0 ? 1 : -1) * (Math.floor(idx / 2) + 1) * 140;
    return { x: cx + offset, y: cy + (idx % 3 === 0 ? -8 : 8), c };
  });

  let lines = '';
  const cp = positions.find(p => p.c.id === client.id);
  positions.forEach(p => {
    if (p.c.id === client.id) return;
    lines += `<line x1="${cp.x}" y1="${cp.y}" x2="${p.x}" y2="${p.y}" stroke="#D4AF37" stroke-opacity="0.2" stroke-width="0.75" />`;
  });

  let nodes = '';
  positions.forEach(p => {
    const isCur = p.c.id === client.id;
    const href = isCur ? '#' : `${p.c.slug}.html`;
    nodes += `<a class="const-node ${isCur ? 'current' : ''}" href="${href}">
      <circle cx="${p.x}" cy="${p.y}" r="${isCur ? 7 : 5}" fill="${isCur ? '#D4AF37' : p.c.color}" opacity="${isCur ? 1 : 0.85}" />
      <text x="${p.x}" y="${p.y + 22}" text-anchor="middle">${p.c.id}</text>
    </a>`;
  });

  return `<svg viewBox="0 0 ${width} ${height + 30}" preserveAspectRatio="xMidYMid meet">
    ${lines}
    ${nodes}
  </svg>`;
}

// ========== Client page template ==========
function clientPage(client) {
  const { prev, next } = prevNext(client);
  const pos = POSITIONS[client.id];
  const neighbors = nearest(client, 2);
  const color = client.color;
  const services = (client.services || []).map(s => `<span class="service-tag">${s}</span>`).join('');

  const artifacts = ARTIFACT_LAYOUTS.map(a => buildArtifact(a, color)).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${client.name} — NOIR & CO.</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@300;400;500&family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../styles.css" />
<style>:root{--accent:${color};}</style>
</head>
<body class="client-page">

<!-- Return link -->
<a href="../index.html" class="return-link">
  <span class="arrow">←</span>
  <span>RETURN TO CANVAS</span>
</a>

<!-- Constellation -->
<section class="constellation">
  <div class="constellation-label">CONSTELLATION — NEIGHBORHOOD OF <b>${client.name.toUpperCase()}</b></div>
  ${constellationSvg(client)}
</section>

<!-- Hero -->
<section class="hero">
  <div class="hero-node">
    <div class="hero-head">
      <span>CLIENT · NOIR &amp; CO. × ${client.id}</span>
      <span class="coords">x: ${pos.x}  y: ${pos.y}</span>
    </div>
    <div class="hero-id">№ ${client.id} · ${client.year}</div>
    <h1 class="hero-name">${client.name}</h1>
    <div class="hero-tagline">${client.tagline}</div>
    <div class="hero-meta">
      <div class="hero-meta-item">
        <div class="label">Location</div>
        <div class="value">${client.location}</div>
      </div>
      <div class="hero-meta-item">
        <div class="label">Industry</div>
        <div class="value">${client.industry}</div>
      </div>
      <div class="hero-meta-item">
        <div class="label">Region</div>
        <div class="value">${client.region}</div>
      </div>
      <div class="hero-meta-item accent">
        <div class="label">Year</div>
        <div class="value">${client.year}</div>
      </div>
    </div>
  </div>
</section>

<!-- Description -->
<section class="description">
  <div class="quote-mark">"</div>
  <p>${client.description}</p>
</section>

<!-- Services -->
<section class="services-strip">
  ${services}
</section>

<!-- Work mini-canvas -->
<section class="work-canvas-wrap">
  <div class="work-canvas-label">WORK CANVAS — <b>DRAG TO PAN</b></div>
  <div class="work-canvas-hint">10 ARTIFACTS · SPATIAL LAYOUT</div>
  <div class="work-canvas">
    <div class="work-canvas-bg"></div>
    ${artifacts}
  </div>
</section>

<!-- Metrics -->
<section class="metrics">
  <div class="metrics-title">SPATIAL METRICS — <b>PERFORMANCE NETWORK</b></div>
  <div class="metrics-network">
    <svg viewBox="0 0 1100 320" preserveAspectRatio="xMidYMid meet">
      <line x1="180" y1="160" x2="550" y2="80" stroke="${color}" stroke-opacity="0.5" stroke-width="1.25" stroke-dasharray="3 4" />
      <line x1="550" y1="80" x2="920" y2="160" stroke="${color}" stroke-opacity="0.5" stroke-width="1.25" stroke-dasharray="3 4" />
      <line x1="180" y1="160" x2="920" y2="160" stroke="${color}" stroke-opacity="0.3" stroke-width="1" stroke-dasharray="3 4" />
      <circle cx="180" cy="160" r="4" fill="${color}" />
      <circle cx="550" cy="80" r="4" fill="${color}" />
      <circle cx="920" cy="160" r="4" fill="${color}" />
    </svg>
    <div class="metric-node" style="left: 16%; top: 50%;">
      <div class="label">GROWTH</div>
      <div class="value">${client.metrics.growth}</div>
    </div>
    <div class="metric-node" style="left: 50%; top: 25%;">
      <div class="label">REACH</div>
      <div class="value">${client.metrics.reach}</div>
    </div>
    <div class="metric-node" style="left: 84%; top: 50%;">
      <div class="label">ENGAGEMENT</div>
      <div class="value">${client.metrics.engagement}</div>
    </div>
  </div>
</section>

<!-- Testimonial -->
<section class="testimonial">
  <div class="testimonial-mark">"</div>
  <q>${client.testimonial}</q>
  <cite>— <b>${client.testimonialAuthor}</b></cite>
</section>

<!-- Neighbor nav -->
<section class="neighbor-nav">
  <div class="neighbor-label">CONTINUE EXPLORING THE CANVAS</div>
  <div class="neighbors">
    <a href="${prev.slug}.html" class="neighbor-card" style="--accent:${prev.color}">
      <div class="direction">← PREVIOUS NODE</div>
      <div class="n-id">NO. ${prev.id}</div>
      <div class="n-name">${prev.name}</div>
      <div class="n-meta">${prev.location} · ${prev.industry}</div>
    </a>
    <a href="${neighbors[0].slug}.html" class="neighbor-card" style="--accent:${neighbors[0].color}">
      <div class="direction">NEAREST NEIGHBOR</div>
      <div class="n-id">NO. ${neighbors[0].id}</div>
      <div class="n-name">${neighbors[0].name}</div>
      <div class="n-meta">${neighbors[0].location} · ${neighbors[0].industry}</div>
    </a>
    <a href="${next.slug}.html" class="neighbor-card" style="--accent:${next.color}">
      <div class="direction">NEXT NODE →</div>
      <div class="n-id">NO. ${next.id}</div>
      <div class="n-name">${next.name}</div>
      <div class="n-meta">${next.location} · ${next.industry}</div>
    </a>
  </div>
</section>

<!-- Footer -->
<div class="footer">
  <b>NOIR &amp; CO.</b> · INFINITE MAP · 2026
</div>

<!-- GSAP + page JS for work-canvas pan -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script>
(function() {
  // Work-canvas horizontal drag
  const wc = document.querySelector('.work-canvas');
  if (!wc) return;
  let tx = 0, isDragging = false, lastX = 0;
  const wrap = wc.parentElement;
  const maxTx = 0;
  const minTx = -(wc.offsetWidth - wrap.clientWidth);

  function apply() {
    wc.style.transform = 'translate3d(' + tx + 'px, 0, 0)';
  }

  wc.addEventListener('pointerdown', e => {
    isDragging = true;
    lastX = e.clientX;
    wc.setPointerCapture(e.pointerId);
  });
  wc.addEventListener('pointermove', e => {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    tx = Math.max(minTx, Math.min(maxTx, tx + dx));
    lastX = e.clientX;
    apply();
  });
  wc.addEventListener('pointerup', () => isDragging = false);
  wc.addEventListener('pointerleave', () => isDragging = false);

  // Allow horizontal scroll via wheel (on x-axis)
  wrap.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      e.preventDefault();
      tx = Math.max(minTx, Math.min(maxTx, tx - e.deltaX));
      apply();
    }
  }, { passive: false });

  // Return link zoom-out animation
  const ret = document.querySelector('.return-link');
  if (ret) {
    ret.addEventListener('click', (e) => {
      e.preventDefault();
      if (window.gsap) {
        gsap.to(document.body, {
          scale: 0.4,
          opacity: 0.2,
          duration: 0.6,
          ease: 'power3.in',
          onComplete: () => { window.location.href = ret.getAttribute('href'); }
        });
      } else {
        window.location.href = ret.getAttribute('href');
      }
    });
  }
})();
</script>
</body>
</html>
`;
}

// ========== Write pages ==========
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
clients.forEach(client => {
  const out = path.join(OUT_DIR, `${client.slug}.html`);
  fs.writeFileSync(out, clientPage(client));
  console.log('[ok] wrote', client.slug + '.html');
});

console.log(`\nGenerated ${clients.length} client pages + index.html in ${ROOT}`);
