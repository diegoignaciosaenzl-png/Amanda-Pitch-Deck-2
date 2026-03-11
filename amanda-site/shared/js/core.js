/* =====================================================
   CORE.JS — Shared utilities for all presentations
   ===================================================== */

window.CoreUtils = (() => {

  /* ── Progress Bar ── */
  function initProgressBar() {
    const bar = document.getElementById('progress-bar');
    if (!bar) return;
    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      bar.style.width = pct + '%';
    }, { passive: true });
  }

  /* ── Animated Counter ── */
  // Uses GSAP if available, otherwise pure JS fallback
  function animateCounter(el, endValue, duration = 2, suffix = '', decimals = 0) {
    if (window.gsap) {
      const obj = { val: 0 };
      gsap.to(obj, {
        val: endValue,
        duration,
        ease: 'power2.out',
        snap: { val: decimals === 0 ? 1 : 0.1 },
        onUpdate() {
          const num = decimals > 0
            ? obj.val.toFixed(decimals)
            : Math.round(obj.val).toLocaleString('es-CL');
          el.textContent = num + suffix;
        }
      });
    } else {
      // Pure JS fallback
      const start = performance.now();
      const ms = duration * 1000;
      function step(now) {
        const t = Math.min((now - start) / ms, 1);
        const ease = 1 - Math.pow(1 - t, 3);
        const current = endValue * ease;
        const num = decimals > 0
          ? current.toFixed(decimals)
          : Math.round(current).toLocaleString('es-CL');
        el.textContent = num + suffix;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
  }

  /* ── Init all counters in a container ── */
  // Elements: <span class="counter" data-value="125000" data-suffix="K" data-decimals="0">
  function initCounters(container = document) {
    const els = container.querySelectorAll('.counter[data-value]');
    if (els.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target._counted) {
          entry.target._counted = true;
          const el     = entry.target;
          const val    = parseFloat(el.dataset.value);
          const suf    = el.dataset.suffix || '';
          const dec    = parseInt(el.dataset.decimals || '0', 10);
          const dur    = parseFloat(el.dataset.duration || '2');
          animateCounter(el, val, dur, suf, dec);
        }
      });
    }, { threshold: 0.5 });

    els.forEach(el => observer.observe(el));
  }

  /* ── Video autoplay on viewport ── */
  function initVideoAutoplay(container = document) {
    const videos = container.querySelectorAll('.phone__screen video, [data-autoplay]');
    if (videos.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const video = entry.target;
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    }, { threshold: 0.4 });

    videos.forEach(v => {
      v.muted = true;
      v.loop  = true;
      v.playsInline = true;
      observer.observe(v);
    });
  }

  /* ── Hover video (for cards) ── */
  function initHoverVideos(container = document) {
    const cards = container.querySelectorAll('.video-card');
    cards.forEach(card => {
      const video = card.querySelector('video');
      const thumb = card.querySelector('.video-card__thumb');
      if (!video) return;

      video.muted = true;
      video.loop  = true;
      video.playsInline = true;
      video.style.position = 'absolute';
      video.style.inset = '0';
      video.style.opacity = '0';
      video.style.transition = 'opacity 0.4s ease';
      video.style.objectFit = 'cover';
      video.style.width = '100%';
      video.style.height = '100%';

      card.addEventListener('mouseenter', () => {
        video.play().catch(() => {});
        video.style.opacity = '1';
        if (thumb) thumb.style.opacity = '0';
      });
      card.addEventListener('mouseleave', () => {
        video.pause();
        video.style.opacity = '0';
        if (thumb) thumb.style.opacity = '1';
      });
    });
  }

  /* ── Audience bars animation ── */
  function initAudienceBars(container = document) {
    const bars = container.querySelectorAll('.audience-bar__fill[data-width]');
    if (bars.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const bar = entry.target;
          setTimeout(() => {
            bar.style.width = bar.dataset.width + '%';
          }, parseInt(bar.dataset.delay || '0', 10));
        }
      });
    }, { threshold: 0.3 });

    bars.forEach(b => observer.observe(b));
  }

  /* ── Tabs ── */
  function initTabs(container = document) {
    const headers = container.querySelectorAll('.tabs-header');
    headers.forEach(header => {
      const buttons = header.querySelectorAll('.tab-btn');
      const contentId = header.dataset.tabs;
      const content = contentId
        ? container.querySelector('#' + contentId)
        : header.nextElementSibling;
      if (!content) return;

      const panels = content.querySelectorAll('.tab-panel');

      buttons.forEach((btn, i) => {
        btn.addEventListener('click', () => {
          buttons.forEach(b => b.classList.remove('active'));
          panels.forEach(p => p.classList.remove('active'));
          btn.classList.add('active');
          if (panels[i]) panels[i].classList.add('active');
        });
      });

      // Activate first
      if (buttons[0]) buttons[0].classList.add('active');
      if (panels[0])  panels[0].classList.add('active');
    });
  }

  /* ── Smooth nav highlight ── */
  function initNavHighlight() {
    const links = document.querySelectorAll('.brand-nav__link[href^="#"]');
    if (links.length === 0) return;

    const sections = [];
    links.forEach(link => {
      const id = link.getAttribute('href').replace('#', '');
      const el = document.getElementById(id);
      if (el) sections.push({ el, link });
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          links.forEach(l => l.classList.remove('active'));
          const match = sections.find(s => s.el === entry.target);
          if (match) match.link.classList.add('active');
        }
      });
    }, { rootMargin: '-40% 0px -40% 0px' });

    sections.forEach(s => observer.observe(s.el));
  }

  /* ── Staggered reveal on scroll (no GSAP dependency) ── */
  function initReveal(container = document) {
    const els = container.querySelectorAll('[data-reveal]');
    if (els.length === 0) return;

    // Set initial state
    els.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(30px)';
      el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
      el.style.transitionDelay = (el.dataset.delay || '0') + 'ms';
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    }, { threshold: 0.15 });

    els.forEach(el => observer.observe(el));
  }

  /* ── JSON data loader ── */
  async function loadData(path) {
    try {
      const res = await fetch(path);
      if (!res.ok) throw new Error('Failed to load: ' + path);
      return await res.json();
    } catch (e) {
      console.warn('[CoreUtils] Could not load data:', e);
      return null;
    }
  }

  /* ── Number formatter ── */
  function formatNumber(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000)    return (n / 1000).toFixed(0) + 'K';
    return n.toString();
  }

  /* ── Init all ── */
  function initAll(container = document) {
    initProgressBar();
    initCounters(container);
    initVideoAutoplay(container);
    initHoverVideos(container);
    initAudienceBars(container);
    initTabs(container);
    initNavHighlight();
    initReveal(container);
  }

  return {
    initAll,
    initProgressBar,
    initCounters,
    initVideoAutoplay,
    initHoverVideos,
    initAudienceBars,
    initTabs,
    initNavHighlight,
    initReveal,
    loadData,
    formatNumber,
    animateCounter
  };

})();
