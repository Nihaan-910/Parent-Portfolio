/* Client page: renders the 12 work-module cards into [data-work] */
(function () {
  const WORK = [
    { cat: 'WEBSITE',    ref: '/01', mock: 'grid',     copy: 'Flagship surface. Modular sections. A home that reads like a campaign.' },
    { cat: 'SOCIAL',     ref: '/02', mock: 'post',     copy: 'Weekly cadence. Distinct visual system. Posts that travel past the timeline.' },
    { cat: 'AUTOMATION', ref: '/03', mock: 'terminal', copy: 'Workflow plumbing. Integrations that remove ten clicks from every one.' },
    { cat: 'BRAND',      ref: '/04', mock: 'stripes',  copy: 'Mark, voice, rule set. The silent parts of a brand, written down.' },
    { cat: 'ADS',        ref: '/05', mock: 'bars',     copy: 'Programmatic buys. Creative that earns the click before the platform takes credit.' },
    { cat: 'CONTENT',    ref: '/06', mock: 'wave',     copy: 'Long-form + short-form. One story, engineered to repeat across formats.' },
    { cat: 'SOFTWARE',   ref: '/07', mock: 'terminal', copy: 'Custom internal tools. The ops layer that makes everything else possible.' },
    { cat: 'EMAIL',      ref: '/08', mock: 'stripes',  copy: 'Lifecycle flows. Every touchpoint tuned to open, click, convert.' },
    { cat: 'SEO',        ref: '/09', mock: 'dots',     copy: 'Technical + editorial. The slow compounding work. Ranks that hold.' },
    { cat: 'ANALYTICS',  ref: '/10', mock: 'bars',     copy: 'Stack audit. Event model. Dashboards finally worth opening.' },
    { cat: 'LAUNCH',     ref: '/11', mock: 'grid',     copy: 'Go-to-market choreography. Pre-launch → reveal → post-launch in one motion.' },
    { cat: 'VIDEO',      ref: '/12', mock: 'wave',     copy: 'Anthem + series + cutdowns. Editorial craft with platform-native edits.' }
  ];

  const rotPool = ['rl', 'rr', 'rxl', 'rxr', '', 'rl', 'rr'];
  const spanPool = ['s-6', 's-4', 's-6', 's-4', 's-8', 's-4', 's-5', 's-7', 's-3', 's-6', 's-6', 's-4'];
  const variantPool = ['', 'inv', '', 'gold', '', '', 'inv', '', 'gold', '', 'inv', ''];

  function mockFor(kind, color) {
    switch (kind) {
      case 'grid': {
        let spans = '';
        for (let i = 0; i < 12; i++) spans += '<span></span>';
        return '<div class="mock-grid" style="--accent:' + color + '">' + spans + '</div>';
      }
      case 'bars': {
        let bars = '';
        for (let i = 0; i < 14; i++) {
          const h = 20 + ((i * 37) % 80);
          bars += '<div style="height:' + h + '%"></div>';
        }
        return '<div class="mock-bars">' + bars + '</div>';
      }
      case 'dots': {
        let d = '';
        for (let i = 0; i < 84; i++) {
          const hit = (i * 7) % 11 === 0;
          d += '<span class="' + (hit ? 'hit' : '') + '"></span>';
        }
        return '<div class="mock-dots">' + d + '</div>';
      }
      case 'stripes':
        return '<div class="mock-stripes"></div>';
      case 'wave':
        return '<div class="mock-wave"><svg viewBox="0 0 400 100" preserveAspectRatio="none">'
          + '<path class="svg-line" stroke="currentColor" d="M0,50 Q 50,10 100,50 T 200,50 T 300,50 T 400,50"/>'
          + '<path class="svg-line" stroke="' + color + '" stroke-opacity="0.7" d="M0,60 Q 50,20 100,60 T 200,60 T 300,60 T 400,60"/>'
          + '</svg></div>';
      case 'terminal':
        return '<div class="mock-terminal">'
          + '<span class="line"><span class="prompt">$</span> npm run deploy</span>'
          + '<span class="line">› building bundles</span>'
          + '<span class="line">› 12.4 kb → gzipped</span>'
          + '<span class="line"><span class="prompt">✓</span> deployed in 1.2s</span>'
          + '<span class="line"><span class="prompt">$</span> <span class="cursor">█</span></span>'
          + '</div>';
      case 'post':
        return '<div class="mock-post">'
          + '<div class="top"><div class="avatar"></div><span>NOIR &amp; CO.</span><span style="margin-left:auto">◈</span></div>'
          + '<div class="body"></div>'
          + '<div class="handle">@NOIR · 21H</div>'
          + '</div>';
      default:
        return '<div class="mock-grid"></div>';
    }
  }

  function render() {
    const target = document.querySelector('[data-work]');
    if (!target) return;
    const color = target.dataset.color || '#FFD700';
    const slug = target.dataset.slug || '';

    target.innerHTML = WORK.map((w, i) => {
      const rot = rotPool[i % rotPool.length];
      const span = spanPool[i % spanPool.length];
      const variant = variantPool[i % variantPool.length];
      const cls = [span, rot, variant].filter(Boolean).join(' ');
      return (
        '<div class="wcard ' + cls + '" data-reveal style="--accent:' + color + '">'
        + '<span class="accent" aria-hidden="true"></span>'
        + '<span class="bottom-accent" aria-hidden="true"></span>'
        + '<div class="cat">' + w.cat + '<span class="ref">' + w.ref + '</span></div>'
        + '<div class="mock">' + mockFor(w.mock, color) + '</div>'
        + '<div class="body">' + w.copy + '</div>'
        + '<div class="footer-line">'
        + '<span>' + slug + '</span>'
        + '<span>MODULE ' + w.ref + '</span>'
        + '<span>STATUS: LIVE<span class="cursor">█</span></span>'
        + '</div>'
        + '</div>'
      );
    }).join('');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
