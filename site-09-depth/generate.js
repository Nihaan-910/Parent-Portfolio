#!/usr/bin/env node
/**
 * NOIR & CO. — SITE 09: DEPTH
 * Generates 32 client HTML pages from clients.json
 */
const fs = require('fs');
const path = require('path');

const DATA = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', '_shared', 'clients.json'), 'utf-8')
);
const CLIENTS = DATA.clients;
const OUT_DIR = path.join(__dirname, 'clients');
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

// Station definitions (mock work across the scene)
function stationsFor(client) {
  const hasSoftware = client.services.some(s => /software|ai|automation/i.test(s));
  const hasSocial = client.services.some(s => /social/i.test(s));
  const hasWeb = client.services.some(s => /web/i.test(s));
  const hasBrand = client.services.some(s => /brand/i.test(s));
  const hasMktg = client.services.some(s => /digital marketing/i.test(s));

  const pool = [
    {
      key: 'brand',
      index: 'I',
      title: 'The brand mark',
      tag: 'Brand · Identity',
      body: `A refined visual system built around ${client.name.split(' ')[0]}'s particular gravity — a logotype that reads quiet but holds the room, a restrained palette, and type that behaves under pressure.`,
      diorama: 'logo'
    },
    {
      key: 'site',
      index: 'II',
      title: 'The digital surface',
      tag: 'Web · Product',
      body: `A site built like an instrument: every state choreographed, every transition motivated, every section sized to carry weight. Built for ${client.industry} audiences who notice detail.`,
      diorama: 'site'
    },
    {
      key: 'campaign',
      index: 'III',
      title: 'Launch campaign',
      tag: 'Strategy · Rollout',
      body: `A four-week beat pattern across paid, earned, and owned channels — sequenced so that each artifact referenced the last without repeating it.`,
      diorama: 'campaign'
    },
    {
      key: 'social',
      index: 'IV',
      title: 'Social surface',
      tag: 'Content · Cadence',
      body: `A content practice built around recurring formats — the kind of posting rhythm that a feed learns to expect and a competitor learns to fear.`,
      diorama: 'social'
    },
    {
      key: 'ai',
      index: 'V',
      title: 'AI automation layer',
      tag: 'Software · AI',
      body: `A quiet backbone of automations — content triage, lead enrichment, asset pipelines — that returns the team's hours to the work only humans do.`,
      diorama: 'ai'
    },
    {
      key: 'dashboard',
      index: 'VI',
      title: 'Operational dashboard',
      tag: 'Software · Ops',
      body: `A single-pane dashboard that collapses six legacy reports into a view that leadership actually opens. Alerts routed to the people who can act on them.`,
      diorama: 'dashboard'
    },
    {
      key: 'copy',
      index: 'VII',
      title: 'The voice',
      tag: 'Editorial',
      body: `Copy guidelines that read like a design system — vocabulary, forbidden words, tonal axes. A voice that scales across thirty contributors without thinning.`,
      diorama: 'copy'
    },
    {
      key: 'film',
      index: 'VIII',
      title: 'Film language',
      tag: 'Production',
      body: `A short film and a set of cut-downs that established the visual register — slow pans, inheritance-era grading, just enough movement to feel alive.`,
      diorama: 'film'
    },
    {
      key: 'data',
      index: 'IX',
      title: 'Attribution model',
      tag: 'Analytics',
      body: `A multi-touch attribution setup that finally lets ${client.name.split(' ')[0]} answer the hard questions about which channels drive the outcomes the board actually cares about.`,
      diorama: 'data'
    },
    {
      key: 'community',
      index: 'X',
      title: 'Community layer',
      tag: 'Growth',
      body: `A private membership space, a public newsletter, and a pair of events a year — a community surface that compounds instead of churns.`,
      diorama: 'community'
    },
    {
      key: 'ops',
      index: 'XI',
      title: 'Revenue operations',
      tag: 'Enablement',
      body: `CRM rebuilt from the ground up, lifecycle stages simplified, and a handoff ritual between marketing and sales that stopped losing deals in the seam.`,
      diorama: 'ops'
    },
    {
      key: 'guidelines',
      index: 'XII',
      title: 'Brand guidelines',
      tag: 'Systems',
      body: `A 160-page volume — part manual, part manifesto — that translates the brand from instinct into a system a fifty-person org can carry forward.`,
      diorama: 'guidelines'
    }
  ];

  // Pick 8-12 stations based on services
  const picks = [];
  if (hasBrand) picks.push('brand', 'guidelines', 'copy');
  if (hasWeb) picks.push('site');
  if (hasSocial) picks.push('social', 'community');
  if (hasMktg) picks.push('campaign', 'data');
  if (hasSoftware) picks.push('ai', 'dashboard', 'ops');
  picks.push('film');

  const seen = new Set();
  const result = picks
    .map(k => pool.find(s => s.key === k))
    .filter(s => s && !seen.has(s.key) && (seen.add(s.key), true));
  return result.slice(0, 10);
}

