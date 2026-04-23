/* ============================================================
   HORIZON — NOIR & CO. | ISSUE I
   Home: cover + horizontal spreads
   ============================================================ */

(function () {
  'use strict';

  // ---------------- State ----------------
  const state = {
    inSpreads: false,
    scrollProgress: 0,
    currentSpread: 0,
    totalSpreads: 0,
    maxScroll: 0,
  };

  // ---------------- DOM refs ----------------
  const cover = document.getElementById('cover');
  const enterBtn = document.getElementById('enter-btn');
  const spreadsRoot = document.getElementById('spreads-root');
  const spreadsTrack = document.getElementById('spreads-track');
  const progressBar = document.getElementById('progress-bar');
  const progressFill = document.getElementById('progress-fill');
  const progressNum = document.getElementById('progress-num');
  const progressName = document.getElementById('progress-name');
  const zoomOverlay = document.getElementById('zoom-overlay');

  if (!cover || !spreadsRoot) return; // we're not on the home page

  // ---------------- Enter the issue ----------------
  function enterIssue() {
    if (state.inSpreads) return;
    cover.classList.add('leaving');
    spreadsRoot.classList.add('active');
    progressBar.classList.add('visible');
    state.inSpreads = true;

    // Allow body scrolling to drive horizontal movement
    document.body.style.height = (window.innerHeight * state.totalSpreads * 0.85) + 'px';
    document.body.style.overflowY = 'auto';
    document.documentElement.style.overflowY = 'auto';

    // Scroll hint: keep scroll at top initially
    window.scrollTo({ top: 0, behavior: 'instant' });
    computeMaxScroll();
    updateScroll();

    setTimeout(() => {
      cover.style.display = 'none';
    }, 1400);
  }

  if (enterBtn) {
    enterBtn.addEventListener('click', enterIssue);
  }

  // Scroll / wheel from cover also enters
  let wheelLock = false;
  function coverWheel(e) {
    if (state.inSpreads) return;
    if (wheelLock) return;
    // down or right wheel triggers entry
    const d = (e.deltaY || 0) + (e.deltaX || 0);
    if (d > 8) {
      wheelLock = true;
      enterIssue();
    }
  }
  window.addEventListener('wheel', coverWheel, { passive: true });

  // Arrow-down / space also enters
  window.addEventListener('keydown', function (e) {
    if (state.inSpreads) return;
    if (['ArrowDown', 'ArrowRight', ' ', 'Enter', 'PageDown'].includes(e.key)) {
      e.preventDefault();
      enterIssue();
    }
  });

  // Touch: swipe up / left on cover enters
  let touchStartY = 0, touchStartX = 0;
  window.addEventListener('touchstart', function (e) {
    touchStartY = e.touches[0].clientY;
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (state.inSpreads) return;
    const dy = touchStartY - e.touches[0].clientY;
    const dx = touchStartX - e.touches[0].clientX;
    if (dy > 40 || dx > 40) enterIssue();
  }, { passive: true });

  // ---------------- Horizontal scroll logic ----------------
  function computeMaxScroll() {
    // Each spread is 100vw. Total scrollable = (n-1) * 100vw horizontally.
    // We map vertical body scroll to horizontal translate.
    state.maxScroll = (state.totalSpreads) * window.innerHeight * 0.85;
    document.body.style.height = state.maxScroll + window.innerHeight + 'px';
  }

  function updateScroll() {
    if (!state.inSpreads) return;
    const y = window.scrollY || window.pageYOffset;
    const clamped = Math.max(0, Math.min(y, state.maxScroll));
    const pct = state.maxScroll > 0 ? clamped / state.maxScroll : 0;

    const horiz = pct * (state.totalSpreads - 1) * window.innerWidth;
    spreadsTrack.style.transform = 'translate3d(' + (-horiz) + 'px, 0, 0)';

    // Which spread is "active" = the one closest to center
    const activeIdx = Math.min(
      state.totalSpreads - 1,
      Math.max(0, Math.round(pct * (state.totalSpreads - 1)))
    );
    if (activeIdx !== state.currentSpread) {
      state.currentSpread = activeIdx;
      updateProgress();
    }

    // Fill: percentage through the issue
    progressFill.style.width = (pct * 100).toFixed(2) + '%';

    // Continuous readout
    const displayNum = Math.min(state.totalSpreads, activeIdx + 1);
    progressNum.textContent = String(displayNum).padStart(2, '0') + ' / ' + String(state.totalSpreads).padStart(2, '0');
  }

  function updateProgress() {
    const spread = spreadsTrack.children[state.currentSpread];
    if (spread) {
      const name = spread.getAttribute('data-name') || '';
      progressName.textContent = name;
    }
  }

  // Raf loop — smoother than plain scroll event on some browsers
  let rafId = null;
  function scrollLoop() {
    updateScroll();
    rafId = requestAnimationFrame(scrollLoop);
  }

  window.addEventListener('scroll', updateScroll, { passive: true });
  window.addEventListener('resize', function () {
    computeMaxScroll();
    updateScroll();
  });

  // ---------------- Spread click -> client page ----------------
  function attachSpreadClicks() {
    Array.from(spreadsTrack.children).forEach((spread) => {
      spread.addEventListener('click', function (e) {
        const href = spread.getAttribute('data-href');
        if (!href) return;
        // Only respond when user clicks a spread that is roughly centered
        const rect = spread.getBoundingClientRect();
        const center = rect.left + rect.width / 2;
        const viewCenter = window.innerWidth / 2;
        const dist = Math.abs(center - viewCenter);
        if (dist > rect.width * 0.45) {
          // Scroll to this spread instead of navigating
          const idx = parseInt(spread.getAttribute('data-idx'), 10);
          const target = (idx / Math.max(1, state.totalSpreads - 1)) * state.maxScroll;
          window.scrollTo({ top: target, behavior: 'smooth' });
          return;
        }
        // Navigate with zoom transition
        zoomOverlay.classList.add('active');
        setTimeout(() => { window.location.href = href; }, 420);
      });
    });
  }

  // ---------------- Init ----------------
  function init() {
    state.totalSpreads = spreadsTrack.children.length;
    if (progressNum) progressNum.textContent = '01 / ' + String(state.totalSpreads).padStart(2, '0');
    updateProgress();
    attachSpreadClicks();

    // Body starts locked until entry
    document.body.style.overflowY = 'hidden';
    document.documentElement.style.overflowY = 'hidden';

    // Start raf loop
    scrollLoop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* ============================================================
   Client page — article fade-in & smooth anchor
   ============================================================ */
(function () {
  'use strict';
  const article = document.querySelector('.article');
  if (!article) return;
  article.classList.add('article-enter');

  // Fade-out when navigating away via prev/next or return
  document.querySelectorAll('a[data-nav="issue"]').forEach((a) => {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      article.style.transition = 'opacity .4s ease';
      article.style.opacity = '0';
      setTimeout(() => { window.location.href = a.href; }, 380);
    });
  });
})();
