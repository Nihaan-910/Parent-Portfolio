/* =========================================================================
   NOIR & CO. — SITE 08 — BRUTAL
   Text scramble, glitch, clock, slam transitions.
   ========================================================================= */

(function () {
  'use strict';

  /* ====================== Text scramble ====================== */
  const SCRAMBLE_CHARS = '█▓▒░@#$%&*!?/\\|=+-_<>[]{}';

  class TextScramble {
    constructor(el) {
      this.el = el;
      this.chars = SCRAMBLE_CHARS;
      this.update = this.update.bind(this);
    }
    setText(newText) {
      const oldText = this.el.innerText;
      const length = Math.max(oldText.length, newText.length);
      const promise = new Promise(res => (this.resolve = res));
      this.queue = [];
      for (let i = 0; i < length; i++) {
        const from = oldText[i] || '';
        const to = newText[i] || '';
        const start = Math.floor(Math.random() * 18);
        const end = start + Math.floor(Math.random() * 18) + 4;
        this.queue.push({ from, to, start, end });
      }
      cancelAnimationFrame(this.frameRequest);
      this.frame = 0;
      this.update();
      return promise;
    }
    update() {
      let output = '';
      let complete = 0;
      for (let i = 0, n = this.queue.length; i < n; i++) {
        let { from, to, start, end, char } = this.queue[i];
        if (this.frame >= end) {
          complete++;
          output += to;
        } else if (this.frame >= start) {
          if (!char || Math.random() < 0.32) {
            char = this.randomChar();
            this.queue[i].char = char;
          }
          output += `<span class="sc">${char}</span>`;
        } else {
          output += from;
        }
      }
      this.el.innerHTML = output;
      if (complete === this.queue.length) {
        this.resolve && this.resolve();
      } else {
        this.frameRequest = requestAnimationFrame(this.update);
        this.frame++;
      }
    }
    randomChar() {
      return this.chars[Math.floor(Math.random() * this.chars.length)];
    }
  }

  /* ====================== Live clock ====================== */
  function istTicker(el) {
    if (!el) return;
    function render() {
      const now = new Date();
      // IST is UTC+5:30
      const utc = now.getTime() + now.getTimezoneOffset() * 60000;
      const ist = new Date(utc + 5.5 * 3600 * 1000);
      const hh = String(ist.getHours()).padStart(2, '0');
      const mm = String(ist.getMinutes()).padStart(2, '0');
      const ss = String(ist.getSeconds()).padStart(2, '0');
      const blink = ist.getSeconds() % 2 === 0 ? ':' : ' ';
      el.querySelector('[data-time]').innerHTML = `${hh}${blink}${mm}${blink}${ss}`;
      const day = ['SUN','MON','TUE','WED','THU','FRI','SAT'][ist.getDay()];
      const dateStr = String(ist.getDate()).padStart(2, '0');
      const mon = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][ist.getMonth()];
      const yyyy = ist.getFullYear();
      const dEl = el.querySelector('[data-date]');
      if (dEl) dEl.textContent = `${day} / ${dateStr} ${mon} ${yyyy}`;
    }
    render();
    setInterval(render, 1000);
  }

  /* ====================== Scroll counter (01 → 32 → 01) ====================== */
  function scrollCounter(el) {
    if (!el) return;
    const total = 32;
    const range = 600;
    function render() {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const p = maxScroll > 0 ? Math.min(1, window.scrollY / maxScroll) : 0;
      // bounce between 01..32..01
      const bounce = p <= 0.5 ? p * 2 : (1 - p) * 2;
      const n = Math.max(1, Math.round(bounce * (total - 1) + 1));
      const padded = String(n).padStart(2, '0');
      const bar = Math.round(bounce * 24);
      el.querySelector('[data-counter]').textContent = padded;
      const b = el.querySelector('[data-bar]');
      if (b) {
        b.textContent = '█'.repeat(bar) + '░'.repeat(24 - bar);
      }
    }
    render();
    window.addEventListener('scroll', render, { passive: true });
  }

  /* ====================== Glitch cards on home ====================== */
  function wireCards() {
    const cards = document.querySelectorAll('.card[data-client]');
    cards.forEach(card => {
      const nameEl = card.querySelector('.name');
      const originalName = nameEl ? nameEl.textContent : '';
      const scrambler = nameEl ? new TextScramble(nameEl) : null;

      let scrambleLock = false;
      card.addEventListener('mouseenter', () => {
        card.classList.add('glitching');
        if (scrambler && !scrambleLock) {
          scrambleLock = true;
          scrambler.setText(originalName).then(() => { scrambleLock = false; });
        }
      });
      card.addEventListener('mouseleave', () => {
        card.classList.remove('glitching');
      });

      card.addEventListener('click', (e) => {
        const href = card.dataset.href;
        const num = card.dataset.num || '00';
        if (!href) return;
        e.preventDefault();
        slam(num, () => { window.location.href = href; });
      });
    });
  }

  /* ====================== Slam transition ====================== */
  function slam(num, cb) {
    let overlay = document.querySelector('.slam-transition');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'slam-transition';
      overlay.innerHTML = '<div class="big"></div>';
      document.body.appendChild(overlay);
    }
    overlay.querySelector('.big').textContent = num;
    requestAnimationFrame(() => {
      overlay.classList.add('on');
      setTimeout(cb, 440);
    });
  }

  /* ====================== Scramble on load (client page titles) ====================== */
  function scrambleOnLoad() {
    const targets = document.querySelectorAll('[data-scramble]');
    targets.forEach((el, i) => {
      const text = el.textContent;
      setTimeout(() => {
        const s = new TextScramble(el);
        s.setText(text);
      }, 120 + i * 80);
    });
  }

  /* ====================== Reveal on scroll ====================== */
  function revealOnScroll() {
    const els = document.querySelectorAll('[data-reveal]');
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach(el => io.observe(el));
  }

  /* ====================== Random chromatic pulses ====================== */
  function chromaticPulses() {
    const els = document.querySelectorAll('.c-number, .slam-title .line');
    setInterval(() => {
      if (!els.length) return;
      const el = els[Math.floor(Math.random() * els.length)];
      el.style.textShadow = `${Math.random() * 4 - 2}px 0 #FF0080, ${Math.random() * -4 + 2}px 0 #00FFFF`;
      setTimeout(() => { el.style.textShadow = ''; }, 120);
    }, 2400);
  }

  /* ====================== Number count-up on view ====================== */
  function countUp() {
    const panels = document.querySelectorAll('.num-panel');
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const target = entry.target;
        const bigEl = target.querySelector('.big');
        if (!bigEl || bigEl.dataset.done) return;
        bigEl.dataset.done = '1';
        const raw = bigEl.dataset.value || bigEl.textContent.trim();
        const match = raw.match(/([+\-]?)(\d+(?:\.\d+)?)(.*)/);
        if (!match) return;
        const sign = match[1];
        const end = parseFloat(match[2]);
        const suffix = match[3];
        const dur = 1200;
        const start = performance.now();
        function tick(t) {
          const p = Math.min(1, (t - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          const cur = (end * eased).toFixed(raw.includes('.') ? 1 : 0);
          bigEl.textContent = `${sign}${cur}${suffix}`;
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.4 });
    panels.forEach(p => io.observe(p));
  }

  /* ====================== Init ====================== */
  function init() {
    istTicker(document.querySelector('[data-clock]'));
    scrollCounter(document.querySelector('[data-scroll-counter]'));
    wireCards();
    scrambleOnLoad();
    revealOnScroll();
    chromaticPulses();
    countUp();
  }

  function bootstrap() {
    // wait until client-data / work-render have injected their content
    // (they also run on DOMContentLoaded). Defer with rAF + small fallback.
    requestAnimationFrame(() => setTimeout(init, 20));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