// Diorama SVG art per station type (tinted with client color)
function dioramaSVG(type, color) {
  const c = color;
  switch (type) {
    case 'logo':
      return `<svg viewBox="0 0 400 400" fill="none">
  <defs><radialGradient id="g1" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${c}" stop-opacity=".4"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>
  <circle cx="200" cy="200" r="170" fill="url(#g1)"/>
  <circle cx="200" cy="200" r="110" stroke="${c}" stroke-width="1" fill="none" opacity=".8"/>
  <circle cx="200" cy="200" r="60" stroke="#C0C0C0" stroke-width="1" fill="none"/>
  <text x="200" y="215" text-anchor="middle" font-family="Cormorant Garamond" font-size="54" font-style="italic" fill="${c}">N</text>
  <line x1="80" y1="320" x2="320" y2="320" stroke="${c}" stroke-width=".5" opacity=".6"/>
  <text x="200" y="345" text-anchor="middle" font-family="Inter" font-size="9" letter-spacing="6" fill="#C0C0C0">IDENTITY</text>
</svg>`;
    case 'site':
      return `<svg viewBox="0 0 400 400" fill="none">
  <rect x="40" y="60" width="320" height="260" fill="#0a0a0a" stroke="${c}" stroke-width="1"/>
  <rect x="50" y="70" width="300" height="30" fill="#111" stroke="#1a1a1a" stroke-width=".5"/>
  <circle cx="65" cy="85" r="3" fill="${c}" opacity=".7"/>
  <circle cx="78" cy="85" r="3" fill="#C0C0C0" opacity=".4"/>
  <circle cx="91" cy="85" r="3" fill="#C0C0C0" opacity=".4"/>
  <rect x="60" y="115" width="180" height="10" fill="${c}" opacity=".9"/>
  <rect x="60" y="135" width="120" height="5" fill="#C0C0C0" opacity=".6"/>
  <rect x="60" y="150" width="220" height="3" fill="#C0C0C0" opacity=".3"/>
  <rect x="60" y="160" width="210" height="3" fill="#C0C0C0" opacity=".3"/>
  <rect x="60" y="170" width="180" height="3" fill="#C0C0C0" opacity=".3"/>
  <rect x="60" y="200" width="80" height="80" fill="#151515" stroke="${c}" stroke-width=".5"/>
  <rect x="150" y="200" width="80" height="80" fill="#151515" stroke="${c}" stroke-width=".5"/>
  <rect x="240" y="200" width="80" height="80" fill="#151515" stroke="${c}" stroke-width=".5"/>
</svg>`;
    case 'campaign':
      return `<svg viewBox="0 0 400 400" fill="none">
  <rect x="60" y="40" width="120" height="170" fill="#0a0a0a" stroke="${c}" stroke-width="1"/>
  <rect x="200" y="80" width="120" height="170" fill="#0a0a0a" stroke="${c}" stroke-width="1"/>
  <rect x="120" y="190" width="120" height="170" fill="#0a0a0a" stroke="${c}" stroke-width="1"/>
  <text x="70" y="90" font-family="Cormorant Garamond" font-size="22" fill="${c}">Week I</text>
  <line x1="70" y1="105" x2="170" y2="105" stroke="${c}" stroke-width=".4" opacity=".5"/>
  <text x="210" y="130" font-family="Cormorant Garamond" font-size="22" fill="${c}">Week II</text>
  <line x1="210" y1="145" x2="310" y2="145" stroke="${c}" stroke-width=".4" opacity=".5"/>
  <text x="130" y="240" font-family="Cormorant Garamond" font-size="22" fill="${c}">Week III</text>
  <line x1="130" y1="255" x2="230" y2="255" stroke="${c}" stroke-width=".4" opacity=".5"/>
</svg>`;
    case 'social':
      return `<svg viewBox="0 0 400 400" fill="none">
  <rect x="110" y="60" width="180" height="280" rx="20" fill="#0a0a0a" stroke="${c}" stroke-width="1.2"/>
  <rect x="125" y="80" width="150" height="20" fill="#111"/>
  <circle cx="140" cy="90" r="6" fill="${c}" opacity=".8"/>
  <rect x="155" y="86" width="40" height="3" fill="#C0C0C0" opacity=".5"/>
  <rect x="125" y="115" width="150" height="130" fill="#111"/>
  <circle cx="200" cy="180" r="32" stroke="${c}" stroke-width="1" fill="none"/>
  <line x1="170" y1="180" x2="230" y2="180" stroke="${c}" stroke-width=".5"/>
  <line x1="200" y1="150" x2="200" y2="210" stroke="${c}" stroke-width=".5"/>
  <rect x="125" y="260" width="100" height="5" fill="#C0C0C0" opacity=".6"/>
  <rect x="125" y="272" width="140" height="3" fill="#C0C0C0" opacity=".3"/>
  <rect x="125" y="282" width="120" height="3" fill="#C0C0C0" opacity=".3"/>
</svg>`;
    case 'ai':
      return `<svg viewBox="0 0 400 400" fill="none">
  <circle cx="200" cy="200" r="140" stroke="${c}" stroke-width=".6" opacity=".4" fill="none"/>
  <circle cx="200" cy="200" r="95" stroke="${c}" stroke-width=".6" opacity=".6" fill="none"/>
  <circle cx="200" cy="200" r="50" stroke="${c}" stroke-width="1" fill="none"/>
  <circle cx="200" cy="200" r="5" fill="${c}"/>
  <g stroke="${c}" stroke-width=".5" opacity=".8">
    <line x1="60" y1="200" x2="150" y2="200"/>
    <line x1="250" y1="200" x2="340" y2="200"/>
    <line x1="200" y1="60" x2="200" y2="150"/>
    <line x1="200" y1="250" x2="200" y2="340"/>
  </g>
  <g fill="${c}">
    <circle cx="60" cy="200" r="3"/>
    <circle cx="340" cy="200" r="3"/>
    <circle cx="200" cy="60" r="3"/>
    <circle cx="200" cy="340" r="3"/>
    <circle cx="105" cy="105" r="2"/>
    <circle cx="295" cy="105" r="2"/>
    <circle cx="105" cy="295" r="2"/>
    <circle cx="295" cy="295" r="2"/>
  </g>
</svg>`;
    case 'dashboard':
      return `<svg viewBox="0 0 400 400" fill="none">
  <rect x="40" y="50" width="320" height="300" fill="#0a0a0a" stroke="${c}" stroke-width="1"/>
  <rect x="60" y="70" width="90" height="60" fill="#111" stroke="#1a1a1a"/>
  <text x="105" y="105" text-anchor="middle" font-family="Cormorant Garamond" font-size="24" fill="${c}">284%</text>
  <rect x="160" y="70" width="90" height="60" fill="#111" stroke="#1a1a1a"/>
  <text x="205" y="105" text-anchor="middle" font-family="Cormorant Garamond" font-size="24" fill="${c}">12M</text>
  <rect x="260" y="70" width="90" height="60" fill="#111" stroke="#1a1a1a"/>
  <text x="305" y="105" text-anchor="middle" font-family="Cormorant Garamond" font-size="24" fill="${c}">147</text>
  <polyline points="60,290 100,250 140,270 180,220 220,240 260,200 300,210 340,180" stroke="${c}" stroke-width="1" fill="none"/>
  <g fill="${c}"><circle cx="60" cy="290" r="2"/><circle cx="100" cy="250" r="2"/><circle cx="140" cy="270" r="2"/><circle cx="180" cy="220" r="2"/><circle cx="220" cy="240" r="2"/><circle cx="260" cy="200" r="2"/><circle cx="300" cy="210" r="2"/><circle cx="340" cy="180" r="2"/></g>
  <line x1="60" y1="310" x2="340" y2="310" stroke="#C0C0C0" stroke-width=".4" opacity=".3"/>
</svg>`;
    case 'copy':
      return `<svg viewBox="0 0 400 400" fill="none">
  <rect x="70" y="60" width="260" height="280" fill="#0a0a0a" stroke="${c}" stroke-width="1"/>
  <text x="90" y="110" font-family="Cormorant Garamond" font-size="28" fill="${c}" font-style="italic">"...voice"</text>
  <g stroke="#C0C0C0" stroke-width=".4" opacity=".4">
    <line x1="90" y1="140" x2="310" y2="140"/>
    <line x1="90" y1="155" x2="310" y2="155"/>
    <line x1="90" y1="170" x2="290" y2="170"/>
    <line x1="90" y1="185" x2="310" y2="185"/>
    <line x1="90" y1="200" x2="270" y2="200"/>
    <line x1="90" y1="230" x2="310" y2="230"/>
    <line x1="90" y1="245" x2="310" y2="245"/>
    <line x1="90" y1="260" x2="290" y2="260"/>
    <line x1="90" y1="275" x2="310" y2="275"/>
    <line x1="90" y1="290" x2="260" y2="290"/>
  </g>
  <text x="90" y="320" font-family="Inter" font-size="9" letter-spacing="5" fill="${c}">— EDITORIAL VOICE</text>
</svg>`;
    case 'film':
      return `<svg viewBox="0 0 400 400" fill="none">
  <rect x="40" y="110" width="320" height="180" fill="#050505" stroke="${c}" stroke-width="1"/>
  <g fill="#0a0a0a" stroke="${c}" stroke-width=".5">
    <rect x="50" y="120" width="20" height="15"/>
    <rect x="50" y="265" width="20" height="15"/>
    <rect x="330" y="120" width="20" height="15"/>
    <rect x="330" y="265" width="20" height="15"/>
  </g>
  <polygon points="180,160 180,240 240,200" fill="${c}" opacity=".8"/>
  <circle cx="200" cy="200" r="60" stroke="${c}" stroke-width=".6" opacity=".4" fill="none"/>
  <line x1="40" y1="320" x2="360" y2="320" stroke="${c}" stroke-width=".4" opacity=".4"/>
  <text x="200" y="345" text-anchor="middle" font-family="Inter" font-size="9" letter-spacing="5" fill="#C0C0C0">FILM · 00:42</text>
</svg>`;
    case 'data':
      return `<svg viewBox="0 0 400 400" fill="none">
  <rect x="50" y="60" width="300" height="280" fill="#0a0a0a" stroke="${c}" stroke-width="1"/>
  <g opacity=".8">
    <rect x="80" y="260" width="30" height="60" fill="${c}" opacity=".35"/>
    <rect x="120" y="220" width="30" height="100" fill="${c}" opacity=".5"/>
    <rect x="160" y="180" width="30" height="140" fill="${c}" opacity=".65"/>
    <rect x="200" y="140" width="30" height="180" fill="${c}" opacity=".75"/>
    <rect x="240" y="160" width="30" height="160" fill="${c}" opacity=".85"/>
    <rect x="280" y="100" width="30" height="220" fill="${c}"/>
  </g>
  <line x1="80" y1="320" x2="320" y2="320" stroke="#C0C0C0" stroke-width=".5" opacity=".5"/>
  <text x="80" y="85" font-family="Cormorant Garamond" font-size="14" fill="${c}" font-style="italic">Attribution, Q4</text>
</svg>`;
    case 'community':
      return `<svg viewBox="0 0 400 400" fill="none">
  <circle cx="200" cy="200" r="8" fill="${c}"/>
  <g stroke="${c}" stroke-width=".4" opacity=".5" fill="none">
    <circle cx="200" cy="200" r="60"/>
    <circle cx="200" cy="200" r="120"/>
    <circle cx="200" cy="200" r="170"/>
  </g>
  <g fill="${c}">
    <circle cx="260" cy="200" r="4"/><circle cx="140" cy="200" r="4"/>
    <circle cx="200" cy="260" r="4"/><circle cx="200" cy="140" r="4"/>
    <circle cx="245" cy="155" r="4"/><circle cx="155" cy="245" r="4"/>
    <circle cx="320" cy="200" r="5"/><circle cx="80" cy="200" r="5"/>
    <circle cx="200" cy="320" r="5"/><circle cx="200" cy="80" r="5"/>
    <circle cx="290" cy="110" r="5"/><circle cx="110" cy="290" r="5"/>
    <circle cx="290" cy="290" r="5"/><circle cx="110" cy="110" r="5"/>
  </g>
</svg>`;
    case 'ops':
      return `<svg viewBox="0 0 400 400" fill="none">
  <rect x="60" y="80" width="80" height="80" fill="#0a0a0a" stroke="${c}"/>
  <rect x="260" y="80" width="80" height="80" fill="#0a0a0a" stroke="${c}"/>
  <rect x="60" y="240" width="80" height="80" fill="#0a0a0a" stroke="${c}"/>
  <rect x="260" y="240" width="80" height="80" fill="#0a0a0a" stroke="${c}"/>
  <circle cx="200" cy="200" r="30" fill="${c}" opacity=".8"/>
  <g stroke="${c}" stroke-width=".6">
    <line x1="140" y1="120" x2="175" y2="180"/>
    <line x1="260" y1="120" x2="225" y2="180"/>
    <line x1="140" y1="280" x2="175" y2="220"/>
    <line x1="260" y1="280" x2="225" y2="220"/>
  </g>
  <text x="200" y="205" text-anchor="middle" font-family="Cormorant Garamond" font-size="14" fill="#050505">OPS</text>
</svg>`;
    case 'guidelines':
      return `<svg viewBox="0 0 400 400" fill="none">
  <rect x="80" y="70" width="160" height="260" fill="#0a0a0a" stroke="${c}" stroke-width="1"/>
  <rect x="130" y="90" width="180" height="260" fill="#111" stroke="${c}" stroke-width="1"/>
  <text x="150" y="130" font-family="Cormorant Garamond" font-size="32" fill="${c}" font-style="italic">N</text>
  <line x1="150" y1="145" x2="290" y2="145" stroke="${c}" stroke-width=".5"/>
  <g stroke="#C0C0C0" stroke-width=".4" opacity=".4">
    <line x1="150" y1="170" x2="290" y2="170"/>
    <line x1="150" y1="185" x2="290" y2="185"/>
    <line x1="150" y1="200" x2="270" y2="200"/>
    <line x1="150" y1="215" x2="290" y2="215"/>
    <line x1="150" y1="230" x2="250" y2="230"/>
    <line x1="150" y1="260" x2="290" y2="260"/>
    <line x1="150" y1="275" x2="290" y2="275"/>
    <line x1="150" y1="290" x2="270" y2="290"/>
  </g>
  <text x="150" y="325" font-family="Inter" font-size="9" letter-spacing="4" fill="${c}">VOL 01 — BRAND SYSTEM</text>
</svg>`;
    default:
      return `<svg viewBox="0 0 400 400"><circle cx="200" cy="200" r="80" stroke="${c}" fill="none"/></svg>`;
  }
}

