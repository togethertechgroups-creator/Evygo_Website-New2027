/**
 * Modern Home JavaScript - EVYGO
 * Interactions for Header scroll, Video Modal, and Accordion
 */
document.addEventListener('DOMContentLoaded', function () {
  // Smooth sticky header without lag
  const header = document.querySelector('header.modern-header');
  if (header) {
    let ticking = false;
    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          window.requestAnimationFrame(function () {
            if (window.scrollY > 20) {
              header.classList.add('header-scrolled');
            } else {
              header.classList.remove('header-scrolled');
            }
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  // =========================================================================
  // Section 2: Scroll-Driven Black Scooter Glide (Right -> Center -> Normal)
  // =========================================================================
  const scooterScrollSec = document.getElementById('scooterScrollSection');
  const scooterScrollSticky = document.getElementById('scooterScrollSticky');
  const scooterScrollMover = document.getElementById('scooterScrollMover');

  if (scooterScrollSec && scooterScrollSticky && scooterScrollMover) {
    let scrollTicking = false;

    function updateScooterGlide() {
      const rect = scooterScrollSec.getBoundingClientRect();
      const windowH = window.innerHeight;
      const totalScrollable = rect.height - windowH;

      if (totalScrollable <= 0) {
        scrollTicking = false;
        return;
      }

      // Pinning state machine (matches showcase video section)
      if (rect.top <= 0 && rect.bottom >= windowH) {
        scooterScrollSticky.classList.add('is-pinned');
        scooterScrollSticky.classList.remove('is-bottom');
      } else if (rect.bottom < windowH) {
        scooterScrollSticky.classList.remove('is-pinned');
        scooterScrollSticky.classList.add('is-bottom');
      } else {
        scooterScrollSticky.classList.remove('is-pinned');
        scooterScrollSticky.classList.remove('is-bottom');
      }

      // Progress from 0 (section top reaches viewport top) to 1 (section bottom reaches viewport bottom)
      const scrolled = -rect.top;
      const rawProgress = Math.max(0, Math.min(1, scrolled / totalScrollable));

      // Reach dead center (0px) by 85% of scroll, then rest cleanly in center before normal scroll resumes
      const t = Math.min(1, rawProgress / 0.85);
      const eased = 1 - Math.pow(1 - t, 3); // Smooth cubic ease-out braking feel

      const startOffsetVw = 78; // Starts off on the right side
      const currentOffsetVw = startOffsetVw * (1 - eased);

      scooterScrollMover.style.transform = 'translate3d(' + currentOffsetVw.toFixed(3) + 'vw, 0, 0)';
      scrollTicking = false;
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!scrollTicking) {
          window.requestAnimationFrame(updateScooterGlide);
          scrollTicking = true;
        }
      },
      { passive: true }
    );

    window.addEventListener('resize', function () {
      window.requestAnimationFrame(updateScooterGlide);
    });

    updateScooterGlide();
  }

  // =========================================================================
  // Scroll-Driven Expanding Showcase Video (Apple-Style Full Screen Expand)
  // =========================================================================
  const showcaseSec = document.getElementById('showcaseVideoSection');
  const stickyWrapper = showcaseSec ? showcaseSec.querySelector('.showcase-sticky-wrapper') : null;
  const expandCard = document.getElementById('showcaseExpandCard');
  const inlineVideo = document.getElementById('showcaseInlineVideo');

  if (showcaseSec && stickyWrapper && expandCard) {
    let ticking = false;

    function handleVideoExpansion() {
      const rect = showcaseSec.getBoundingClientRect();
      const windowH = window.innerHeight;
      const windowW = window.innerWidth;
      const totalScrollable = rect.height - windowH;

      if (totalScrollable <= 0) return;

      // Pinning state machine:
      if (rect.top <= 0 && rect.bottom >= windowH) {
        // Locked in viewport while scrolling through section
        stickyWrapper.classList.add('is-pinned');
        stickyWrapper.classList.remove('is-bottom');
      } else if (rect.bottom < windowH) {
        // Reached bottom of section: lock to bottom so next section flows naturally
        stickyWrapper.classList.remove('is-pinned');
        stickyWrapper.classList.add('is-bottom');
      } else {
        // Above section: sit at top
        stickyWrapper.classList.remove('is-pinned');
        stickyWrapper.classList.remove('is-bottom');
      }

      // Calculate progress from 0 to 1
      const scrolled = -rect.top;
      let progress = scrolled / totalScrollable;
      progress = Math.max(0, Math.min(1, progress));

      // Expand card smoothly: reaches 100% full screen by 85% progress
      const factor = Math.min(1, progress / 0.85);

      const currentWidth = 68 + 32 * factor; // 68% -> 100%
      const currentRadius = 28 * (1 - factor); // 28px -> 0px
      const currentHeight = 52 + 48 * factor; // 52vh -> 100vh

      const initialMaxW = Math.min(980, windowW * 0.88);
      const currentMaxW = initialMaxW + (windowW - initialMaxW) * factor;

      expandCard.style.width = factor >= 0.98 ? '100vw' : currentWidth + '%';
      expandCard.style.maxWidth = factor >= 0.98 ? '100vw' : currentMaxW + 'px';
      expandCard.style.height = factor >= 0.98 ? '100vh' : currentHeight + 'vh';
      expandCard.style.maxHeight = factor >= 0.98 ? '100vh' : (500 + (windowH - 500) * factor) + 'px';
      expandCard.style.borderRadius = currentRadius + 'px';

      // Auto-play when section enters viewport, pause when out of view
      if (inlineVideo) {
        if (rect.top < windowH && rect.bottom > 0) {
          if (inlineVideo.paused) {
            inlineVideo.play().catch(function () {});
          }
        } else {
          if (!inlineVideo.paused) {
            inlineVideo.pause();
          }
        }
      }

      ticking = false;
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          window.requestAnimationFrame(handleVideoExpansion);
          ticking = true;
        }
      },
      { passive: true }
    );

    window.addEventListener('resize', function () {
      window.requestAnimationFrame(handleVideoExpansion);
    });

    // Initial check
    handleVideoExpansion();
  }

  // FAQ Accordion
  const accordionCards = document.querySelectorAll('.modern-accordion-card');
  accordionCards.forEach(function (card) {
    const btn = card.querySelector('.modern-accordion-btn');
    if (btn) {
      btn.addEventListener('click', function () {
        const wasActive = card.classList.contains('active');
        // Close siblings in same column if desired
        const parent = card.parentElement;
        parent.querySelectorAll('.modern-accordion-card').forEach(function (c) {
          c.classList.remove('active');
        });
        if (!wasActive) {
          card.classList.add('active');
        }
      });
    }
  });

  // Hero Watch Video Modal
  const watchHeroBtn = document.getElementById('watchHeroVideoBtn');
  const heroVideoModal = document.getElementById('heroVideoModal');
  const closeHeroVideoBtn = document.getElementById('closeHeroVideoBtn');
  const heroModalVideo = document.getElementById('heroModalVideo');

  if (watchHeroBtn && heroVideoModal) {
    function openHeroVideo() {
      heroVideoModal.classList.add('active');
      document.body.style.overflow = 'hidden';
      if (heroModalVideo) {
        heroModalVideo.currentTime = 0;
        heroModalVideo.play().catch(function () {});
      }
      if (closeHeroVideoBtn) {
        closeHeroVideoBtn.focus();
      }
    }

    function closeHeroVideo() {
      heroVideoModal.classList.remove('active');
      document.body.style.overflow = '';
      if (heroModalVideo) {
        heroModalVideo.pause();
        heroModalVideo.currentTime = 0;
      }
      watchHeroBtn.focus();
    }

    watchHeroBtn.addEventListener('click', openHeroVideo);
    if (closeHeroVideoBtn) {
      closeHeroVideoBtn.addEventListener('click', closeHeroVideo);
    }
    heroVideoModal.addEventListener('click', function (e) {
      if (e.target === heroVideoModal) {
        closeHeroVideo();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && heroVideoModal.classList.contains('active')) {
        closeHeroVideo();
      }
    });
  }

  // Current year for footer
  const yearEl = document.getElementById('modern-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // =========================================================================
  // Studio Hero - Interactive Showcase Switcher & Subtle Parallax Glow
  // =========================================================================
  const studioHero = document.getElementById('studioHero');
  const studioSlides = document.querySelectorAll('.studio-slide');
  const studioDots = document.querySelectorAll('.studio-dot');
  const studioEyebrow = document.getElementById('studioEyebrow');
  const studioHeadline = document.getElementById('studioHeadline');

  if (studioSlides.length > 1 && studioDots.length > 0) {
    let activeSlide = 0;
    let autoTimer = null;

    function goToSlide(index) {
      if (index === activeSlide) return;
      const target = studioSlides[index];
      if (!target) return;

      studioSlides[activeSlide].classList.remove('active');
      studioDots[activeSlide]?.classList.remove('active');

      activeSlide = index;
      target.classList.add('active');
      studioDots[activeSlide]?.classList.add('active');

      // Smoothly update editorial headline & eyebrow
      if (studioEyebrow && studioHeadline) {
        studioEyebrow.classList.add('is-changing');
        studioHeadline.classList.add('is-changing');

        setTimeout(function () {
          const eyebrowText = target.getAttribute('data-eyebrow') || '';
          const line1 = target.getAttribute('data-line1') || '';
          const line2 = target.getAttribute('data-line2') || '';

          studioEyebrow.textContent = eyebrowText;
          studioHeadline.innerHTML = '<span>' + line1 + '</span><span>' + line2 + '</span>';

          studioEyebrow.classList.remove('is-changing');
          studioHeadline.classList.remove('is-changing');
        }, 220);
      }
    }

    function startAutoRotate() {
      stopAutoRotate();
      autoTimer = setInterval(function () {
        goToSlide((activeSlide + 1) % studioSlides.length);
      }, 6000);
    }

    function stopAutoRotate() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    }

    studioDots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        const idx = parseInt(dot.getAttribute('data-slide'), 10);
        if (!isNaN(idx)) {
          goToSlide(idx);
          startAutoRotate();
        }
      });
    });

    if (studioHero) {
      studioHero.addEventListener('mouseenter', stopAutoRotate);
      studioHero.addEventListener('mouseleave', startAutoRotate);
    }

    startAutoRotate();
  }

  // =========================================================================
  // 3D Scooter - 360 Rotation, Guaranteed Paint & Graceful Fallback
  // =========================================================================
  const scooterViewer = document.getElementById('scooterViewer');
  const scooterStaticFallback = document.getElementById('scooterStaticFallback');
  if (scooterViewer) {
    let modelLoaded = false;

    function showStaticFallback() {
      if (scooterStaticFallback) {
        scooterViewer.style.display = 'none';
        scooterStaticFallback.hidden = false;
      }
    }

    function activateViewer(dismissPosterNow) {
      scooterViewer.autoRotate = true;
      scooterViewer.rotationPerSecond = '26deg';
      if (dismissPosterNow && typeof scooterViewer.dismissPoster === 'function') {
        scooterViewer.dismissPoster();
      }
      if (scooterStaticFallback) {
        scooterStaticFallback.hidden = true;
      }
      scooterViewer.style.display = 'block';
    }

    activateViewer(false);

    scooterViewer.addEventListener('load', function () {
      modelLoaded = true;
      activateViewer(true);
      // Force crisp WebGL paint after load
      window.requestAnimationFrame(function () {
        window.dispatchEvent(new Event('resize'));
      });
    });

    scooterViewer.addEventListener('error', function () {
      showStaticFallback();
    });

    scooterViewer.addEventListener('webglcontextlost', function () {
      showStaticFallback();
    });

    // If model-viewer fails to register or load WebGL context, fall back cleanly
    if (window.customElements && window.customElements.whenDefined) {
      window.customElements.whenDefined('model-viewer').catch(showStaticFallback);
    }

    setTimeout(function () {
      if (!modelLoaded && !scooterViewer.loaded) {
        // Check if browser lacks WebGL support entirely
        try {
          const testCanvas = document.createElement('canvas');
          const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
          if (!gl) {
            showStaticFallback();
          }
        } catch (err) {
          showStaticFallback();
        }
      }
    }, 6000);

    // Start auto-rotation as soon as section is in view
    const advantagesSec = document.querySelector('.modern-advantages-section');
    if (advantagesSec && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              scooterViewer.autoRotate = true;
            }
          });
        },
        { threshold: 0.1 }
      );
      observer.observe(advantagesSec);
    }
  }

  // =========================================================================
  // Universal Professional Scroll Reveal & Reading Progress System (All Pages)
  // =========================================================================
  (function initUniversalScrollAnimations() {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Top Scroll Reading Progress Bar
    if (!prefersReduced) {
      const progressBar = document.createElement('div');
      progressBar.className = 'ev-scroll-progress';
      document.body.appendChild(progressBar);

      let progTicking = false;
      function updateReadingProgress() {
        const doc = document.documentElement;
        const maxScroll = doc.scrollHeight - window.innerHeight;
        const ratio = maxScroll > 0 ? Math.max(0, Math.min(1, window.scrollY / maxScroll)) : 0;
        progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
        progTicking = false;
      }

      window.addEventListener(
        'scroll',
        function () {
          if (!progTicking) {
            window.requestAnimationFrame(updateReadingProgress);
            progTicking = true;
          }
        },
        { passive: true }
      );
      updateReadingProgress();
    }

    if (prefersReduced || !('IntersectionObserver' in window)) {
      return;
    }

    // Mark document ready for CSS transitions
    document.documentElement.classList.add('ev-anim-ready');

    const revealGroups = [
      // Hero elements (staggered on initial load)
      { selector: '.studio-hero-left > *', variant: 'ev-reveal-left', stagger: 90 },
      { selector: '.studio-hero-right > *', variant: 'ev-reveal-right', stagger: 90 },
      { selector: '.subpage-studio-hero .container > *', variant: '', stagger: 85 },
      { selector: '.inv-hero-inner > *', variant: '', stagger: 90 },

      // Section headers & editorial blocks
      { selector: '.modern-header-center > *', variant: '', stagger: 80 },
      { selector: '.modern-plans-header > *', variant: '', stagger: 90 },
      { selector: '.modern-section .modern-pill-badge, .modern-section .modern-section-title, .modern-section .modern-section-desc', variant: '', stagger: 70 },

      // Mission / About visuals & lists
      { selector: '.modern-mission-img-main', variant: 'ev-reveal-left', stagger: 0 },
      { selector: '.modern-mission-img-overlap', variant: 'ev-reveal-right', stagger: 140 },
      { selector: '.modern-feature-mini', variant: '', stagger: 95 },
      { selector: '.modern-check-list li', variant: '', stagger: 60 },

      // Stats & Advantages (keep 3D model-viewer out of scale/opacity GPU reveal)
      { selector: '.modern-stat-card', variant: 'ev-reveal-scale', stagger: 90 },
      { selector: '.modern-adv-card.left-side', variant: 'ev-reveal-left', stagger: 100 },
      { selector: '.modern-adv-card.right-side', variant: 'ev-reveal-right', stagger: 100 },

      // Banners, Plans, Testimonials & FAQ
      { selector: '.modern-promo-banner', variant: 'ev-reveal-scale', stagger: 0 },
      { selector: '.modern-plan-preview-box', variant: '', stagger: 100 },
      { selector: '.modern-accordion-card', variant: '', stagger: 75 },

      // Subpages (EV Rentals, For Riders, Investment)
      { selector: '.subpage-card, .rider-step-card', variant: '', stagger: 100 },
      { selector: '.inv-metric-box', variant: 'ev-reveal-scale', stagger: 85 },
      { selector: '.inv-calc-shell, .inv-table-card, .inv-disclaimer-box', variant: '', stagger: 0 },
      { selector: '.inv-pillar-card', variant: '', stagger: 95 },

      // Legacy pages (About, Services, Contact)
      { selector: '#content section h1, #content section h2, #content section h3, #content section p.lead', variant: '', stagger: 70 },
      { selector: '#content section .bg-grey, #content section .p-4, #content section .de-box, #content section .de_count', variant: '', stagger: 85 },

      // Footer columns
      { selector: '.modern-footer .row > div, footer .row > div', variant: '', stagger: 80 }
    ];

    const registered = new Set();

    revealGroups.forEach(function (group) {
      const nodes = document.querySelectorAll(group.selector);
      // Group sibling stagger per parent so each section starts at 0ms
      const parentCounters = new Map();

      nodes.forEach(function (el) {
        // Never hide scroll-pinned stages or inside owl-carousel clones
        if (
          registered.has(el) ||
          el.closest('.scooter-scroll-section') ||
          el.closest('.modern-showcase-section') ||
          el.closest('.owl-carousel') ||
          el.closest('header')
        ) {
          return;
        }
        registered.add(el);
        el.classList.add('ev-reveal');
        if (group.variant) {
          el.classList.add(group.variant);
        }
        if (group.stagger > 0) {
          const parent = el.parentElement || document.body;
          const idx = parentCounters.get(parent) || 0;
          parentCounters.set(parent, idx + 1);
          const delayMs = Math.min(idx * group.stagger, 450);
          el.style.setProperty('--ev-delay', delayMs + 'ms');
        }
      });
    });

    const revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    registered.forEach(function (el) {
      const rect = el.getBoundingClientRect();
      // Reveal elements already in the initial viewport smoothly on next frame
      if (rect.top < window.innerHeight * 0.95) {
        window.requestAnimationFrame(function () {
          el.classList.add('is-visible');
        });
      } else {
        revealObserver.observe(el);
      }
    });
  })();
});

