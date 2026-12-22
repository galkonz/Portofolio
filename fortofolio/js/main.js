/**
 * Skrip Utama Next Generation Digital Portfolio — Galih Ramadhan
 * - Preloader beridentitas Galih Ramadhan & GSAP entrance animation
 * - Custom animated cursor (text/photo/button/card states) + spotlight + light trail
 * - Cursor-based parallax & scroll parallax (GSAP ScrollTrigger + fallback)
 * - Particle network (Hitam/Crimson/Silver) & Interactive AI Neural Network canvas
 * - 3D Tilt pada kartu, shimmer headings, typing animation & counter statistik faktual
 * - Filter, modal detail & simulator proyek, clipboard, form kontak & tema Dark/Light
 */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (window.gsap && !prefersReducedMotion) {
    document.documentElement.classList.add('has-gsap');
  }

  // ------------------------------------------------------------------------
  // 1. Dark / Light Mode Toggle (Dark Mode sebagai Default Utama)
  // ------------------------------------------------------------------------
  const rootEl = document.documentElement;
  const themeToggleBtn = document.getElementById('theme-toggle');
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    const normalized = theme === 'light' ? 'light' : 'dark';
    rootEl.setAttribute('data-theme', normalized);
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', normalized === 'light' ? '#f4f5f8' : '#050507');
    }
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute(
        'aria-label',
        normalized === 'light' ? 'Ubah ke Dark Mode' : 'Ubah ke Light Mode'
      );
    }
    try {
      localStorage.setItem('gr_portfolio_theme', normalized);
    } catch (_err) {
      // Abaikan jika localStorage tidak tersedia
    }
  }

  let savedTheme = 'dark';
  try {
    savedTheme = localStorage.getItem('gr_portfolio_theme') || 'dark';
  } catch (_err) {
    savedTheme = 'dark';
  }
  applyTheme(savedTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const current = rootEl.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      showToast(next === 'light' ? 'Light Mode diaktifkan' : 'Dark Mode diaktifkan');
    });
  }

  // ------------------------------------------------------------------------
  // 2. Toast Notification Helper
  // ------------------------------------------------------------------------
  const toastEl = document.getElementById('toast');
  const toastMessageEl = document.getElementById('toast-message');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl || !toastMessageEl) return;
    toastMessageEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3000);
  }

  // ------------------------------------------------------------------------
  // 3. Profile Image Fallback Handler
  // ------------------------------------------------------------------------
  const profileImg = document.getElementById('profile-img');
  const profileFallback = document.getElementById('profile-fallback');
  if (profileImg && profileFallback) {
    profileImg.addEventListener('error', () => {
      profileImg.style.display = 'none';
      profileFallback.style.display = 'flex';
    });
  }

  // ------------------------------------------------------------------------
  // 4. Factual Counter Animation (Hanya untuk Angka Faktual)
  // ------------------------------------------------------------------------
  function animateStatCounter(el) {
    if (el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';

    const target = Number(el.getAttribute('data-stat-count') || 0);
    if (!target || prefersReducedMotion) {
      el.textContent = String(target);
      return;
    }

    const startVal = target > 100 ? target - 25 : 0;
    const duration = 900;
    const startTime = performance.now();

    function step(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(startVal + (target - startVal) * eased);
      el.textContent = String(val);
      if (t < 1) {
        window.requestAnimationFrame(step);
      }
    }

    window.requestAnimationFrame(step);
  }

  // ------------------------------------------------------------------------
  // 5. Loading Screen (Identitas Galih Ramadhan) & Cinematic Hero Entrance
  // ------------------------------------------------------------------------
  const preloader = document.getElementById('preloader');
  const preloaderBar = document.getElementById('preloader-bar');
  const preloaderPercent = document.getElementById('preloader-percent');
  const preloaderStatus = document.getElementById('preloader-status');
  const preloaderSkip = document.getElementById('preloader-skip');
  let preloaderFinished = false;

  function finishPreloader() {
    if (preloaderFinished) return;
    preloaderFinished = true;

    if (preloaderBar) preloaderBar.style.width = '100%';
    if (preloaderPercent) preloaderPercent.textContent = '100%';
    if (preloaderStatus) preloaderStatus.textContent = 'GALIH RAMADHAN // SIAP';

    if (preloader) {
      preloader.classList.add('is-done');
    }
    document.body.classList.remove('is-loading');

    setTimeout(() => {
      document.body.classList.add('hero-ready');
      syncActiveIndicator();

      document.querySelectorAll('#home [data-stat-count]').forEach(animateStatCounter);

      if (window.gsap && !prefersReducedMotion) {
        window.gsap.fromTo(
          '.hero-stagger',
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity'
          }
        );
      }
    }, 120);
  }

  if (preloader && !prefersReducedMotion) {
    let progress = 0;
    const statusSteps = [
      { at: 0, text: 'MEMUAT IDENTITAS GALIH RAMADHAN...' },
      { at: 38, text: 'MENYIAPKAN ANTARMUKA DIGITAL...' },
      { at: 74, text: 'MENGAKTIFKAN MODUL INTERAKTIF...' },
      { at: 96, text: 'GALIH RAMADHAN // SIAP' }
    ];

    const bootTimer = setInterval(() => {
      progress = Math.min(100, progress + Math.floor(Math.random() * 14) + 9);
      if (preloaderBar) preloaderBar.style.width = progress + '%';
      if (preloaderPercent) preloaderPercent.textContent = progress + '%';

      const step = [...statusSteps].reverse().find((s) => progress >= s.at);
      if (step && preloaderStatus) preloaderStatus.textContent = step.text;

      if (progress >= 100) {
        clearInterval(bootTimer);
        setTimeout(finishPreloader, 220);
      }
    }, 80);

    if (preloaderSkip) {
      preloaderSkip.addEventListener('click', () => {
        clearInterval(bootTimer);
        finishPreloader();
      });
    }

    setTimeout(() => {
      clearInterval(bootTimer);
      finishPreloader();
    }, 2400);
  } else {
    finishPreloader();
  }

  // ------------------------------------------------------------------------
  // 6. Hero Typing Role Animation
  // ------------------------------------------------------------------------
  const typingEl = document.getElementById('typing-role');
  const roles = ['Informatics Student', 'Tech Enthusiast', 'Aspiring Developer', 'AI & Web Explorer'];

  if (typingEl && !prefersReducedMotion) {
    let roleIndex = 0;
    let charIndex = roles[0].length;
    let isDeleting = false;

    function tickTyping() {
      const currentRole = roles[roleIndex];
      if (!isDeleting) {
        charIndex++;
        typingEl.textContent = currentRole.slice(0, charIndex);
        if (charIndex >= currentRole.length) {
          isDeleting = true;
          setTimeout(tickTyping, 1750);
          return;
        }
        setTimeout(tickTyping, 66);
      } else {
        charIndex--;
        typingEl.textContent = currentRole.slice(0, Math.max(0, charIndex));
        if (charIndex <= 0) {
          isDeleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          setTimeout(tickTyping, 320);
          return;
        }
        setTimeout(tickTyping, 36);
      }
    }

    setTimeout(() => {
      isDeleting = true;
      tickTyping();
    }, 2200);
  } else if (typingEl) {
    typingEl.textContent = 'Informatics Student | Tech Enthusiast | Aspiring Developer';
  }

  // ------------------------------------------------------------------------
  // 7. Interactive Cursor, Background Spotlight, Cursor Trail & Cursor Parallax
  // ------------------------------------------------------------------------
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  const cursorSpotlight = document.getElementById('cursor-spotlight');
  const cursorParallaxEls = document.querySelectorAll('[data-cursor-parallax]');

  const pointer = { x: null, y: null, lastX: null, lastY: null };
  const cursorTrail = [];

  function spawnCursorParticle(x, y) {
    if (cursorTrail.length > 26) {
      cursorTrail.shift();
    }
    cursorTrail.push({
      x: x + (Math.random() - 0.5) * 6,
      y: y + (Math.random() - 0.5) * 6,
      vx: (Math.random() - 0.5) * 0.85,
      vy: (Math.random() - 0.5) * 0.85,
      life: 1,
      size: Math.random() * 2 + 1.2,
      isCrimson: Math.random() > 0.42
    });
  }

  if (isFinePointer && !prefersReducedMotion && cursorDot && cursorRing) {
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let cursorVisible = false;

    const ringHoverClasses = ['is-hover-button', 'is-hover-photo', 'is-hover-text', 'is-hover-card'];

    function setRingHoverType(type) {
      ringHoverClasses.forEach((cls) => cursorRing.classList.remove(cls));
      if (type) {
        cursorRing.classList.add('is-hover-' + type);
      }
    }

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      pointer.x = mouseX;
      pointer.y = mouseY;

      if (!cursorVisible) {
        cursorVisible = true;
        document.body.classList.add('has-custom-cursor');
      }

      cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;

      if (cursorSpotlight) {
        cursorSpotlight.style.setProperty('--spot-x', mouseX + 'px');
        cursorSpotlight.style.setProperty('--spot-y', mouseY + 'px');
      }

      if (pointer.lastX === null || Math.hypot(mouseX - pointer.lastX, mouseY - pointer.lastY) > 10) {
        spawnCursorParticle(mouseX, mouseY);
        pointer.lastX = mouseX;
        pointer.lastY = mouseY;
      }
    });

    document.addEventListener('mouseleave', () => {
      cursorVisible = false;
      pointer.x = null;
      pointer.y = null;
      document.body.classList.remove('has-custom-cursor');
      setRingHoverType(null);
      cursorParallaxEls.forEach((el) => {
        el.style.transform = '';
      });
    });

    document.addEventListener('mousedown', () => cursorRing.classList.add('is-active'));
    document.addEventListener('mouseup', () => cursorRing.classList.remove('is-active'));

    document.addEventListener('mouseover', (e) => {
      const target = e.target.closest('[data-cursor], a, button, input, textarea, select');
      if (!target) {
        setRingHoverType(null);
        return;
      }
      const explicitType = target.getAttribute('data-cursor');
      if (explicitType) {
        setRingHoverType(explicitType);
      } else if (target.matches('a, button, input, textarea, select')) {
        setRingHoverType('button');
      }
    });

    function animateCursorAndParallax() {
      ringX += (mouseX - ringX) * 0.2;
      ringY += (mouseY - ringY) * 0.2;
      cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;

      if (cursorVisible && window.innerWidth > 900) {
        const normX = mouseX / window.innerWidth - 0.5;
        const normY = mouseY / window.innerHeight - 0.5;
        cursorParallaxEls.forEach((el) => {
          const depth = parseFloat(el.getAttribute('data-cursor-parallax') || '0');
          if (!depth) return;
          const tx = (normX * depth).toFixed(2);
          const ty = (normY * depth).toFixed(2);
          el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        });
      }

      window.requestAnimationFrame(animateCursorAndParallax);
    }
    animateCursorAndParallax();
  }

  // Magnetic Hover on Buttons
  if (isFinePointer && !prefersReducedMotion) {
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const offsetX = e.clientX - (rect.left + rect.width / 2);
        const offsetY = e.clientY - (rect.top + rect.height / 2);
        el.style.transform = `translate3d(${offsetX * 0.22}px, ${offsetY * 0.22}px, 0)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  // ------------------------------------------------------------------------
  // 8. Digital Particle Network Canvas + Cursor Light Trail (Crimson & Silver)
  // ------------------------------------------------------------------------
  const bgCanvas = document.getElementById('bg-canvas');
  if (bgCanvas && !prefersReducedMotion) {
    const ctx = bgCanvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    let bgRafId = null;

    const palette = [
      '225, 29, 72',   // Crimson Identity
      '203, 213, 225', // Metallic Silver
      '248, 250, 252'  // Crisp White
    ];

    function initBgCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      bgCanvas.width = width * dpr;
      bgCanvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(52, Math.max(22, Math.floor(width / 30)));
      particles = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.38,
        vy: (Math.random() - 0.5) * 0.38,
        radius: Math.random() * 1.7 + 0.9,
        rgb: idx % 13 === 0 ? '56, 189, 248' : palette[idx % palette.length]
      }));
    }

    function drawBgFrame() {
      ctx.clearRect(0, 0, width, height);
      const isLight = rootEl.getAttribute('data-theme') === 'light';
      const dotAlpha = isLight ? 0.45 : 0.68;
      const lineScale = isLight ? 0.14 : 0.19;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (pointer.x !== null && pointer.y !== null) {
          const mdx = pointer.x - p.x;
          const mdy = pointer.y - p.y;
          const mDist = Math.hypot(mdx, mdy);
          if (mDist < 150 && mDist > 0) {
            // Sambungkan garis jaringan halus menuju cursor saat mendekat
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(225, 29, 72, ${(1 - mDist / 150) * 0.24})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.rgb}, ${dotAlpha})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 136) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            const alpha = (1 - dist / 136) * lineScale;
            ctx.strokeStyle = `rgba(${p.rgb}, ${alpha})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }
      }

      // Render Partikel Cahaya Jejak Cursor
      for (let k = cursorTrail.length - 1; k >= 0; k--) {
        const spark = cursorTrail[k];
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.life -= 0.045;

        if (spark.life <= 0) {
          cursorTrail.splice(k, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(spark.x, spark.y, spark.size * spark.life, 0, Math.PI * 2);
        const color = spark.isCrimson ? '225, 29, 72' : '241, 245, 249';
        ctx.fillStyle = `rgba(${color}, ${(spark.life * 0.65).toFixed(3)})`;
        ctx.fill();
      }

      bgRafId = window.requestAnimationFrame(drawBgFrame);
    }

    initBgCanvas();
    drawBgFrame();

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(initBgCanvas, 180);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && bgRafId) {
        window.cancelAnimationFrame(bgRafId);
        bgRafId = null;
      } else if (!document.hidden && !bgRafId) {
        drawBgFrame();
      }
    });
  }

  // ------------------------------------------------------------------------
  // 9. Interactive Neural Network Canvas (#ai-tech Section)
  // ------------------------------------------------------------------------
  const neuralCanvas = document.getElementById('neural-canvas');
  const aiStage = document.querySelector('.ai-neural-stage');
  const aiSection = document.getElementById('ai-tech');

  if (neuralCanvas && aiStage && !prefersReducedMotion) {
    const nCtx = neuralCanvas.getContext('2d');
    let nWidth = 0;
    let nHeight = 0;
    let neuralNodes = [];
    let neuralRaf = null;
    const localPointer = { x: null, y: null };
    let aiSectionVisible = false;

    function initNeuralCanvas() {
      const rect = aiStage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      nWidth = rect.width;
      nHeight = rect.height;
      neuralCanvas.width = nWidth * dpr;
      neuralCanvas.height = nHeight * dpr;
      nCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const nodeCount = Math.min(28, Math.max(14, Math.floor(nWidth / 44)));
      neuralNodes = Array.from({ length: nodeCount }, (_, idx) => ({
        x: Math.random() * nWidth,
        y: Math.random() * nHeight,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 2 + 1.4,
        isCrimson: idx % 3 === 0
      }));
    }

    function drawNeuralFrame() {
      if (!aiSectionVisible || document.hidden) {
        neuralRaf = null;
        return;
      }

      nCtx.clearRect(0, 0, nWidth, nHeight);

      for (let i = 0; i < neuralNodes.length; i++) {
        const a = neuralNodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > nWidth) a.vx *= -1;
        if (a.y < 0 || a.y > nHeight) a.vy *= -1;

        for (let j = i + 1; j < neuralNodes.length; j++) {
          const b = neuralNodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 145) {
            nCtx.beginPath();
            nCtx.moveTo(a.x, a.y);
            nCtx.lineTo(b.x, b.y);
            const alpha = (1 - dist / 145) * 0.28;
            nCtx.strokeStyle = a.isCrimson || b.isCrimson ? `rgba(225, 29, 72, ${alpha})` : `rgba(203, 213, 225, ${alpha * 0.8})`;
            nCtx.lineWidth = 1;
            nCtx.stroke();
          }
        }

        let nodeGlow = 0;
        if (localPointer.x !== null && localPointer.y !== null) {
          const pDist = Math.hypot(a.x - localPointer.x, a.y - localPointer.y);
          if (pDist < 175) {
            nodeGlow = 1 - pDist / 175;
            nCtx.beginPath();
            nCtx.moveTo(a.x, a.y);
            nCtx.lineTo(localPointer.x, localPointer.y);
            nCtx.strokeStyle = `rgba(225, 29, 72, ${(nodeGlow * 0.58).toFixed(3)})`;
            nCtx.lineWidth = 1.25;
            nCtx.stroke();
          }
        }

        nCtx.beginPath();
        nCtx.arc(a.x, a.y, a.r + nodeGlow * 1.8, 0, Math.PI * 2);
        nCtx.fillStyle = a.isCrimson || nodeGlow > 0.25
          ? `rgba(225, 29, 72, ${0.55 + nodeGlow * 0.45})`
          : 'rgba(203, 213, 225, 0.55)';
        nCtx.fill();
      }

      neuralRaf = window.requestAnimationFrame(drawNeuralFrame);
    }

    if (aiSection) {
      aiSection.addEventListener('mousemove', (e) => {
        const rect = aiStage.getBoundingClientRect();
        localPointer.x = e.clientX - rect.left;
        localPointer.y = e.clientY - rect.top;
      });
      aiSection.addEventListener('mouseleave', () => {
        localPointer.x = null;
        localPointer.y = null;
      });
    }

    if ('IntersectionObserver' in window) {
      const neuralObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            aiSectionVisible = entry.isIntersecting;
            if (aiSectionVisible) {
              initNeuralCanvas();
              if (!neuralRaf) drawNeuralFrame();
            }
          });
        },
        { threshold: 0.05 }
      );
      neuralObs.observe(aiStage);
    }

    window.addEventListener('resize', () => {
      if (aiSectionVisible) initNeuralCanvas();
    });
  }

  // ------------------------------------------------------------------------
  // 10. Navbar, Sliding Active Indicator, Scroll Progress & Scroll Parallax
  // ------------------------------------------------------------------------
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scroll-progress');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navList = document.getElementById('nav-list');
  const navIndicator = document.getElementById('nav-active-indicator');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');
  const floatingTopBtn = document.getElementById('floating-back-to-top');
  const parallaxEls = document.querySelectorAll('[data-parallax]');

  function syncActiveIndicator(targetLink) {
    if (!navIndicator || !navList) return;
    const activeLink = targetLink || navList.querySelector('.nav-link.active');
    if (!activeLink || window.innerWidth <= 900) {
      navIndicator.style.opacity = '0';
      return;
    }
    navIndicator.style.opacity = '1';
    navIndicator.style.width = activeLink.offsetWidth + 'px';
    navIndicator.style.transform = `translateX(${activeLink.offsetLeft}px)`;
  }

  function setMenuOpen(open) {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    navMenu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener('mouseenter', () => syncActiveIndicator(link));
  });
  if (navList) {
    navList.addEventListener('mouseleave', () => syncActiveIndicator());
  }

  let parallaxTicking = false;
  function updateParallax(scrollY) {
    if (prefersReducedMotion) return;
    parallaxEls.forEach((el) => {
      const speed = parseFloat(el.getAttribute('data-parallax') || '0');
      if (!speed) return;
      el.style.transform = `translate3d(0, ${(scrollY * speed).toFixed(1)}px, 0)`;
    });
    parallaxTicking = false;
  }

  function onScroll() {
    const scrollY = window.scrollY || window.pageYOffset;

    if (navbar) {
      navbar.classList.toggle('scrolled', scrollY > 24);
    }

    if (floatingTopBtn) {
      floatingTopBtn.hidden = scrollY < 420;
    }

    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;
      scrollProgress.style.width = pct + '%';
    }

    let currentId = 'home';
    const offset = scrollY + 150;
    sections.forEach((sec) => {
      if (offset >= sec.offsetTop) {
        currentId = sec.id;
      }
    });

    let changed = false;
    navLinks.forEach((link) => {
      const active = link.getAttribute('data-section') === currentId;
      if (link.classList.contains('active') !== active) {
        changed = true;
      }
      link.classList.toggle('active', active);
    });
    if (changed) syncActiveIndicator();

    if (!parallaxTicking) {
      parallaxTicking = true;
      window.requestAnimationFrame(() => updateParallax(scrollY));
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => syncActiveIndicator());
  onScroll();
  syncActiveIndicator();

  // ------------------------------------------------------------------------
  // 11. Scroll Reveal Animations, Skill Focus Bars & Factual Stat Counters
  // ------------------------------------------------------------------------
  const revealEls = document.querySelectorAll('.reveal');

  function activateSkillBar(card) {
    const level = card.getAttribute('data-level');
    const fill = card.querySelector('.skill-fill');
    if (level && fill) {
      fill.style.setProperty('--skill-width', level + '%');
    }
  }

  function handleElementRevealed(el) {
    el.classList.add('is-visible');
    if (el.classList.contains('skill-card')) {
      activateSkillBar(el);
    }
    el.querySelectorAll('[data-stat-count]').forEach(animateStatCounter);
  }

  if (window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
    window.gsap.registerPlugin(window.ScrollTrigger);

    revealEls.forEach((el) => {
      const delaySec = Number(el.getAttribute('data-delay') || 0) / 1000;
      const isScale = el.getAttribute('data-reveal') === 'scale';

      window.gsap.fromTo(
        el,
        { opacity: 0, y: isScale ? 18 : 26, scale: isScale ? 0.95 : 1 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.72,
          delay: delaySec,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
            onEnter: () => handleElementRevealed(el)
          }
        }
      );
    });
  } else if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Number(el.getAttribute('data-delay') || 0);
          setTimeout(() => handleElementRevealed(el), delay);
          observer.unobserve(el);
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach(handleElementRevealed);
  }

  // ------------------------------------------------------------------------
  // 12. Category Filtering (Skills & Projects)
  // ------------------------------------------------------------------------
  function setupFilter(btnSelector, cardSelector, attrName) {
    const buttons = document.querySelectorAll(btnSelector);
    const cards = document.querySelectorAll(cardSelector);

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filterVal = btn.getAttribute(attrName);

        buttons.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-selected', String(isActive));
        });

        cards.forEach((card) => {
          const category = card.getAttribute('data-category');
          const match = filterVal === 'all' || category === filterVal;
          card.classList.toggle('is-hidden', !match);
          if (match) {
            card.classList.add('is-visible');
            if (window.gsap) {
              window.gsap.set(card, { opacity: 1, y: 0, clearProps: 'transform' });
            } else {
              card.style.opacity = '1';
            }
            if (card.classList.contains('skill-card')) {
              activateSkillBar(card);
            }
          }
        });

        if (window.ScrollTrigger) {
          window.ScrollTrigger.refresh();
        }
      });
    });
  }

  setupFilter('[data-skill-filter]', '.skill-card', 'data-skill-filter');
  setupFilter('[data-project-filter]', '.project-card', 'data-project-filter');

  // ------------------------------------------------------------------------
  // 13. 3D Tilt & Spotlight Effect pada Kartu (.tilt-card)
  // ------------------------------------------------------------------------
  document.querySelectorAll('.tilt-card').forEach((card) => {
    const isProject = card.classList.contains('project-card');
    const maxAngle = isProject ? 8 : 5;

    card.addEventListener('mouseenter', () => {
      if (isFinePointer && !prefersReducedMotion) {
        card.classList.add('is-tilting');
      }
    });

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (isProject) {
        card.style.setProperty('--mouse-x', x + 'px');
        card.style.setProperty('--mouse-y', y + 'px');
      }

      if (isFinePointer && !prefersReducedMotion) {
        const rotateY = ((x / rect.width) - 0.5) * maxAngle * 1.4;
        const rotateX = ((y / rect.height) - 0.5) * -maxAngle * 1.4;
        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-5px)`;
      }
    });

    card.addEventListener('mouseleave', () => {
      card.classList.remove('is-tilting');
      card.style.transform = '';
    });
  });

  // ------------------------------------------------------------------------
  // 14. Project Detail & Logic Simulator Modal
  // ------------------------------------------------------------------------
  const modal = document.getElementById('project-modal');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalClose = document.getElementById('modal-close');
  const modalCategory = document.getElementById('modal-category');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalTabs = document.querySelectorAll('[data-modal-tab]');

  let activeProject = null;
  let activeTab = 'overview';
  let lastTriggerEl = null;

  function renderModalContent() {
    if (!activeProject || !modalBody) return;

    modalTabs.forEach((tabBtn) => {
      const isActive = tabBtn.getAttribute('data-modal-tab') === activeTab;
      tabBtn.classList.toggle('active', isActive);
      tabBtn.setAttribute('aria-selected', String(isActive));
    });

    if (activeTab === 'overview') {
      modalBody.innerHTML = `
        <div class="modal-section-block">
          <h4>Deskripsi Proyek</h4>
          <p>${activeProject.summary}</p>
        </div>
        <div class="modal-section-block">
          <h4>Tujuan Proyek</h4>
          <p>${activeProject.goal}</p>
        </div>
        <div class="modal-section-block">
          <h4>Pendekatan Teknis</h4>
          <p>${activeProject.architecture}</p>
        </div>
        <div class="modal-section-block">
          <h4>Poin Fungsional</h4>
          <ul class="modal-feature-list">
            ${activeProject.features.map((f) => `<li>${f}</li>`).join('')}
          </ul>
        </div>
        <div class="modal-section-block">
          <h4>Teknologi yang Digunakan</h4>
          <div class="project-tags">
            ${activeProject.stack.map((s) => `<span>${s}</span>`).join('')}
          </div>
        </div>
      `;
    } else if (typeof activeProject.renderDemo === 'function') {
      modalBody.innerHTML = '';
      activeProject.renderDemo(modalBody, showToast);
    }
  }

  function openProjectModal(projectId, initialTab, triggerEl) {
    const projectMap = window.PORTFOLIO_PROJECTS || {};
    const project = projectMap[projectId];
    if (!project || !modal) return;

    activeProject = project;
    activeTab = initialTab === 'demo' ? 'demo' : 'overview';
    lastTriggerEl = triggerEl || document.activeElement;

    modalCategory.textContent = project.categoryLabel;
    modalTitle.textContent = project.title;
    renderModalContent();

    modal.hidden = false;
    document.body.classList.add('modal-open');
    if (modalClose) modalClose.focus();
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  document.querySelectorAll('.open-project-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const projectId = btn.getAttribute('data-project');
      const tab = btn.getAttribute('data-tab') || 'overview';
      openProjectModal(projectId, tab, btn);
    });
  });

  modalTabs.forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      activeTab = tabBtn.getAttribute('data-modal-tab') || 'overview';
      renderModalContent();
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeProjectModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeProjectModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modal && !modal.hidden) {
        closeProjectModal();
      } else if (navMenu && navMenu.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    }
  });

  // ------------------------------------------------------------------------
  // 15. Copy Contact Buttons
  // ------------------------------------------------------------------------
  document.querySelectorAll('.copy-btn[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy') || '';
      if (!value) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(value);
        } else {
          const temp = document.createElement('textarea');
          temp.value = value;
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          document.body.removeChild(temp);
        }
        showToast('Disalin ke clipboard: ' + value);
      } catch (_err) {
        showToast('Salin manual: ' + value);
      }
    });
  });

  // ------------------------------------------------------------------------
  // 16. Interactive Contact Form (Email & WhatsApp Langsung ke Kontak Galih)
  // ------------------------------------------------------------------------
  const contactForm = document.getElementById('contact-form');
  const sendWaBtn = document.getElementById('send-wa-btn');
  const formFeedback = document.getElementById('form-feedback');

  function getValidatedFormData() {
    if (!contactForm) return null;
    const name = contactForm.querySelector('#sender-name').value.trim();
    const email = contactForm.querySelector('#sender-email').value.trim();
    const subject = contactForm.querySelector('#sender-subject').value.trim();
    const message = contactForm.querySelector('#sender-message').value.trim();

    if (!name || !email || !subject || !message) {
      formFeedback.textContent = 'Mohon lengkapi seluruh kolom formulir sebelum mengirim pesan.';
      formFeedback.className = 'form-feedback is-error';
      return null;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailValid) {
      formFeedback.textContent = 'Format alamat email belum valid.';
      formFeedback.className = 'form-feedback is-error';
      return null;
    }

    return { name, email, subject, message };
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = getValidatedFormData();
      if (!data) return;

      const mailSubject = encodeURIComponent('[Portfolio] ' + data.subject);
      const mailBody = encodeURIComponent(
        `Halo Galih Ramadhan,\n\nNama: ${data.name}\nEmail: ${data.email}\n\nPesan:\n${data.message}`
      );
      window.location.href = `mailto:galihramadhan3920@gmail.com?subject=${mailSubject}&body=${mailBody}`;

      formFeedback.textContent = 'Aplikasi email dibuka dengan draf pesan Anda. Terima kasih!';
      formFeedback.className = 'form-feedback is-success';
      showToast('Membuka aplikasi email untuk mengirim pesan...');
    });
  }

  if (sendWaBtn) {
    sendWaBtn.addEventListener('click', () => {
      const data = getValidatedFormData();
      if (!data) return;

      const waText = encodeURIComponent(
        `Halo Galih Ramadhan, saya ${data.name} (${data.email}).\nSubjek: ${data.subject}\n\n${data.message}`
      );
      window.open(`https://wa.me/6285797065496?text=${waText}`, '_blank', 'noopener,noreferrer');

      formFeedback.textContent = 'Membuka WhatsApp dengan pesan yang telah disiapkan.';
      formFeedback.className = 'form-feedback is-success';
      showToast('Mengarahkan ke WhatsApp...');
    });
  }

  // ------------------------------------------------------------------------
  // 17. Back-to-Top Buttons (Footer & Floating)
  // ------------------------------------------------------------------------
  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }

  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) backToTopBtn.addEventListener('click', scrollToTop);
  if (floatingTopBtn) floatingTopBtn.addEventListener('click', scrollToTop);
})();
