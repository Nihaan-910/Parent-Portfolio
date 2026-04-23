#!/usr/bin/env node
/* CASCADE — generator: emits 32 client HTML files. */

const fs = require('fs');
const path = require('path');

const clientsJson = JSON.parse(fs.readFileSync(
  path.join(__dirname, '..', '_shared', 'clients.json'), 'utf-8'
));
const clients = clientsJson.clients;

const hexToRgb = (hex) => {
  const h = hex.replace('#','');
  const v = parseInt(h.length === 3 ? h.split('').map(c=>c+c).join('') : h, 16);
  return { r:(v>>16)&255, g:(v>>8)&255, b:v&255 };
};
const hexRgba = (hex, a) => {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};

const DELIVERABLE_TEMPLATES = [
  { cls: 'deliv-site', label: 'WEB', title: 'Brand site & platform', inner: `
    <div class="site-frame">
      <div class="site-bar"><span class="site-dot"></span><span class="site-dot"></span><span class="site-dot"></span></div>
      <div class="site-row w70"></div>
      <div class="site-row w50"></div>
      <div class="site-row w90"></div>
      <div class="site-hero"></div>
    </div>
  `},
  { cls: 'deliv-post', label: 'SOCIAL', title: 'Feed campaign', inner: `
    <div class="post-image"></div>
    <div class="post-text">A story, one frame a week.</div>
  `},
  { cls: 'deliv-dash', label: 'DASHBOARD', title: 'Ops console', inner: `
    <div class="chart">
      <div class="bar" style="height:42%"></div>
      <div class="bar" style="height:58%"></div>
      <div class="bar" style="height:48%"></div>
      <div class="bar" style="height:72%"></div>
      <div class="bar" style="height:64%"></div>
      <div class="bar" style="height:86%"></div>
      <div class="bar" style="height:78%"></div>
      <div class="bar" style="height:92%"></div>
      <div class="bar" style="height:70%"></div>
    </div>
  `},
  { cls: 'deliv-ad', label: 'CAMPAIGN', title: 'Flagship ad film', inner: `
    <div class="ad-bg"></div>
    <div class="ad-mark">N&amp;C</div>
    <div class="ad-tag">Slower, <em>finer</em>.</div>
  `},
  { cls: 'deliv-photo', label: 'EDITORIAL', title: 'Art direction', inner: `
    <div class="photo-frame"></div>
  `},
  { cls: 'deliv-logo', label: 'IDENTITY', title: 'Monogram & marks', inner: `
    <div class="logo-mark">N&amp;C</div>
    <div class="logo-sub">MARK REFRESH · 2025</div>
  `},
  { cls: 'deliv-packaging', label: 'PACKAGING', title: 'Product system', inner: `
    <div class="pkg-box"></div>
    <div class="pkg-label">No. 07</div>
  `},
  { cls: 'deliv-email', label: 'LIFECYCLE', title: 'Email & CRM', inner: `
    <div class="email-frame">
      <div class="email-head">Dear reader,</div>
      <div class="email-body w85"></div>
      <div class="email-body w70"></div>
      <div class="email-body w55"></div>
      <div class="email-body w85"></div>
      <div class="email-body w70"></div>
    </div>
  `},
  { cls: 'deliv-poster', label: 'OOH', title: 'Out-of-home series', inner: `
    <div class="poster-text">A quieter<br/>way to scale.</div>
  `},
  { cls: 'deliv-video', label: 'MOTION', title: 'Brand film', inner: `
    <div class="video-bg"></div>
    <div class="play"></div>
  `},
  { cls: 'deliv-campaign', label: 'CONTENT', title: 'Season drop grid', inner: `
    <div class="camp-grid">
      <div></div><div></div><div></div>
      <div></div><div></div><div></div>
    </div>
  `},
  { cls: 'deliv-app', label: 'PRODUCT', title: 'Mobile surface', inner: `
    <div class="app-frame">
      <div class="app-dot"></div>
      <div class="app-row"></div>
      <div class="app-row"></div>
      <div class="app-row"></div>
      <div class="app-row"></div>
      <div class="app-row"></div>
    </div>
  `}
];