function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

function hexToRgba(hex, a){
  hex = hex.replace('#','');
  if(hex.length===3) hex = hex.split('').map(c=>c+c).join('');
  const r=parseInt(hex.substr(0,2),16),g=parseInt(hex.substr(2,2),16),b=parseInt(hex.substr(4,2),16);
  return `rgba(${r},${g},${b},${a})`;
}

function generateClient(client, prev, next, idx, total) {
  const stations = stationsFor(client);
  const tint = client.color;
  const tintSoft = hexToRgba(tint, 0.28);
  const tintGhost = hexToRgba(tint, 0.12);

  const stationHTML = stations.map((s, i) => {
    const align = i % 3 === 0 ? 'align-left' : (i % 3 === 1 ? 'align-right' : 'align-left');
    const alignClass = i % 2 === 0 ? 'align-left' : 'align-right';
    return `
  <section class="station ${alignClass}">
    <div class="station-inner reveal">
      <div class="station-index">${esc(s.index)} · STATION</div>
      <div class="station-plaque">
        <h2 class="station-title">${esc(s.title)}</h2>
        <p class="station-body">${esc(s.body)}</p>
        <div class="station-tag">${esc(s.tag)}</div>
      </div>
    </div>
    <div class="diorama reveal" data-layer="5">
      <div class="diorama-stage">
        <div class="diorama-shadow"></div>
        <div class="diorama-floor"></div>
        <div class="diorama-float">
          ${dioramaSVG(s.diorama, tint)}
        </div>
      </div>
    </div>
  </section>`;
  }).join('\n');

  const prevHTML = prev ? `
    <a class="room-nav-card" data-hover data-href="${esc(prev.slug)}.html" style="--tint-ghost: ${hexToRgba(prev.color, 0.1)}">
      <div class="ghost"></div>
      <div class="mini-mono"></div>
      <div class="pos">← PREVIOUS ROOM · ${esc(prev.id)}</div>
      <div class="nm">${esc(prev.name)}</div>
      <div class="tg">${esc(prev.tagline)}</div>
      <div class="loc">${esc(prev.location)}</div>
    </a>` : `<div></div>`;
  const nextHTML = next ? `
    <a class="room-nav-card" data-hover data-href="${esc(next.slug)}.html" style="--tint-ghost: ${hexToRgba(next.color, 0.1)}">
      <div class="ghost"></div>
      <div class="mini-mono"></div>
      <div class="pos">NEXT ROOM · ${esc(next.id)} →</div>
      <div class="nm">${esc(next.name)}</div>
      <div class="tg">${esc(next.tagline)}</div>
      <div class="loc">${esc(next.location)}</div>
    </a>` : `<div></div>`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(client.name)} — NOIR & CO. · Room ${esc(client.id)}</title>
