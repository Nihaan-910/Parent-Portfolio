/*  NOIR & CO. — COSMOS
    Shared client-page renderer. Uses window.__CLIENT__ + window.__CLIENTS__
    injected by each client HTML file (so it works via file:// without fetch).
*/

(function() {
  const client   = window.__CLIENT__;
  const clients  = window.__CLIENTS__ || [];

  if (!client) {
    document.body.innerHTML = '<div style="padding:40px;color:#D4AF37;font-family:serif">Client not loaded.</div>';
    return;
  }

  function escape(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function italicize(title) {
    const words = title.split(' ');
    if (words.length < 2) return escape(title);
    const last = words.pop();
    return `${escape(words.join(' '))} <em>${escape(last)}</em>`;
  }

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
        <div class="artifact__body">${inner}</div>
      </article>`;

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
          </div>`);
      case 'social':
        return common(`
          <div class="mock-social">
            <div class="mock-social__post"></div>
            <div class="mock-social__post"></div>
            <div class="mock-social__post"></div>
            <div class="mock-social__post"></div>
          </div>`);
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
                  <polyline fill="${c}" fill-opacity="0.12" stroke="none"
                    points="0,50 20,45 40,42 60,30 80,33 100,20 120,24 140,12 160,15 180,6 200,8 200,60 0,60" />
                </svg>
              </div>
            </div>
          </div>`);
      case 'mobile':
        return common(`
          <div class="mock-mobile">
            <div class="mock-mobile__phone">
              <div class="mock-mobile__notch"></div>
              <div class="mock-mobile__screen"></div>
            </div>
          </div>`);
      case 'ad':
        return common(`
          <div class="mock-ad">
            <div class="mock-ad__cta">${italicize(client.tagline)}</div>
            <div class="mock-ad__btn">EXPLORE ${escape(client.name.split(' ')[0]).toUpperCase()}</div>
          </div>`);
      case 'brand':
        return common(`
          <div class="mock-brand">
            <div class="mock-brand__mark">${escape(client.name.split(' ').map(w => w[0]).join(''))}</div>
          </div>`);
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
          </div>`);
      case 'campaign':
        return common(`
          <div class="mock-campaign">
            <div class="mock-campaign__frame"></div>
            <div class="mock-campaign__frame"></div>
            <div class="mock-campaign__frame"></div>
            <div class="mock-campaign__frame"></div>
            <div class="mock-campaign__frame"></div>
          </div>`);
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
          </div>`);
      default:
        return common('');
    }
  }

  function buildArtifacts(client) {
    const offset = (parseInt(client.id, 10) - 1) % ARTIFACT_KINDS.length;
    const ordered = ARTIFACT_KINDS.slice(offset).concat(ARTIFACT_KINDS.slice(0, offset));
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

  function prevNextOf(clients, i) {
    const prev = clients[(i - 1 + clients.length) % clients.length];
    const next = clients[(i + 1) % clients.length];
    return { prev, next };
  }

  function coords(client) {
    const h = [...client.slug].reduce((a, c) => a + c.charCodeAt(0), 0);
    const lat = ((h * 13) % 8000) / 100 + 10;
    const lng = ((h * 7)  % 16000) / 100 + 10;
    const au  = ((h * 5)  % 7000)  / 100 + 40;
    return {
      lat: lat.toFixed(4),
      lng: lng.toFixed(4),
      au:  au.toFixed(2)
    };
  }

  function render() {
    const idx = clients.findIndex(c => c.slug === client.slug);
    const { prev, next } = prevNextOf(clients, idx < 0 ? 0 : idx);
    const color = client.color;
    const co = coords(client);

    document.documentElement.style.setProperty('--client-color', color);
    document.title = `${client.name} — NOIR & CO.`;

    const html = `
<div class="warp-flash" id="warp-in-flash" style="--warp-color:${color}; opacity:1;"></div>

<a href="#" class="btn-return" onclick="event.preventDefault(); window.__warpToGalaxy && window.__warpToGalaxy();">
  <span class="btn-return__arrow">←</span>
  <span>Return to galaxy</span>
</a>

<section class="hero">
  <canvas class="planet-canvas" id="planet-canvas"></canvas>
  <div class="hero__grid"></div>
  <div class="hero__id-strip">
    CLIENT RECORD · ${escape(client.id)} · ${escape(client.region.toUpperCase())}
  </div>
  <div class="hero__coords">
    <span>N ${co.lat}°</span>
    <span>E ${co.lng}°</span>
    <div style="margin-top:26px">ORBITAL RADIUS</div>
    <span>${co.au} AU</span>
  </div>
  <div class="hero__overlay">
    <div class="hero__id">PLANET #${escape(client.id)} · ${escape(client.year)}</div>
    <h1 class="hero__name" style="--client-color:${color};">${italicize(client.name)}</h1>
    <div class="hero__meta">
      <span><b>Industry</b>${escape(client.industry)}</span>
      <span><b>Location</b>${escape(client.location)}</span>
      <span><b>Region</b>${escape(client.region)}</span>
      <span><b>Mission</b>${escape(client.year)}</span>
    </div>
  </div>
</section>

<section class="description">
  <aside class="description__side">
    DOSSIER<br /><span>#${escape(client.id)} / 32</span><br /><br />
    COLOR SIGNATURE<br /><span style="color:${color};">${escape(color)}</span><br /><br />
    ENGAGED<br /><span>${escape(client.year)}</span>
  </aside>
  <div class="description__body">
    <p>${escape(client.description)}</p>
    <div class="description__tagline">— ${escape(client.tagline)}</div>
  </div>
</section>

<section class="section">
  <div class="section-eyebrow">SCOPE · DELIVERED</div>
  <h2 class="section-title">What we <em>did</em></h2>
  <p class="section-intro">The practices we deployed across this engagement — translated into working surfaces, not slides.</p>
  <div class="services">${buildServices(client)}</div>
</section>

<section class="section">
  <div class="section-eyebrow">WORK · SATELLITES</div>
  <h2 class="section-title">The <em>work</em></h2>
  <p class="section-intro">Ten satellites of the ${escape(client.name)} system — real deliverables, drawn to scale.</p>
  <div class="artifacts">${buildArtifacts(client)}</div>
</section>

<section class="section">
  <div class="section-eyebrow">TELEMETRY · POST-LAUNCH</div>
  <h2 class="section-title">The <em>numbers</em></h2>
  <p class="section-intro">Quarterly readouts from the ${escape(client.name)} telemetry console.</p>
  <div class="metrics">
    <div class="metric">
      <div class="metric__label">Growth</div>
      <div class="metric__value" style="--client-color:${color};">${escape(client.metrics.growth)}</div>
      <span class="metric__unit">Year over year</span>
    </div>
    <div class="metric">
      <div class="metric__label">Reach</div>
      <div class="metric__value" style="--client-color:${color};">${escape(client.metrics.reach)}</div>
      <span class="metric__unit">Impressions</span>
    </div>
    <div class="metric">
      <div class="metric__label">Engagement</div>
      <div class="metric__value" style="--client-color:${color};">${escape(client.metrics.engagement)}</div>
      <span class="metric__unit">Lift vs baseline</span>
    </div>
  </div>
</section>

<section class="testimonial">
  <div class="testimonial__quote">${escape(client.testimonial)}</div>
  <div class="testimonial__author">${escape(client.testimonialAuthor)}</div>
</section>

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

<footer class="footer">
  <div class="footer__mark">NOIR &amp; CO.</div>
  <div>BANGALORE, INDIA · 12.97°N 77.59°E</div>
  <div>MMXXVI · ONE GALAXY · 32 STORIES</div>
</footer>
`;

    document.body.classList.add('client-page');
    document.body.style.setProperty('--client-color', color);
    const mount = document.getElementById('client-mount');
    mount.innerHTML = html;
  }

  render();

  // Lenis smooth scroll
  if (window.Lenis) {
    const lenis = new window.Lenis({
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
})();
