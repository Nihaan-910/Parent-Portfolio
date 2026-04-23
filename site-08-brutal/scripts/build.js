/* =========================================================================
   NOIR & CO. — SITE 08 — BRUTAL — STATIC BUILDER
   Emits index.html + 32 clients/<slug>.html
   Run with: node scripts/build.js
   ========================================================================= */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA = JSON.parse(fs.readFileSync(path.resolve(ROOT, '../_shared/clients.json'), 'utf8'));
const clients = DATA.clients;
const agency = DATA.agency;

/* ---------- Helpers ---------- */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const upper = s => String(s).toUpperCase();

// chaotic grid layout classes for the home grid (deterministic seed)
const rotClasses = ['r-nl', 'r-nxl', 'r-pl', 'r-pxl', 'r-s', ''];
const spanPatternA = ['s-4', 's-3', 's-3', 's-4x2', 's-3', 's-3', 's-3', 's-3', 's-4', 's-3x2', 's-3', 's-3'];
const spanPatternB = ['s-3', 's-4', 's-4', 's-3', 's-3x2', 's-3', 's-3', 's-4x2', 's-3', 's-3', 's-4', 's-3'];
const variantPattern = ['', '', 'dark', '', '', 'gold', '', 'dark', '', '', '', 'gold'];

function cardClasses(i) {
  const pattern = (i % 24 < 12) ? spanPatternA : spanPatternB;
  const span = pattern[i % 12];
  const rot = rotClasses[i % rotClasses.length];
  const variant = variantPattern[i % variantPattern.length];
  return [span, rot, variant].filter(Boolean).join(' ');
}

// work card block for client page
const WORK_CATEGORIES = [
  { cat: 'WEBSITE', ref: '/01', mock: 'grid', copy: 'Flagship surface. Modular sections. A home that reads like a campaign.' },
  { cat: 'SOCIAL', ref: '/02', mock: 'post', copy: 'Weekly cadence. Distinct visual system. Posts that travel past the timeline.' },
  { cat: 'AUTOMATION', ref: '/03', mock: 'terminal', copy: 'Workflow plumbing. Integrations that remove ten clicks from every one.' },
  { cat: 'BRAND', ref: '/04', mock: 'stripes', copy: 'Mark, voice, rule set. The silent parts of a brand, written down.' },
  { cat: 'ADS', ref: '/05', mock: 'bars', copy: 'Programmatic buys. Creative that earns the click before the platform takes credit.' },
  { cat: 'CONTENT', ref: '/06', mock: 'wave', copy: 'Long-form + short-form. One story, engineered to repeat across formats.' },
  { cat: 'SOFTWARE', ref: '/07', mock: 'terminal', copy: 'Custom internal tools. The ops layer that makes everything else possible.' },
  { cat: 'EMAIL', ref: '/08', mock: 'stripes', copy: 'Lifecycle flows. Every touchpoint tuned to open, click, convert.' },
  { cat: 'SEO', ref: '/09', mock: 'dots', copy: 'Technical + editorial. The slow compounding work. Ranks that hold.' },
  { cat: 'ANALYTICS', ref: '/10', mock: 'bars', copy: 'Stack audit. Event model. Dashboards finally worth opening.' },
  { cat: 'LAUNCH', ref: '/11', mock: 'grid', copy: 'Go-to-market choreography. Pre-launch → reveal → post-launch in one motion.' },
  { cat: 'VIDEO', ref: '/12', mock: 'wave', copy: 'Anthem + series + cutdowns. Editorial craft with platform-native edits.' }
];

function mockFor(kind, color) {
  switch (kind) {
    case 'grid':
      return `<div class="mock-grid" style="--accent:${color}">${'<span></span>'.repeat(12)}</div>`;
    case 'bars': {
      const bars = Array.from({ length: 14 }).map((_, i) => `<div style="height:${20 + ((i * 37) % 80)}%"></div>`).join('');
      return `<div class="mock-bars">${bars}</div>`;
    }
    case 'dots': {
      const dots = Array.from({ length: 84 }).map((_, i) => {
        const hit = (i * 7) % 11 === 0;
        return `<span class="${hit ? 'hit' : ''}"></span>`;
      }).join('');
      return `<div class="mock-dots">${dots}</div>`;
    }
    case 'stripes':
      return `<div class="mock-stripes"></div>`;
    case 'wave':
      return `<div class="mock-wave">
        <svg viewBox="0 0 400 100" preserveAspectRatio="none">
          <path class="svg-line" stroke="currentColor" d="M0,50 Q 50,10 100,50 T 200,50 T 300,50 T 400,50"/>
          <path class="svg-line" stroke="${color}" stroke-opacity="0.7" d="M0,60 Q 50,20 100,60 T 200,60 T 300,60 T 400,60"/>
        </svg>
      </div>`;
    case 'terminal':
      return `<div class="mock-terminal">
        <span class="line"><span class="prompt">$</span> npm run deploy</span>
        <span class="line">› building bundles</span>
        <span class="line">› 12.4 kb → gzipped</span>
        <span class="line"><span class="prompt">✓</span> deployed in 1.2s</span>
        <span class="line"><span class="prompt">$</span> <span class="cursor">█</span></span>
      </div>`;
    case 'post':
      return `<div class="mock-post">
        <div class="top"><div class="avatar"></div><span>NOIR &amp; CO.</span><span style="margin-left:auto">◈</span></div>
        <div class="body"></div>
        <div class="handle">@NOIR · 21H</div>
      </div>`;
    default:
      return '<div class="mock-grid"></div>';
  }
}

