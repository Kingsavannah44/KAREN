/* ============================================================
   KAREN NYAGA — Portfolio Script
   Editorial · Film · TV Production
   ============================================================ */
'use strict';

/* ── Preloader ──────────────────────────────────────────────── */
window.addEventListener('load', () => {
  document.getElementById('current-year').textContent = new Date().getFullYear();
  const pre = document.getElementById('preloader');
  if (pre) setTimeout(() => pre.classList.add('hidden'), 700);
});

/* ── Custom Cursor ──────────────────────────────────────────── */
(function () {
  const cursor = document.getElementById('cursor');
  if (!cursor || window.matchMedia('(pointer:coarse)').matches) return;
  document.addEventListener('mousemove', e => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top  = e.clientY + 'px';
  });
  document.addEventListener('mouseleave', () => cursor.style.opacity = '0');
  document.addEventListener('mouseenter', () => cursor.style.opacity = '1');
})();

/* ── Header scroll + active nav ────────────────────────────── */
(function () {
  const header    = document.getElementById('header');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  const links     = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
    highlightNav();
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    const open = navLinks.classList.toggle('active');
    hamburger.classList.toggle('active', open);
    hamburger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  links.forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        navLinks.classList.remove('active');
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  });

  document.addEventListener('click', e => {
    if (navLinks.classList.contains('active') &&
        !navLinks.contains(e.target) && !hamburger.contains(e.target)) {
      navLinks.classList.remove('active');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });

  function highlightNav() {
    const sections = document.querySelectorAll('section[id]');
    const pos = window.scrollY + 100;
    sections.forEach(sec => {
      if (pos >= sec.offsetTop && pos < sec.offsetTop + sec.offsetHeight) {
        links.forEach(l => l.classList.remove('active'));
        const a = document.querySelector(`.nav-link[href="#${sec.id}"]`);
        if (a) a.classList.add('active');
      }
    });
  }
  highlightNav();
})();

/* ── Scroll Reveal ──────────────────────────────────────────── */
(function () {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in-view');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -50px 0px' });
  document.querySelectorAll('.reveal-section').forEach(s => obs.observe(s));
})();

/* ── Animated Counter ───────────────────────────────────────── */
(function () {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseInt(el.dataset.target, 10);
      const dur = 1600;
      const step = target / (dur / 16);
      let val = 0;
      const tick = () => {
        val = Math.min(val + step, target);
        el.textContent = Math.floor(val);
        if (val < target) requestAnimationFrame(tick);
        else el.textContent = target;
      };
      requestAnimationFrame(tick);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-target]').forEach(el => obs.observe(el));
})();

/* ── Portfolio Filter ───────────────────────────────────────── */
(function () {
  const btns  = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.p-card[data-category]');
  if (!btns.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      cards.forEach(c => {
        const show = f === 'all' || c.dataset.category === f;
        c.classList.toggle('hidden', !show);
        if (show) c.style.animation = 'fadeUp .4s ease both';
      });
    });
  });
})();

/* ── Video First-Frame Thumbnails ───────────────────────────
   For every <video data-seek="X"> seek to X seconds once metadata
   loads so the browser renders the real video frame as thumbnail.
   Reset to 0 before playing so it starts from the beginning.
──────────────────────────────────────────────────────────── */
(function () {
  document.querySelectorAll('video[data-seek]').forEach(video => {
    const seekTime = parseFloat(video.dataset.seek) || 0.5;

    function applySeek() {
      if (video.readyState >= 1) {           // HAVE_METADATA
        video.currentTime = seekTime;
      }
    }

    if (video.readyState >= 1) {
      applySeek();
    } else {
      video.addEventListener('loadedmetadata', applySeek, { once: true });
    }
  });
})();

/* ── Inline Video Play Buttons ──────────────────────────────── */
/* Handles both .feat-play--video (featured) and .p-play on .p-img--video (grid) */
(function () {
  function initVideoCard(wrapper, btn) {
    const video = wrapper.querySelector('video');
    if (!video || !btn) return;

    btn.addEventListener('click', () => {
      // Reset to start before playing
      video.currentTime = 0;
      // Hide the overlay
      btn.classList.add('hidden');
      // Show native controls and play
      video.setAttribute('controls', '');
      video.classList.add('is-playing');
      video.play().catch(() => {});
    });

    // Restore overlay when video pauses or ends; re-seek for thumbnail
    function restoreThumb() {
      btn.classList.remove('hidden');
      const seekTime = parseFloat(video.dataset.seek) || 0.5;
      // Small delay lets the browser render after pause
      setTimeout(() => { video.currentTime = seekTime; }, 50);
    }

    video.addEventListener('pause', restoreThumb);
    video.addEventListener('ended', restoreThumb);
  }

  // Featured work video cards
  document.querySelectorAll('.feat-video-wrap').forEach(wrap => {
    const btn = wrap.querySelector('.feat-play--video');
    initVideoCard(wrap, btn);
  });

  // Portfolio grid video cards
  document.querySelectorAll('.p-img--video').forEach(wrap => {
    const btn = wrap.querySelector('.p-play');
    initVideoCard(wrap, btn);
  });
})();

/* ── Gallery Lightbox ───────────────────────────────────────── */
(function () {
  const lb      = document.getElementById('lightbox');
  const lbImg   = document.getElementById('lbImg');
  const lbClose = document.getElementById('lbClose');
  const lbPrev  = document.getElementById('lbPrev');
  const lbNext  = document.getElementById('lbNext');
  if (!lb) return;

  const items = Array.from(document.querySelectorAll('.gm-item[data-type="image"]'));
  let current = 0;

  function open(i) {
    current = i;
    lbImg.src = items[i].dataset.src;
    lbImg.alt = items[i].querySelector('img')?.alt || '';
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
    lbImg.src = '';
  }
  function prev() { current = (current - 1 + items.length) % items.length; lbImg.src = items[current].dataset.src; }
  function next() { current = (current + 1) % items.length; lbImg.src = items[current].dataset.src; }

  items.forEach((item, i) => item.addEventListener('click', () => open(i)));
  lbClose.addEventListener('click', close);
  lbPrev.addEventListener('click', prev);
  lbNext.addEventListener('click', next);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape')      close();
    if (e.key === 'ArrowLeft')   prev();
    if (e.key === 'ArrowRight')  next();
  });
})();

/* ── Contact Form ───────────────────────────────────────────── */
(function () {
  const form   = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name    = form.name.value.trim();
    const email   = form.email.value.trim();
    const message = form.message.value.trim();
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    status.className = 'form-status';
    if (!name || !email || !message) {
      status.textContent = 'Please fill in all required fields.';
      status.classList.add('error'); return;
    }
    if (!emailRx.test(email)) {
      status.textContent = 'Please enter a valid email address.';
      status.classList.add('error'); return;
    }

    const btn  = form.querySelector('button[type="submit"]');
    const text = btn.querySelector('.btn-text');
    btn.disabled = true;
    text.textContent = 'Sending…';

    setTimeout(() => {
      btn.disabled = false;
      text.textContent = 'Send Message';
      status.textContent = '✓ Message sent! I\'ll be in touch soon.';
      status.classList.add('success');
      form.reset();
    }, 1800);
  });
})();
