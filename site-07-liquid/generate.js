#!/usr/bin/env node
/**
 * NOIR & CO. — Site 07 Liquid — client page generator.
 * Reads ../_shared/clients.json, emits clients/<slug>.html for all 32 clients.
 */

const fs = require('fs');
const path = require('path');

const DATA = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', '_shared', 'clients.json'), 'utf8')
);
const OUT_DIR = path.join(__dirname, 'clients');
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

const clients = DATA.clients;

// ---------------------------------------------------------------------
// mock work artifacts per client (8–12)
// ---------------------------------------------------------------------
function workFor(client) {
  const base = [
    { kind: 'Site',        ttl: 'Brand surface',       n: 'W-01' },
    { kind: 'Campaign',    ttl: 'Launch film',         n: 'W-02' },
    { kind: 'Identity',    ttl: 'Mark &amp; system',   n: 'W-03' },
    { kind: 'Platform',    ttl: 'Custom CMS',          n: 'W-04' },
    { kind: 'Editorial',   ttl: 'Long-form piece',     n: 'W-05' },
    { kind: 'Social',      ttl: 'Season one',          n: 'W-06' },
    { kind: 'Automation',  ttl: 'AI triage',           n: 'W-07' },
    { kind: 'Performance', ttl: 'Acquisition engine',  n: 'W-08' },
    { kind: 'Motion',      ttl: 'Title sequence',      n: 'W-09' },
    { kind: 'Interface',   ttl: 'Dashboard UX',        n: 'W-10' },
  ];

  // service-led additions
  const services = (client.services || []).map(s => s.toLowerCase());
  if (services.some(s => s.includes('ai'))) {
    base.push({ kind: 'AI',    ttl: 'Agent layer', n: 'W-11' });
  }
  if (services.some(s => s.includes('social'))) {
    base.push({ kind: 'Content', ttl: 'Creator pipeline', n: 'W-12' });
  } else {
    base.push({ kind: 'Research', ttl: 'Audience study', n: 'W-11' });
  }
  return base.slice(0, 12);
}

