/* =========================================================
   아틀리에 청담 로스터스 — interactions
   2.5D parallax · 3D tilt · reveal · open status · demo modal
   ========================================================= */
(() => {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- header · progress ---------- */
  const head = $('#head');
  const bar  = $('#progressBar');
  const hero = $('#hero');
  const dock = $('#dock');
  let lastSolid = null, lastDock = null;

  function onScroll() {
    const y = window.scrollY;
    const solid = y > 40;
    if (solid !== lastSolid) { head.classList.toggle('is-solid', solid); lastSolid = solid; }

    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';

    if (dock && hero) {
      const show = y > hero.offsetHeight * 0.55;
      if (show !== lastDock) { dock.classList.toggle('is-open', show); lastDock = show; }
    }
  }

  /* ---------- hero pointer parallax ---------- */
  let px = 0, py = 0, tx = 0, ty = 0, pointerRaf = null;

  function applyPointer() {
    pointerRaf = null;
    px += (tx - px) * 0.12;
    py += (ty - py) * 0.12;
    hero.style.setProperty('--mx', px.toFixed(4));
    hero.style.setProperty('--my', py.toFixed(4));
    if (Math.abs(tx - px) > 0.001 || Math.abs(ty - py) > 0.001) {
      pointerRaf = requestAnimationFrame(applyPointer);
    }
  }

  if (hero && fine && !reduce) {
    window.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      if (r.bottom < 0) return;
      tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
      ty = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
      if (!pointerRaf) pointerRaf = requestAnimationFrame(applyPointer);
    }, { passive: true });
  }

  /* ---------- scroll parallax (depth layers) ---------- */
  const pars = $$('[data-par]');
  let scrollRaf = null;

  function parallax() {
    scrollRaf = null;
    const vh = window.innerHeight;
    pars.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const dist = (r.top + r.height / 2) - vh / 2;
      const offset = -dist * parseFloat(el.dataset.par || 0);
      el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    });
    if (hero && !reduce) {
      hero.style.setProperty('--sy', Math.min(window.scrollY, 1200));
    }
  }

  function onFrame() {
    onScroll();
    if (!scrollRaf) scrollRaf = requestAnimationFrame(parallax);
  }

  window.addEventListener('scroll', onFrame, { passive: true });
  window.addEventListener('resize', onFrame, { passive: true });
  onScroll();
  parallax();

  /* ---------- reveal ---------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- 3D tilt cards ---------- */
  if (fine && !reduce) {
    $$('[data-tilt]').forEach((card) => {
      let raf = null, nx = 0, ny = 0;

      const paint = () => {
        raf = null;
        card.style.setProperty('--rx', (-ny * 8).toFixed(2) + 'deg');
        card.style.setProperty('--ry', (nx * 11).toFixed(2) + 'deg');
        card.style.setProperty('--gx', ((nx + 1) / 2 * 100).toFixed(1) + '%');
        card.style.setProperty('--gy', ((ny + 1) / 2 * 100).toFixed(1) + '%');
      };

      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        nx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
        ny = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
        if (!raf) raf = requestAnimationFrame(paint);
      }, { passive: true });

      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- open / closed status (KST) ---------- */
  const statusEl = $('#openStatus');
  if (statusEl) {
    const openH  = parseInt(statusEl.dataset.open, 10);
    const closeH = parseInt(statusEl.dataset.close, 10);
    const txt = $('.status__txt', statusEl);

    const tick = () => {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false
      }).formatToParts(new Date());
      const h = parseInt(parts.find((p) => p.type === 'hour').value, 10) % 24;
      const m = parseInt(parts.find((p) => p.type === 'minute').value, 10);
      const now = h + m / 60;

      let label;
      if (now >= openH && now < closeH) {
        label = `지금 영업 중 · ${closeH}:00 마감`;
        statusEl.classList.remove('is-closed');
      } else if (now < openH) {
        label = `영업 준비 중 · ${openH}:00 오픈`;
        statusEl.classList.add('is-closed');
      } else {
        label = `오늘 영업 종료 · 내일 ${openH}:00 오픈`;
        statusEl.classList.add('is-closed');
      }
      txt.textContent = label;
    };
    tick();
    setInterval(tick, 60000);
  }

  /* ---------- demo modal ---------- */
  const modal = $('#demoModal');
  let lastFocus = null;

  function openModal() {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    const closeBtn = $('.modal__close', modal);
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }
  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  $$('.js-kakao').forEach((b) => b.addEventListener('click', openModal));
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (modal.hidden) return;
      if (e.key === 'Escape') { closeModal(); return; }
      if (e.key === 'Tab') {
        const f = $$('a[href], button:not([disabled])', modal).filter((el) => el.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- smooth anchor with header offset ---------- */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#' || id === '#top') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - (window.innerWidth >= 900 ? 74 : 62);
      window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
      history.replaceState(null, '', id);
    });
  });

  /* ---------- image load fade ---------- */
  $$('.card__media img, .ph img').forEach((img) => {
    if (img.complete) return;
    img.style.opacity = '0';
    img.style.transition = 'opacity .8s ease';
    img.addEventListener('load', () => { img.style.opacity = '1'; }, { once: true });
  });
})();