<meta name="description" content="${esc(client.description || client.tagline)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@200;300;400;500&display=swap">
<link rel="stylesheet" href="../styles.css">
<style>
  :root{
    --tint: ${tint};
    --tint-soft: ${tintSoft};
    --tint-ghost: ${tintGhost};
  }
  .stage{--tint-soft: ${tintSoft};}
  .sun{background: radial-gradient(circle, ${hexToRgba(tint,0.38)} 0%, ${hexToRgba(tint,0.1)} 30%, transparent 60%);}
  .sun-disc{border-color: ${hexToRgba(tint,0.6)}; box-shadow: 0 0 80px ${hexToRgba(tint,0.25)}, inset 0 0 60px ${hexToRgba(tint,0.15)};}
  .monolith{border-color: ${hexToRgba(tint,0.5)}; box-shadow: inset 0 0 20px ${hexToRgba(tint,0.12)}, 0 0 40px rgba(0,0,0,0.6);}
  .monolith::before{color: ${tint};}
  .fog-1{background: linear-gradient(180deg, transparent 0%, rgba(40,40,50,0.35) 45%, ${hexToRgba(tint, 0.18)} 100%);}
  .fog-3{background: radial-gradient(ellipse at 60% 50%, ${hexToRgba(tint, 0.14)} 0%, transparent 70%);}
  .hero-client-id, .station-tag, .station-index, .pillar-value, .pillar-inscription,
  .testimonial-quote .author, .testimonial-quote .mark, .enter-hint, .room-idx{color: ${tint};}
  .pillar{border-color: ${hexToRgba(tint,0.35)};}
  .pillar-cap{border-color: ${hexToRgba(tint,0.4)};}
  .pillar-base{border-color: ${hexToRgba(tint,0.3)};}
  .pillar::before{border-color: ${hexToRgba(tint,0.2)};}
  .hero-client-meta span + span::before{background: ${tint};}
  .hero-scroll-hint .line{background: linear-gradient(180deg, ${tint} 0%, transparent 100%);}
  .station-plaque::before{border-color: ${hexToRgba(tint,0.25)};}
  .room-nav-card:hover{border-color: ${tint};}
  .testimonial-spotlight{background: linear-gradient(180deg, ${hexToRgba(tint,0.14)} 0%, transparent 60%);}
