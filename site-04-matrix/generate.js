#!/usr/bin/env node
/*
 * NOIR-OS · site-04-matrix · generator
 * Emits 32 clients/<slug>.html files from _shared/clients.json.
 *
 *   node generate.js
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname);
const OUT_DIR = path.join(ROOT, "clients");
const DATA = JSON.parse(fs.readFileSync(
  path.resolve(ROOT, "..", "_shared", "clients.json"),
  "utf8"
));

if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

/* ------------------------------------------------------------ */
/*  Helpers                                                     */
/* ------------------------------------------------------------ */

const esc = s => String(s).replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) { h = ((h << 5) - h) + str.charCodeAt(i); h |= 0; }
  return Math.abs(h);
}

function seededRand(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function pick(arr, rand) {
  return arr[Math.floor(rand() * arr.length)];
}

function fmtSize(rand) {
  const kinds = [
    () => `${(rand() * 24 + 1).toFixed(1)}kB`,
    () => `${(rand() * 640 + 12).toFixed(0)}kB`,
    () => `${(rand() * 4 + 0.2).toFixed(1)}MB`,
    () => `${(rand() * 300 + 20).toFixed(0)}kB`
  ];
  return pick(kinds, rand)();
}

function fmtDate(year, rand) {
  const month = String(Math.floor(rand() * 12) + 1).padStart(2, "0");
  const day   = String(Math.floor(rand() * 27) + 1).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/* ------------------------------------------------------------ */
/*  File tree generation                                        */
/* ------------------------------------------------------------ */

const POOLS = {
  web: [
    "index.tsx", "about.tsx", "contact.tsx", "work/[slug].tsx",
    "layout.tsx", "globals.css", "hero.tsx", "pricing.tsx",
    "robots.txt", "sitemap.xml"
  ],
  social: [
    "post-01.png", "post-02.png", "carousel-03.fig",
    "reel-04.mp4", "story-05.jpg", "post-hero.png",
    "campaign-q3.key", "copy-deck.md"
  ],
  code: [
    "router.py", "agents.py", "prompts.yaml", "workflow.json",
    "hooks.ts", "schema.prisma", "rag/index.ts", "eval.ipynb"
  ],
  pdf: [
    "guidelines.pdf", "logo-kit.pdf", "type-scale.pdf",
    "tone-of-voice.pdf", "rollout-plan.pdf"
  ],
  ad: [
    "launch-q2.jpg", "retarget-v3.png", "hero-ad.mp4",
    "programmatic-300x250.png", "yt-bumper-6s.mp4"
  ]
};

function buildTree(client) {
  const rand = seededRand(hash(client.slug));
  const services = new Set(client.services.map(s => s.toLowerCase()));

  const sections = [];

  if (services.has("web development") || services.has("software development") || services.has("software")) {
    const count = 4 + Math.floor(rand() * 3);
    const files = [];
    for (let i = 0; i < count; i++) {
      const name = POOLS.web[(i + Math.floor(rand() * POOLS.web.length)) % POOLS.web.length];
      files.push({ name: `web/${name}`, kind: "web", size: fmtSize(rand), date: fmtDate(client.year, rand) });
    }
    sections.push({ dir: "web/", files });
  }

  if (services.has("ai automation") || services.has("software") || services.has("software development")) {
    const count = 3 + Math.floor(rand() * 3);
    const files = [];
    for (let i = 0; i < count; i++) {
      const name = POOLS.code[(i + Math.floor(rand() * POOLS.code.length)) % POOLS.code.length];
      files.push({ name: `ai-agent/${name}`, kind: "code", size: fmtSize(rand), date: fmtDate(client.year, rand) });
    }
    sections.push({ dir: "ai-agent/", files });
  }

  if (services.has("social media") || services.has("social media management") || services.has("digital marketing")) {
    const count = 4 + Math.floor(rand() * 3);
    const files = [];
    for (let i = 0; i < count; i++) {
      const name = POOLS.social[(i + Math.floor(rand() * POOLS.social.length)) % POOLS.social.length];
      files.push({ name: `social/Q3/${name}`, kind: "social", size: fmtSize(rand), date: fmtDate(client.year, rand) });
    }
    sections.push({ dir: "social/Q3/", files });
  }

  if (services.has("brand strategy")) {
    const count = 2 + Math.floor(rand() * 2);
    const files = [];
    for (let i = 0; i < count; i++) {
      const name = POOLS.pdf[(i + Math.floor(rand() * POOLS.pdf.length)) % POOLS.pdf.length];
      files.push({ name: `brand/${name}`, kind: "pdf", size: fmtSize(rand), date: fmtDate(client.year, rand) });
    }
    sections.push({ dir: "brand/", files });
  }

  if (services.has("digital marketing") || services.has("social media")) {
    const count = 2 + Math.floor(rand() * 2);
    const files = [];
    for (let i = 0; i < count; i++) {
      const name = POOLS.ad[(i + Math.floor(rand() * POOLS.ad.length)) % POOLS.ad.length];
      files.push({ name: `ads/${name}`, kind: "ad", size: fmtSize(rand), date: fmtDate(client.year, rand) });
    }
    sections.push({ dir: "ads/", files });
  }

  return sections;
}

function renderTree(sections) {
  const lines = [];
  lines.push(`<div class="tree-line dir">./work/</div>`);
  sections.forEach((s, i) => {
    lines.push(`<div class="tree-line dir">  \u251C\u2500 ${s.dir}</div>`);
    s.files.forEach((f, j) => {
      const isLast = j === s.files.length - 1 && i === sections.length - 1;
      const prefix = isLast ? "  \u2502  \u2514\u2500" : "  \u2502  \u251C\u2500";
      const basename = f.name.split("/").pop();
      lines.push(
        `<div class="tree-line file" data-kind="${f.kind}" data-file="${esc(f.name)}">` +
        `${prefix} <span class="fname">${esc(basename)}</span>` +
        `<span class="fmeta">${f.size}  ${f.date}</span></div>`
      );
    });
  });
  return lines.join("\n          ");
}

/* ------------------------------------------------------------ */
/*  Template                                                     */
/* ------------------------------------------------------------ */

function render(client, allClients) {
  const idx  = allClients.findIndex(c => c.slug === client.slug);
  const prev = allClients[(idx - 1 + allClients.length) % allClients.length];
  const next = allClients[(idx + 1) % allClients.length];
  const tree = renderTree(buildTree(client));

  // services list for profile pane
  const servicesList = client.services.map(s => `<li>${esc(s)}</li>`).join("\n              ");

  // metrics
  const { growth = "+000%", reach = "n/a", engagement = "+000%" } = client.metrics || {};

  // Serialize the client (minimal) as JSON to read from JS
  const clientJs = JSON.stringify({
    id: client.id, slug: client.slug, name: client.name,
    industry: client.industry, location: client.location,
    region: client.region, tagline: client.tagline,
    color: client.color, year: client.year,
    metrics: `${growth} growth / ${reach} reach`,
    metricsData: { growth, reach, engagement, services: client.services.join(", ") }
  });

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(client.name)} · noir-os</title>
  <meta name="description" content="${esc(client.name)} — ${esc(client.tagline)} Case file on NOIR & CO." />

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,300;0,400;0,500;0,600;1,400&display=swap" rel="stylesheet" />

  <link rel="stylesheet" href="../styles.css" />
</head>
<body>
  <div class="screen">

    <div class="chrome" aria-hidden="true">
      <span class="chrome-dots"><span></span><span></span><span></span></span>
      <span class="chrome-title">noir-os  \u00b7  <b>client: ${esc(client.name)}</b>  \u00b7  ${esc(client.location)}</span>
      <span class="chrome-meta"><a href="../index.html" style="color:var(--muted);">\u00d7 [q]uit</a></span>
    </div>

    <main class="dash" id="client" data-slug="${esc(client.slug)}" style="--client-accent:${client.color};">

      <!-- LOGO pane -->
      <section class="pane pane--logo">
        <header class="pane-head">
          <span class="dot"></span>
          <span>[0]</span><span class="sep">\u2502</span>
          <span class="label">logo.ascii</span>
          <span class="pill">${esc(client.industry)}</span>
        </header>
        <div class="pane-body">
          <pre class="client-logo" aria-label="${esc(client.name)}"></pre>
        </div>
      </section>

      <!-- PROFILE pane -->
      <section class="pane pane--profile">
        <header class="pane-head">
          <span class="dot"></span>
          <span>[1]</span><span class="sep">\u2502</span>
          <span class="label">profile.txt</span>
          <span class="pill">cat /clients/${esc(client.slug)}/profile.txt</span>
        </header>
        <div class="pane-body">
          <div class="profile">
            <div class="comment"># ${esc(client.slug)}.profile  \u00b7  noir-os v4.7</div>
            <div class="comment"># generated ${new Date().toISOString().slice(0,10)}</div>
            <hr/>
            <div><span class="key">name</span> <span class="val accent">${esc(client.name)}</span></div>
            <div><span class="key">id</span> <span class="val">#${esc(client.id)}</span></div>
            <div><span class="key">industry</span> <span class="val">${esc(client.industry)}</span></div>
            <div><span class="key">location</span> <span class="val">${esc(client.location)}</span></div>
            <div><span class="key">region</span> <span class="val">${esc(client.region)}</span></div>
            <div><span class="key">year</span> <span class="val">${esc(client.year)}</span></div>
            <hr/>
            <div class="tag">${esc(client.tagline)}</div>
            <div>${esc(client.description)}</div>
            <hr/>
            <div class="comment"># services.list</div>
            <ul>
              ${servicesList}
            </ul>
            <div class="comment" style="margin-top:10px;">EOF<span class="cursor thin"></span></div>
          </div>
        </div>
      </section>

      <!-- QUOTE / man-page pane -->
      <aside class="pane pane--quote">
        <header class="pane-head">
          <span class="dot"></span>
          <span>[2]</span><span class="sep">\u2502</span>
          <span class="label">man client(${esc(client.id)})</span>
          <span class="pill">press q to quit</span>
        </header>
        <div class="pane-body">
          <div class="man">
            <div class="header">
              <span>CLIENT(${esc(client.id)})</span>
              <span>NOIR-OS</span>
              <span>CLIENT(${esc(client.id)})</span>
            </div>
            <div class="body">
              <h3>NAME</h3>
              <div>${esc(client.name)} \u2014 ${esc(client.tagline.toLowerCase().replace(/\.$/, ""))}</div>

              <h3>SYNOPSIS</h3>
              <div>noir open <span style="color:var(--client-accent);">${esc(client.slug)}</span>  [\u2013\u2013region=${esc(client.region.toLowerCase().replace(/\s+/g, "-"))}]</div>

              <h3>TESTIMONIAL</h3>
              <div class="quote">${esc(client.testimonial)}</div>
              <div class="author">${esc(client.testimonialAuthor)}</div>

              <h3>METRICS</h3>
              <div class="metrics-row">
                <div class="metric-chip"><div class="k">growth</div><div class="v">${esc(growth)}</div></div>
                <div class="metric-chip"><div class="k">reach</div><div class="v">${esc(reach)}</div></div>
                <div class="metric-chip"><div class="k">eng.</div><div class="v">${esc(engagement)}</div></div>
              </div>

              <h3>SEE ALSO</h3>
              <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:4px;">
                <a href="${esc(prev.slug)}.html" style="color:var(--amber);border-bottom:1px dotted var(--amber-dim);">${esc(prev.slug)}(${esc(prev.id)})</a>
                <span style="color:var(--muted-dim);">,</span>
                <a href="${esc(next.slug)}.html" style="color:var(--amber);border-bottom:1px dotted var(--amber-dim);">${esc(next.slug)}(${esc(next.id)})</a>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <!-- WORK / tree + preview -->
      <section class="pane pane--work">
        <header class="pane-head">
          <span class="dot"></span>
          <span>[3]</span><span class="sep">\u2502</span>
          <span class="label">work/</span>
          <span class="pill">hover a file \u2192 preview</span>
        </header>
        <div class="pane-body">
          <div class="work">
            <div class="tree">
              ${tree}
            </div>
            <div class="preview"></div>
          </div>
        </div>
      </section>

      <!-- METRICS log -->
      <section class="pane pane--log">
        <header class="pane-head">
          <span class="dot"></span>
          <span>[4]</span><span class="sep">\u2502</span>
          <span class="label">metrics.log</span>
          <span class="pill">tail -f</span>
        </header>
        <div class="pane-body">
          <div class="log"></div>
        </div>
      </section>

    </main>

    <!-- Footer hint bar -->
    <nav class="hint-bar" aria-label="keyboard hints">
      <span><span class="k">h</span> prev: <a href="${esc(prev.slug)}.html" id="hint-prev">${esc(prev.slug)}</a></span>
      <span><span class="k">l</span> next: <a href="${esc(next.slug)}.html" id="hint-next">${esc(next.slug)}</a></span>
      <span><span class="k">r</span> random</span>
      <span class="spacer"></span>
      <span><span class="k">q</span> quit  \u2192  <a href="../index.html">terminal</a></span>
    </nav>

    <!-- Status bar -->
    <footer class="statusbar" role="status"></footer>

    <!-- CRT layers -->
    <div class="crt-vignette"></div>
    <div class="crt-scanlines"></div>
    <div class="crt-flicker"></div>
  </div>

  <!-- Inline client data so app.js can surface metric templates -->
  <script>window.__CLIENT__ = ${clientJs};</script>
  <script src="../app.js"></script>
  <script>
    // Patch metrics shortcut — app.js reads from CLIENTS; ensure metricsData overrides
    (function() {
      if (!window.__CLIENT__) return;
      const slug = window.__CLIENT__.slug;
      const c = (typeof CLIENTS !== "undefined") ? CLIENTS.find(x => x.slug === slug) : null;
      if (c) {
        c.metricsData = window.__CLIENT__.metricsData;
        c.metrics = window.__CLIENT__.metrics;
        c.description = ${JSON.stringify(client.description)};
        c.testimonial = ${JSON.stringify(client.testimonial)};
        c.testimonialAuthor = ${JSON.stringify(client.testimonialAuthor)};
        c.services = ${JSON.stringify(client.services)};
      }
    })();
  </script>
</body>
</html>
`;
}

/* ------------------------------------------------------------ */
/*  Emit                                                         */
/* ------------------------------------------------------------ */

const clients = DATA.clients;
let count = 0;
for (const client of clients) {
  const html = render(client, clients);
  const out = path.join(OUT_DIR, `${client.slug}.html`);
  fs.writeFileSync(out, html, "utf8");
  count++;
}
console.log(`\u2713 wrote ${count} client page(s) to ${path.relative(ROOT, OUT_DIR)}/`);