// ---------------------------------------------------------------------
// client page template
// ---------------------------------------------------------------------
function render(client, idx) {
  const prev = clients[(idx - 1 + clients.length) % clients.length];
  const next = clients[(idx + 1) % clients.length];
  const work = workFor(client);

  // two metrics rows: growth, reach, engagement
  const m = client.metrics || { growth: '+0%', reach: '0', engagement: '+0%' };

  // hero meta lines
  const services = (client.services || []).join(' · ');

  const workHtml = work.map((w, i) => `
        <div class="work-item">
          <svg class="droplet-wrap" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet">
            <defs>
              <filter id="wiNoise-${i}">
                <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="2" seed="${i + 1}"/>
                <feColorMatrix values="0 0 0 0 0.83  0 0 0 0 0.68  0 0 0 0 0.22  0 0 0 0.15 0"/>
                <feComposite in2="SourceGraphic" operator="in"/>
              </filter>
            </defs>
            <path class="work-blob" fill="url(#goldRadLight)"/>
            <g class="work-sheen-g" style="mix-blend-mode: screen;">
              <ellipse cx="150" cy="135" rx="45" ry="22" fill="#fff7d8" opacity="0.5" transform="rotate(-28 150 135)"/>
              <ellipse cx="175" cy="120" rx="14" ry="7" fill="#fff7d8" opacity="0.85" transform="rotate(-28 175 120)"/>
            </g>
          </svg>
          <div class="inside">
            <div class="num">${w.n} &middot; ARTIFACT</div>
            <div class="kind">${w.kind}</div>
            <div class="ttl">${w.ttl}</div>
          </div>
        </div>`).join('');

  const svcPills = (client.services || []).map(s => `<span class="service-pill">${s}</span>`).join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${client.name} — NOIR &amp; CO. · Liquid</title>
  <meta name="description" content="${client.name} — ${client.industry}. ${client.tagline}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../styles.css">
  <style>
    /* per-client tint on the hero halo */
    .client-tint { --tint: ${client.color}; }
    .hero-title em, .testimonial-mark { color: ${client.color}; }
  </style>
</head>
<body class="client-page client-tint">
  <div class="client-body">

    <a class="return-drip" href="../index.html" aria-label="Return to pool">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <path class="ret-blob" fill="url(#goldRadLight)"/>
        <circle cx="40" cy="38" r="6" fill="#fff7d8" opacity="0.7" style="mix-blend-mode:screen"/>
      </svg>
      <span class="return-drip-label">
        Back to
        <em>the pool</em>
      </span>
    </a>

    <div class="top-right-meta">
      NOIR &amp; CO. / CLIENT ${client.id} / 32<br>
      <strong>${client.year}</strong>
    </div>

    <!-- =============== HERO =============== -->
    <section class="hero">
      <div class="hero-blob" aria-hidden="true">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900" preserveAspectRatio="xMidYMid meet">
          <defs>
            <filter id="heroDisplace">
              <feTurbulence type="fractalNoise" baseFrequency="0.004 0.007" numOctaves="2" seed="5" result="n">
                <animate attributeName="baseFrequency" dur="18s" values="0.004 0.007; 0.007 0.004; 0.004 0.007" repeatCount="indefinite"/>
              </feTurbulence>
              <feDisplacementMap in="SourceGraphic" in2="n" scale="18"/>
            </filter>
            <radialGradient id="heroTint" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stop-color="#F4D35E"/>
              <stop offset="40%" stop-color="#D4AF37"/>
              <stop offset="75%" stop-color="${client.color}" stop-opacity="0.55"/>
              <stop offset="100%" stop-color="#3a2c0c"/>
            </radialGradient>
            <radialGradient id="heroGlow" cx="45%" cy="40%" r="75%">
              <stop offset="0%" stop-color="#F4D35E" stop-opacity="0.5"/>
              <stop offset="55%" stop-color="${client.color}" stop-opacity="0.12"/>
              <stop offset="100%" stop-color="#3a2c0c" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <g filter="url(#heroDisplace)">
            <path class="hb-glow" fill="url(#heroGlow)" opacity="0.7"/>
            <path class="hb-shadow" fill="url(#heroTint)" opacity="0.28" transform="translate(28 34)"/>
            <path class="hb" fill="url(#heroTint)"/>
          </g>
          <g style="mix-blend-mode: screen;">
            <ellipse cx="380" cy="340" rx="82" ry="34" fill="#fff7d8" opacity="0.45" transform="rotate(-25 380 340)"/>
            <ellipse cx="420" cy="315" rx="26" ry="10" fill="#fff7d8" opacity="0.85" transform="rotate(-25 420 315)"/>
          </g>
        </svg>
      </div>

      <div class="hero-index">CLIENT ${client.id} / 32 &middot; ${client.region.toUpperCase()}</div>

      <div class="hero-content">
        <h1 class="hero-title">${client.name.split(' ').map((w, i, a) =>
          i === a.length - 1 ? `<em>${w}</em>` : w
        ).join(' ')}</h1>
        <div class="hero-meta">
          <span class="lbl">Industry</span>
          <span class="val">${client.industry}</span>
          <span class="lbl">Location</span>
          <span class="val">${client.location}</span>
          <span class="lbl">Year</span>
          <span class="val">${client.year}</span>
          <span class="lbl">Region</span>
          <span class="val">${client.region}</span>
        </div>
      </div>

      <div class="hero-tagline">&mdash; ${client.tagline}</div>
    </section>

    <!-- =============== FLOW =============== -->
    <div class="flow-divider" aria-hidden="true">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 160" preserveAspectRatio="none">
        <defs>
          <filter id="fd1-${client.id}">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2"/>
          </filter>
        </defs>
        <g filter="url(#fd1-${client.id})">
          <path class="fd-blob" fill="url(#goldRadLight)"/>
        </g>
      </svg>
    </div>

    <!-- =============== OVERVIEW =============== -->
    <section class="overview">
      <div>
        <div class="overview-lbl">The Brief</div>
        <h2 class="overview-heading">A <em>${client.industry.toLowerCase()}</em> brand that refused to look like one.</h2>
      </div>
      <div class="overview-body">
        <p>${client.description}</p>
        <p style="font-size: 16px; line-height: 1.7; opacity: 0.82;">The engagement spanned strategy, surface, and system &mdash; translating a category-defining posture into an end-to-end presence that compounds over time. Work shipped across ${client.year}, with iteration cycles tuned to the cadence of the house.</p>
        <div class="overview-services">${svcPills}</div>
      </div>
    </section>

    <!-- =============== FLOW =============== -->
    <div class="flow-divider" aria-hidden="true">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 160" preserveAspectRatio="none">
        <path class="fd-blob" fill="url(#goldRadLight)"/>
      </svg>
    </div>

    <!-- =============== WORK =============== -->
    <section class="work-section">
      <div class="work-head">
        <div class="lbl">The Work &middot; ${work.length} Artifacts</div>
        <h2>Held in <em>droplets.</em></h2>
      </div>
      <div class="work-grid">
        ${workHtml}
      </div>
    </section>

    <!-- =============== FLOW =============== -->
    <div class="flow-divider" aria-hidden="true">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 160" preserveAspectRatio="none">
        <path class="fd-blob" fill="url(#goldRadLight)"/>
      </svg>
    </div>

    <!-- =============== METRICS =============== -->
    <section class="metrics-section">
      <div class="metrics-head">
        <div class="lbl">Metrics &middot; In motion</div>
        <h2>Numbers that behaved like <em>mercury.</em></h2>
      </div>
      <div class="metrics-row">
        <div class="metric">
          <div class="metric-lbl">Growth</div>
          <div class="metric-val">${m.growth}</div>
          <div class="metric-sub">Year-over-year lift</div>
        </div>
        <div class="metric">
          <div class="metric-lbl">Reach</div>
          <div class="metric-val">${m.reach}</div>
          <div class="metric-sub">Audience touched</div>
        </div>
        <div class="metric">
          <div class="metric-lbl">Engagement</div>
          <div class="metric-val">${m.engagement}</div>
          <div class="metric-sub">Interaction delta</div>
        </div>
      </div>
    </section>

    <!-- =============== FLOW =============== -->
    <div class="flow-divider" aria-hidden="true">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 160" preserveAspectRatio="none">
        <path class="fd-blob" fill="url(#goldRadLight)"/>
      </svg>
    </div>

    <!-- =============== TESTIMONIAL =============== -->
    <section class="testimonial-section">
      <div class="testimonial-blob">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1050 720" preserveAspectRatio="xMidYMid meet">
          <defs>
            <filter id="tsDisplace">
              <feTurbulence type="fractalNoise" baseFrequency="0.006 0.004" numOctaves="2" seed="2" result="n">
                <animate attributeName="baseFrequency" dur="16s" values="0.006 0.004; 0.004 0.007; 0.006 0.004" repeatCount="indefinite"/>
              </feTurbulence>
              <feDisplacementMap in="SourceGraphic" in2="n" scale="14"/>
            </filter>
          </defs>
          <g filter="url(#tsDisplace)">
            <path class="ts-glow" fill="url(#goldRad)" opacity="0.35"/>
            <path class="ts-blob" fill="url(#goldGrad)"/>
          </g>
          <g style="mix-blend-mode: screen;">
            <ellipse cx="340" cy="220" rx="120" ry="40" fill="#fff7d8" opacity="0.4" transform="rotate(-15 340 220)"/>
            <ellipse cx="400" cy="190" rx="36" ry="14" fill="#fff7d8" opacity="0.85" transform="rotate(-15 400 190)"/>
          </g>
        </svg>
      </div>
      <div class="testimonial-content">
        <div class="testimonial-lbl">Testimonial</div>
        <span class="testimonial-mark">&ldquo;</span>
        <div class="testimonial-quote">${client.testimonial}</div>
        <div class="testimonial-author">&mdash; ${client.testimonialAuthor}</div>
      </div>
    </section>

    <!-- =============== NAV =============== -->
    <nav class="page-nav">
      <div class="nav-droplet prev" data-href="${prev.slug}.html">
        <div class="blob-wrap">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet">
            <path class="nav-blob" fill="url(#goldRadLight)"/>
            <circle cx="76" cy="78" r="7" fill="#fff7d8" opacity="0.8" style="mix-blend-mode:screen"/>
          </svg>
        </div>
        <div class="nav-info">
          &larr; Previous &middot; ${prev.id}
          <em>${prev.name}</em>
        </div>
      </div>

      <div class="page-nav-mid">
        Client ${client.id} of 32
        <strong>${client.name}</strong>
      </div>

      <div class="nav-droplet next" data-href="${next.slug}.html">
        <div class="blob-wrap">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet">
            <path class="nav-blob" fill="url(#goldRadLight)"/>
            <circle cx="76" cy="78" r="7" fill="#fff7d8" opacity="0.8" style="mix-blend-mode:screen"/>
          </svg>
        </div>
        <div class="nav-info">
          Next &middot; ${next.id} &rarr;
          <em>${next.name}</em>
        </div>
      </div>
    </nav>

    <footer class="liquid-foot">
      NOIR &amp; CO. <span>·</span> BANGALORE <span>·</span> LIQUID EDITION <span>·</span> MMXXV
    </footer>

  </div>

  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="../liquid.js"></script>
</body>
</html>
`;
}

// ---------------------------------------------------------------------
// Emit
// ---------------------------------------------------------------------
let count = 0;
clients.forEach((client, idx) => {
  const html = render(client, idx);
  const file = path.join(OUT_DIR, `${client.slug}.html`);
  fs.writeFileSync(file, html, 'utf8');
  count++;
  console.log(`  ${client.id}  wrote  ${client.slug}.html`);
});

console.log(`\n  Generated ${count} client pages into ${OUT_DIR}`);
