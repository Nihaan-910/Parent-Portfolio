# NOIR & CO. — Parent Portfolio

Ten radically different portfolio concepts for a Bangalore digital agency with 32 clients across Bangalore, Dubai, Kuwait, Sydney, New York, and beyond. Each concept showcases the same 32 clients through a different design ideology, scroll model, and atmosphere.

## Quick start

```bash
# From repo root
python3 -m http.server 8000
# then open
http://localhost:8000/
```

`index.html` is the private parent — a single-page showcase of all ten concepts with live CSS/SVG signature previews of each. Click any `ENTER ·` button to open that site.

## Structure

```
.
├── index.html                  # master showcase page (open this first)
├── _shared/
│   └── clients.json            # 32-client dataset used by all 10 sites
├── site-01-flow/               # Google-Flow mesh preloader + 4×8 grid
├── site-02-cosmos/             # Three.js 3D solar system with 32 orbiting clients
├── site-03-horizon/            # Editorial horizontal-scroll magazine monograph
├── site-04-matrix/             # CLI terminal — type `ls`, `open <slug>`
├── site-05-cascade/            # Physics card deck — throw, fan, flip
├── site-06-chronos/            # Vertical scroll-timeline 2023 → 2025
├── site-07-liquid/             # Molten-gold SVG blob morphs
├── site-08-brutal/             # Brutalist manifesto with marquees and glitches
├── site-09-depth/              # 5-layer cinematic parallax camera dolly
└── site-10-infinite/           # Figma-like pannable, zoomable infinite canvas
```

Each site folder has:
- `index.html` — that concept's home page
- `clients/<slug>.html` × 32 — one page per client
- One or more CSS / JS files
- `generate.js` — Node template generator for regenerating client pages from the shared JSON

## Ten concepts at a glance

| # | Concept | Character | Stack |
|---|---|---|---|
| 01 | **FLOW** | Quiet-luxury, black & gold | WebGL mesh, GSAP |
| 02 | **COSMOS** | All-out maximalist 3D | Three.js + bloom |
| 03 | **HORIZON** | Super-professional, super-simple | Horizontal scroll, type-first |
| 04 | **MATRIX** | Smart-hacker terminal (amber, not green) | Vanilla JS terminal parser |
| 05 | **CASCADE** | Tactile card deck with physics | GSAP, pointer events |
| 06 | **CHRONOS** | Narrative year-by-year chronicle | GSAP ScrollTrigger, Lenis |
| 07 | **LIQUID** | Dreamlike molten-gold morphs | Custom SVG path interpolator |
| 08 | **BRUTAL** | Loud, unconventional, deliberately | Archivo Black slams, marquees |
| 09 | **DEPTH** | Cinematic parallax rooms | 5-layer perspective transforms |
| 10 | **INFINITE** | Explore on a pannable Figma-like canvas | Custom pan/zoom engine |

Totals: **10 sites · 32 clients · 320 client pages · 331 HTML files · zero build step.** All sites use only HTML/CSS/JS with CDN-loaded libraries; no server or bundler required.

## Ethos

The concept is simple: sit across from a prospective client, open the parent page, walk them through whichever concept matches their sensibility. The medium does the pitching.