const buildClientHTML = (client) => {
  const idx = clients.findIndex(c => c.slug === client.slug);
  const clientColor = client.color;
  const glowCss = hexRgba(clientColor, 0.25);

  // Pick 10-12 deliverables based on services/industry
  const deliverablesPool = DELIVERABLE_TEMPLATES.slice();
  // slight rotation so different clients get different subsets
  const start = (idx * 3) % deliverablesPool.length;
  const picks = [];
  for (let i = 0; i < 12; i++) {
    picks.push(deliverablesPool[(start + i) % deliverablesPool.length]);
  }

  const deliverablesHTML = picks.map((t, i) => {
    const title = i === 0 ? `${client.name} platform`
                : i === 1 ? `${client.name} launch`
                : t.title;
    return `
      <div class="deliverable ${t.cls} reveal" style="--client-color:${clientColor}; --client-glow:${glowCss}">
        <div class="deliverable-label">${t.label} · ${String(i+1).padStart(2,'0')}</div>
        ${t.inner}
        <div class="deliverable-title">${title}</div>
      </div>
    `;
  }).join('\n');

  const servicesList = client.services.map((s, i) => `
    <div class="service-row">
      <div class="service-num">${String(i+1).padStart(2,'0')}</div>
      <div class="service-name">${s}</div>
      <div class="service-tag">RENDERED · ${client.year}</div>
    </div>
  `).join('\n');

  // extra services to fill grid
  const agencyServices = [
    { name: 'Creative Direction', tag: 'ONGOING' },
    { name: 'Content Studio', tag: 'ONGOING' },
    { name: 'Performance Media', tag: 'ONGOING' },
    { name: 'Analytics & Growth', tag: 'RETAINED' }
  ];
  const extraRows = agencyServices.map((s, i) => `
    <div class="service-row">
      <div class="service-num">${String(client.services.length + i + 1).padStart(2,'0')}</div>
      <div class="service-name">${s.name}</div>
      <div class="service-tag">${s.tag} · ${client.year}</div>
    </div>
  `).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${client.name} — NOIR &amp; CO.</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;0,900;1,400&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="../assets/styles.css" />
<style>
  :root { --client-glow: ${glowCss}; --client-color: ${clientColor}; }
</style>
</head>
<body class="client" data-slug="${client.slug}" style="--client-glow:${glowCss}; --client-color:${clientColor}">

  <div class="client-bg" style="--client-glow:${glowCss}"></div>
  <div class="noise-layer"></div>
  <div class="vignette"></div>

  <nav class="client-nav">
    <a class="nav-link" href="../index.html">
      <span class="a">←</span> BACK TO DECK
    </a>
    <div class="nav-mid">NOIR <span class="amp">&amp;</span> CO.</div>
    <a class="nav-link" href="${next(idx).slug}.html">
      NEXT CLIENT <span class="a">→</span>
    </a>
  </nav>

  <!-- ============ HERO ============ -->
  <section class="client-hero">
    <div class="hero-left">
      <div class="hero-eyebrow">CLIENT N° ${client.id} / 32</div>
      <h1 class="hero-name">${client.name.split(' ').slice(0, -1).join(' ')} <em>${client.name.split(' ').slice(-1)[0]}</em></h1>
      <div class="hero-sub">${client.tagline}</div>
    </div>

    <div class="hero-card-wrap">
      <div class="hero-card">
        <div class="card-face front" style="--client-color:${clientColor}">
          <div class="card-color-wash" style="background:linear-gradient(135deg, ${hexRgba(clientColor, 0.6)}, ${hexRgba(clientColor, 0.1)})"></div>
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
                <div>N° ${client.id} / 32</div>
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
              <div style="margin-top:18px" class="back-name">${client.name}</div>
            </div>
            <div>
              <div class="back-tag">"${client.tagline}"</div>
              <div style="margin-top:22px" class="back-desc">${client.description}</div>
            </div>
            <div>
              <div class="back-services">
                ${client.services.map(s => `<span class="back-chip">${s.toUpperCase()}</span>`).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="hero-right">
      <div class="hero-meta">
        <div><strong>LOCATION</strong> · ${client.location.toUpperCase()}</div>
        <div><strong>INDUSTRY</strong> · ${client.industry.toUpperCase()}</div>
        <div><strong>REGION</strong> · ${client.region.toUpperCase()}</div>
        <div><strong>YEAR</strong> · ${client.year}</div>
      </div>
      <div class="hero-sub" style="max-width:240px;font-size:14px;">Click the card to flip. Scroll to open the dossier.</div>
    </div>

    <div class="scroll-hint">SCROLL TO OPEN</div>
  </section>

  <!-- ============ DOSSIER ============ -->
  <section class="dossier">

    <div class="reveal">
      <h2 class="section-title"><span class="n">01 — BRIEF</span>The Engagement</h2>
    </div>

    <div class="desc-grid">
      <div class="reveal">
        <div class="desc-label">CLIENT NOTE</div>
        <div style="margin-top:20px;font-family:var(--serif);font-style:italic;font-size:16px;color:var(--silver);line-height:1.6;">Engaged ${client.year}. Brief opened with a single question: how do we modernize without betraying ourselves. What follows is the answer.</div>
      </div>
      <div class="reveal reveal-delay-1">
        <p class="desc-para">${client.description}</p>
        <p class="desc-para">The engagement spanned ${client.services.length + 2} distinct workstreams, executed across ${client.region} with a small, senior team. The work is live, measured, and — on the metrics that matter — outperforming industry benchmarks by a meaningful margin.</p>
      </div>
    </div>

    <div class="reveal">
      <h2 class="section-title"><span class="n">02 — SERVICES</span>Rendered</h2>
    </div>

    <div class="services-list reveal">
      ${servicesList}
      ${extraRows}
    </div>

    <div class="reveal">
      <h2 class="section-title"><span class="n">03 — DELIVERABLES</span>The Work</h2>
    </div>

    <div class="deliverables">
      ${deliverablesHTML}
    </div>

    <div class="reveal">
      <h2 class="section-title"><span class="n">04 — RESULT</span>By the Numbers</h2>
    </div>

    <div class="metrics reveal">
      <div class="metric">
        <div class="m-val"><span>${client.metrics.growth}</span></div>
        <div class="m-label">YOY GROWTH</div>
      </div>
      <div class="metric">
        <div class="m-val"><span>${client.metrics.reach}</span></div>
        <div class="m-label">TOTAL REACH</div>
      </div>
      <div class="metric">
        <div class="m-val"><span>${client.metrics.engagement}</span></div>
        <div class="m-label">ENGAGEMENT LIFT</div>
      </div>
    </div>

    <div class="reveal">
      <h2 class="section-title"><span class="n">05 — VOICE</span>From the Client</h2>
    </div>

    <div class="testimonial-card reveal">
      <div class="ribbon"></div>
      <blockquote class="testi-quote">${client.testimonial}</blockquote>
      <div class="testi-author">— ${client.testimonialAuthor.toUpperCase()}</div>
    </div>

    <div class="reveal" style="text-align:center; padding: 60px 0;">
      <h2 class="section-title" style="display:inline-block; padding-left:0; text-align:center;">
        <span class="n">06 — NEXT</span>Keep Browsing
      </h2>
      <div style="display:flex; gap:18px; justify-content:center; margin-top:40px; flex-wrap: wrap;">
        <a class="nav-link" href="${prev(idx).slug}.html"><span class="a">←</span> ${prev(idx).name}</a>
        <a class="nav-link" href="../index.html">BACK TO THE DECK</a>
        <a class="nav-link" href="${next(idx).slug}.html">${next(idx).name} <span class="a">→</span></a>
      </div>
    </div>
  </section>

  <!-- ============ MINI DECK ============ -->
  <div class="mini-deck">
    <button class="mini-action" id="btn-prev" aria-label="Previous client">‹</button>
    <div class="mini-stack" title="Mini deck">
      <div class="mini-card"><div class="mini-num">${prev(idx).id}</div></div>
      <div class="mini-card"><div class="mini-num">${client.id}</div></div>
      <div class="mini-card"><div class="mini-num">${next(idx).id}</div></div>
    </div>
    <button class="mini-action" id="btn-random" aria-label="Random client">⌘</button>
    <button class="mini-action" id="btn-next" aria-label="Next client">›</button>
    <div class="mini-label" id="mini-label">${String(idx + 1).padStart(2,'0')} / 32</div>
  </div>

  <!-- ============ FOOTER ============ -->
  <footer class="foot" style="position:relative; padding: 40px 60px 24px; grid-column: 1 / -1;">
    <div class="foot-col">CASCADE · SITE 05 / 10</div>
    <div class="foot-col center">BANGALORE · IN</div>
    <div class="foot-col right">© NOIR &amp; CO. ${new Date().getFullYear()}</div>
  </footer>

  <svg class="svg-defs" aria-hidden="true">
    <defs>
      <filter id="paper-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>
        <feColorMatrix type="matrix" values="0 0 0 0 0.82   0 0 0 0 0.82   0 0 0 0 0.82   0 0 0 0.18 0"/>
      </filter>
    </defs>
  </svg>

  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdn.jsdelivr.net/gh/studio-freight/lenis@1.0.42/bundled/lenis.min.js"></script>
  <script src="../assets/clients.js"></script>
  <script>
    // Init Lenis for smooth scrolling on client pages
    if (window.Lenis) {
      const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smooth: true,
        smoothTouch: false
      });
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  </script>
  <script src="../assets/client.js"></script>
</body>
</html>
`;
};

// Helpers for prev/next
function next(idx) { return clients[(idx + 1) % clients.length]; }
function prev(idx) { return clients[(idx - 1 + clients.length) % clients.length]; }

// Write all 32 files
const outDir = path.join(__dirname, 'clients');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

let written = 0;
clients.forEach((client) => {
  const file = path.join(outDir, `${client.slug}.html`);
  fs.writeFileSync(file, buildClientHTML(client), 'utf-8');
  written++;
});

console.log(`Generated ${written} client pages into ${outDir}`);