/* ---------- Shared HTML fragments ---------- */

function fontsHead() {
  return `
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Space+Grotesk:wght@700&family=IBM+Plex+Sans+Condensed:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&family=EB+Garamond:ital,wght@0,400;0,500;1,400;1,500&display=swap" rel="stylesheet">
  `;
}

function barsMarkup() {
  const seg = '<span>NOIR</span><span class="dot">·</span>';
  const line = seg.repeat(20);
  return `
  <div class="brutal-bar top" aria-hidden="true">
    <div class="marquee">${line}${line}</div>
  </div>
  <div class="brutal-bar bottom" aria-hidden="true">
    <div class="marquee reverse">${line}${line}</div>
  </div>
  `;
}

function hudMarkup() {
  return `
  <div class="hud top-right" data-clock>
    <span class="label">NOIR.IST / LIVE</span>
    <span data-time>00:00:00</span>
    <span data-date>— —</span>
  </div>
  <div class="hud bottom-left" data-scroll-counter>
    <span class="label">SCROLL.EXE</span>
    <span data-counter>01</span> / 32
    <span data-bar style="display:block;color:var(--gold);font-size:9px;margin-top:3px;letter-spacing:0;">░░░░░░░░░░░░░░░░░░░░░░░░</span>
  </div>
  `;
}

/* ---------- HOME ---------- */

