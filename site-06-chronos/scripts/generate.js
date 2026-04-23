#!/usr/bin/env node
/*
 * CHRONOS — Site 06 generator
 * Builds index.html + 32 client pages from /_shared/clients.json
 * Run: `node scripts/generate.js` from site-06-chronos/
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SHARED = path.resolve(ROOT, '..', '_shared', 'clients.json');
const OUT_INDEX = path.join(ROOT, 'index.html');
const OUT_CLIENTS = path.join(ROOT, 'clients');

if (!fs.existsSync(OUT_CLIENTS)) fs.mkdirSync(OUT_CLIENTS, { recursive: true });

const data = JSON.parse(fs.readFileSync(SHARED, 'utf8'));
const agency = data.agency;

// Month distribution — deterministic: spread 32 clients across 3 years with fair months.
// Chronological order by year, then by id within each year.
const byYear = { 2023: [], 2024: [], 2025: [] };
data.clients.forEach((c) => {
  byYear[c.year].push(c);
});
Object.keys(byYear).forEach((y) => {
  byYear[y].sort((a, b) => parseInt(a.id) - parseInt(b.id));
});

// Assign months for each client within their year
const MONTH_NAMES = [
  'JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE',
  'JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER',
];

function assignMonths(year, clients) {
  const n = clients.length;
  return clients.map((c, i) => {
    // spread across 12 months — deterministic placement
    const monthIdx = Math.min(11, Math.round((i * 11) / Math.max(1, n - 1)));
    const day = ((parseInt(c.id) * 7) % 28) + 1;
    return {
      ...c,
      month: MONTH_NAMES[monthIdx],
      monthShort: MONTH_NAMES[monthIdx].slice(0, 3),
      day: String(day).padStart(2, '0'),
      monthIdx,
      launchDate: `${String(day).padStart(2,'0')} ${MONTH_NAMES[monthIdx].slice(0,3)} ${year}`,
      followupDate: `${String(day).padStart(2,'0')} ${MONTH_NAMES[(monthIdx + 3) % 12].slice(0,3)} ${year}`,
    };
  });
}

const enriched = {
  2023: assignMonths('2023', byYear[2023]),
  2024: assignMonths('2024', byYear[2024]),
  2025: assignMonths('2025', byYear[2025]),
};

// Flatten in chronicle order (chronological)
const ordered = [
  ...enriched[2023],
  ...enriched[2024],
  ...enriched[2025],
];

// ---------- Utilities ----------
function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',
  }[c]));
}

// Year summaries
const YEAR_SUMMARIES = {
  2023: {
    bracket: '— ACT ONE —',
    summary: 'The first entries. A practice finding its voice across infrastructure, media, and craft. Eleven houses, quietly committed to getting the work right.',
    tagline: 'Foundations.',
  },
  2024: {
    bracket: '— ACT TWO —',
    summary: 'The widest year. Finance, fleets, founders, fabric. Fifteen engagements that would come to define the house style — restrained, considered, and unapologetically editorial.',
    tagline: 'The long middle.',
  },
  2025: {
    bracket: '— ACT THREE —',
    summary: 'The current chapter. Where the practice sharpens into a method, and every engagement is a chance to say less, more precisely.',
    tagline: 'Present tense.',
  },
};

// ---------- Thumb SVG generators (varied, based on industry) ----------
function thumbArt(client) {
  const c = client.color || '#D4AF37';
  const industry = (client.industry || '').toLowerCase();
  // pick a variant
  if (/finance|capital|equity|precious|jewelry|jewel/.test(industry)) {
    return `<svg viewBox="0 0 160 60" preserveAspectRatio="none"><g fill="none" stroke="${c}" stroke-width="1">
      <path d="M0,40 L20,35 L40,42 L60,28 L80,30 L100,18 L120,22 L140,12 L160,8" />
      <path d="M0,48 L20,48 L40,50 L60,44 L80,47 L100,40 L120,42 L140,36 L160,32" opacity="0.4"/>
      </g><circle cx="100" cy="18" r="2.5" fill="${c}"/></svg>`;
  }
  if (/media|publishing|events|creative/.test(industry)) {
    return `<svg viewBox="0 0 160 60" preserveAspectRatio="none"><g stroke="${c}" stroke-width="1" fill="none">
      <rect x="6" y="10" width="40" height="40" opacity="0.55"/>
      <rect x="60" y="18" width="40" height="32" opacity="0.7"/>
      <rect x="114" y="6" width="40" height="48" />
      </g></svg>`;
  }
  if (/real estate|hospitality|travel|hotel|coworking/.test(industry)) {
    return `<svg viewBox="0 0 160 60" preserveAspectRatio="none"><g stroke="${c}" stroke-width="1" fill="none">
      <path d="M10,50 L10,20 L40,10 L70,20 L70,50 Z" />
      <path d="M70,50 L70,28 L100,18 L130,28 L130,50 Z" opacity="0.6"/>
      <line x1="0" y1="50" x2="160" y2="50"/>
      </g></svg>`;
  }
  if (/fashion|lifestyle|fmcg|food|f&b/.test(industry)) {
    return `<svg viewBox="0 0 160 60" preserveAspectRatio="none"><g stroke="${c}" stroke-width="1" fill="none">
      <circle cx="40" cy="30" r="18"/>
      <circle cx="80" cy="30" r="18" opacity="0.6"/>
      <circle cx="120" cy="30" r="18" opacity="0.3"/>
      </g></svg>`;
  }
  if (/tech|software|biotech|it|enterprise|ai/.test(industry)) {
    return `<svg viewBox="0 0 160 60" preserveAspectRatio="none"><g stroke="${c}" stroke-width="1" fill="none">
      <path d="M0,30 L30,30 L40,14 L60,46 L70,30 L160,30"/>
      <path d="M40,14 L40,0 M60,46 L60,60" opacity="0.4"/>
      </g></svg>`;
  }
  // default — a constellation
  return `<svg viewBox="0 0 160 60" preserveAspectRatio="none"><g stroke="${c}" stroke-width="0.8" fill="none">
    <line x1="10" y1="40" x2="60" y2="20"/>
    <line x1="60" y1="20" x2="100" y2="38"/>
    <line x1="100" y1="38" x2="140" y2="14"/>
    </g>
    <g fill="${c}">
    <circle cx="10" cy="40" r="2.5"/>
    <circle cx="60" cy="20" r="2.5"/>
    <circle cx="100" cy="38" r="2.5"/>
    <circle cx="140" cy="14" r="2.5"/>
    </g></svg>`;
}

// ---------- Home (index.html) ----------
function renderEntry(c, globalIndex) {
  const side = globalIndex % 2 === 0 ? 'is-left' : 'is-right';
  const services = (c.services || []).slice(0, 2).join(' · ');
  return `
<article class="entry ${side}" data-entry data-year-section="${c.year}" style="--accent: ${c.color};">
  <div class="node">
    <span class="node-tick"></span>
    <span class="dot"></span>
    <span class="node-date">${c.day} ${c.monthShort} · ${c.year}</span>
  </div>
  <a class="entry-card" data-href="clients/${c.slug}.html" href="clients/${c.slug}.html">
    <div class="entry-num">No. ${String(globalIndex + 1).padStart(2, '0')} — Entry</div>
    <h3 class="entry-name">${escapeHtml(c.name)}</h3>
    <div class="entry-meta">
      <span>${escapeHtml(c.location)}</span>
      <span class="pip"></span>
      <span>${escapeHtml(c.industry)}</span>
    </div>
    <p class="entry-desc">${escapeHtml(c.description)}</p>
    <div class="thumb" style="--accent: ${c.color};">
      <div class="thumb-grid"></div>
      <div class="thumb-tag">
        <span>${escapeHtml(c.tagline)}</span>
        <span class="dotchip"></span>
      </div>
      <div class="thumb-art">${thumbArt(c)}</div>
      <div class="thumb-foot">
        <span>${services}</span>
        <em>${c.metrics.growth}</em>
      </div>
    </div>
  </a>
</article>`;
}

function renderYearDivider(year) {
  const y = YEAR_SUMMARIES[year];
  const count = enriched[year].length;
  const first = enriched[year][0];
  const last = enriched[year][enriched[year].length - 1];
  return `
<section class="year-divider" data-year-section="${year}">
  <div>
    <div class="bracket">${y.bracket}</div>
    <div class="big-year">${year}</div>
    <div class="summary">${y.summary}</div>
    <div class="counts">
      <div>Entries<strong>${count}</strong></div>
      <div>From<strong>${first.monthShort}</strong></div>
      <div>Through<strong>${last.monthShort}</strong></div>
    </div>
  </div>
</section>`;
}

function renderIndex() {
  // Interleave: divider 2023, entries 2023, divider 2024, entries 2024, divider 2025, entries 2025
  let parts = [];
  let globalIdx = 0;
  for (const y of ['2023', '2024', '2025']) {
    parts.push(renderYearDivider(y));
    for (const c of enriched[y]) {
      parts.push(renderEntry(c, globalIdx));
      globalIdx++;
    }
  }

  const body = `
<!DOCTYPE html>
<html lang="en" class="chronos">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${agency.name} — A Chronicle · 2023–2025</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/chronos.css">
</head>
<body>
  <div class="starfield"></div>

  <header class="chronicle-header">
    <span class="mark">NOIR &amp; CO.</span>
    <span class="sep"></span>
    <span>A Chronicle</span>
    <span class="sep"></span>
    <span class="meta">2023 — 2025 · 32 Stories</span>
  </header>

  <aside class="year-indicator">
    <div class="labels">
      <div class="live-year">2023</div>
      <div class="tag">The Year</div>
      <div class="ticks">
        <span>2023</span>
        <span>2024</span>
        <span>2025</span>
      </div>
    </div>
  </aside>

  <section class="overture">
    <div class="eyebrow">— A Digital Chronicle —</div>
    <h1>
      <span>The</span>
      <em>Chronos</em>
      <span class="rule"></span>
      <span>Record.</span>
    </h1>
    <p class="sub">Three years. Thirty-two engagements. A scroll through the work of a Bangalore agency that prefers restraint to reach — told in order, in the light it deserves.</p>
    <div class="dateline">Inaugural Entry · January 2023 — Present</div>
    <div class="scroll-cue">
      <span>Begin the Chronicle</span>
      <span class="line"></span>
    </div>
  </section>

  <main class="chronicle">
    <div class="spine"></div>
${parts.join('\n')}
    <section class="colophon">
      <div>
        <div class="mark-big">Fin.</div>
        <span class="rule"></span>
        <p class="endnote">The chronicle continues. Each engagement, dated and placed. Read in order, the arc is unmistakable — a house learning to write in a quieter voice, on purpose.</p>
        <div class="signoff">Set in Bangalore · For clients across four continents</div>
      </div>
    </section>
  </main>

  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/lenis@1.0.45/dist/lenis.min.js"></script>
  <script src="js/chronos.js"></script>
</body>
</html>`;

  fs.writeFileSync(OUT_INDEX, body, 'utf8');
  console.log('Wrote', OUT_INDEX);
}

// ---------- Client page narrative generator ----------
function serviceAuction(c) {
  return (c.services || []).join(', ');
}

function phaseNarratives(c) {
  const name = c.name;
  const svc = (c.services || []).join(' and ');
  const region = c.region;
  const ind = c.industry.toLowerCase();
  return {
    discovery: `The chronicle for ${name} opened in ${c.month.toLowerCase().replace(/^./,ch=>ch.toUpperCase())} ${c.year} with a single question — what does this house actually stand for, once you strip away the category's defaults? We travelled, read, listened. We spoke to their team in ${c.location.split(',')[0]} and to their audience across ${region}. ${c.description} We left with a brief, a point of view, and a dozen discarded directions.`,
    strategy: `Positioning followed brief. We argued for a tone that borrowed from editorial — calmer than most in ${ind}, slower to raise its voice. We drafted a narrative spine that could hold a website, a campaign, and a social cadence without fracturing. ${name}'s leadership team pressure-tested every claim. What survived became the strategy.`,
    build: `The build phase ran hot. ${svc} moved in parallel. A small studio team shipped in weekly cuts — copy, layout, code, captions. We protected the seriousness of the product while making its surface lighter to carry. Every component came with a reason. Every page had a job.`,
    launch: `Launch was staged, not sudden. We opened with a primary moment — a redesigned site, a campaign film, a launch week of content drops — and followed with a two-month cadence of reinforcement. ${name} began ${c.month.toLowerCase().replace(/^./,ch=>ch.toUpperCase())} ${c.year} speaking differently to its market. The response came faster than forecast.`,
    results: `The numbers are the small part. The larger result is posture. ${name} now presents to its audience with a settled confidence — "${c.tagline}" said without an apology. Growth of ${c.metrics.growth}, reach of ${c.metrics.reach}, engagement up ${c.metrics.engagement} — these are the legible markers. The quieter one is that the work is now theirs.`,
  };
}

function renderArtifacts(phase, c) {
  switch (phase) {
    case 'discovery':
      return `
<div class="artifacts">
  <article class="artifact">
    <div class="artifact-tag"><span>Brief · A</span><span class="stamp">01 / 03</span></div>
    <h4>Discovery Memo</h4>
    <p>A four-page internal read on the category, the audience, and the uncontested ground the client could credibly occupy.</p>
    <div class="mock-brief">
      <strong>Finding One</strong>
      The brand is more serious than its surface. Competitors shout where ${c.name} could quietly know more.
    </div>
  </article>
  <article class="artifact">
    <div class="artifact-tag"><span>Field Notes</span><span class="stamp">02 / 03</span></div>
    <h4>Audience Map</h4>
    <p>Four verified audience profiles drawn from seventeen conversations across ${c.location.split(',')[0]} and beyond. Each with their own vocabulary, fears, and decision cadence.</p>
    <div class="mock-brief">
      <strong>Primary</strong>
      Readers who want the product's seriousness legible in sixty seconds.
    </div>
  </article>
  <article class="artifact">
    <div class="artifact-tag"><span>Competitive Cut</span><span class="stamp">03 / 03</span></div>
    <h4>White Space</h4>
    <p>A landscape of eleven adjacent houses, ranked by the tone they defaulted to. The unclaimed ground was editorial, confident, slow.</p>
    <div class="mock-brief">
      <strong>Opportunity</strong>
      Lean editorial. Long-form. Sparse but exact.
    </div>
  </article>
</div>`;

    case 'strategy':
      return `
<div class="artifacts">
  <article class="artifact">
    <div class="artifact-tag"><span>Positioning · v1.4</span><span class="stamp">01 / 03</span></div>
    <h4>The Stake in the Ground</h4>
    <p>One sentence, drafted twenty-two times. The one that stayed was the one we stopped trying to improve.</p>
    <div class="mock-slide" style="--accent: ${c.color};">
      <div class="slide-num">01 · POSITIONING</div>
      <div class="slide-title">${escapeHtml(c.tagline)}</div>
      <div class="slide-foot"><span>${escapeHtml(c.name)}</span><span>${c.year}</span></div>
    </div>
  </article>
  <article class="artifact">
    <div class="artifact-tag"><span>Narrative Arc</span><span class="stamp">02 / 03</span></div>
    <h4>How we say it</h4>
    <p>A three-act story spine the whole surface could hang on — from a site's home page to a social caption.</p>
    <div class="mock-slide" style="--accent: ${c.color};">
      <div class="slide-num">02 · NARRATIVE</div>
      <div class="slide-title">From Category to Character</div>
      <div class="slide-foot"><span>Strategy</span><span>v1.4</span></div>
    </div>
  </article>
  <article class="artifact">
    <div class="artifact-tag"><span>Voice Guide</span><span class="stamp">03 / 03</span></div>
    <h4>The Rules of Tone</h4>
    <p>Ten lines long. Every clause tested with sample copy. Easier to reject than to invent.</p>
    <div class="mock-slide" style="--accent: ${c.color};">
      <div class="slide-num">03 · VOICE</div>
      <div class="slide-title">Say less. Mean more.</div>
      <div class="slide-foot"><span>Voice</span><span>Final</span></div>
    </div>
  </article>
</div>`;

    case 'build':
      return `
<div class="artifacts">
  <article class="artifact">
    <div class="artifact-tag"><span>Site · Home</span><span class="stamp">01 / 03</span></div>
    <h4>The Primary Surface</h4>
    <p>A redesigned home that leads with the idea, not the feature grid. Built to be read first, navigated second.</p>
    <div class="mock-screens" style="--accent: ${c.color};">
      <div class="mock-screen">
        <div class="browser-bar"><span></span><span></span><span></span></div>
        <div class="sk w70"></div>
        <div class="sk accent w40"></div>
        <div class="sk w50"></div>
        <div class="block"></div>
      </div>
      <div class="mock-screen">
        <div class="browser-bar"><span></span><span></span><span></span></div>
        <div class="sk w50"></div>
        <div class="sk w70"></div>
        <div class="block"></div>
        <div class="sk accent w40"></div>
      </div>
    </div>
  </article>
  <article class="artifact">
    <div class="artifact-tag"><span>Platform</span><span class="stamp">02 / 03</span></div>
    <h4>Inner Pages</h4>
    <p>Case studies, product pages, the secondary surface that carries the weight once the home page has done its job.</p>
    <div class="mock-screens" style="--accent: ${c.color};">
      <div class="mock-screen">
        <div class="browser-bar"><span></span><span></span><span></span></div>
        <div class="sk w70"></div>
        <div class="sk w50"></div>
        <div class="sk accent w70"></div>
        <div class="sk w40"></div>
      </div>
      <div class="mock-screen">
        <div class="browser-bar"><span></span><span></span><span></span></div>
        <div class="block"></div>
        <div class="sk w50"></div>
        <div class="sk w70"></div>
      </div>
    </div>
  </article>
  <article class="artifact">
    <div class="artifact-tag"><span>Systems</span><span class="stamp">03 / 03</span></div>
    <h4>Design System</h4>
    <p>A tight component library the in-house team could operate without us. Documentation shorter than the library itself.</p>
    <div class="mock-screens" style="--accent: ${c.color};">
      <div class="mock-screen">
        <div class="sk accent w70"></div>
        <div class="sk w50"></div>
        <div class="sk w40"></div>
        <div class="sk w70"></div>
      </div>
      <div class="mock-screen">
        <div class="block"></div>
        <div class="sk w50"></div>
        <div class="sk w40"></div>
      </div>
    </div>
  </article>
</div>`;

    case 'launch':
      return `
<div class="artifacts">
  <article class="artifact">
    <div class="artifact-tag"><span>Hero · Film</span><span class="stamp">01 / 03</span></div>
    <h4>Launch Film</h4>
    <p>A single 60-second cut that set the tone for everything downstream. Screened internally before any public channel.</p>
    <div class="mock-campaign" style="--accent: ${c.color};">
      <div class="brand">${escapeHtml(c.name)}</div>
      <div>
        <div class="hook">${escapeHtml(c.tagline)}</div>
        <div class="cta">Watch the opening</div>
      </div>
    </div>
  </article>
  <article class="artifact">
    <div class="artifact-tag"><span>Social · OOH</span><span class="stamp">02 / 03</span></div>
    <h4>Campaign Stills</h4>
    <p>A set of twelve still frames that would travel the ${c.region}'s feeds for the launch fortnight.</p>
    <div class="mock-campaign" style="--accent: ${c.color};">
      <div class="brand">Series A · ${c.monthShort}</div>
      <div>
        <div class="hook">The record, opened.</div>
        <div class="cta">${c.day} · ${c.monthShort} · ${c.year}</div>
      </div>
    </div>
  </article>
  <article class="artifact">
    <div class="artifact-tag"><span>Press · Trade</span><span class="stamp">03 / 03</span></div>
    <h4>Trade Announcement</h4>
    <p>A short release, under 200 words, written for the two publications the audience actually reads.</p>
    <div class="mock-campaign" style="--accent: ${c.color};">
      <div class="brand">Press · ${c.year}</div>
      <div>
        <div class="hook">A new chapter for ${escapeHtml(c.name.split(' ')[0])}.</div>
        <div class="cta">Full text →</div>
      </div>
    </div>
  </article>
</div>`;

    case 'results':
      return `
<div class="artifacts">
  <article class="artifact">
    <div class="artifact-tag"><span>Quarter One</span><span class="stamp">01 / 03</span></div>
    <h4>First Ninety Days</h4>
    <p>Early signal, collected weekly. The curve bent in week three — and held.</p>
    <div class="mock-brief">
      <strong>Headline</strong>
      ${c.metrics.growth} growth vs. baseline, across the primary funnel.
    </div>
  </article>
  <article class="artifact">
    <div class="artifact-tag"><span>Audience</span><span class="stamp">02 / 03</span></div>
    <h4>Reach</h4>
    <p>Tracked across owned and earned surfaces. The earned channels responded first.</p>
    <div class="mock-brief">
      <strong>Unique Audience</strong>
      ${c.metrics.reach} — reached inside the first two quarters.
    </div>
  </article>
  <article class="artifact">
    <div class="artifact-tag"><span>Engagement</span><span class="stamp">03 / 03</span></div>
    <h4>Depth, not just width</h4>
    <p>Time on page, replies, returns. The metrics that mean the audience came back on purpose.</p>
    <div class="mock-brief">
      <strong>Quality of Attention</strong>
      Engagement rose ${c.metrics.engagement} against the prior twelve months.
    </div>
  </article>
</div>`;

    default:
      return '';
  }
}

function renderClient(c, globalIndex) {
  const prev = ordered[(globalIndex - 1 + ordered.length) % ordered.length];
  const next = ordered[(globalIndex + 1) % ordered.length];
  const nums = phaseNarratives(c);

  const body = `
<!DOCTYPE html>
<html lang="en" class="chronos">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(c.name)} — Entry No. ${String(globalIndex + 1).padStart(2, '0')} · ${agency.name}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/chronos.css">
</head>
<body class="client-page">
  <div class="starfield"></div>

  <a class="chronicle-return" href="../index.html">
    <span class="arr"></span>
    <span>Return to Chronicle</span>
  </a>
  <div class="entry-index">
    <span>Entry</span>
    <span class="divider"></span>
    <span>No. ${String(globalIndex + 1).padStart(2, '0')} of 32</span>
    <span class="divider"></span>
    <span class="txt">${c.year}</span>
  </div>

  <section class="date-hero">
    <div class="entry-n">Entry No. ${String(globalIndex + 1).padStart(2, '0')} — Filed ${c.day} ${c.monthShort} ${c.year}</div>
    <h1 class="big-date"><span>${c.month}</span> <span class="year">${c.year}</span></h1>
    <div class="client-name">${escapeHtml(c.name)} · <em>"${escapeHtml(c.tagline)}"</em></div>
    <div class="client-sub">
      <span>${escapeHtml(c.location)}</span>
      <span class="dot"></span>
      <span>${escapeHtml(c.industry)}</span>
      <span class="dot"></span>
      <span>${escapeHtml(c.region)}</span>
    </div>
    <div class="dateline">
      <span class="line"></span>
      <span>The Record</span>
      <span class="line"></span>
    </div>
  </section>

  <section class="journey" style="--accent: ${c.color};">
    <div class="journey-spine"></div>

    <article class="phase" data-phase="1">
      <aside class="phase-marker">
        <div class="phase-number">01</div>
        <div class="phase-label">Discovery</div>
        <div class="phase-dateline">Week 1 — Week 3</div>
      </aside>
      <div class="phase-dot"></div>
      <h2>A <em>brief</em>, before a design.</h2>
      <p class="narrative">${nums.discovery}</p>
      ${renderArtifacts('discovery', c)}
    </article>

    <article class="phase" data-phase="2">
      <aside class="phase-marker">
        <div class="phase-number">02</div>
        <div class="phase-label">Strategy</div>
        <div class="phase-dateline">Week 3 — Week 6</div>
      </aside>
      <div class="phase-dot"></div>
      <h2>Positioning, <em>said plainly.</em></h2>
      <p class="narrative">${nums.strategy}</p>
      ${renderArtifacts('strategy', c)}
    </article>

    <article class="phase" data-phase="3">
      <aside class="phase-marker">
        <div class="phase-number">03</div>
        <div class="phase-label">Build</div>
        <div class="phase-dateline">Week 5 — Week 12</div>
      </aside>
      <div class="phase-dot"></div>
      <h2>The <em>surface</em>, measured.</h2>
      <p class="narrative">${nums.build}</p>
      ${renderArtifacts('build', c)}
    </article>

    <article class="phase" data-phase="4">
      <aside class="phase-marker">
        <div class="phase-number">04</div>
        <div class="phase-label">Launch</div>
        <div class="phase-dateline">Week 12 — Week 14</div>
      </aside>
      <div class="phase-dot"></div>
      <h2>Open the <em>chapter.</em></h2>
      <p class="narrative">${nums.launch}</p>
      ${renderArtifacts('launch', c)}
    </article>

    <article class="phase" data-phase="5">
      <aside class="phase-marker">
        <div class="phase-number">05</div>
        <div class="phase-label">Results</div>
        <div class="phase-dateline">Week 14 — Ongoing</div>
      </aside>
      <div class="phase-dot"></div>
      <h2>Quiet, <em>measurable</em> shifts.</h2>
      <p class="narrative">${nums.results}</p>
      ${renderArtifacts('results', c)}
    </article>
  </section>

  <section class="results-slab">
    <div class="eye">— Record of Outcomes —</div>
    <h3>The <em>chronicle</em>, in figures.</h3>
    <div class="results-grid">
      <div class="metric">
        <div class="m-label">Growth</div>
        <div class="m-value">${c.metrics.growth}</div>
        <div class="m-desc">Year-over-year movement across the primary funnel.</div>
      </div>
      <div class="metric">
        <div class="m-label">Reach</div>
        <div class="m-value">${c.metrics.reach}</div>
        <div class="m-desc">Unique audience served across owned and earned surfaces.</div>
      </div>
      <div class="metric">
        <div class="m-label">Engagement</div>
        <div class="m-value">${c.metrics.engagement}</div>
        <div class="m-desc">Time on page, replies, and return visits combined.</div>
      </div>
    </div>
    <div class="pinned-dates">
      <div class="pin">
        <div class="pin-label">Opened</div>
        <div class="pin-date">${c.launchDate}</div>
      </div>
      <div class="pin">
        <div class="pin-label">Follow-up</div>
        <div class="pin-date">${c.followupDate}</div>
      </div>
      <div class="pin">
        <div class="pin-label">Region</div>
        <div class="pin-date">${escapeHtml(c.region)}</div>
      </div>
    </div>
  </section>

  <section class="letter">
    <div class="letter-head">
      <span>A Signed Letter</span>
      <span>No. ${String(globalIndex + 1).padStart(2, '0')} · ${c.year}</span>
    </div>
    <div class="quote-mark">&ldquo;</div>
    <blockquote>${escapeHtml(c.testimonial)}</blockquote>
    <div class="sig">
      <div class="sig-line"></div>
      <div>
        <div class="sig-name">${escapeHtml(c.testimonialAuthor)}</div>
        <div class="sig-title">${escapeHtml(c.name)} · ${escapeHtml(c.location)}</div>
      </div>
    </div>
  </section>

  <nav class="archive-nav">
    <a class="nav-link prev" href="${prev.slug}.html">
      <div class="nl-label"><span class="arrowhead"></span> Previous Entry</div>
      <div class="nl-date">${prev.day} ${prev.monthShort} · ${prev.year}</div>
      <div class="nl-name">${escapeHtml(prev.name)}</div>
    </a>
    <div class="nav-center">
      <span class="count">${String(globalIndex + 1).padStart(2, '0')} / 32</span>
      Current Entry
    </div>
    <a class="nav-link next" href="${next.slug}.html">
      <div class="nl-label">Next Entry <span class="arrowhead"></span></div>
      <div class="nl-date">${next.day} ${next.monthShort} · ${next.year}</div>
      <div class="nl-name">${escapeHtml(next.name)}</div>
    </a>
  </nav>

  <footer class="chron-footer">
    <span class="mk">NOIR &amp; CO.</span>
    <span>A Chronicle · 2023 — 2025</span>
    <span>Entry No. ${String(globalIndex + 1).padStart(2, '0')} of 32</span>
  </footer>

  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/lenis@1.0.45/dist/lenis.min.js"></script>
  <script src="../js/chronos.js"></script>
</body>
</html>`;

  const outPath = path.join(OUT_CLIENTS, `${c.slug}.html`);
  fs.writeFileSync(outPath, body, 'utf8');
  return outPath;
}

// ---------- Run ----------
renderIndex();
ordered.forEach((c, i) => {
  const p = renderClient(c, i);
  console.log('Wrote', path.relative(ROOT, p));
});

console.log(`\nDone. ${ordered.length} client pages + index.html`);