</style>
</head>
<body data-page="client" class="client-page">

<div class="cursor"></div>
<div class="cursor-dot"></div>

<!-- Stage -->
<div class="stage room-tinted" aria-hidden="true">
  <div class="layer layer-1" data-layer="1">
    <div class="sun"></div>
    <div class="sun-disc"></div>
    <div class="starfield"></div>
  </div>
  <div class="layer layer-2" data-layer="2">
    <svg class="skyline-far" viewBox="0 0 1600 400" preserveAspectRatio="none">
      <defs><linearGradient id="farFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0a0a"/><stop offset="1" stop-color="#020203"/></linearGradient></defs>
      <path d="M0,400 L0,280 L60,280 L60,230 L130,230 L130,290 L200,290 L200,210 L250,210 L250,260 L330,260 L330,180 L400,180 L400,240 L470,240 L470,150 L540,150 L540,220 L640,220 L640,170 L720,170 L720,250 L800,250 L800,120 L870,120 L870,200 L950,200 L950,170 L1030,170 L1030,240 L1100,240 L1100,190 L1190,190 L1190,260 L1280,260 L1280,170 L1360,170 L1360,220 L1440,220 L1440,180 L1520,180 L1520,250 L1600,250 L1600,400 Z"
            fill="url(#farFill)" stroke="${tint}" stroke-width=".5" opacity=".9"/>
    </svg>
  </div>
  <div class="layer layer-3" data-layer="3">
    <div class="monoliths">
      <div class="monolith" data-num="${client.id}" style="height:180px;"></div>
      <div class="monolith" data-num="${prev?prev.id:'--'}" style="height:260px;"></div>
      <div class="monolith" data-num="${next?next.id:'--'}" style="height:210px;"></div>
      <div class="monolith" data-num="${client.id}" style="height:240px;"></div>
      <div class="monolith" data-num="${prev?prev.id:'--'}" style="height:190px;"></div>
      <div class="monolith" data-num="${next?next.id:'--'}" style="height:250px;"></div>
      <div class="monolith" data-num="${client.id}" style="height:220px;"></div>
    </div>
  </div>
  <div class="layer layer-4" data-layer="4">
    <svg class="skyline-near" viewBox="0 0 1600 500" preserveAspectRatio="none">
      <defs><linearGradient id="nearFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#080808"/><stop offset="1" stop-color="#010102"/></linearGradient></defs>
      <path d="M0,500 L0,360 L90,360 L90,300 L170,300 L170,380 L260,380 L260,280 L350,280 L350,350 L430,350 L430,260 L540,260 L540,340 L650,340 L650,290 L760,290 L760,380 L860,380 L860,270 L970,270 L970,340 L1070,340 L1070,300 L1180,300 L1180,370 L1280,370 L1280,280 L1380,280 L1380,350 L1480,350 L1480,310 L1600,310 L1600,500 Z"
            fill="url(#nearFill)" stroke="${tint}" stroke-width=".6" opacity=".95"/>
    </svg>
    <div class="fog fog-1"></div>
    <div class="fog fog-2"></div>
    <div class="fog fog-3"></div>
  </div>