function homeHTML() {
  // chaotic card grid
  const cards = clients.map((c, i) => {
    const cls = cardClasses(i);
    const variantIsDark = cls.includes('dark');
    const variantIsGold = cls.includes('gold');
    return `
    <a class="card ${cls}" data-client data-href="clients/${c.slug}.html" data-num="${c.id}" style="--ccolor:${c.color}">
      <span class="corner" aria-hidden="true"></span>
      <span class="corner-b" aria-hidden="true"></span>
      <span class="scratch" aria-hidden="true"></span>
      <div>
        <div class="badge">${esc(c.region.toUpperCase())}</div>
        <div class="num">${c.id}</div>
      </div>
      <div class="meta-row">
        <div>
          <div class="name">${esc(upper(c.name))}</div>
          <div class="tag">ind/${esc(c.industry)} · ${esc(c.year)}</div>
        </div>
        <div class="tag" style="text-align:right">
          ${esc(c.metrics.growth)}<br/>${esc(c.metrics.reach)}
        </div>
      </div>
    </a>`;
  }).join('\n');

  const credoList = [
    ['01', 'THIRTY-TWO clients.'],
    ['02', 'Four continents. One timezone that matters.'],
    ['03', 'Automation-first ops.'],
    ['04', 'We ship.'],
    ['05', 'No decks. No placeholders.'],
    ['06', 'Taste, but enforced.'],
    ['07', 'Every line of copy earns its rent.'],
    ['08', 'We measure everything. We ship anyway.']
  ].map(([n, t]) => `<li><span>${n}</span><span>${esc(t)}</span></li>`).join('');

  const servicesList = [
    { num: '/01', name: 'AI AUTOMATION', copy: 'Workflow automation, LLM pipelines, internal copilots. The part that happens after the meeting.', diagram: 'terminal' },
    { num: '/02', name: 'SOFTWARE', copy: 'Custom platforms, ops tools, dashboards. Built against a clock, kept against a standard.', diagram: 'bars' },
    { num: '/03', name: 'WEB DEVELOPMENT', copy: 'Marketing surfaces, commerce surfaces, product surfaces. Performance and taste, both.', diagram: 'grid' },
    { num: '/04', name: 'SOCIAL MEDIA', copy: 'Content systems, not calendar fillers. Tone, cadence, production, all in one hand.', diagram: 'post' },
    { num: '/05', name: 'BRAND STRATEGY', copy: 'Positioning, voice, mark. The map before the territory.', diagram: 'stripes' },
    { num: '/06', name: 'DIGITAL MARKETING', copy: 'Paid, owned, earned. One plan, tuned weekly, retired when it stops working.', diagram: 'wave' }
  ].map(s => `
    <div class="service">
      <div>
        <div class="snum">SERVICE ${s.num}</div>
        <h3>${s.name}</h3>
      </div>
      <p>${s.copy}</p>
      <div class="diagram">${mockFor(s.diagram, '#FFD700')}</div>
    </div>
  `).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>NOIR &amp; CO. — Manifesto / 32 Clients. One Agency.</title>
<meta name="description" content="${esc(agency.tagline)}. A brutalist portfolio of 32 global clients.">
${fontsHead()}
<link rel="stylesheet" href="assets/styles.css">
</head>
<body>
${barsMarkup()}
${hudMarkup()}

<section class="slam">
  <div class="slam-kicker">
    <span>NOIR &amp; CO.</span>
    <span class="sep">//</span>
    <span>BANGALORE · EST. 2018</span>
    <span class="sep">//</span>
    <span>MANIFESTO / V08</span>
    <span class="sep">//</span>
    <span>SITE 08 OF 10<span class="cursor">█</span></span>
  </div>

  <h1 class="slam-title">
    <span class="line line-1">THIRTY-TWO</span>
    <span class="line line-2">CLIENTS.</span>
    <span class="line line-3">ONE AGENCY.</span>
    <span class="line line-4">NO EXCUSES GIVEN.</span>
  </h1>

  <div class="slam-sub">
    <div class="cell dark">
      <strong>32</strong>
      Shipped case studies. Each one real. Each one on the wall.
    </div>
    <div class="cell gold">
      <strong>4</strong>
      Continents served. Bangalore HQ. Timezone no excuse.
    </div>
    <div class="cell">
      <strong>18</strong>
      Services compiled into one team. No hand-offs.
    </div>
  </div>
</section>

<div class="slab">
  <span>THE ROSTER</span>
  <span>ASSEMBLED 2018 — CURRENT<span class="cursor">█</span></span>
  <span class="num">/01</span>
</div>

<section class="vault">
  <div class="vault-header">
    <h2>THE <em>ROSTER</em>.<br/>DON'T SCROLL<br/>POLITELY.</h2>
    <div class="meta">
      32 ENTRIES<br/>
      ORDER: BY ID · ASC<br/>
      HOVER → GLITCH<br/>
      CLICK → SLAM
    </div>
  </div>

  <div class="grid-chaos">
    ${cards}
  </div>
</section>

<div class="slab inverse">
  <span>CREDO</span>
  <span>READ ONCE. INTERNALIZE.</span>
  <span class="num" style="color:var(--black);border-color:var(--black);">/02</span>
</div>

<section class="credo">
  <div class="credo-grid">
    <div class="credo-col">
      <h2>WE DON'T<br/><u>POLISH.</u><br/>WE <em>SHIP.</em></h2>
    </div>
    <div class="credo-col">
      <p>Polished agencies lose to loud ones. Loud agencies lose to shipped ones. We are the last kind.</p>
      <p>The roster above is the work. Not the process. Not the deck. Not the award submission. <em>The work.</em></p>
      <p>Every engagement answers one question: did the client ship a product of their existence this quarter? If not — we failed.</p>
      <ul class="credo-list">
        ${credoList}
      </ul>
    </div>
  </div>
</section>

<div class="slab">
  <span>STACK</span>
  <span>WHAT WE DO. PLAIN.</span>
  <span class="num">/03</span>
</div>

<section class="services">
  <div class="services-head">
    <h2>SIX LANES.<br/>ONE TEAM.</h2>
    <div class="meta">SERVICES<br/>/01 → /06<br/>COMPILED DAILY</div>
  </div>
  <div class="services-grid">
    ${servicesList}
  </div>
</section>

<div class="stripe">
  <div class="marquee">
    ${'<span>FROM BANGALORE WITH TEETH</span><span class="dot">·</span>'.repeat(12)}
  </div>
</div>

<footer class="footer">
  <h3>LET'S<br/>MAKE<br/>NOISE.</h3>
  <div class="footer-grid">
    <div class="fcol">
      <h4>CONTACT / 01</h4>
      <p>hello@noir.co<br/>+91 80 4000 0000</p>
    </div>
    <div class="fcol">
      <h4>STUDIO / 02</h4>
      <p>4th Floor, Indiranagar<br/>Bangalore 560038<br/>IST · UTC+5:30</p>
    </div>
    <div class="fcol">
      <h4>SOCIAL / 03</h4>
      <ul>
        <li>INSTAGRAM / @NOIR.CO</li>
        <li>LINKEDIN / NOIR &amp; CO.</li>
        <li>TWITTER / @NOIRANDCO</li>
      </ul>
    </div>
    <div class="fcol">
      <h4>SHIPPED / 04</h4>
      <ul>
        <li>32 CASE STUDIES</li>
        <li>18 COUNTRIES</li>
        <li>0 EXCUSES</li>
      </ul>
    </div>
  </div>
  <div class="footer-bottom">
    <span>© 2026 NOIR &amp; CO. ALL EDGES SHARP.</span>
    <span>SITE 08 / 10 · BRUTAL BUILD</span>
    <span>NOIR.CO<span class="cursor">█</span></span>
  </div>
</footer>

<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="assets/app.js"></script>
</body>
</html>
`;
}

/* ---------- CLIENT PAGE ---------- */

function clientHTML(client, prev, next) {
  const rotPool = ['rl', 'rr', 'rxl', 'rxr', '', 'rl', 'rr'];
  const spanPool = ['s-6', 's-4', 's-6', 's-4', 's-8', 's-4', 's-5', 's-7', 's-3', 's-6', 's-6', 's-4'];
  const variantPool = ['', 'inv', '', 'gold', '', '', 'inv', '', 'gold', '', 'inv', ''];

  const workCards = WORK_CATEGORIES.map((w, i) => {
    const rot = rotPool[i % rotPool.length];
    const span = spanPool[i % spanPool.length];
    const variant = variantPool[i % variantPool.length];
    const cls = [span, rot, variant].filter(Boolean).join(' ');
    return `
      <div class="wcard ${cls}" data-reveal style="--accent:${client.color}">
        <span class="accent" aria-hidden="true"></span>
        <span class="bottom-accent" aria-hidden="true"></span>
        <div class="cat">${w.cat}<span class="ref">${w.ref}</span></div>
        <div class="mock">${mockFor(w.mock, client.color)}</div>
        <div class="body">${esc(w.copy)}</div>
        <div class="footer-line">
          <span>${esc(client.slug.toUpperCase())}</span>
          <span>MODULE ${w.ref}</span>
          <span>STATUS: LIVE<span class="cursor">█</span></span>
        </div>
      </div>`;
  }).join('\n');

  // numbers panels
  const metrics = [
    { value: client.metrics.growth, label: 'GROWTH / YOY', annot: 'Year-over-year growth since launch. Not blended. Not vanity. Delta against the quarter we took over.' },
    { value: client.metrics.reach, label: 'REACH / TOTAL', annot: 'Audited impressions across owned + paid. Counted once. Verified monthly.' },
    { value: client.metrics.engagement, label: 'ENGAGEMENT / UPLIFT', annot: 'Engagement lift against industry median for the category, region-weighted.' }
  ];
  const numPanels = metrics.map((m, i) => {
    const cls = i === 0 ? '' : (i === 1 ? 'alt' : 'gold');
    return `
      <div class="num-panel ${cls}" data-reveal>
        <div class="label">
          <span>METRIC / ${String(i + 1).padStart(2, '0')} — ${m.label}</span>
          <span>${esc(client.name.toUpperCase())}</span>
        </div>
        <div class="big" data-value="${esc(m.value)}">${esc(m.value)}</div>
        <div class="annot">(${esc(m.annot.toLowerCase())})</div>
      </div>`;
  }).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(client.name)} — NOIR &amp; CO. / Case ${esc(client.id)}</title>
<meta name="description" content="${esc(client.description)}">
${fontsHead()}
<link rel="stylesheet" href="../assets/styles.css">
</head>
<body class="client">
${barsMarkup()}
${hudMarkup()}

<a class="back" href="../index.html">◀ BACK / ROSTER</a>

<section class="c-slam">
  <div class="c-slam-meta">
    <div>
      <span class="tag">CASE / ${esc(client.id)}</span>
    </div>
    <div class="right">
      <strong>${esc(client.name.toUpperCase())}</strong>
      ${esc(client.industry)} · ${esc(client.location)}<br/>
      YEAR ${esc(client.year)} · REGION ${esc(client.region.toUpperCase())}
    </div>
  </div>

  <div>
    <div class="c-number" data-scramble>${esc(client.id)}</div>
    <div class="c-name" data-scramble>${esc(client.name.toUpperCase())}<span style="color:var(--gold)">.</span></div>
    <div class="tagline">${esc(client.tagline)}</div>
  </div>

  <div class="metastrip">
    <span>loc/<strong>${esc(client.location)}</strong></span>
    <span>ind/<strong>${esc(client.industry)}</strong></span>
    <span>year/<strong>${esc(client.year)}</strong></span>
    <span>reg/<strong>${esc(client.region)}</strong></span>
    <span>services/<strong>${esc(client.services.join(' · '))}</strong></span>
  </div>

  <div class="meta-table">
    <div class="cell">
      <span class="lbl">GROWTH</span>
      <span class="val">${esc(client.metrics.growth)}</span>
    </div>
    <div class="cell">
      <span class="lbl">REACH</span>
      <span class="val">${esc(client.metrics.reach)}</span>
    </div>
    <div class="cell">
      <span class="lbl">ENGAGEMENT</span>
      <span class="val">${esc(client.metrics.engagement)}</span>
    </div>
    <div class="cell">
      <span class="lbl">STATUS</span>
      <span class="val">SHIPPED<span class="cursor">█</span></span>
    </div>
  </div>
</section>

<div class="slab">
  <span>THE WORK</span>
  <span>12 MODULES · BUILT &amp; LIVE</span>
  <span class="num">/${esc(client.id)}A</span>
</div>

<section class="section white">
  <div class="section-head">
    <h2>THE WORK<span class="ref">/SECTION 01</span></h2>
    <div class="note">12 DELIVERABLES SHIPPED<br/>BETWEEN Q1 AND Q4 OF ${esc(client.year)}</div>
  </div>
  <div class="work-grid">
    ${workCards}
  </div>
</section>

<div class="slab inverse">
  <span>THE NUMBERS</span>
  <span>COUNTED HONESTLY</span>
  <span class="num" style="color:var(--black);border-color:var(--black);">/${esc(client.id)}B</span>
</div>

<section class="numbers">
  ${numPanels}
</section>

<div class="slab">
  <span>THE VOICE</span>
  <span>CLIENT, ON RECORD</span>
  <span class="num">/${esc(client.id)}C</span>
</div>

<section class="voice">
  <div class="voice-quote">${esc(client.testimonial.replace(/([A-Z]{2,}|NOIR|[A-Z][a-z]+\s[A-Z][a-z]+)/, m => m))}</div>
  <div class="voice-author">— ${esc(client.testimonialAuthor.toUpperCase())}</div>
</section>

<section class="end-slab">
  <div class="sep-row">— END / CASE ${esc(client.id)} —</div>
  <h3>STATUS:<br/>SHIPPED.</h3>
  <div class="sep-row">— FILED UNDER: ${esc(client.industry.toUpperCase())} · ${esc(client.region.toUpperCase())} —</div>
</section>

<nav class="pag">
  <a class="prev" href="${prev.slug}.html">
    <span class="lbl">◀ PREV / ${esc(prev.id)}</span>
    ${esc(prev.name.toUpperCase())}
    <span class="sub">${esc(prev.industry)} · ${esc(prev.location)}</span>
  </a>
  <a class="next" href="${next.slug}.html">
    <span class="lbl">NEXT / ${esc(next.id)} ▶</span>
    ${esc(next.name.toUpperCase())}
    <span class="sub">${esc(next.industry)} · ${esc(next.location)}</span>
  </a>
</nav>

<div class="stripe">
  <div class="marquee reverse">
    ${'<span>NOIR &amp; CO. · FROM BANGALORE · WITH TEETH</span><span class="dot">·</span>'.repeat(10)}
  </div>
</div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="../assets/app.js"></script>
</body>
</html>
`;
}

/* ---------- WRITE ---------- */

function write(p, content) {
  fs.writeFileSync(p, content, 'utf8');
  console.log('wrote', path.relative(ROOT, p));
}

(function build() {
  // index
  write(path.join(ROOT, 'index.html'), homeHTML());

  // clients
  const clientsDir = path.join(ROOT, 'clients');
  if (!fs.existsSync(clientsDir)) fs.mkdirSync(clientsDir, { recursive: true });

  for (let i = 0; i < clients.length; i++) {
    const c = clients[i];
    const prev = clients[(i - 1 + clients.length) % clients.length];
    const next = clients[(i + 1) % clients.length];
    const html = clientHTML(c, prev, next);
    write(path.join(clientsDir, `${c.slug}.html`), html);
  }
  console.log(`\ndone. ${1 + clients.length} files.`);
})();
