/* =====================================================
   MAIN.JS — @amandamarriaza presentation logic
   Depends on: GSAP + ScrollTrigger, Chart.js, core.js
   ===================================================== */

(async () => {

  /* ── Register GSAP plugins ── */
  gsap.registerPlugin(ScrollTrigger);

  /* ── Load brand data ── */
  const data = await CoreUtils.loadData('/data/amandamarriaza.json');

  /* ── Init shared utilities ── */
  CoreUtils.initAll(document);

  /* ── 1. Hero entrance animation ── */
  const heroTl = gsap.timeline({ delay: 0.2 });
  heroTl
    .fromTo('.hero__handle',
      { opacity: 0, x: -20 },
      { opacity: 1, x: 0, duration: 0.8, ease: 'power3.out' })
    .fromTo('.hero__title',
      { opacity: 0, y: 60, skewY: 2 },
      { opacity: 1, y: 0, skewY: 0, duration: 1.2, ease: 'expo.out' }, '-=0.3')
    .fromTo('.hero__subtitle',
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out' }, '-=0.7')
    .fromTo('.hero__tags .tag',
      { opacity: 0, y: 10, scale: 0.9 },
      { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.08, ease: 'back.out(1.4)' }, '-=0.5')
    .fromTo('.hero__scroll-stat',
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }, '-=0.3')
    .fromTo('.scroll-hint',
      { opacity: 0 },
      { opacity: 1, duration: 0.6 }, '-=0.2');

  /* ── 2. Hero bg parallax ── */
  gsap.to('.hero__bg-img', {
    yPercent: 20,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 1
    }
  });

  /* ── 3. About section — scroll reveal ── */
  ScrollTrigger.batch('.about-grid > *', {
    onEnter: batch => gsap.fromTo(batch,
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 1, stagger: 0.2, ease: 'power3.out' }
    ),
    start: 'top 80%'
  });

  /* ── 4. Phones display — staggered entrance ── */
  gsap.fromTo('.phones-display .phone-mockup',
    { opacity: 0, y: 80, scale: 0.85 },
    {
      opacity: (i) => i === 1 ? 1 : 0.7,
      y: (i) => i === 1 ? -20 : 0,
      scale: (i) => i === 1 ? 1 : 0.92,
      duration: 1.2,
      stagger: 0.15,
      ease: 'expo.out',
      scrollTrigger: {
        trigger: '.phones-display',
        start: 'top 75%'
      }
    }
  );

  /* ── 5. KPI counters triggered by ScrollTrigger ── */
  // Core.js handles these via IntersectionObserver
  // Additional GSAP animation for the KPI cards
  gsap.fromTo('.kpi-card',
    { opacity: 0, y: 30 },
    {
      opacity: 1, y: 0,
      duration: 0.7,
      stagger: 0.1,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: '.kpi-grid',
        start: 'top 80%'
      }
    }
  );

  /* ── 6. Collab cards stagger ── */
  gsap.fromTo('.collab-card',
    { opacity: 0, y: 40, scale: 0.97 },
    {
      opacity: 1, y: 0, scale: 1,
      duration: 0.8,
      stagger: 0.1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.collabs-grid',
        start: 'top 78%'
      }
    }
  );

  /* ── 7. Section headings — split line reveal ── */
  document.querySelectorAll('.section-title-block .display-sm').forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%'
        }
      }
    );
  });

  /* ── 8. Content pillars section — pinned ── */
  const pillarsSection = document.querySelector('.section--pillars');
  if (pillarsSection) {
    ScrollTrigger.create({
      trigger: pillarsSection,
      start: 'top top',
      end: '+=200%',
      pin: true,
      scrub: 1
    });

    const panels = pillarsSection.querySelectorAll('.tab-panel');
    const tabs   = pillarsSection.querySelectorAll('.tab-btn');

    if (panels.length > 0) {
      const segmentSize = 1 / panels.length;

      ScrollTrigger.create({
        trigger: pillarsSection,
        start: 'top top',
        end: '+=200%',
        scrub: 0.5,
        onUpdate(self) {
          const progress = self.progress;
          const idx = Math.min(Math.floor(progress / segmentSize), panels.length - 1);

          panels.forEach((p, i) => {
            const isActive = i === idx;
            gsap.to(p, {
              opacity: isActive ? 1 : 0,
              y: isActive ? 0 : 15,
              duration: 0.3,
              ease: 'power2.out',
              pointerEvents: isActive ? 'all' : 'none'
            });
          });

          tabs.forEach((t, i) => {
            t.classList.toggle('active', i === idx);
          });

          // Animate pillar bar fill
          const activePanel = panels[idx];
          if (activePanel) {
            const fill = activePanel.querySelector('.pillar-bar__fill');
            if (fill) {
              const pct = fill.dataset.pct || '50';
              fill.style.width = pct + '%';
            }
          }
        }
      });
    }
  }

  /* ── 9. Chart.js — Growth Chart ── */
  const chartCanvas = document.getElementById('growth-chart');
  if (chartCanvas && data) {
    let chartInitialized = false;

    ScrollTrigger.create({
      trigger: chartCanvas,
      start: 'top 80%',
      onEnter() {
        if (chartInitialized) return;
        chartInitialized = true;

        const ctx = chartCanvas.getContext('2d');

        const gradientFollowers = ctx.createLinearGradient(0, 0, 0, 280);
        gradientFollowers.addColorStop(0, 'rgba(201, 169, 110, 0.25)');
        gradientFollowers.addColorStop(1, 'rgba(201, 169, 110, 0)');

        const gradientEng = ctx.createLinearGradient(0, 0, 0, 280);
        gradientEng.addColorStop(0, 'rgba(232, 208, 168, 0.15)');
        gradientEng.addColorStop(1, 'rgba(232, 208, 168, 0)');

        window._amandaChart = new Chart(ctx, {
          type: 'line',
          data: {
            labels: data.growth.labels,
            datasets: [
              {
                label: 'Seguidores',
                data: data.growth.followers,
                borderColor: '#c9a96e',
                backgroundColor: gradientFollowers,
                borderWidth: 2,
                pointBackgroundColor: '#c9a96e',
                pointRadius: 4,
                pointHoverRadius: 7,
                tension: 0.4,
                fill: true,
                yAxisID: 'y'
              },
              {
                label: 'Engagement %',
                data: data.growth.engagement,
                borderColor: '#e8d0a8',
                backgroundColor: gradientEng,
                borderWidth: 2,
                pointBackgroundColor: '#e8d0a8',
                pointRadius: 4,
                pointHoverRadius: 7,
                tension: 0.4,
                fill: true,
                yAxisID: 'y1'
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
              duration: 1800,
              easing: 'easeInOutQuart'
            },
            interaction: {
              mode: 'index',
              intersect: false
            },
            plugins: {
              legend: {
                display: true,
                labels: {
                  color: '#a89680',
                  font: { family: 'DM Mono', size: 11 },
                  boxWidth: 12,
                  padding: 20
                }
              },
              tooltip: {
                backgroundColor: '#141210',
                borderColor: 'rgba(201,169,110,0.2)',
                borderWidth: 1,
                titleColor: '#c9a96e',
                bodyColor: '#a89680',
                padding: 12,
                titleFont: { family: 'DM Mono', size: 11 },
                bodyFont: { family: 'DM Sans', size: 12 }
              }
            },
            scales: {
              x: {
                grid: { color: 'rgba(201,169,110,0.05)' },
                ticks: { color: '#5a4f42', font: { family: 'DM Mono', size: 10 } },
                border: { color: 'rgba(201,169,110,0.08)' }
              },
              y: {
                type: 'linear',
                position: 'left',
                grid: { color: 'rgba(201,169,110,0.05)' },
                ticks: {
                  color: '#5a4f42',
                  font: { family: 'DM Mono', size: 10 },
                  callback: v => (v / 1000) + 'K'
                },
                border: { color: 'rgba(201,169,110,0.08)' }
              },
              y1: {
                type: 'linear',
                position: 'right',
                grid: { drawOnChartArea: false },
                ticks: {
                  color: '#5a4f42',
                  font: { family: 'DM Mono', size: 10 },
                  callback: v => v + '%'
                },
                border: { color: 'rgba(201,169,110,0.08)' }
              }
            }
          }
        });

        // Chart tab switching
        document.querySelectorAll('.chart-tab').forEach(tab => {
          tab.addEventListener('click', () => {
            document.querySelectorAll('.chart-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const metric = tab.dataset.metric;
            if (window._amandaChart) {
              const chart = window._amandaChart;
              chart.data.datasets[0].hidden = metric === 'engagement';
              chart.data.datasets[1].hidden = metric === 'followers';
              chart.update();
            }
          });
        });
      }
    });
  }

  /* ── 10. Audience bars ── */
  // Already handled by CoreUtils.initAudienceBars
  // GSAP extra fade-in for the whole audience section
  gsap.fromTo('#audience .grid-2 > *',
    { opacity: 0, x: (i) => i % 2 === 0 ? -30 : 30 },
    {
      opacity: 1, x: 0,
      duration: 1,
      stagger: 0.15,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '#audience',
        start: 'top 75%'
      }
    }
  );

  /* ── 11. Closing section — pinned logo reveal ── */
  const closingSection = document.querySelector('.closing');
  if (closingSection) {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: closingSection,
        start: 'top 60%',
        end: 'bottom 40%',
        toggleActions: 'play none none reverse'
      }
    });

    tl.fromTo('.closing__glow',
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.2, ease: 'power2.out' })
      .fromTo('.closing__signature',
        { opacity: 0, y: 40, scale: 0.9 },
        { opacity: 1, y: 0, scale: 1, duration: 1.2, ease: 'expo.out' }, '-=0.6')
      .fromTo('.closing__tagline',
        { opacity: 0, letterSpacing: '0.4em' },
        { opacity: 1, letterSpacing: '0.2em', duration: 0.8, ease: 'power2.out' }, '-=0.6')
      .fromTo('.closing__cta .btn',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'back.out(1.4)' }, '-=0.3');
  }

  /* ── 12. Floating nav visibility ── */
  gsap.fromTo('.brand-nav',
    { opacity: 0, y: -10 },
    {
      opacity: 1, y: 0,
      duration: 0.6,
      delay: 1.2,
      ease: 'power2.out'
    }
  );

  /* ── 13. Rate table rows ── */
  gsap.fromTo('.rate-table tr',
    { opacity: 0, x: -20 },
    {
      opacity: 1, x: 0,
      duration: 0.5,
      stagger: 0.08,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: '.rate-table',
        start: 'top 80%'
      }
    }
  );

  /* ── 14. Video cards section ── */
  gsap.fromTo('.video-card',
    { opacity: 0, y: 50, scale: 0.95 },
    {
      opacity: 1, y: 0, scale: 1,
      duration: 0.8,
      stagger: 0.12,
      ease: 'expo.out',
      scrollTrigger: {
        trigger: '#content',
        start: 'top 78%'
      }
    }
  );

})();