</div>

<div class="vignette"></div>

<a class="exit-link" data-hover href="../index.html"><span class="arrow"></span> exit room</a>

<div class="ui-top-right">
  <div class="depth-meter"><div class="depth-meter-fill"></div></div>
  <div class="room-counter"><span class="current">${esc(client.id)}</span> <span class="total">/ ${total}</span></div>
</div>

<div class="ui-bottom-center">
  <span>scroll to descend</span>
  <span class="dot"></span>
  <span>room ${esc(client.id)}</span>
</div>

<!-- Scroll scenes -->
<main class="scroll-scenes">

  <!-- Hero scene (100vh) -->
  <section class="hero-scene">
    <div class="hero-plaque reveal">
      <div class="hero-client-id">ROOM ${esc(client.id)} · ${esc(client.region.toUpperCase())}</div>
      <h1 class="hero-client-name">${esc(client.name)}</h1>
      <div class="hero-client-tagline">${esc(client.tagline)}</div>
      <div class="hero-client-meta">
        <span>${esc(client.industry)}</span>
        <span>${esc(client.location)}</span>
        <span>Since ${esc(client.year)}</span>
      </div>
    </div>
    <div class="hero-scroll-hint">
      <span>scroll</span>
      <span class="line"></span>
    </div>
  </section>

  ${stationHTML}

  <!-- Metrics room -->
  <section class="metrics-room">
    <div class="metrics-intro reveal">
      <div class="eyebrow">THE METRICS ROOM · OUTCOME</div>
      <h2 class="title">What the work moved.</h2>
    </div>
    <div class="metrics-floor">
      <div class="metrics-pillars">
        <div class="pillar reveal">
          <div class="pillar-cap"></div>
          <div class="pillar-inscription">I.</div>
          <div class="pillar-value">${esc(client.metrics.growth)}</div>
          <div class="pillar-label">GROWTH</div>
          <div class="pillar-base"></div>
        </div>
        <div class="pillar reveal">
          <div class="pillar-cap"></div>
          <div class="pillar-inscription">II.</div>
          <div class="pillar-value">${esc(client.metrics.reach)}</div>
          <div class="pillar-label">AUDIENCE REACH</div>
          <div class="pillar-base"></div>
        </div>
        <div class="pillar reveal">
          <div class="pillar-cap"></div>
          <div class="pillar-inscription">III.</div>
          <div class="pillar-value">${esc(client.metrics.engagement)}</div>
          <div class="pillar-label">ENGAGEMENT</div>
          <div class="pillar-base"></div>
        </div>
      </div>
    </div>
  </section>

  <!-- Testimonial chamber -->
  <section class="testimonial-chamber">
    <div class="testimonial-spotlight"></div>
    <div class="testimonial-quote reveal">
      <div class="mark">&ldquo;</div>
      <div class="body">${esc(client.testimonial)}</div>
      <div class="author">— ${esc(client.testimonialAuthor)}</div>
    </div>
  </section>

  <!-- Exit scene with prev/next -->
  <section class="exit-scene">
    <div class="reveal">
      <div class="eyebrow">THE EXIT · CONTINUE</div>
      <h2 class="title">Step into the next room.</h2>
    </div>
    <div class="room-nav reveal">
      ${prevHTML}
      ${nextHTML}
    </div>
    <a class="home-return" data-hover href="../index.html">
      <span class="dot"></span>
      <span>return to the foyer</span>
      <span class="dot"></span>
    </a>
  </section>

</main>

<div class="dive-flash"></div>
<div class="dive-overlay"></div>

<script src="../data.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@studio-freight/lenis@1.0.42/dist/lenis.min.js"></script>
<script src="../app.js"></script>
</body>
</html>`;
}

// Generate all files
const total = CLIENTS.length;
let generated = 0;
CLIENTS.forEach((client, i) => {
  const prev = CLIENTS[i === 0 ? total - 1 : i - 1];
  const next = CLIENTS[(i + 1) % total];
  const html = generateClient(client, prev, next, i, total);
  const out = path.join(OUT_DIR, `${client.slug}.html`);
  fs.writeFileSync(out, html, 'utf-8');
  generated++;
  console.log(`  wrote ${client.slug}.html`);
});

console.log(`\nGenerated ${generated} client pages.`);