// =========================================================================
// CardSpotlight + CanvasRevealEffect (Aceternity-style dot matrix spotlight)
// Blue [59, 130, 246] & Violet [139, 92, 246], dotSize = 3, radius = 350px
// =========================================================================
(function initCardSpotlightEffect() {
  const cards = document.querySelectorAll('[data-spotlight-card]');
  if (!cards.length) return;

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const COLORS = [
    [59, 130, 246],  // Blue-500
    [139, 92, 246]   // Violet-500
  ];
  const DOT_SIZE = 3;
  const GRID_STEP = 8;

  // Deterministic pseudo-random matching shader dot-matrix shimmer feel
  function hash2D(x, y) {
    const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453123;
    return n - Math.floor(n);
  }

  cards.forEach(function (card) {
    const canvas = card.querySelector('.card-spotlight-canvas');
    if (!canvas) return;

    // Lazily acquire 2D canvas context only on hover so idle cards don't consume GPU layers
    let ctx = null;
    let rafId = null;
    let startTime = 0;
    let width = 0;
    let height = 0;
    let dots = [];

    function ensureContext() {
      if (!ctx) {
        ctx = canvas.getContext('2d');
      }
      return ctx;
    }

    function resizeCanvas() {
      const context = ensureContext();
      if (!context) return;
      const rect = card.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Precompute dot grid with deterministic phase, color, and reveal delay
      dots = [];
      const cols = Math.ceil(width / GRID_STEP);
      const rows = Math.ceil(height / GRID_STEP);
      const cx = width * 0.5;
      const cy = height * 0.5;
      const maxDist = Math.hypot(cx, cy) || 1;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * GRID_STEP + 2;
          const y = r * GRID_STEP + 2;
          const rnd = hash2D(c, r);
          const color = COLORS[rnd > 0.48 ? 1 : 0];
          const distRatio = Math.hypot(x - cx, y - cy) / maxDist;
          dots.push({
            x: x,
            y: y,
            r: color[0],
            g: color[1],
            b: color[2],
            seed: rnd,
            delay: distRatio * 0.25 + rnd * 0.18
          });
        }
      }
    }

    function drawFrame(now) {
      if (!ctx) return;
      if (!startTime) startTime = now;
      const elapsed = (now - startTime) * 0.001; // seconds
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const reveal = prefersReduced
          ? 1
          : Math.max(0, Math.min(1, (elapsed - d.delay) * 5));
        if (reveal <= 0) continue;

        const twinkle = prefersReduced
          ? 0.65
          : 0.28 + 0.72 * Math.max(0, Math.sin(elapsed * 4.5 + d.seed * 18.0));
        const alpha = reveal * twinkle * 0.85;

        ctx.fillStyle = 'rgba(' + d.r + ',' + d.g + ',' + d.b + ',' + alpha.toFixed(3) + ')';
        ctx.fillRect(d.x, d.y, DOT_SIZE, DOT_SIZE);
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    }

    function stopAnimation() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (ctx) {
        ctx.clearRect(0, 0, width, height);
      }
    }

    card.addEventListener('mouseenter', function () {
      resizeCanvas();
      startTime = 0;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    });

    card.addEventListener('mousemove', function (e) {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - rect.left).toFixed(1) + 'px');
      card.style.setProperty('--my', (e.clientY - rect.top).toFixed(1) + 'px');
    });

    card.addEventListener('mouseleave', stopAnimation);
  });
})();
