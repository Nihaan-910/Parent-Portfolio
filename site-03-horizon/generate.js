#!/usr/bin/env node
/* ============================================================
   HORIZON — NOIR & CO. | ISSUE I
   Page generator. Reads ../_shared/clients.json and emits:
   - index.html (cover + 32 horizontal spreads)
   - clients/<slug>.html (32 editorial pages)
   ============================================================ */

const fs = require('fs');
const path = require('path');

const ROOT     = __dirname;
const DATA     = path.join(ROOT, '..', '_shared', 'clients.json');
const CLI_DIR  = path.join(ROOT, 'clients');

const payload  = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const AGENCY   = payload.agency;
const CLIENTS  = payload.clients;

// ---------- helpers ----------
const esc = (s) => String(s || '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const twoDigit = (n) => String(n).padStart(2, '0');

const romanize = (num) => {
  const map = [
    [1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],
    [100,'C'],[90,'XC'],[50,'L'],[40,'XL'],
    [10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']
  ];
  let out = '';
  for (const [v, s] of map) { while (num >= v) { out += s; num -= v; } }
  return out;
};

// Deterministic-ish hash from string
const hash = (s) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
};

// ---------- portrait mark (right page of each spread) ----------
function portraitSVG(client) {
  const h = hash(client.slug);
  const initials = client.name.split(' ').map(w => w[0]).slice(0, 3).join('');
  const variant = h % 5;
  // Use silver and a ghost of the client color (very desaturated)
  const accent = 'rgba(184,184,184,0.85)';
  const ink = '#ededed';

  if (variant === 0) {
    // Concentric circles — like a seal
    return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="88" fill="none" stroke="${accent}" stroke-width="0.75"/>
      <circle cx="100" cy="100" r="64" fill="none" stroke="${accent}" stroke-width="0.5"/>
      <circle cx="100" cy="100" r="40" fill="none" stroke="${accent}" stroke-width="0.5"/>
      <text x="100" y="108" text-anchor="middle" font-family="EB Garamond, Georgia, serif"
            font-size="34" font-style="italic" fill="${ink}">${esc(initials)}</text>
    </svg>`;
  }

  if (variant === 1) {
    // Plus-rule cross — editorial
    return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <line x1="20" y1="100" x2="180" y2="100" stroke="${accent}" stroke-width="0.5"/>
      <line x1="100" y1="20" x2="100" y2="180" stroke="${accent}" stroke-width="0.5"/>
      <rect x="30" y="30" width="140" height="140" fill="none" stroke="${accent}" stroke-width="0.5"/>
      <text x="100" y="108" text-anchor="middle" font-family="EB Garamond, Georgia, serif"
            font-size="42" fill="${ink}">${esc(initials)}</text>
    </svg>`;
  }

  if (variant === 2) {
    // Stacked horizontal rules — like a ledger
    return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      ${Array.from({ length: 9 }).map((_, i) =>
        `<line x1="30" y1="${40 + i * 15}" x2="170" y2="${40 + i * 15}" stroke="${accent}" stroke-width="0.4"/>`
      ).join('')}
      <text x="100" y="108" text-anchor="middle" font-family="EB Garamond, Georgia, serif"
            font-size="44" font-style="italic" fill="${ink}">${esc(initials)}</text>
    </svg>`;
  }

  if (variant === 3) {
    // Triangle / arch — like a monogram cartouche
    return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <path d="M 40 170 L 100 30 L 160 170 Z" fill="none" stroke="${accent}" stroke-width="0.6"/>
      <line x1="40" y1="170" x2="160" y2="170" stroke="${accent}" stroke-width="0.4"/>
      <text x="100" y="128" text-anchor="middle" font-family="EB Garamond, Georgia, serif"
            font-size="36" fill="${ink}">${esc(initials)}</text>
    </svg>`;
  }

  // variant 4: Roman numeral monogram with frame
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <rect x="28" y="28" width="144" height="144" fill="none" stroke="${accent}" stroke-width="0.6"/>
    <rect x="38" y="38" width="124" height="124" fill="none" stroke="${accent}" stroke-width="0.3"/>
    <text x="100" y="95" text-anchor="middle" font-family="EB Garamond, Georgia, serif"
          font-size="18" letter-spacing="4" fill="${accent}">No.</text>
    <text x="100" y="140" text-anchor="middle" font-family="EB Garamond, Georgia, serif"
          font-size="46" font-style="italic" fill="${ink}">${esc(romanize(parseInt(client.id, 10)))}</text>
  </svg>`;
}

// ---------- plate renderers (SVG mocks for client pages) ----------
function plateWebsite(client) {
  const c = client.color;
  return `<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="800" height="500" fill="#0f0f0f"/>
    <rect x="0" y="0" width="800" height="40" fill="none" stroke="#b8b8b8" stroke-width="0.5"/>
    <line x1="0" y1="40" x2="800" y2="40" stroke="#b8b8b8" stroke-width="0.5"/>
    <text x="24" y="26" font-family="EB Garamond, serif" font-size="14" fill="#ededed">${esc(client.name)}</text>
    <text x="620" y="26" font-family="Inter, sans-serif" font-size="9" letter-spacing="3" fill="#b8b8b8">WORK · ABOUT · CONTACT</text>
    <text x="60" y="220" font-family="EB Garamond, serif" font-size="72" fill="#ededed" letter-spacing="-1">${esc(client.tagline.split(' ').slice(0, 2).join(' '))}</text>
    <text x="60" y="270" font-family="EB Garamond, serif" font-size="72" font-style="italic" fill="#b8b8b8" letter-spacing="-1">${esc(client.tagline.split(' ').slice(2).join(' ') || '—')}</text>
    <line x1="60" y1="320" x2="140" y2="320" stroke="${c}" stroke-width="1"/>
    <text x="60" y="360" font-family="Inter, sans-serif" font-size="10" letter-spacing="3" fill="#8a8a8a">SCROLL TO CONTINUE</text>
    <rect x="600" y="120" width="160" height="220" fill="none" stroke="#b8b8b8" stroke-width="0.5"/>
    <circle cx="680" cy="230" r="40" fill="none" stroke="${c}" stroke-width="0.6" opacity="0.7"/>
    <line x1="0" y1="460" x2="800" y2="460" stroke="#b8b8b8" stroke-width="0.3"/>
    <text x="60" y="482" font-family="Inter, sans-serif" font-size="9" letter-spacing="3" fill="#8a8a8a">© ${esc(client.year)} ${esc(client.name.toUpperCase())}</text>
  </svg>`;
}

function plateMobile(client) {
  const c = client.color;
  return `<svg viewBox="0 0 360 560" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="360" height="560" fill="#0f0f0f"/>
    <rect x="30" y="30" width="300" height="500" rx="28" fill="none" stroke="#b8b8b8" stroke-width="0.6"/>
    <rect x="30" y="30" width="300" height="60" fill="none" stroke="#b8b8b8" stroke-width="0.4"/>
    <text x="50" y="66" font-family="EB Garamond, serif" font-size="12" fill="#ededed">${esc(client.name)}</text>
    <text x="280" y="66" font-family="Inter, sans-serif" font-size="8" fill="#b8b8b8">MENU</text>
    <text x="50" y="180" font-family="EB Garamond, serif" font-size="42" fill="#ededed" letter-spacing="-0.5">${esc((client.name.split(' ')[0] || ''))}</text>
    <text x="50" y="220" font-family="EB Garamond, serif" font-size="42" font-style="italic" fill="#b8b8b8" letter-spacing="-0.5">${esc(client.name.split(' ').slice(1).join(' ') || '—')}</text>
    <line x1="50" y1="250" x2="110" y2="250" stroke="${c}" stroke-width="1"/>
    <text x="50" y="280" font-family="EB Garamond, serif" font-size="11" font-style="italic" fill="#8a8a8a">${esc(client.tagline)}</text>
    <rect x="50" y="320" width="260" height="120" fill="none" stroke="#b8b8b8" stroke-width="0.4"/>
    <text x="50" y="470" font-family="Inter, sans-serif" font-size="8" letter-spacing="3" fill="#8a8a8a">VIEW COLLECTION</text>
    <line x1="50" y1="480" x2="80" y2="480" stroke="#ededed" stroke-width="0.5"/>
    <line x1="130" y1="520" x2="230" y2="520" stroke="#b8b8b8" stroke-width="0.4"/>
  </svg>`;
}

function plateDashboard(client) {
  const c = client.color;
  const bars = Array.from({length: 12}).map((_, i) => {
    const h = 30 + ((hash(client.slug + i) % 90));
    return `<rect x="${60 + i * 50}" y="${340 - h}" width="28" height="${h}" fill="none" stroke="${c}" stroke-width="0.6" opacity="0.75"/>`;
  }).join('');
  return `<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="800" height="500" fill="#0f0f0f"/>
    <rect x="30" y="30" width="740" height="440" fill="none" stroke="#b8b8b8" stroke-width="0.5"/>
    <text x="50" y="68" font-family="EB Garamond, serif" font-size="20" font-style="italic" fill="#ededed">${esc(client.name)} Dashboard</text>
    <line x1="50" y1="90" x2="750" y2="90" stroke="#b8b8b8" stroke-width="0.3"/>
    <text x="50" y="120" font-family="Inter, sans-serif" font-size="9" letter-spacing="3" fill="#b8b8b8">OVERVIEW / PERFORMANCE / ${twoDigit(new Date().getMonth() + 1)} · ${esc(client.year)}</text>
    <text x="50" y="170" font-family="EB Garamond, serif" font-size="52" fill="#ededed" letter-spacing="-1">${esc(client.metrics.growth)}</text>
    <text x="50" y="195" font-family="Inter, sans-serif" font-size="9" letter-spacing="3" fill="#8a8a8a">GROWTH · TRAILING 12 MO.</text>
    <line x1="50" y1="220" x2="180" y2="220" stroke="${c}" stroke-width="0.8"/>
    <rect x="50" y="260" width="700" height="1" fill="#b8b8b8" opacity="0.4"/>
    ${bars}
    <line x1="50" y1="340" x2="750" y2="340" stroke="#b8b8b8" stroke-width="0.4"/>
    <text x="50" y="400" font-family="Inter, sans-serif" font-size="9" letter-spacing="3" fill="#8a8a8a">JAN  FEB  MAR  APR  MAY  JUN  JUL  AUG  SEP  OCT  NOV  DEC</text>
    <text x="600" y="440" font-family="EB Garamond, serif" font-size="11" font-style="italic" fill="#b8b8b8">Reach ${esc(client.metrics.reach)}</text>
  </svg>`;
}

function plateSocial(client) {
  const c = client.color;
  const tiles = [];
  for (let i = 0; i < 9; i++) {
    const row = Math.floor(i / 3);
    const col = i % 3;
    const x = 80 + col * 220;
    const y = 60 + row * 140;
    const v = (hash(client.slug + i) % 4);
    let inner = '';
    if (v === 0) {
      inner = `<line x1="${x+20}" y1="${y+60}" x2="${x+180}" y2="${y+60}" stroke="${c}" stroke-width="0.5" opacity="0.8"/>
               <text x="${x+100}" y="${y+85}" text-anchor="middle" font-family="EB Garamond, serif" font-size="16" font-style="italic" fill="#ededed">No. ${twoDigit(i+1)}</text>`;
    } else if (v === 1) {
      inner = `<circle cx="${x+100}" cy="${y+60}" r="28" fill="none" stroke="${c}" stroke-width="0.5" opacity="0.8"/>
               <text x="${x+100}" y="${y+66}" text-anchor="middle" font-family="EB Garamond, serif" font-size="14" fill="#ededed">${esc(client.name[0])}</text>`;
    } else if (v === 2) {
      inner = `<text x="${x+100}" y="${y+72}" text-anchor="middle" font-family="EB Garamond, serif" font-size="28" fill="#ededed" letter-spacing="-0.5">${esc((client.name.split(' ')[0]||'').slice(0, 6))}</text>`;
    } else {
      inner = `<rect x="${x+40}" y="${y+30}" width="120" height="60" fill="none" stroke="${c}" stroke-width="0.4" opacity="0.7"/>
               <text x="${x+100}" y="${y+66}" text-anchor="middle" font-family="EB Garamond, serif" font-size="11" font-style="italic" fill="#b8b8b8">${esc(client.tagline.split(' ')[0] || '—')}</text>`;
    }
    tiles.push(`<rect x="${x}" y="${y}" width="200" height="120" fill="none" stroke="#b8b8b8" stroke-width="0.4"/>${inner}`);
  }
  return `<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="800" height="500" fill="#0f0f0f"/>
    <text x="80" y="35" font-family="Inter, sans-serif" font-size="9" letter-spacing="3" fill="#b8b8b8">@${esc(client.slug.replace(/-/g,''))}</text>
    <text x="720" y="35" font-family="Inter, sans-serif" font-size="9" letter-spacing="3" fill="#8a8a8a" text-anchor="end">FOLLOW</text>
    ${tiles.join('')}
    <line x1="80" y1="480" x2="720" y2="480" stroke="#b8b8b8" stroke-width="0.3"/>
    <text x="80" y="495" font-family="Inter, sans-serif" font-size="8" letter-spacing="3" fill="#8a8a8a">NINE OF NINE</text>
  </svg>`;
}

function plateAd(client) {
  const c = client.color;
  return `<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="800" height="500" fill="#0f0f0f"/>
    <rect x="40" y="40" width="720" height="420" fill="none" stroke="#b8b8b8" stroke-width="0.6"/>
    <rect x="52" y="52" width="696" height="396" fill="none" stroke="#b8b8b8" stroke-width="0.2"/>
    <text x="80" y="100" font-family="Inter, sans-serif" font-size="9" letter-spacing="4" fill="#b8b8b8">A CAMPAIGN BY NOIR &amp; CO.</text>
    <text x="80" y="250" font-family="EB Garamond, serif" font-size="68" fill="#ededed" letter-spacing="-1.5">${esc(client.tagline.split(' ').slice(0, 3).join(' '))}</text>
    <text x="80" y="310" font-family="EB Garamond, serif" font-size="68" font-style="italic" fill="#b8b8b8" letter-spacing="-1.5">${esc(client.tagline.split(' ').slice(3).join(' ') || '—')}</text>
    <line x1="80" y1="350" x2="160" y2="350" stroke="${c}" stroke-width="1"/>
    <text x="80" y="420" font-family="Inter, sans-serif" font-size="9" letter-spacing="4" fill="#8a8a8a">${esc(client.name.toUpperCase())} · ${esc(client.year)}</text>
    <text x="720" y="420" text-anchor="end" font-family="EB Garamond, serif" font-size="12" font-style="italic" fill="#b8b8b8">Issue I</text>
  </svg>`;
}

function plateBrandSystem(client) {
  const c = client.color;
  return `<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="800" height="500" fill="#0f0f0f"/>
    <line x1="400" y1="20" x2="400" y2="480" stroke="#b8b8b8" stroke-width="0.3"/>
    <line x1="20" y1="250" x2="780" y2="250" stroke="#b8b8b8" stroke-width="0.3"/>
    <!-- Logo A: wordmark -->
    <text x="200" y="150" text-anchor="middle" font-family="EB Garamond, serif" font-size="38" fill="#ededed" letter-spacing="-0.5">${esc(client.name.split(' ')[0] || client.name)}</text>
    <text x="200" y="180" text-anchor="middle" font-family="Inter, sans-serif" font-size="8" letter-spacing="5" fill="#b8b8b8">PRIMARY MARK</text>
    <!-- Logo B: monogram -->
    <circle cx="600" cy="135" r="52" fill="none" stroke="${c}" stroke-width="0.7" opacity="0.85"/>
    <text x="600" y="146" text-anchor="middle" font-family="EB Garamond, serif" font-size="34" font-style="italic" fill="#ededed">${esc(client.name.split(' ').map(w => w[0]).slice(0,2).join(''))}</text>
    <text x="600" y="220" text-anchor="middle" font-family="Inter, sans-serif" font-size="8" letter-spacing="5" fill="#b8b8b8">MONOGRAM</text>
    <!-- Swatches -->
    <rect x="80" y="320" width="60" height="80" fill="none" stroke="#b8b8b8" stroke-width="0.5"/>
    <text x="110" y="420" text-anchor="middle" font-family="Inter, sans-serif" font-size="7" letter-spacing="3" fill="#8a8a8a">INK</text>
    <rect x="160" y="320" width="60" height="80" fill="#b8b8b8" stroke="#b8b8b8" stroke-width="0.5"/>
    <text x="190" y="420" text-anchor="middle" font-family="Inter, sans-serif" font-size="7" letter-spacing="3" fill="#8a8a8a">SILVER</text>
    <rect x="240" y="320" width="60" height="80" fill="${c}" opacity="0.4"/>
    <rect x="240" y="320" width="60" height="80" fill="none" stroke="${c}" stroke-width="0.6"/>
    <text x="270" y="420" text-anchor="middle" font-family="Inter, sans-serif" font-size="7" letter-spacing="3" fill="#8a8a8a">ACCENT</text>
    <!-- Type sample -->
    <text x="480" y="340" font-family="EB Garamond, serif" font-size="42" fill="#ededed">Aa</text>
    <text x="480" y="372" font-family="EB Garamond, serif" font-size="20" font-style="italic" fill="#b8b8b8">Garamond Italic</text>
    <text x="480" y="395" font-family="Inter, sans-serif" font-size="11" letter-spacing="2" fill="#8a8a8a">Inter · Regular</text>
    <text x="480" y="420" font-family="Inter, sans-serif" font-size="8" letter-spacing="4" fill="#8a8a8a">TYPE SYSTEM</text>
  </svg>`;
}

function plateEditorial(client) {
  const c = client.color;
  const words = (client.description || '').split(' ');
  const lines = [];
  let ln = '';
  words.forEach((w) => {
    if ((ln + ' ' + w).length > 44) { lines.push(ln.trim()); ln = w; }
    else ln += ' ' + w;
  });
  if (ln) lines.push(ln.trim());

  return `<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="800" height="500" fill="#0f0f0f"/>
    <rect x="40" y="40" width="720" height="420" fill="none" stroke="#b8b8b8" stroke-width="0.4"/>
    <line x1="400" y1="40" x2="400" y2="460" stroke="#b8b8b8" stroke-width="0.3"/>
    <text x="80" y="90" font-family="Inter, sans-serif" font-size="8" letter-spacing="4" fill="#b8b8b8">FEATURE / ${esc(client.industry.toUpperCase())}</text>
    <text x="80" y="170" font-family="EB Garamond, serif" font-size="34" fill="#ededed" letter-spacing="-0.5">${esc((client.name.split(' ').slice(0, 2).join(' ')))}</text>
    <text x="80" y="205" font-family="EB Garamond, serif" font-size="24" font-style="italic" fill="#b8b8b8">${esc(client.tagline)}</text>
    <line x1="80" y1="230" x2="140" y2="230" stroke="${c}" stroke-width="0.8"/>
    ${lines.slice(0, 4).map((l, i) =>
      `<text x="80" y="${270 + i * 22}" font-family="EB Garamond, serif" font-size="12" fill="#ededed">${esc(l)}</text>`
    ).join('')}
    <!-- Right column: pull figure -->
    <text x="440" y="180" font-family="EB Garamond, serif" font-size="84" fill="#ededed" letter-spacing="-2">${esc(client.metrics.growth)}</text>
    <text x="440" y="210" font-family="Inter, sans-serif" font-size="8" letter-spacing="4" fill="#8a8a8a">GROWTH / TRAILING 12 MO.</text>
    <text x="440" y="300" font-family="EB Garamond, serif" font-size="16" font-style="italic" fill="#b8b8b8">"${esc(client.testimonial.slice(0, 58))}${client.testimonial.length > 58 ? '…' : ''}"</text>
    <text x="440" y="340" font-family="EB Garamond, serif" font-size="16" font-style="italic" fill="#b8b8b8">${esc(client.testimonial.slice(58, 116))}${client.testimonial.length > 116 ? '…' : ''}</text>
    <text x="440" y="400" font-family="Inter, sans-serif" font-size="8" letter-spacing="4" fill="#8a8a8a">— ${esc((client.testimonialAuthor || '').toUpperCase())}</text>
  </svg>`;
}

function plateTypography(client) {
  const c = client.color;
  return `<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="800" height="500" fill="#0f0f0f"/>
    <text x="60" y="180" font-family="EB Garamond, serif" font-size="160" fill="#ededed" letter-spacing="-6">${esc(client.name[0])}</text>
    <text x="60" y="230" font-family="Inter, sans-serif" font-size="9" letter-spacing="5" fill="#b8b8b8">DISPLAY / 160pt</text>
    <line x1="60" y1="260" x2="220" y2="260" stroke="${c}" stroke-width="0.6"/>
    <text x="60" y="320" font-family="EB Garamond, serif" font-size="48" font-style="italic" fill="#b8b8b8">${esc(client.name)}</text>
    <text x="60" y="348" font-family="Inter, sans-serif" font-size="9" letter-spacing="5" fill="#8a8a8a">ITALIC DISPLAY / 48pt</text>
    <text x="60" y="410" font-family="Inter, sans-serif" font-size="14" letter-spacing="2" fill="#ededed">${esc(client.tagline.toUpperCase())}</text>
    <text x="60" y="434" font-family="Inter, sans-serif" font-size="9" letter-spacing="5" fill="#8a8a8a">BODY CAPS / 14pt</text>
    <text x="560" y="100" text-anchor="end" font-family="Inter, sans-serif" font-size="8" letter-spacing="5" fill="#b8b8b8">TYPE PLATE</text>
    <text x="760" y="100" text-anchor="end" font-family="EB Garamond, serif" font-size="12" font-style="italic" fill="#b8b8b8">No. ${esc(client.id)}</text>
    <line x1="560" y1="110" x2="760" y2="110" stroke="#b8b8b8" stroke-width="0.3"/>
  </svg>`;
}

// Collect all plates for a client
function platesForClient(client) {
  const list = [
    { title: 'The brand system',       desc: 'Primary mark, monogram, palette and type. The foundations everything else rests on.', svg: plateBrandSystem(client),  cls: 'plate--center' },
    { title: 'The primary site',       desc: 'A cinematic home, an editorial archive, and a discreet conversion surface beneath both.', svg: plateWebsite(client),       cls: '' },
    { title: 'The mobile surface',     desc: 'The same brand, rendered for the pocket. Restrained, legible, quick.',                      svg: plateMobile(client),        cls: 'plate--center', artClass: 'plate__art--portrait' },
    { title: 'The dashboard',          desc: 'A private layer for the client: growth, reach, and the honest state of the work.',           svg: plateDashboard(client),     cls: '' },
    { title: 'The social surface',     desc: 'A grid that holds up as an exhibition and performs as a channel.',                           svg: plateSocial(client),        cls: '' },
    { title: 'The campaign',           desc: 'A single-page, single-idea statement. Large type, small copy, one thought.',                 svg: plateAd(client),            cls: '' },
    { title: 'The feature spread',     desc: 'A long-form editorial on the work — as if we wrote it in another life.',                     svg: plateEditorial(client),     cls: '' },
    { title: 'The typography',         desc: 'The voice, set. Display, italic, and body — three registers, one brand.',                    svg: plateTypography(client),    cls: '' },
  ];
  return list;
}

// ---------- TEMPLATES ----------

// Home page (index.html): cover + 32 horizontal spreads
function homeHTML() {
  const spreads = CLIENTS.map((c, i) => {
    return `
    <article class="spread" data-idx="${i}" data-name="${esc(c.name)}" data-href="clients/${esc(c.slug)}.html">
      <div class="spread__page spread__left">
        <div class="spread__top-meta">
          <span>${esc(c.location.toUpperCase())}</span>
          <span>${esc(c.year)}</span>
        </div>
        <h2 class="spread__name">${esc(c.name)}</h2>
        <div>
          <div class="rule"></div>
          <p class="spread__tagline">${esc(c.tagline)}</p>
        </div>
        <div class="spread__bottom">
          <span>No. ${esc(c.id)} / 32</span>
          <span>${esc(c.region.toUpperCase())}</span>
        </div>
      </div>
      <div class="spread__page spread__right">
        <div class="spread__top-meta">
          <span>PLATE ${romanize(i + 1)}</span>
          <span>SELECTED WORK</span>
        </div>
        <div class="spread__portrait">
          <div class="portrait-frame">
            ${portraitSVG(c)}
          </div>
        </div>
        <div class="spread__industry">${esc(c.industry.toUpperCase())}</div>
      </div>
    </article>`;
  }).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>NOIR &amp; CO. — Issue I · Selected Work 2023–2025</title>
<meta name="description" content="NOIR &amp; CO. — Bangalore. Issue I. A selected works monograph, 2023–2025." />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Inter:wght@300;400;500&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="styles.css" />
</head>
<body id="home-root">

<!-- Masthead (appears after cover fades) -->
<header class="masthead" aria-label="Masthead">
  <span class="mark">NOIR &amp; CO.</span>
  <span class="issue">Issue I · Selected Work · 2023—2025</span>
  <span class="folio">Bangalore</span>
</header>

<!-- COVER -->
<section class="cover" id="cover" aria-label="Cover">
  <div class="cover__small-top">NOIR &amp; CO. — Bangalore</div>
  <div class="cover__small-topright">A Monograph in One Volume</div>

  <div class="cover__main">
    <h1 class="cover__wordmark">NOIR<br/><em>&amp; Co.</em></h1>
    <div class="cover__issue">
      <span>ISSUE I</span><span class="dot"></span>
      <span>SELECTED WORK</span><span class="dot"></span>
      <span>2023—2025</span>
    </div>
    <div class="cover__rule"></div>
  </div>

  <div class="cover__footer">
    <span>Printed in black &amp; silver · Bangalore</span>
    <button id="enter-btn" class="cover__enter" aria-label="Enter the issue">
      <span>Enter the Issue</span>
      <span class="arrow"></span>
    </button>
  </div>
</section>

<!-- SPREADS (horizontal) -->
<div id="spreads-root" aria-label="Selected work, horizontal spreads">
  <div class="spreads-track" id="spreads-track">
    ${spreads}
  </div>
</div>

<!-- Progress -->
<footer class="progress-bar" id="progress-bar" aria-label="Progress">
  <div class="progress-bar__left" id="progress-name">—</div>
  <div class="progress-bar__track"><div class="progress-bar__fill" id="progress-fill"></div></div>
  <div class="progress-bar__right" id="progress-num">01 / 32</div>
</footer>

<!-- Zoom overlay for spread->client transition -->
<div class="zoom-overlay" id="zoom-overlay" aria-hidden="true"></div>

<script src="script.js"></script>
</body>
</html>`;
}

// Client page
function clientHTML(client, prev, next, index) {
  const plates = platesForClient(client);
  const description = client.description || '';
  // Break into 3 paragraphs for the essay
  const paraSource = [
    description,
    `In ${client.location}, ${client.name} had reached a moment where the shape of the business had begun to outrun the shape of its story. The ambition was quieter than the growth. The surface needed to catch up — not with motion, but with precision.`,
    `Our work together ran across ${client.services.join(', ')}. It was, more than anything, a study in restraint — the refusal to add another voice when the work itself already spoke.`
  ];

  const services = (client.services || []).map((s, i) => {
    const meta = {
      'Web Development': 'Primary surface',
      'AI Automation':  'Ops + intelligence',
      'Brand Strategy': 'Voice + system',
      'Social Media':   'Editorial channel',
      'Digital Marketing': 'Performance layer',
      'Software':       'Custom platform',
      'Software Development':'Custom platform',
    }[s] || 'Strategic program';
    return `<li>
      <span class="num">${twoDigit(i + 1)}</span>
      <span class="svc">${esc(s.split(' ')[0])}<em> ${esc(s.split(' ').slice(1).join(' ') || '')}</em></span>
      <span class="svc-meta">${esc(meta)}</span>
    </li>`;
  }).join('');

  const platesHTML = plates.map((p, i) => `
    <article class="plate ${p.cls || ''}">
      <div class="plate__caption">
        <div class="plate__num">Plate ${romanize(i + 1)}</div>
        <h3 class="plate__title">${esc(p.title)}</h3>
        <p class="plate__desc">${esc(p.desc)}</p>
      </div>
      <div class="plate__art ${p.artClass || ''}">
        ${p.svg}
      </div>
    </article>`).join('');

  const metrics = [
    { label: 'Growth',      figure: client.metrics.growth,     note: 'Trailing twelve-month compounded growth across primary conversion surfaces.' },
    { label: 'Reach',       figure: client.metrics.reach,      note: 'Unique audience engaged across the brand surface and earned channels.' },
    { label: 'Engagement',  figure: client.metrics.engagement, note: 'Weighted engagement uplift against the prior reporting period.' },
    { label: 'Year',        figure: client.year,               note: 'The year of the engagement. The year of the work.' },
  ].map(m => `
    <tr>
      <th scope="row">${esc(m.label)}</th>
      <td class="figure">${esc(m.figure)}</td>
      <td class="desc">${esc(m.note)}</td>
    </tr>`).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(client.name)} — NOIR &amp; CO. · Issue I · No. ${esc(client.id)}</title>
<meta name="description" content="${esc(client.name)} — ${esc(client.tagline)} A feature from NOIR &amp; CO. Issue I." />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Inter:wght@300;400;500&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="../styles.css" />
</head>
<body>

<header class="masthead" aria-label="Masthead">
  <a class="return" href="../index.html" data-nav="issue">&larr; Return to Issue</a>
  <span class="mark">NOIR &amp; CO.</span>
  <span class="folio">Issue I · No. ${esc(client.id)} / 32</span>
</header>

<article class="article">

  <!-- 01 / COVER -->
  <section class="cx-cover" aria-label="Cover">
    <div class="cx-cover__no">No. ${esc(client.id)}</div>
    <h1 class="cx-cover__name">${esc(client.name)}</h1>
    <div class="cx-cover__rule"></div>
    <div class="cx-cover__meta">
      <span>${esc(client.location.toUpperCase())}</span><span class="dot"></span>
      <span>${esc(client.year)}</span><span class="dot"></span>
      <span>${esc(client.industry.toUpperCase())}</span>
    </div>
    <p class="cx-cover__tagline">“${esc(client.tagline)}”</p>
  </section>

  <!-- 02 / FEATURE ESSAY -->
  <section class="section" aria-label="Feature essay">
    <div class="section__header">
      <div class="section__kicker">Feature<em>The engagement</em></div>
      <h2 class="section__heading">On <em>${esc(client.name)}</em>, and the work that followed.</h2>
    </div>
    <div class="essay">
      <p class="dropcap">${esc(paraSource[0])}</p>
      <p>${esc(paraSource[1])}</p>
      <p>${esc(paraSource[2])}</p>
      <p>The output is gathered in the plates that follow — a brand system, a primary site, a mobile surface, a dashboard, a social grid, a campaign, an editorial spread, and the typography that binds them. Each is printed here without embellishment, as it was delivered.</p>
      <p>${esc(client.name)} remains a client of the house. This record is a snapshot, not a summary — taken at the close of the engagement's first chapter and offered here in the quiet register the work asked for.</p>
    </div>
  </section>

  <!-- 03 / SERVICES RENDERED -->
  <section class="section" aria-label="Services rendered">
    <div class="section__header">
      <div class="section__kicker">Services<em>Rendered</em></div>
      <h2 class="section__heading">The programs commissioned, <em>in order</em>.</h2>
    </div>
    <ol class="services-list">${services}</ol>
  </section>

  <!-- 04 / PORTFOLIO PLATES -->
  <section class="section" aria-label="Portfolio plates">
    <div class="section__header">
      <div class="section__kicker">Plates<em>Work, printed</em></div>
      <h2 class="section__heading">Eight plates from the engagement, <em>unretouched</em>.</h2>
    </div>
    <div class="plates">${platesHTML}</div>
  </section>

  <!-- 05 / METRICS -->
  <section class="section" aria-label="Metrics">
    <div class="section__header">
      <div class="section__kicker">Metrics<em>On record</em></div>
      <h2 class="section__heading">Numbers, <em>set quietly</em>.</h2>
    </div>
    <table class="metrics-table">
      <tbody>${metrics}</tbody>
    </table>
  </section>

  <!-- 06 / TESTIMONIAL -->
  <section class="testimonial" aria-label="Testimonial">
    <div class="testimonial__rule"></div>
    <blockquote class="testimonial__quote">
      <span class="mark">“</span>${esc(client.testimonial)}<span class="mark">”</span>
    </blockquote>
    <div class="testimonial__author">— ${esc((client.testimonialAuthor || '').toUpperCase())}</div>
  </section>

  <!-- 07 / COLOPHON -->
  <section class="colophon" aria-label="Previous / Next">
    <a class="colophon__prev" href="${prev ? prev.slug + '.html' : '../index.html'}" data-nav="${prev ? '' : 'issue'}">
      <span class="colophon__label">${prev ? 'Previously' : 'Return to'}</span>
      <span class="colophon__name">${prev ? esc(prev.name) : 'The Issue'}</span>
    </a>
    <div class="colophon__center">
      Issue I<em>No. ${esc(client.id)} / 32</em>
    </div>
    <a class="colophon__next" href="${next ? next.slug + '.html' : '../index.html'}" data-nav="${next ? '' : 'issue'}">
      <span class="colophon__label">${next ? 'Next' : 'Return to'}</span>
      <span class="colophon__name">${next ? esc(next.name) : 'The Issue'}</span>
    </a>
  </section>

  <div class="end-mark" aria-hidden="true"></div>

</article>

<script src="../script.js"></script>
</body>
</html>`;
}

// ---------- write everything ----------
function main() {
  if (!fs.existsSync(CLI_DIR)) fs.mkdirSync(CLI_DIR, { recursive: true });

  // index.html
  fs.writeFileSync(path.join(ROOT, 'index.html'), homeHTML(), 'utf8');
  console.log('wrote index.html');

  // Each client
  CLIENTS.forEach((c, i) => {
    const prev = i > 0 ? CLIENTS[i - 1] : null;
    const next = i < CLIENTS.length - 1 ? CLIENTS[i + 1] : null;
    const html = clientHTML(c, prev, next, i);
    const out = path.join(CLI_DIR, c.slug + '.html');
    fs.writeFileSync(out, html, 'utf8');
    console.log('wrote clients/' + c.slug + '.html');
  });

  console.log('\nDone. Wrote 1 + ' + CLIENTS.length + ' = ' + (1 + CLIENTS.length) + ' HTML files.');
}

main();
