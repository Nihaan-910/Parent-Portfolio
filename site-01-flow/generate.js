#!/usr/bin/env node
/**
 * NOIR & CO. — client page generator
 * Reads ../_shared/clients.json and writes clients/<slug>.html for each of 32 clients.
 * Pure Node, no deps.
 */

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DATA = path.join(ROOT, '..', '_shared', 'clients.json');
const OUT = path.join(ROOT, 'clients');

if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

const data = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const clients = data.clients;

// Hex -> rgba helper (embed at build time for soft accents)
function hexToRgba(hex, a) {
  const v = hex.replace('#', '');
  const n = parseInt(v.length === 3 ? v.split('').map(c => c + c).join('') : v, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function romanish(i) {
  const R = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
  return R[i] || String(i + 1);
}

// Per-client work artifacts — custom content, colored by accent
function renderWork(c) {
  const accent = c.color;
  const softTone = hexToRgba(accent, 0.14);
  const dimTone = hexToRgba(accent, 0.45);

  const nameShort = c.name.split(' ')[0];
  const letter1 = c.name[0];
  const letter2 = c.name.split(' ').map(w => w[0]).join('').slice(0, 2);

  const services = c.services.join(' &middot; ');

  const metricsKeys = Object.keys(c.metrics);
  const metric1 = c.metrics[metricsKeys[0]];
  const metric2 = c.metrics[metricsKeys[1]];
  const metric3 = c.metrics[metricsKeys[2]];

  const urlSlug = `www.${c.slug.replace(/-/g, '')}.com`;
  const year = c.year;

  // A set of artifacts tailored to the client
  // 10 artifacts per client, varying layouts
  return `
    <div class="artifact span-8">
      <div class="art-tag">Website</div>
      <div class="art-num">A.01</div>
      <div class="art-canvas">
        <div class="mock-browser">
          <div class="chrome">
            <i></i><i></i><i></i>
            <div class="url">${urlSlug}</div>
          </div>
          <div class="body">
            <div class="topbar">
              <div class="logo-dot" style="background:${accent}"></div>
              <div class="nav-dots"><span></span><span></span><span></span><span></span></div>
            </div>
            <div class="hero-band">${esc(c.name.split(' ')[0])} <em>${esc(c.name.split(' ').slice(1).join(' ') || '·')}</em></div>
            <div class="copy-bars"><span></span><span></span><span></span></div>
            <div class="cta" style="background:${accent}">Discover</div>
          </div>
        </div>
      </div>
      <div class="art-caption"><b>Marketing site</b><span>.com &middot; ${year}</span></div>
    </div>

    <div class="artifact span-4">
      <div class="art-tag">Mobile App</div>
      <div class="art-num">A.02</div>
      <div class="art-canvas">
        <div class="mock-phone" style="--accent:${accent}; --accent-ghost:${softTone}">
          <div class="scr">
            <div class="app-head"><span>${esc(letter2)}</span><span>9:41</span></div>
            <div class="app-title">Today, <em>at a glance.</em></div>
            <div class="app-card" style="border-color:${dimTone}">
              <div class="row"><span>${esc(metricsKeys[0].toUpperCase())}</span><span>24H</span></div>
              <div class="big-num">${esc(metric1)}</div>
              <div class="bar-chart"><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b></div>
            </div>
            <div class="app-list">
              <div>Sessions &middot; 12.8k</div>
              <div>New users &middot; 3.4k</div>
              <div>Conv. &middot; 4.2%</div>
            </div>
          </div>
        </div>
      </div>
      <div class="art-caption"><b>Native app</b><span>iOS &middot; ${year}</span></div>
    </div>

    <div class="artifact span-4">
      <div class="art-tag">Instagram Grid</div>
      <div class="art-num">A.03</div>
      <div class="art-canvas">
        <div class="mock-ig" style="--accent:${accent}; --accent-ghost:${softTone}">
          <div class="tile logo"><div class="t-label">${esc(letter2)}</div><div class="t-meta">00</div></div>
          <div class="tile accent"><div class="t-label">${esc(c.tagline.split(' ').slice(0, 2).join(' '))}</div><div class="t-meta">01</div></div>
          <div class="tile photo"><div class="t-label" style="opacity:0.5">Vol. ${esc(c.id)}</div><div class="t-meta">02</div></div>
          <div class="tile photo"><div class="t-label" style="opacity:0.5"><em>Series</em></div><div class="t-meta">03</div></div>
          <div class="tile"><div class="t-label">${esc(c.industry)}</div><div class="t-meta">04</div></div>
          <div class="tile accent"><div class="t-label" style="font-size:8px">${esc(metric1)}</div><div class="t-meta">05</div></div>
          <div class="tile photo"><div class="t-label" style="opacity:0.5">&mdash;</div><div class="t-meta">06</div></div>
          <div class="tile"><div class="t-label" style="font-family:var(--mono); font-size:8px; letter-spacing:0.1em">${esc(c.location.split(',')[0])}</div><div class="t-meta">07</div></div>
          <div class="tile logo"><div class="t-label" style="font-size:10px; color:${accent}"><em>${esc(nameShort)}</em></div><div class="t-meta">08</div></div>
        </div>
      </div>
      <div class="art-caption"><b>Social system</b><span>9-up &middot; ${year}</span></div>
    </div>

    <div class="artifact span-4">
      <div class="art-tag">Landing Page</div>
      <div class="art-num">A.04</div>
      <div class="art-canvas">
        <div class="mock-landing" style="--accent-ghost:${softTone}">
          <div class="ln-hero">
            <div class="ln-title">${esc(c.tagline.replace('.', '').split(' ').slice(0, 2).join(' '))} <em>${esc(c.tagline.replace('.', '').split(' ').slice(2).join(' ') || '&mdash;')}</em></div>
            <div class="ln-sub">${esc(c.industry)} &middot; ${esc(year)}</div>
          </div>
          <div class="ln-grid">
            <div><span>Scale</span><span class="num" style="color:${accent}">${esc(metric1.replace(/^\+/, ''))}</span></div>
            <div><span>Reach</span><span class="num" style="color:${accent}">${esc(metric2.replace(/^\+/, ''))}</span></div>
            <div><span>Lift</span><span class="num" style="color:${accent}">${esc(metric3.replace(/^\+/, ''))}</span></div>
          </div>
        </div>
      </div>
      <div class="art-caption"><b>Campaign page</b><span>Q3 &middot; ${year}</span></div>
    </div>

    <div class="artifact span-4">
      <div class="art-tag">Dashboard</div>
      <div class="art-num">A.05</div>
      <div class="art-canvas">
        <div class="mock-dash" style="--accent:${accent}; --accent-ghost:${softTone}">
          <div class="dash-top"><span class="dot"></span> ${esc(c.slug.toUpperCase().replace(/-/g, ' &middot; '))} &middot; ADMIN</div>
          <div class="dash-side"><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <div class="dash-main">
            <div class="tile"><span class="lab">${esc(metricsKeys[0])}</span><span class="val"><em>${esc(metric1)}</em></span></div>
            <div class="tile"><span class="lab">${esc(metricsKeys[1])}</span><span class="val">${esc(metric2)}</span></div>
            <div class="tile chart-tile">
              <span class="lab">Trend &middot; 12w</span>
              <div class="chart">
                <svg viewBox="0 0 200 60" preserveAspectRatio="none">
                  <polyline points="0,48 18,44 34,40 52,38 70,30 88,32 108,22 126,24 146,14 168,18 188,8 200,12"
                    fill="none" stroke="${accent}" stroke-width="1.5"></polyline>
                  <polyline points="0,48 18,44 34,40 52,38 70,30 88,32 108,22 126,24 146,14 168,18 188,8 200,12 200,60 0,60"
                    fill="${softTone}" stroke="none"></polyline>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="art-caption"><b>Ops console</b><span>Web &middot; ${year}</span></div>
    </div>

    <div class="artifact span-4">
      <div class="art-tag">Brand System</div>
      <div class="art-num">A.06</div>
      <div class="art-canvas">
        <div class="mock-brand" style="--accent:${accent}">
          <div class="swatch" style="background:${accent}; color:#0a0a0a">
            <span class="code">${esc(accent.toUpperCase())}</span>
            <span class="name">Primary</span>
          </div>
          <div class="swatch" style="background:#0a0a0a; color:#e8e6e3">
            <span class="code">#0A0A0A</span>
            <span class="name">Ink</span>
          </div>
          <div class="swatch" style="background:#e8e6e3; color:#0a0a0a">
            <span class="code">#E8E6E3</span>
            <span class="name">Paper</span>
          </div>
          <div class="type-specimen">Aa <em>Bb</em></div>
        </div>
      </div>
      <div class="art-caption"><b>Identity</b><span>System &middot; ${year}</span></div>
    </div>

    <div class="artifact span-4">
      <div class="art-tag">Ad Creative</div>
      <div class="art-num">A.07</div>
      <div class="art-canvas">
        <div class="mock-ad" style="--accent:${accent}; --accent-ghost:${softTone}; --accent-dim:${dimTone}">
          <div class="ad-top"><span>${esc(c.id)} / 32</span><span>${esc(year)}</span></div>
          <div class="ad-title">${esc(c.tagline.split(' ').slice(0, -1).join(' '))} <em>${esc(c.tagline.split(' ').slice(-1)[0])}</em></div>
          <div class="ad-cta">Learn more</div>
        </div>
      </div>
      <div class="art-caption"><b>Paid creative</b><span>4 : 5 &middot; ${year}</span></div>
    </div>

    <div class="artifact span-4">
      <div class="art-tag">Story Campaign</div>
      <div class="art-num">A.08</div>
      <div class="art-canvas">
        <div class="mock-story" style="--accent:${accent}">
          <div class="frame"><div class="tick"><b style="width:100%"></b></div><h5>Chapter <em>I.</em></h5><div class="sub">OPEN</div></div>
          <div class="frame"><div class="tick"><b style="width:60%"></b></div><h5>The <em>ritual</em></h5><div class="sub">02</div></div>
          <div class="frame"><div class="tick"><b style="width:30%"></b></div><h5>In <em>situ</em></h5><div class="sub">03</div></div>
          <div class="frame"><div class="tick"><b style="width:10%"></b></div><h5>Close</h5><div class="sub">04</div></div>
        </div>
      </div>
      <div class="art-caption"><b>9 : 16 Series</b><span>Reels &middot; ${year}</span></div>
    </div>

    <div class="artifact span-4">
      <div class="art-tag">Automation</div>
      <div class="art-num">A.09</div>
      <div class="art-canvas">
        <div class="mock-flow" style="--accent:${accent}; --accent-ghost:${softTone}; --accent-dim:${dimTone}">
          <div class="fl-row">
            <div class="node">Event</div>
            <div class="arr"></div>
            <div class="node active">AI Agent</div>
            <div class="arr"></div>
            <div class="node">CRM</div>
          </div>
          <div class="fl-row">
            <div class="node">Trigger &middot; ${esc(metricsKeys[0])}</div>
            <div class="arr"></div>
            <div class="node active">Classify</div>
            <div class="arr"></div>
            <div class="node">Route</div>
          </div>
          <div class="fl-row">
            <div class="node">Score</div>
            <div class="arr"></div>
            <div class="node active">Publish</div>
            <div class="arr"></div>
            <div class="node">Report</div>
          </div>
        </div>
      </div>
      <div class="art-caption"><b>AI workflow</b><span>v2 &middot; ${year}</span></div>
    </div>

    <div class="artifact span-4">
      <div class="art-tag">Newsletter</div>
      <div class="art-num">A.10</div>
      <div class="art-canvas">
        <div class="mock-mail" style="--accent:${accent}">
          <div class="mm-head"><span>${esc(c.id)} / 32</span><b>${esc(nameShort)}</b></div>
          <div class="mm-body">
            <div class="mm-title">${esc(c.tagline.split(' ').slice(0, 2).join(' '))} <em>${esc(c.tagline.split(' ').slice(-1)[0])}</em></div>
            <div class="mm-line"></div>
            <div class="mm-line"></div>
            <div class="mm-line"></div>
            <div class="mm-cta">Read the issue</div>
          </div>
        </div>
      </div>
      <div class="art-caption"><b>Editorial email</b><span>Monthly &middot; ${year}</span></div>
    </div>

    <div class="artifact span-4">
      <div class="art-tag">Editorial</div>
      <div class="art-num">A.11</div>
      <div class="art-canvas">
        <div class="mock-editorial" style="--accent:${accent}">
          <div class="ed-top"><span>Issue ${esc(c.id)}</span><span>${esc(year)}</span></div>
          <div class="ed-title">${esc(c.name)} &mdash; <em>${esc(c.tagline)}</em></div>
          <div class="ed-columns">
            <p>${esc(c.description.slice(0, Math.min(c.description.length, 240)))}</p>
            <p>${esc(c.description.slice(Math.min(c.description.length, 240)))} ${esc(c.testimonial.slice(0, 80))}</p>
          </div>
          <div class="pull">&ldquo;${esc(c.testimonial)}&rdquo;</div>
        </div>
      </div>
      <div class="art-caption"><b>Long-form feature</b><span>Vol. I &middot; ${year}</span></div>
    </div>

    <div class="artifact span-4">
      <div class="art-tag">Poster</div>
      <div class="art-num">A.12</div>
      <div class="art-canvas">
        <div class="mock-poster" style="--accent:${accent}; --accent-ghost:${softTone}">
          <div class="pos-top"><span>${esc(nameShort.toUpperCase())}</span><span>${esc(year)}</span></div>
          <div class="pos-title">${esc(c.tagline.replace('.', '').split(' ').slice(0, -1).join(' '))}<br/><em>${esc(c.tagline.replace('.', '').split(' ').slice(-1)[0])}.</em></div>
          <div class="pos-bottom"><span>${esc(c.location)}</span><span>${esc(c.id)} / 32</span></div>
        </div>
      </div>
      <div class="art-caption"><b>Out-of-home</b><span>Print &middot; ${year}</span></div>
    </div>
  `;
}

function template(c, prev, next, i) {
  const accent = c.color;
  const softTone = hexToRgba(accent, 0.12);

  const services = c.services.join(' &middot; ');

  const prevLink = prev ? `
    <a href="${prev.slug}.html" class="prev">
      <div class="nav-lbl">&larr; &nbsp; Previous</div>
      <div class="nav-num">${prev.id} / 32</div>
      <div class="nav-title">${esc(prev.name)}</div>
      <div class="arrow-ln"></div>
    </a>
  ` : `
    <a href="../index.html" class="prev">
      <div class="nav-lbl">&larr; &nbsp; Return</div>
      <div class="nav-num">Index</div>
      <div class="nav-title">The Portfolio</div>
      <div class="arrow-ln"></div>
    </a>
  `;

  const nextLink = next ? `
    <a href="${next.slug}.html" class="next">
      <div class="nav-lbl">Next &nbsp; &rarr;</div>
      <div class="nav-num">${next.id} / 32</div>
      <div class="nav-title">${esc(next.name)}</div>
      <div class="arrow-ln"></div>
    </a>
  ` : `
    <a href="../index.html" class="next">
      <div class="nav-lbl">Return &nbsp; &rarr;</div>
      <div class="nav-num">Index</div>
      <div class="nav-title">The Portfolio</div>
      <div class="arrow-ln"></div>
    </a>
  `;

  const nameWords = c.name.split(' ');
  const lastWord = nameWords.pop();
  const firstPart = nameWords.join(' ');

  const taglineHTML = (() => {
    const t = c.tagline.trim().replace(/\.$/, '');
    const parts = t.split(' ');
    if (parts.length <= 2) return `<em>${esc(t)}</em>`;
    const tail = parts.pop();
    return `${esc(parts.join(' '))} <em>${esc(tail)}</em>`;
  })();

  const today = '2026-04-23';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(c.name)} — NOIR &amp; CO.</title>
  <meta name="description" content="${esc(c.description)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500&family=IBM+Plex+Mono:wght@300;400&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="../assets/styles.css" />
</head>
<body class="client-page" data-accent="${accent}">

  <header class="client-topbar">
    <div class="brand">NOIR <em>&amp;</em> CO.</div>
    <a href="../index.html" class="close" aria-label="Close and return to portfolio">
      <span>Close</span>
      <span class="x"></span>
    </a>
  </header>

  <section class="client-hero">
    <canvas id="hero-canvas" class="hero-canvas"></canvas>
    <div class="hero-grain"></div>
    <div class="hero-vignette"></div>

    <div class="hero-watermark">Client <b>${esc(c.id)}</b><span class="slash">/</span>32</div>
    <div class="hero-year">${esc(c.year)} &middot; ${esc(c.region)}</div>

    <div class="hero-content">
      <div class="hero-industry">${esc(c.industry)}</div>
      <h1 class="hero-name">${esc(firstPart)}${firstPart ? ' ' : ''}${esc(lastWord)}</h1>
      <div class="hero-tagline">&ldquo;${esc(c.tagline)}&rdquo;</div>
      <div class="hero-meta">
        <span>${esc(c.location)}</span>
        <span>Est. <b>${esc(c.year)}</b></span>
        <span>${esc(c.services[0])}</span>
      </div>
    </div>

    <div class="hero-scroll">Scroll &middot; The work</div>
  </section>

  <section class="client-section">
    <div class="section-head">
      <div class="lbl"><span class="n">01.</span>Engagement</div>
      <h2 class="section-title">A brief on <em>${esc(c.name)}</em>.</h2>
    </div>
    <div class="client-about">
      <div class="col-left">
        <div class="line-item reveal-up"><span>Client</span><span>${esc(c.name)}</span></div>
        <div class="line-item reveal-up"><span>Industry</span><span>${esc(c.industry)}</span></div>
        <div class="line-item reveal-up"><span>Location</span><span>${esc(c.location)}</span></div>
        <div class="line-item reveal-up"><span>Region</span><span>${esc(c.region)}</span></div>
        <div class="line-item reveal-up"><span>Year</span><span>${esc(c.year)}</span></div>
        <div class="line-item reveal-up"><span>Services</span><span>${services}</span></div>
        <div class="line-item reveal-up"><span>Engagement</span><span>Volume ${romanish(i % 12)}</span></div>
      </div>
      <div class="col-right reveal-up">
        <p>${esc(c.description)} A partnership tuned to <em>${esc(c.tagline.toLowerCase().replace(/\.$/, ''))}</em> — built slowly, deliberately, and over the course of an engagement that now spans the full marketing surface of the company.</p>
      </div>
    </div>
  </section>

  <section class="client-section">
    <div class="section-head">
      <div class="lbl"><span class="n">02.</span>The Work</div>
      <h2 class="section-title">An <em>atlas</em> of artifacts.</h2>
    </div>
    <div class="work-grid">
      ${renderWork(c)}
    </div>
  </section>

  <section class="client-section client-results">
    <div class="section-head">
      <div class="lbl"><span class="n">03.</span>Outcomes</div>
      <h2 class="section-title">The <em>numbers</em>, plainly.</h2>
    </div>
    <div class="results-grid">
      <div class="result-col reveal-up">
        <div class="lbl">Growth</div>
        <div class="num" data-countup="${esc(c.metrics.growth)}">${esc(c.metrics.growth)}</div>
        <div class="bar"></div>
        <div class="note">Year-over-year, compounding, measured end-to-end across the stack.</div>
      </div>
      <div class="result-col reveal-up">
        <div class="lbl">Reach</div>
        <div class="num" data-countup="${esc(c.metrics.reach)}">${esc(c.metrics.reach)}</div>
        <div class="bar"></div>
        <div class="note">Attributed impressions across owned, earned, and paid surfaces.</div>
      </div>
      <div class="result-col reveal-up">
        <div class="lbl">Engagement</div>
        <div class="num" data-countup="${esc(c.metrics.engagement)}">${esc(c.metrics.engagement)}</div>
        <div class="bar"></div>
        <div class="note">Average lift per asset, blended across channels.</div>
      </div>
    </div>
  </section>

  <section class="client-testimonial">
    <div class="quote-mark">&ldquo;</div>
    <blockquote class="reveal-up">${esc(c.testimonial)}</blockquote>
    <div class="attrib reveal-up">
      <span class="rule"></span>${esc(c.testimonialAuthor)}
    </div>
  </section>

  <nav class="client-nav" aria-label="Adjacent clients">
    ${prevLink}
    ${nextLink}
  </nav>

  <footer class="client-foot">
    <div class="foot-logo">NOIR <em>&amp;</em> CO.</div>
    <div>Volume I &middot; Bangalore</div>
    <div class="foot-date">${today}</div>
  </footer>

  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script src="../assets/app.js"></script>
</body>
</html>
`;
}

let count = 0;
clients.forEach((c, i) => {
  const prev = i > 0 ? clients[i - 1] : null;
  const next = i < clients.length - 1 ? clients[i + 1] : null;
  const out = template(c, prev, next, i);
  const fp = path.join(OUT, `${c.slug}.html`);
  fs.writeFileSync(fp, out, 'utf8');
  count++;
});

console.log(`Generated ${count} client pages into ${OUT}`);
