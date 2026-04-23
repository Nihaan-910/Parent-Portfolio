/* NOIR & CO. — Cosmos client page generator.
   Reads ../_shared/clients.json and emits 32 client HTML pages.
   Run with:  node generate.js
*/

const fs = require('fs');
const path = require('path');

const DATA = JSON.parse(fs.readFileSync(
  path.join(__dirname, '..', '_shared', 'clients.json'), 'utf8'
));
const CLIENTS = DATA.clients;
const OUT_DIR = path.join(__dirname, 'clients');

if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

function escape(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function italicize(title) {
  // make the last word italic + gold (via <em>)
  const words = title.split(' ');
  if (words.length < 2) return escape(title);
  const last = words.pop();
  return `${escape(words.join(' '))} <em>${escape(last)}</em>`;
}

/* artifact kinds cycled across the grid */
const ARTIFACT_KINDS = [
  { kind: 'website',   label: 'WEBSITE',        span: 'ar-sp-7' },
  { kind: 'social',    label: 'SOCIAL',         span: 'ar-sp-5' },
  { kind: 'dashboard', label: 'DASHBOARD',      span: 'ar-sp-5' },
  { kind: 'mobile',    label: 'MOBILE APP',     span: 'ar-sp-3' },
  { kind: 'ad',        label: 'CAMPAIGN',       span: 'ar-sp-4' },
  { kind: 'brand',     label: 'BRAND',          span: 'ar-sp-4' },
  { kind: 'landing',   label: 'LANDING',        span: 'ar-sp-4' },
  { kind: 'campaign',  label: 'CAMPAIGN',       span: 'ar-sp-4' },
  { kind: 'ai',        label: 'AI AUTOMATION',  span: 'ar-sp-4' },
  { kind: 'website',   label: 'MICROSITE',      span: 'ar-sp-6' },
  { kind: 'social',    label: 'REELS',          span: 'ar-sp-6' },
  { kind: 'dashboard', label: 'ANALYTICS',      span: 'ar-sp-6' }
];

function artifactHTML(client, a, idx) {
  const c = client.color;
  const n = String(idx + 1).padStart(2, '0');

  const common = (inner) => `
    <article class="artifact ${a.span}" style="--client-color:${c};">
      <div class="artifact__label">${a.label}</div>
      <div class="artifact__num">A.${n}</div>
      <div class="artifact__body">
        ${inner}
      </div>
    </article>
  `;

  switch (a.kind) {
    case 'website':
      return common(`
        <div class="mock-website">
          <div class="mock-website__browser">
            <div class="mock-website__bar">
              <span class="mock-website__dot"></span>
              <span class="mock-website__dot"></span>
              <span class="mock-website__dot"></span>
              <span class="mock-website__url"></span>
            </div>
            <div class="mock-website__canvas">
              <div class="mock-website__hero"></div>
              <div class="mock-website__tile"></div>
              <div class="mock-website__tile"></div>
              <div class="mock-website__tile"></div>
              <div class="mock-website__tile"></div>
              <div class="mock-website__tile"></div>
              <div class="mock-website__tile"></div>
            </div>
          </div>
        </div>
      `);
    case 'social':
      return common(`
        <div class="mock-social">
          <div class="mock-social__post"></div>
          <div class="mock-social__post"></div>
          <div class="mock-social__post"></div>
          <div class="mock-social__post"></div>
        </div>
      `);
    case 'dashboard':
      return common(`
        <div class="mock-dashboard">
          <div class="mock-dashboard__frame">
            <div class="mock-dashboard__stat">
              <span>GROWTH</span>
              <b>${client.metrics.growth}</b>
            </div>
            <div class="mock-dashboard__stat">
              <span>REACH</span>
              <b>${client.metrics.reach}</b>
            </div>
            <div class="mock-dashboard__chart">
              <svg viewBox="0 0 200 60" preserveAspectRatio="none">
                <polyline fill="none" stroke="${c}" stroke-width="1.5"
                  points="0,50 20,45 40,42 60,30 80,33 100,20 120,24 140,12 160,15 180,6 200,8" />
                <polyline fill="${c}" fill-opacity="0.1" stroke="none"
                  points="0,50 20,45 40,42 60,30 80,33 100,20 120,24 140,12 160,15 180,6 200,8 200,60 0,60" />
              </svg>
            </div>
          </div>
        </div>
      `);
    case 'mobile':
      return common(`
        <div class="mock-mobile">
          <div class="mock-mobile__phone">
            <div class="mock-mobile__notch"></div>
            <div class="mock-mobile__screen"></div>
          </div>
        </div>
      `);
    case 'ad':
      return common(`
        <div class="mock-ad">
          <div class="mock-ad__cta">
            ${italicize(client.tagline)}
          </div>
          <div class="mock-ad__btn">EXPLORE ${escape(client.name.split(' ')[0]).toUpperCase()}</div>
        </div>
      `);
    case 'brand':
      return common(`
        <div class="mock-brand">
          <div class="mock-brand__mark">${escape(client.name.split(' ').map(w => w[0]).join(''))}</div>
        </div>
      `);
    case 'landing':
      return common(`
        <div class="mock-landing">
          <div class="mock-landing__frame">
            <div class="mock-landing__nav">
              <span class="mock-landing__logo">${escape(client.name.split(' ')[0].toUpperCase())}</span>
              <span class="mock-landing__dots">
                <span></span><span></span><span></span><span></span>
              </span>
            </div>
            <div class="mock-landing__hero">
              <div class="mock-landing__h"></div>
              <div class="mock-landing__h half"></div>
              <div class="mock-landing__line"></div>
            </div>
          </div>
        </div>
      `);
    case 'campaign':
      return common(`
        <div class="mock-campaign">
          <div class="mock-campaign__frame"></div>
          <div class="mock-campaign__frame"></div>
          <div class="mock-campaign__frame"></div>
          <div class="mock-campaign__frame"></div>
          <div class="mock-campaign__frame"></div>
        </div>
      `);
    case 'ai':
      return common(`
        <div class="mock-ai">
          <div class="mock-ai__terminal">
            <div class="mock-ai__line"><span class="prompt">&gt;</span> agent.run("${escape(client.slug)}")</div>
            <div class="mock-ai__line"><span class="v">✓</span> pipeline online</div>
            <div class="mock-ai__line"><span class="v">✓</span> model warm</div>
            <div class="mock-ai__flow">
              <div class="mock-ai__node">INGEST</div>
              <div class="mock-ai__node">ENRICH</div>
              <div class="mock-ai__node">DELIVER</div>
            </div>
          </div>
        </div>
      `);
    default:
      return common('');
  }
}

function buildArtifacts(client) {
  const services = (client.services || []).map(s => s.toLowerCase());

  // pick a distinctive rotation based on client services — just cycle with offset
  const offset = (parseInt(client.id, 10) - 1) % ARTIFACT_KINDS.length;
  const ordered = ARTIFACT_KINDS.slice(offset).concat(ARTIFACT_KINDS.slice(0, offset));

  // only 10 artifacts (keeps pages varied but not endless)
  return ordered.slice(0, 10).map((a, i) => artifactHTML(client, a, i)).join('');
}

function buildServices(client) {
  return (client.services || []).map((s, i) => `
    <div class="service" style="--client-color:${client.color};">
      <div class="service__num">S.${String(i + 1).padStart(2, '0')}</div>
      <div class="service__name">${escape(s)}</div>
      <span class="service__line"></span>
    </div>
  `).join('');
}

function prevNextOf(i) {
  const prev = CLIENTS[(i - 1 + CLIENTS.length) % CLIENTS.length];
  const next = CLIENTS[(i + 1) % CLIENTS.length];
  return { prev, next };
}

function template(client, i) {
  const { prev, next } = prevNextOf(i);
  const color = client.color;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escape(client.name)} — NOIR &amp; CO.</title>
  <meta name="description" content="${escape(client.description)}" />

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Space+Grotesk:wght@300;400;500;600&display=swap" rel="stylesheet">

  <link rel="stylesheet" href="../assets/styles.css" />

  <style>
    :root { --client-color: ${color}; }
    .hero__name, .metric__value {
      --client-color: ${color};
    }
  </style>

  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/@studio-freight/lenis@1.0.42/dist/lenis.min.js"></script>

  <script type="importmap">
  {
    "imports": {
      "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js",
      "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"
    }
  }
  </script>
</head>
<body class="client-page" style="--client-color:${color};">

  <!-- warp-in flash -->
  <div class="warp-flash" id="warp-in-flash" style="--warp-color:${color}; opacity:1;"></div>

  <!-- return button -->
  <a href="#" class="btn-return" onclick="event.preventDefault(); window.__warpToGalaxy && window.__warpToGalaxy();">
    <span class="btn-return__arrow">←</span>
    <span>Return to galaxy</span>
  </a>

  <!-- HERO -->
  <section class="hero">
    <canvas class="planet-canvas" id="planet-canvas"></canvas>
    <div class="hero__grid"></div>

    <div class="hero__id-strip">
      CLIENT RECORD · ${escape(client.id)} · ${escape(client.region.toUpperCase())}
    </div>

    <div class="hero__coords">
      <span>N ${(Math.random() * 60 + 10).toFixed(4)}°</span>
      <span>E ${(Math.random() * 120 + 10).toFixed(4)}°</span>
      <div style="margin-top:26px">ORBITAL RADIUS</div>
      <span>${(Math.random() * 80 + 40).toFixed(2)} AU</span>
    </div>

    <div class="hero__overlay">
      <div class="hero__id">PLANET #${escape(client.id)} · ${escape(client.year)}</div>
      <h1 class="hero__name">${italicize(client.name)}</h1>
      <div class="hero__meta">
        <span><b>Industry</b>${escape(client.industry)}</span>
        <span><b>Location</b>${escape(client.location)}</span>
        <span><b>Region</b>${escape(client.region)}</span>
        <span><b>Mission</b>${escape(client.year)}</span>
      </div>
    </div>
  </section>

  <!-- DESCRIPTION -->
  <section class="description">
    <aside class="description__side">
      DOSSIER<br />
      <span>#${escape(client.id)} / 32</span>
      <br />
      <br />
      COLOR SIGNATURE<br />
      <span style="color:${color};">${escape(color)}</span>
      <br />
      <br />
      ENGAGED<br />
      <span>${escape(client.year)}</span>
    </aside>
    <div class="description__body">
      <p>${escape(client.description)}</p>
      <div class="description__tagline">— ${escape(client.tagline)}</div>
    </div>
  </section>

  <!-- SERVICES -->
  <section class="section">
    <div class="section-eyebrow">SCOPE · DELIVERED</div>
    <h2 class="section-title">What we <em>did</em></h2>
    <p class="section-intro">The practices we deployed across this engagement — translated into working surfaces, not slides.</p>
    <div class="services">
      ${buildServices(client)}
    </div>
  </section>

  <!-- ARTIFACTS -->
  <section class="section">
    <div class="section-eyebrow">WORK · SATELLITES</div>
    <h2 class="section-title">The <em>work</em></h2>
    <p class="section-intro">Ten satellites of the ${escape(client.name)} system — real deliverables, drawn to scale.</p>
    <div class="artifacts">
      ${buildArtifacts(client)}
    </div>
  </section>

  <!-- METRICS -->
  <section class="section">
    <div class="section-eyebrow">TELEMETRY · POST-LAUNCH</div>
    <h2 class="section-title">The <em>numbers</em></h2>
    <p class="section-intro">Quarterly readouts from the ${escape(client.name)} telemetry console.</p>

    <div class="metrics">
      <div class="metric">
        <div class="metric__label">Growth</div>
        <div class="metric__value">${escape(client.metrics.growth)}</div>
        <span class="metric__unit">Year over year</span>
      </div>
      <div class="metric">
        <div class="metric__label">Reach</div>
        <div class="metric__value">${escape(client.metrics.reach)}</div>
        <span class="metric__unit">Impressions</span>
      </div>
      <div class="metric">
        <div class="metric__label">Engagement</div>
        <div class="metric__value">${escape(client.metrics.engagement)}</div>
        <span class="metric__unit">Lift vs baseline</span>
      </div>
    </div>
  </section>

  <!-- TESTIMONIAL -->
  <section class="testimonial">
    <div class="testimonial__quote">${escape(client.testimonial)}</div>
    <div class="testimonial__author">${escape(client.testimonialAuthor)}</div>
  </section>

  <!-- PREV / NEXT -->
  <nav class="planet-nav">
    <div class="planet-nav__item" onclick="window.__warpOut && window.__warpOut('${escape(prev.slug)}.html', '${prev.color}');">
      <div class="planet-nav__preview" style="--nav-color:${prev.color};"></div>
      <div class="planet-nav__text">
        <div class="planet-nav__dir">← PREV ORBIT</div>
        <div class="planet-nav__name">${escape(prev.name)}</div>
        <div class="planet-nav__loc">${escape(prev.location)}</div>
      </div>
    </div>
    <div class="planet-nav__divider"></div>
    <div class="planet-nav__item planet-nav__item--next" onclick="window.__warpOut && window.__warpOut('${escape(next.slug)}.html', '${next.color}');">
      <div class="planet-nav__preview" style="--nav-color:${next.color};"></div>
      <div class="planet-nav__text">
        <div class="planet-nav__dir">NEXT ORBIT →</div>
        <div class="planet-nav__name">${escape(next.name)}</div>
        <div class="planet-nav__loc">${escape(next.location)}</div>
      </div>
    </div>
  </nav>

  <!-- FOOTER -->
  <footer class="footer">
    <div class="footer__mark">NOIR &amp; CO.</div>
    <div>BANGALORE, INDIA · 12.97°N 77.59°E</div>
    <div>MMXXVI · ONE GALAXY · 32 STORIES</div>
  </footer>

  <script>
    window.__CLIENT__ = ${JSON.stringify(client).replace(/</g, '\\u003c')};
  </script>
  <script type="module" src="../assets/planet.js"></script>
  <script>
    // Lenis smooth scroll
    if (window.Lenis) {
      const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        smoothTouch: false
      });
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  </script>
</body>
</html>`;
}

// generate all
let written = 0;
CLIENTS.forEach((client, i) => {
  const html = template(client, i);
  const file = path.join(OUT_DIR, `${client.slug}.html`);
  fs.writeFileSync(file, html, 'utf8');
  written++;
});

console.log(`Wrote ${written} client pages to ${OUT_DIR}`);
