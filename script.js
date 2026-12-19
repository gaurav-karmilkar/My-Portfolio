/* ============================================
   GAURAV KARMILKAR — INTERACTIVE EDITORIAL ENGINE
   Lenis · GSAP ScrollTrigger · Royal Pen SVG · Cash Cannon · FormSubmit
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const hasLenis = typeof window.Lenis !== 'undefined';

  if (hasGSAP) {
    gsap.registerPlugin(ScrollTrigger);
  }

  // ---- 1. LIGHT / DARK MODE TOGGLE ----
  const themeToggle = document.getElementById('themeToggle');
  const modeLabel = themeToggle ? themeToggle.querySelector('.mode-label') : null;

  function applyMode(mode) {
    const next = mode === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('gk-mode', next);
    } catch (_) {
      // Ignore storage errors
    }
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', `Switch to ${next === 'dark' ? 'light' : 'dark'} mode`);
      themeToggle.setAttribute('aria-pressed', String(next === 'dark'));
      if (modeLabel) modeLabel.textContent = next === 'dark' ? 'Light' : 'Dark';
    }
  }

  applyMode(document.documentElement.getAttribute('data-theme') || 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      applyMode(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  // ---- 2. SMOOTH SCROLL (LENIS + GSAP SYNC, NATIVE FALLBACK) ----
  let lenis = null;
  if (hasLenis && !prefersReducedMotion) {
    lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
      infinite: false
    });

    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => {
        lenis.raf(t);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  // Smooth anchor scrolling (Lenis-aware, special top handling for #hero)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      e.preventDefault();
      if (href === '#hero') {
        if (lenis) {
          lenis.scrollTo(0, { duration: 0.9 });
        } else {
          window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
        return;
      }
      const target = document.querySelector(href);
      if (!target) return;
      if (lenis) {
        lenis.scrollTo(target, { offset: -64, duration: 0.95 });
      } else {
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  // ---- 3. NAVBAR, ACTIVE LINKS & MOBILE MENU ----
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navLinks');
  const navLinks = document.querySelectorAll('.nav-links a:not(.nav-cta)');
  const sections = document.querySelectorAll('main section[id]');

  function closeMenu() {
    if (!navToggle || !navMenu) return;
    navToggle.classList.remove('active');
    navMenu.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('active');
      navToggle.classList.toggle('active', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    navMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('active')) closeMenu();
    });
  }

  let navTick = false;
  function updateNavbar() {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle('scrolled', y > 36);

    // Clear all active underlines cleanly while at Hero top
    if (y < 180) {
      navLinks.forEach((l) => l.classList.remove('active'));
      navTick = false;
      return;
    }

    // Use viewport-relative getBoundingClientRect (immune to GSAP pin-spacer offsets)
    const probeY = window.innerHeight * 0.34;
    let activeId = '';
    sections.forEach((sec) => {
      if (sec.id === 'hero') return;
      const r = sec.getBoundingClientRect();
      if (r.top <= probeY && r.bottom >= probeY) {
        activeId = sec.id;
      }
    });
    navLinks.forEach((l) => l.classList.toggle('active', activeId !== '' && l.getAttribute('href') === `#${activeId}`));
    navTick = false;
  }

  window.addEventListener('scroll', () => {
    if (navTick) return;
    navTick = true;
    requestAnimationFrame(updateNavbar);
  }, { passive: true });
  updateNavbar();

  // ---- 4. HERO SIGNATURE PEN WRITING ANIMATION ----
  const heroSvg = document.getElementById('heroCalligraphy');
  const heroPen = document.getElementById('heroPen');
  const drawStrokes = heroSvg ? Array.from(heroSvg.querySelectorAll('.draw-stroke')) : [];

  function runHeroCalligraphy() {
    if (!drawStrokes.length) return;

    if (!hasGSAP || prefersReducedMotion) {
      if (heroPen) heroPen.style.display = 'none';
      return;
    }

    const lengths = drawStrokes.map((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
      return len;
    });

    const totalLen = lengths.reduce((a, b) => a + b, 0);
    const tl = gsap.timeline({ defaults: { ease: 'none' } });

    // Subtle entrance of supporting elements while the pen writes
    tl.from('.hero-hand-intro', { opacity: 0, y: 12, duration: 0.45, ease: 'power3.out' }, 0.05);

    if (heroPen) {
      const startPt = drawStrokes[0].getPointAtLength(0);
      gsap.set(heroPen, {
        attr: { transform: `translate(${startPt.x.toFixed(1)}, ${startPt.y.toFixed(1)})` },
        opacity: 0
      });
      tl.to(heroPen, { opacity: 1, duration: 0.22, ease: 'power2.out' }, 0.08);
    }

    // Sequentially draw every cursive stroke & lock pen nib directly to the drawing tip
    const writeDuration = 1.65;
    let cursorTime = 0.14;

    drawStrokes.forEach((path, idx) => {
      const len = lengths[idx];
      const segDur = Math.max(0.055, (len / totalLen) * writeDuration);
      const proxy = { p: 0 };

      tl.to(proxy, {
        p: 1,
        duration: segDur,
        ease: idx < 10 ? 'sine.inOut' : 'power2.out',
        onUpdate: () => {
          const dist = len * proxy.p;
          path.style.strokeDashoffset = `${(len - dist).toFixed(2)}`;
          if (heroPen) {
            const pt = path.getPointAtLength(Math.min(len, dist));
            heroPen.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
          }
        }
      }, cursorTime);

      cursorTime += segDur + (idx >= 9 ? 0.035 : 0.008);
    });

    // Pop solid calligraphic "i" dot cleanly
    const iDot = document.getElementById('iDot');
    if (iDot) {
      gsap.set(iDot, { scale: 0, transformOrigin: 'center center' });
      tl.to(iDot, { scale: 1, duration: 0.16, ease: 'back.out(2.2)' }, cursorTime - 0.12);
    }

    // Lift pen cleanly away after finishing the last flourish
    if (heroPen) {
      tl.to(heroPen, {
        opacity: 0,
        duration: 0.4,
        ease: 'power2.out'
      }, cursorTime + 0.08);
    }

    // Staggered reveal of headline, copy, CTAs, and footer strip (non-blocking)
    tl.from('.hero-tagline', { y: 24, opacity: 0, duration: 0.72, ease: 'power3.out' }, 0.55);
    tl.from('.hero-stagger', { y: 18, opacity: 0, duration: 0.65, stagger: 0.08, ease: 'power3.out' }, 0.8);
  }

  runHeroCalligraphy();

  // ---- 5. CONTINUOUS LOOPING "ROYAL PEN" SCROLL RIBBON (Inspired by Reference Video) ----
  const pageStory = document.getElementById('pageStory');
  const inkLayer = document.getElementById('storyInkLayer');
  const inkPath = document.getElementById('storyInkPath');
  const inkArrow = document.getElementById('storyInkArrow');
  const storyPen = document.getElementById('storyPen');
  let inkScrollTrigger = null;

  function buildStoryInkPath() {
    if (!pageStory || !inkLayer || !inkPath || !storyPen) return;
    if (inkScrollTrigger) {
      inkScrollTrigger.kill();
      inkScrollTrigger = null;
    }

    const w = pageStory.clientWidth;
    if (prefersReducedMotion || !hasGSAP || w < 300) {
      inkPath.setAttribute('d', '');
      if (inkArrow) inkArrow.setAttribute('d', '');
      storyPen.classList.remove('is-visible');
      return;
    }

    const h = pageStory.scrollHeight;
    inkLayer.setAttribute('viewBox', `0 0 ${w} ${h}`);
    inkLayer.style.height = `${h}px`;

    const isNarrow = w < 768;
    const pageTop = pageStory.getBoundingClientRect().top + window.scrollY;
    const rectInPage = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        top: r.top + window.scrollY - pageTop,
        bottom: r.bottom + window.scrollY - pageTop,
        left: r.left,
        right: r.right,
        cx: r.left + r.width * 0.5,
        cy: r.top + window.scrollY - pageTop + r.height * 0.5,
        w: r.width,
        h: r.height
      };
    };

    // Real DOM anchors for every band so the cursive ribbon weaves cleanly through open whitespace!
    const heroWord = rectInPage('#heroCalligraphy');
    const heroFoot = rectInPage('#hero .hero-foot');
    const aboutSec = rectInPage('#about');
    const expHead = rectInPage('#experience .section-split-head');
    const expTimeline = rectInPage('#storyTimeline');
    const skillsSec = rectInPage('#skills');
    const skillsRow = rectInPage('#skillCannonStage');
    const projSec = rectInPage('#projects');
    const credSec = rectInPage('#certifications');
    const contactHead = rectInPage('#contact .contact-headline-wrap');
    const meaningful = rectInPage('.contact-meaningful');

    const padX = isNarrow ? 20 : Math.max(48, w * 0.08);
    const L = padX;
    const R = w - padX;
    const C = w * 0.5;

    // Key Y coordinates anchored to real sections
    const yStart = heroWord ? heroWord.bottom + 24 : 380;
    const yHeroBot = heroFoot ? heroFoot.top - 12 : 760;
    const yAboutTop = aboutSec ? aboutSec.top + 38 : 960;
    const yAboutBot = aboutSec ? aboutSec.bottom - 38 : 1580;
    const yExpTop = expHead ? expHead.bottom + 14 : 1850;
    const yExpMid = expTimeline ? expTimeline.cy : 2300;
    const yExpBot = expTimeline ? expTimeline.bottom + 28 : 2720;
    const ySkillsTop = skillsSec ? skillsSec.top + 40 : 2920;
    const ySkillsGap = skillsRow ? skillsRow.bottom + 24 : 3320;
    const ySkillsBot = skillsSec ? skillsSec.bottom - 36 : 3820;
    const yProjTop = projSec ? projSec.top + 44 : 4000;
    const yProjBot = projSec ? projSec.bottom - 42 : 4780;
    const yCredTop = credSec ? credSec.top + 44 : 4980;
    const yCredBot = credSec ? credSec.bottom - 38 : 5600;
    const yContactTop = contactHead ? contactHead.top - 10 : 5820;

    // Ending point right beside "meaningful." period — just like the Royal Pen video finale!
    const endX = meaningful
      ? Math.min(R - 18, meaningful.right + (isNarrow ? 18 : 42))
      : (isNarrow ? w * 0.72 : C + 120);
    const endY = meaningful
      ? meaningful.cy + 14
      : yContactTop + 140;

    let d;
    if (isNarrow) {
      // Mobile: graceful sweeping cursive ribbon weaving cleanly between sections without crowding text
      d = [
        `M ${(w * 0.78).toFixed(1)} ${(yStart + 4).toFixed(1)}`,
        `C ${(R + 6).toFixed(1)} ${(yStart + 80).toFixed(1)}, ${(R - 6).toFixed(1)} ${(yHeroBot - 80).toFixed(1)}, ${(w * 0.62).toFixed(1)} ${(yAboutTop - 8).toFixed(1)}`,
        `C ${(w * 0.25).toFixed(1)} ${(yAboutTop + 18).toFixed(1)}, ${(R - 4).toFixed(1)} ${(yAboutTop + 34).toFixed(1)}, ${(R - 6).toFixed(1)} ${(yAboutTop + 140).toFixed(1)}`,
        `C ${(R - 2).toFixed(1)} ${(yAboutBot - 220).toFixed(1)}, ${(R - 10).toFixed(1)} ${(yAboutBot - 40).toFixed(1)}, ${(w * 0.56).toFixed(1)} ${(yAboutBot + 10).toFixed(1)}`,
        `C ${(w * 0.14).toFixed(1)} ${(yAboutBot + 24).toFixed(1)}, ${(R - 8).toFixed(1)} ${(yExpTop - 28).toFixed(1)}, ${(R - 8).toFixed(1)} ${yExpTop.toFixed(1)}`,
        `C ${(R + 4).toFixed(1)} ${(yExpMid - 60).toFixed(1)}, ${(R - 14).toFixed(1)} ${(yExpMid + 140).toFixed(1)}, ${(R - 8).toFixed(1)} ${yExpBot.toFixed(1)}`,
        `C ${(R - 2).toFixed(1)} ${(ySkillsTop + 20).toFixed(1)}, ${(w * 0.2).toFixed(1)} ${(ySkillsGap - 18).toFixed(1)}, ${(w * 0.12).toFixed(1)} ${ySkillsGap.toFixed(1)}`,
        `C ${(w * 0.04).toFixed(1)} ${(ySkillsGap + 18).toFixed(1)}, ${(R - 8).toFixed(1)} ${(ySkillsBot - 90).toFixed(1)}, ${(R - 6).toFixed(1)} ${ySkillsBot.toFixed(1)}`,
        `C ${(R - 6).toFixed(1)} ${(yProjTop + 20).toFixed(1)}, ${(R - 12).toFixed(1)} ${(yProjBot - 40).toFixed(1)}, ${(R - 6).toFixed(1)} ${yProjBot.toFixed(1)}`,
        `C ${(R - 6).toFixed(1)} ${(yCredTop + 40).toFixed(1)}, ${(R - 14).toFixed(1)} ${(yCredBot - 80).toFixed(1)}, ${(w * 0.72).toFixed(1)} ${yCredBot.toFixed(1)}`,
        `C ${(w * 0.44).toFixed(1)} ${(yCredBot + 40).toFixed(1)}, ${(endX + 40).toFixed(1)} ${(endY - 90).toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`
      ].join(' ');
    } else {
      // Desktop: Full dramatic looping Royal Pen choreography (Hero → curlicue → About → Journey → Skills → Work → Credentials → Contact finale!)
      const rxLoop = Math.min(w - 56, R + 12);
      const lxLoop = Math.max(46, L - 12);
      const xStart = heroWord ? Math.min(rxLoop - 40, heroWord.right - 22) : w * 0.74;

      d = [
        // 1. Swoop out from the Hero "portfolio" flourish with a graceful drop into About gap
        `M ${xStart.toFixed(1)} ${yStart.toFixed(1)}`,
        `C ${(xStart + 130).toFixed(1)} ${(yStart + 36).toFixed(1)}, ${(rxLoop + 10).toFixed(1)} ${(yStart + 150).toFixed(1)}, ${(w * 0.8).toFixed(1)} ${(yHeroBot - 22).toFixed(1)}`,
        `C ${(w * 0.68).toFixed(1)} ${(yHeroBot + 42).toFixed(1)}, ${(w * 0.74).toFixed(1)} ${(yAboutTop - 32).toFixed(1)}, ${(w * 0.86).toFixed(1)} ${(yAboutTop + 6).toFixed(1)}`,

        // 2. Signature curlicue loop along the top open margin of About → sweeping cleanly across the bottom gap
        `C ${(rxLoop + 18).toFixed(1)} ${(yAboutTop + 34).toFixed(1)}, ${(rxLoop - 16).toFixed(1)} ${(yAboutTop + 260).toFixed(1)}, ${(rxLoop - 22).toFixed(1)} ${(yAboutBot - 150).toFixed(1)}`,
        `C ${(rxLoop - 28).toFixed(1)} ${(yAboutBot + 16).toFixed(1)}, ${(w * 0.68).toFixed(1)} ${(yAboutBot + 24).toFixed(1)}, ${(C + 60).toFixed(1)} ${(yAboutBot - 4).toFixed(1)}`,
        // Playful cursive loop-de-loop between About & Journey
        `C ${(C - 26).toFixed(1)} ${(yAboutBot - 32).toFixed(1)}, ${(C - 38).toFixed(1)} ${(yAboutBot + 36).toFixed(1)}, ${(C + 4).toFixed(1)} ${(yAboutBot + 24).toFixed(1)}`,
        `C ${(C + 48).toFixed(1)} ${(yAboutBot + 12).toFixed(1)}, ${(w * 0.24).toFixed(1)} ${(yAboutBot + 54).toFixed(1)}, ${(lxLoop + 26).toFixed(1)} ${(yExpTop - 36).toFixed(1)}`,

        // 3. Sweep under the Journey heading & drift gracefully down along the right-of-timeline breathing room
        `C ${(w * 0.34).toFixed(1)} ${(yExpTop + 14).toFixed(1)}, ${(w * 0.72).toFixed(1)} ${(yExpTop - 22).toFixed(1)}, ${(w * 0.82).toFixed(1)} ${(yExpTop + 38).toFixed(1)}`,
        `C ${(w * 0.92).toFixed(1)} ${(yExpTop + 110).toFixed(1)}, ${(rxLoop - 18).toFixed(1)} ${(yExpMid - 60).toFixed(1)}, ${(w * 0.84).toFixed(1)} ${(yExpMid + 160).toFixed(1)}`,
        `C ${(w * 0.78).toFixed(1)} ${(yExpBot + 10).toFixed(1)}, ${(w * 0.42).toFixed(1)} ${(yExpBot + 26).toFixed(1)}, ${(lxLoop + 18).toFixed(1)} ${(ySkillsTop + 16).toFixed(1)}`,

        // 4. Cut cleanly across the open gap between the My Skills gun & the ruled ledger!
        `C ${(lxLoop - 12).toFixed(1)} ${(ySkillsGap - 46).toFixed(1)}, ${(w * 0.26).toFixed(1)} ${(ySkillsGap + 8).toFixed(1)}, ${(C).toFixed(1)} ${(ySkillsGap - 4).toFixed(1)}`,
        `C ${(w * 0.72).toFixed(1)} ${(ySkillsGap - 16).toFixed(1)}, ${(rxLoop - 8).toFixed(1)} ${(ySkillsGap + 14).toFixed(1)}, ${(rxLoop - 18).toFixed(1)} ${(ySkillsBot - 110).toFixed(1)}`,
        `C ${(rxLoop - 28).toFixed(1)} ${(ySkillsBot + 18).toFixed(1)}, ${(w * 0.74).toFixed(1)} ${(yProjTop - 24).toFixed(1)}, ${(w * 0.56).toFixed(1)} ${(yProjTop + 16).toFixed(1)}`,

        // 5. Trace cleanly above "Things I've built." → glide gently along the open margin down past Projects
        `C ${(w * 0.76).toFixed(1)} ${(yProjTop + 42).toFixed(1)}, ${(rxLoop + 4).toFixed(1)} ${(yProjTop + 90).toFixed(1)}, ${(rxLoop - 8).toFixed(1)} ${(yProjTop + 280).toFixed(1)}`,
        `C ${(rxLoop - 18).toFixed(1)} ${(yProjBot - 180).toFixed(1)}, ${(rxLoop - 6).toFixed(1)} ${(yProjBot + 28).toFixed(1)}, ${(w * 0.68).toFixed(1)} ${(yCredTop + 8).toFixed(1)}`,

        // 6. Sweep across Credentials open header gap with a graceful leftward arc
        `C ${(w * 0.36).toFixed(1)} ${(yCredTop - 16).toFixed(1)}, ${(lxLoop + 8).toFixed(1)} ${(yCredTop + 40).toFixed(1)}, ${(lxLoop + 18).toFixed(1)} ${(yCredTop + 220).toFixed(1)}`,
        `C ${(lxLoop + 26).toFixed(1)} ${(yCredBot - 80).toFixed(1)}, ${(w * 0.34).toFixed(1)} ${(yCredBot + 36).toFixed(1)}, ${(w * 0.72).toFixed(1)} ${(yContactTop - 36).toFixed(1)}`,

        // 7. Signature Royal Pen FINALE: giant sweeping ribbon curling down from upper-right right beside "meaningful."!
        `C ${(w * 0.88).toFixed(1)} ${(yContactTop - 68).toFixed(1)}, ${(rxLoop - 12).toFixed(1)} ${(yContactTop + 22).toFixed(1)}, ${(endX + 128).toFixed(1)} ${(endY - 58).toFixed(1)}`,
        `C ${(endX + 64).toFixed(1)} ${(endY - 128).toFixed(1)}, ${(endX - 18).toFixed(1)} ${(endY - 54).toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`
      ].join(' ');
    }

    inkPath.setAttribute('d', d);

    // Subtle crisp flourish arrow at the end point pointing gently toward "meaningful."
    if (inkArrow) {
      inkArrow.setAttribute(
        'd',
        `M ${(endX + 10).toFixed(1)} ${(endY - 8).toFixed(1)} L ${endX.toFixed(1)} ${endY.toFixed(1)} L ${(endX + 12).toFixed(1)} ${(endY + 5).toFixed(1)}`
      );
    }

    const totalLen = inkPath.getTotalLength();
    inkPath.style.strokeDasharray = `${totalLen}`;
    inkPath.style.strokeDashoffset = `${totalLen}`;

    const arrowLen = inkArrow ? inkArrow.getTotalLength() : 0;
    if (inkArrow && arrowLen) {
      inkArrow.style.strokeDasharray = `${arrowLen}`;
      inkArrow.style.strokeDashoffset = `${arrowLen}`;
    }

    const penScale = isNarrow ? 0.68 : 1.0;

    inkScrollTrigger = ScrollTrigger.create({
      trigger: pageStory,
      start: 'top top',
      end: () => `+=${Math.max(700, endY + 120 - window.innerHeight * 0.62)}`,
      scrub: 0.45,
      onUpdate: (self) => {
        const prog = self.progress;
        const dist = totalLen * prog;
        inkPath.style.strokeDashoffset = `${(totalLen - dist).toFixed(1)}`;

        if (inkArrow && arrowLen) {
          const aProg = Math.max(0, Math.min(1, (prog - 0.96) / 0.04));
          inkArrow.style.strokeDashoffset = `${(arrowLen * (1 - aProg)).toFixed(1)}`;
        }

        const pt = inkPath.getPointAtLength(dist);
        const ptPrev = inkPath.getPointAtLength(Math.max(0, dist - 8));
        const ptNext = inkPath.getPointAtLength(Math.min(totalLen, dist + 8));
        const dx = ptNext.x - ptPrev.x;
        const dy = ptNext.y - ptPrev.y;

        // Realistic wrist tilt following horizontal sweep direction (just like writing across paper!)
        const tilt = Math.max(-24, Math.min(26, dx * 0.9 + dy * 0.05));

        storyPen.setAttribute(
          'transform',
          `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${penScale})`
        );

        // Stay visible seamlessly across EVERY section — and park cleanly beside "meaningful." at the end!
        storyPen.classList.toggle('is-visible', prog > 0.015);
      }
    });
  }

  // ---- 6. SCROLL-DRIVEN STORYTELLING CHOREOGRAPHY ----
  function initScrollChoreography() {
    // Ink underlines & contact signature underline (works with or without GSAP)
    const underlineTargets = document.querySelectorAll('.ink-underline, .contact-meaningful');
    const ulObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-drawn');
          ulObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.45 });
    underlineTargets.forEach((el) => ulObserver.observe(el));

    // Active timeline dots
    const tlItems = document.querySelectorAll('.st-item');
    const tlObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-active', entry.isIntersecting);
      });
    }, { rootMargin: '-20% 0px -35% 0px' });
    tlItems.forEach((el) => tlObserver.observe(el));

    if (!hasGSAP || prefersReducedMotion) return;

    // Masked line-by-line editorial headings
    document.querySelectorAll('.reveal-lines').forEach((heading) => {
      const lines = heading.querySelectorAll('.line-inner');
      if (!lines.length) return;
      gsap.from(lines, {
        yPercent: 108,
        opacity: 0,
        duration: 0.85,
        stagger: 0.09,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: heading,
          start: 'top 84%',
          toggleActions: 'play none none reverse'
        }
      });
    });

    // About Portrait: Pen moves smoothly RIGHT ON the photo (unclipped), draws the sketch, then real photo overlays cleanly at matching scale!
    const sketchStage = document.getElementById('aboutSketchStage');
    const sketchSvg = document.getElementById('sketchRevealSvg');
    const sketchMaskPath = document.getElementById('sketchMaskPath');
    const sketchPen = document.getElementById('sketchPen');
    const realPhoto = document.getElementById('aboutRealPhoto');
    let sketchTl = null;

    function playSketchToPhoto() {
      if (!sketchStage || !sketchMaskPath || !realPhoto) return;
      if (sketchTl) {
        sketchTl.kill();
        sketchTl = null;
      }

      if (prefersReducedMotion || !hasGSAP) {
        sketchMaskPath.style.strokeDasharray = 'none';
        sketchMaskPath.style.strokeDashoffset = '0';
        if (sketchSvg) sketchSvg.style.opacity = '0';
        realPhoto.style.opacity = '1';
        realPhoto.style.transform = 'scale(1)';
        sketchStage.classList.add('is-photo-live');
        return;
      }

      const totalLen = sketchMaskPath.getTotalLength();
      sketchStage.classList.remove('is-photo-live');
      if (sketchSvg) gsap.set(sketchSvg, { opacity: 1 });
      gsap.set(realPhoto, { opacity: 0, scale: 1 });
      sketchMaskPath.style.strokeDasharray = `${totalLen}`;
      sketchMaskPath.style.strokeDashoffset = `${totalLen}`;

      const startPt = sketchMaskPath.getPointAtLength(0);
      if (sketchPen) {
        gsap.set(sketchPen, {
          opacity: 0,
          attr: { transform: `translate(${Math.max(12, startPt.x).toFixed(1)}, ${startPt.y.toFixed(1)})` }
        });
      }

      const proxy = { p: 0 };
      sketchTl = gsap.timeline();

      // Step 1: Pen lands on the portrait
      if (sketchPen) {
        sketchTl.to(sketchPen, { opacity: 1, duration: 0.18, ease: 'power2.out' }, 0);
      }

      // Step 2: Pen sweeps across the portrait, drawing the entire ink crosshatch sketch
      sketchTl.to(proxy, {
        p: 1,
        duration: 1.85,
        ease: 'sine.inOut',
        onUpdate: () => {
          const dist = totalLen * proxy.p;
          sketchMaskPath.style.strokeDashoffset = `${(totalLen - dist).toFixed(1)}`;
          if (sketchPen) {
            const pt = sketchMaskPath.getPointAtLength(Math.min(totalLen, dist));
            const ptNext = sketchMaskPath.getPointAtLength(Math.min(totalLen, dist + 8));
            const dir = ptNext.x >= pt.x ? 1 : -1;
            const px = Math.max(10, Math.min(390, pt.x));
            const py = Math.max(14, Math.min(390, pt.y));
            sketchPen.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${dir * 6})`);
          }
        }
      }, 0.1);

      // Step 3: Pen lifts cleanly off the portrait
      if (sketchPen) {
        sketchTl.to(sketchPen, { opacity: 0, duration: 0.28, ease: 'power2.out' }, 1.92);
      }

      // Step 4: Clean simultaneous dissolve — sketch fades OUT while FULL UNCROPPED real photo fades IN (zero cropped head, zero ghost!)
      if (sketchSvg) {
        sketchTl.to(sketchSvg, {
          opacity: 0,
          duration: 0.65,
          ease: 'power2.inOut'
        }, 2.2);
      }

      sketchTl.to(realPhoto, {
        opacity: 1,
        duration: 0.7,
        ease: 'power2.out',
        onComplete: () => sketchStage.classList.add('is-photo-live')
      }, 2.22);
    }

    if (sketchStage && sketchMaskPath && realPhoto) {
      if (prefersReducedMotion || !hasGSAP) {
        playSketchToPhoto();
      } else {
        const initLen = sketchMaskPath.getTotalLength();
        sketchMaskPath.style.strokeDasharray = `${initLen}`;
        sketchMaskPath.style.strokeDashoffset = `${initLen}`;
        gsap.set(realPhoto, { opacity: 0, scale: 1 });

        ScrollTrigger.create({
          trigger: sketchStage,
          start: 'top 76%',
          once: true,
          onEnter: playSketchToPhoto
        });
      }

      // Click or press Enter/Space directly on the portrait itself to replay (no external button clutter!)
      sketchStage.addEventListener('click', playSketchToPhoto);
      sketchStage.addEventListener('keydown', (e) => {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          playSketchToPhoto();
        }
      });
    }

    // Subtle varied fade/translate reveals
    document.querySelectorAll('.reveal-fade').forEach((el) => {
      gsap.from(el, {
        y: 24,
        opacity: 0,
        duration: 0.72,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none reverse'
        }
      });
    });

    // Timeline spine scrub progress + staggered horizontal entry
    const timeline = document.getElementById('storyTimeline');
    const tlProgress = document.getElementById('timelineProgress');
    if (timeline && tlProgress) {
      gsap.to(tlProgress, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: timeline,
          start: 'top 72%',
          end: 'bottom 68%',
          scrub: 0.5
        }
      });
    }

    tlItems.forEach((item) => {
      gsap.from(item, {
        x: 22,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: item,
          start: 'top 85%',
          toggleActions: 'play none none reverse'
        }
      });
    });

    // Desktop Horizontal Projects Showcase (Pinned cleanly via ScrollTrigger + matchMedia)
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const pinEl = document.getElementById('projectsPin');
      const track = document.getElementById('projectsTrack');
      const barFill = document.getElementById('projectsBarFill');
      const currentNum = document.querySelector('.pp-current');
      const slides = track ? track.querySelectorAll('.project-slide') : [];

      if (!pinEl || !track || slides.length < 2) return;

      const getScrollDist = () => Math.max(0, track.scrollWidth - window.innerWidth + 48);

      const tween = gsap.to(track, {
        x: () => -getScrollDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: pinEl,
          pin: true,
          start: 'top 72px',
          end: () => `+=${getScrollDist()}`,
          scrub: 0.75,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            if (barFill) {
              barFill.style.transform = `scaleX(${(0.33 + p * 0.67).toFixed(3)})`;
            }
            if (currentNum) {
              const idx = Math.min(slides.length, Math.floor(p * slides.length) + 1);
              currentNum.textContent = `0${idx}`;
            }
          }
        }
      });

      return () => {
        if (tween.scrollTrigger) tween.scrollTrigger.kill();
        tween.kill();
        gsap.set(track, { clearProps: 'transform' });
      };
    });
  }

  // ---- 7. RESTRAINED MAGNETIC EFFECT ON PRIMARY DESKTOP CTAs ----
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.magnetic-el').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });
  }

  // Build scroll animations first, then refresh geometry & compute ink trail after fonts settle
  initScrollChoreography();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (hasGSAP) ScrollTrigger.refresh();
      buildStoryInkPath();
    });
  } else {
    if (hasGSAP) ScrollTrigger.refresh();
    buildStoryInkPath();
  }

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (hasGSAP) ScrollTrigger.refresh();
      buildStoryInkPath();
    }, 200);
  });

  // ---- 8. CONTACT FORM (Real Email Delivery via FormSubmit AJAX) ----
  const contactForm = document.getElementById('contactForm');
  const formSubmitBtn = document.getElementById('formSubmitBtn');
  const formStatus = document.getElementById('formStatus');
  const RECIPIENT_EMAIL = 'gauravkarmilkar007@gmail.com';
  const FORMSUBMIT_AJAX_URL = `https://formsubmit.co/ajax/${RECIPIENT_EMAIL}`;

  function showFormStatus(type, iconClass, htmlContent) {
    if (!formStatus) return;
    formStatus.hidden = false;
    formStatus.className = `form-status is-${type}`;
    formStatus.innerHTML = `<i class="${iconClass}" aria-hidden="true"></i><span>${htmlContent}</span>`;
  }

  function escapeText(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  if (contactForm && formSubmitBtn) {
    const defaultBtnHtml = formSubmitBtn.innerHTML;
    let isSubmitting = false;

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSubmitting) return;

      const honey = contactForm.querySelector('input[name="_honey"]');
      if (honey && honey.value.trim() !== '') return;

      const nameVal = contactForm.elements.name.value.trim();
      const emailVal = contactForm.elements.email.value.trim();
      const subjectVal = contactForm.elements.subject.value.trim();
      const messageVal = contactForm.elements.message.value.trim();

      if (nameVal.length < 2) {
        showFormStatus('error', 'ri-error-warning-line', 'Please enter your name (at least 2 characters).');
        contactForm.elements.name.focus();
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal)) {
        showFormStatus('error', 'ri-error-warning-line', 'Please enter a valid email address so Gaurav can reply.');
        contactForm.elements.email.focus();
        return;
      }

      if (messageVal.length < 5) {
        showFormStatus('error', 'ri-error-warning-line', 'Please write a short message (at least 5 characters).');
        contactForm.elements.message.focus();
        return;
      }

      const fullSubject = subjectVal
        ? `Portfolio: ${subjectVal}`
        : `New Portfolio Message from ${nameVal}`;

      isSubmitting = true;
      formSubmitBtn.disabled = true;
      formSubmitBtn.innerHTML = '<span class="form-spinner" aria-hidden="true"></span><span>Sending…</span>';
      if (formStatus) formStatus.hidden = true;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      const payload = new FormData();
      payload.append('name', nameVal);
      payload.append('email', emailVal);
      payload.append('subject', subjectVal || 'General Inquiry');
      payload.append('message', messageVal);
      payload.append('_subject', fullSubject);
      payload.append('_template', 'table');
      payload.append('_captcha', 'false');
      payload.append('_replyto', emailVal);

      try {
        const res = await fetch(FORMSUBMIT_AJAX_URL, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          signal: controller.signal,
          body: payload
        });

        clearTimeout(timeoutId);
        const data = await res.json().catch(() => ({}));
        const msg = typeof data.message === 'string' ? data.message : '';
        const needsActivation = msg.toLowerCase().includes('activate') || msg.toLowerCase().includes('confirm');
        const isOk = res.ok && (data.success === true || data.success === 'true');

        if (isOk || needsActivation) {
          contactForm.reset();
          formSubmitBtn.classList.add('is-sent');
          formSubmitBtn.innerHTML = needsActivation
            ? '<i class="ri-check-line" aria-hidden="true"></i><span>Sent — Activate Inbox</span>'
            : '<i class="ri-check-line" aria-hidden="true"></i><span>Sent!</span>';

          if (needsActivation) {
            showFormStatus(
              'info',
              'ri-mail-check-line',
              `Sent! FormSubmit sent a one-time activation email to <strong>${RECIPIENT_EMAIL}</strong> — click it once (check Spam/Promotions) so future messages arrive automatically.`
            );
          } else {
            showFormStatus(
              'success',
              'ri-checkbox-circle-fill',
              `Thanks, <strong>${escapeText(nameVal)}</strong>! Your message has been sent straight to Gaurav's inbox.`
            );
          }

          setTimeout(() => {
            formSubmitBtn.classList.remove('is-sent');
            formSubmitBtn.innerHTML = defaultBtnHtml;
            formSubmitBtn.disabled = false;
            isSubmitting = false;
          }, 4000);
          return;
        }

        throw new Error(msg || `HTTP ${res.status}`);
      } catch (err) {
        clearTimeout(timeoutId);
        const mailtoHref =
          `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(fullSubject)}` +
          `&body=${encodeURIComponent(`From: ${nameVal} (${emailVal})\n\n${messageVal}`)}`;
        const reason = err && err.name === 'AbortError'
          ? 'The request timed out.'
          : 'Could not send right now.';

        showFormStatus(
          'error',
          'ri-wifi-off-line',
          `${reason} Please <a href="${mailtoHref}">click here to email directly</a> — your message is pre-filled.`
        );
        formSubmitBtn.innerHTML = defaultBtnHtml;
        formSubmitBtn.disabled = false;
        isSubmitting = false;
      }
    });
  }

  // ---- 9. MY SKILLS CASH CANNON (Pooled + Idle-Safe rAF, Zero %) ----
  const cannonStage = document.getElementById('skillCannonStage');
  const cannonArena = document.getElementById('cannonArena');
  const billsLayer = document.getElementById('cannonBillsLayer');
  const gunWrap = document.getElementById('cannonGunWrap');
  const gunTrigger = document.getElementById('gunTrigger');
  const muzzleAnchor = document.getElementById('muzzleAnchor');
  const muzzleFx = document.getElementById('cannonMuzzleFx');
  const shotCountEl = document.getElementById('skillsShotCount');
  const totalCountEl = document.getElementById('skillsTotalCount');
  const trayList = document.getElementById('cannonTrayList');
  const burstBtn = document.getElementById('cannonBurstBtn');
  const soundBtn = document.getElementById('cannonSoundBtn');
  const clearBtn = document.getElementById('cannonClearBtn');
  const cannonDot = document.querySelector('.cannon-dot');

  if (cannonStage && cannonArena && billsLayer && gunWrap && gunTrigger && muzzleAnchor) {
    const SKILLS_AMMO = [
      { name: 'Python', cat: 'programming', idx: '01', icon: 'ri-terminal-box-fill', color: 'var(--bill-c1)' },
      { name: 'Java', cat: 'programming', idx: '02', icon: 'ri-cup-fill', color: 'var(--bill-c1)' },
      { name: 'JavaScript', cat: 'programming', idx: '03', icon: 'ri-javascript-fill', color: 'var(--bill-c1)' },
      { name: 'HTML5', cat: 'web dev', idx: '04', icon: 'ri-html5-fill', color: 'var(--bill-c2)' },
      { name: 'CSS3', cat: 'web dev', idx: '05', icon: 'ri-css3-fill', color: 'var(--bill-c2)' },
      { name: 'Responsive Design', cat: 'web dev', idx: '06', icon: 'ri-smartphone-line', color: 'var(--bill-c2)' },
      { name: 'AWS Services', cat: 'cloud', idx: '07', icon: 'ri-amazon-fill', color: 'var(--bill-c3)' },
      { name: 'Git & GitHub', cat: 'devops', idx: '08', icon: 'ri-git-branch-fill', color: 'var(--bill-c3)' },
      { name: 'Cloud Architecture', cat: 'cloud', idx: '09', icon: 'ri-cloud-fill', color: 'var(--bill-c3)' },
      { name: 'Figma', cat: 'ui / ux', idx: '10', icon: 'ri-pen-nib-fill', color: 'var(--bill-c4)' },
      { name: 'Stitch (Google)', cat: 'ui / ux', idx: '11', icon: 'ri-sparkling-fill', color: 'var(--bill-c4)' },
      { name: 'Canva', cat: 'design', idx: '12', icon: 'ri-palette-fill', color: 'var(--bill-c4)' },
      { name: 'VS Code', cat: 'tools', idx: '13', icon: 'ri-code-box-fill', color: 'var(--bill-c4)' }
    ];

    if (totalCountEl) totalCountEl.textContent = SKILLS_AMMO.length;

    const MAX_ACTIVE_BILLS = 18;
    const activeBills = [];
    const billPool = [];
    const collectedSkills = new Set();
    let ammoIndex = 0;
    let rafId = null;
    let lastTime = 0;
    let holdTimer = null;
    let burstTimers = [];
    let sfxEnabled = false;
    let audioCtx = null;

    const skillRowMap = new Map();
    document.querySelectorAll('.skill-item[data-skill]').forEach((row) => {
      skillRowMap.set(row.dataset.skill, row);
    });

    function playShotSfx() {
      if (!sfxEnabled) return;
      try {
        if (!audioCtx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          audioCtx = new AC();
        }
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(68, now + 0.065);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.08);
      } catch (_) {
        // Ignore audio errors
      }
    }

    function acquireBillNode() {
      if (billPool.length > 0) return billPool.pop();
      const el = document.createElement('div');
      el.className = 'skill-bill';
      el.innerHTML =
        '<span class="skill-bill-icon"><i class="ri-code-fill"></i></span>' +
        '<div class="skill-bill-body">' +
          '<span class="skill-bill-cat"></span>' +
          '<span class="skill-bill-name"></span>' +
        '</div>' +
        '<span class="skill-bill-pct"></span>';
      billsLayer.appendChild(el);
      return el;
    }

    function releaseBill(index) {
      const bill = activeBills[index];
      bill.el.style.opacity = '0';
      bill.el.style.transform = 'translate3d(-999px, -999px, 0)';
      billPool.push(bill.el);
      activeBills.splice(index, 1);
    }

    function markSkillCollected(skill) {
      if (!collectedSkills.has(skill.name)) {
        collectedSkills.add(skill.name);
        if (collectedSkills.size === 1 && trayList) trayList.innerHTML = '';
        if (trayList) {
          const chip = document.createElement('span');
          chip.className = 'cannon-chip';
          chip.style.setProperty('--chip-color', skill.color);
          chip.innerHTML = `<i class="${skill.icon}" aria-hidden="true"></i>${skill.name}`;
          trayList.appendChild(chip);
        }
        if (shotCountEl) shotCountEl.textContent = collectedSkills.size;
        if (cannonDot && collectedSkills.size === SKILLS_AMMO.length) cannonDot.classList.add('complete');
      }

      const row = skillRowMap.get(skill.name);
      if (row) {
        row.classList.add('skill-fired');
        row.classList.remove('skill-pulse');
        void row.offsetWidth;
        row.classList.add('skill-pulse');
      }
    }

    function tick(now) {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      for (let i = activeBills.length - 1; i >= 0; i--) {
        const b = activeBills[i];
        b.age += dt;
        if (b.age >= b.life) {
          releaseBill(i);
          continue;
        }
        const drag = Math.exp(-b.drag * dt);
        b.vx *= drag;
        b.vy = b.vy * drag + b.gravity * dt;
        b.x += b.vx * dt + Math.sin(b.age * b.swayFreq + b.phase) * b.swayAmp * dt;
        b.y += b.vy * dt;
        b.rotZ += b.spinZ * dt * Math.max(0.3, 1 - b.age / b.life);
        const tiltX = prefersReducedMotion ? 0 : Math.sin(b.age * b.flutterFreq + b.phase) * 30;
        const scale = Math.min(1, 0.48 + b.age * 3.8);
        const fadeStart = b.life * 0.72;
        const opacity = b.age > fadeStart ? Math.max(0, 1 - (b.age - fadeStart) / (b.life - fadeStart)) : 1;
        b.el.style.opacity = opacity.toFixed(3);
        b.el.style.transform =
          `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) ` +
          `rotate(${b.rotZ.toFixed(1)}deg) rotateX(${tiltX.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      }

      if (activeBills.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    function shootSkill(specificSkill) {
      let skill = specificSkill;
      if (!skill || !skill.name) {
        skill = SKILLS_AMMO[ammoIndex % SKILLS_AMMO.length];
        ammoIndex++;
      }

      cannonStage.classList.add('has-fired');
      gunTrigger.classList.add('is-pulled');
      setTimeout(() => gunTrigger.classList.remove('is-pulled'), 95);
      if (!prefersReducedMotion) {
        gunWrap.classList.remove('is-recoiling');
        void gunWrap.offsetWidth;
        gunWrap.classList.add('is-recoiling');
      }

      playShotSfx();
      markSkillCollected(skill);

      const skillsSection = document.getElementById('skills') || cannonArena;
      const layerRect = skillsSection.getBoundingClientRect();
      const arenaRect = cannonArena.getBoundingClientRect();
      const muzzleRect = muzzleAnchor.getBoundingClientRect();

      // Spawn coordinates in the FULL #skills section so bills fall straight below the gun across the open page!
      const startX = muzzleRect.left + muzzleRect.width * 0.5 - layerRect.left;
      const startY = muzzleRect.top + muzzleRect.height * 0.5 - layerRect.top;
      const isCompact = layerRect.width < 760;

      // Muzzle sparks anchored inside #cannonArena
      if (muzzleFx && !prefersReducedMotion) {
        const fxX = muzzleRect.left + muzzleRect.width * 0.5 - arenaRect.left;
        const fxY = muzzleRect.top + muzzleRect.height * 0.5 - arenaRect.top;
        muzzleFx.style.transform = `translate3d(${fxX}px, ${fxY}px, 0)`;
        muzzleFx.classList.remove('is-firing');
        void muzzleFx.offsetWidth;
        muzzleFx.classList.add('is-firing');
      }

      if (activeBills.length >= MAX_ACTIVE_BILLS) releaseBill(0);

      const el = acquireBillNode();
      el.style.setProperty('--bill-color', skill.color);
      el.firstElementChild.firstElementChild.className = skill.icon;
      const body = el.children[1];
      body.firstElementChild.textContent = skill.cat;
      body.lastElementChild.textContent = skill.name;
      el.lastElementChild.textContent = skill.idx;

      // Aim LEFT/UP-LEFT out of the right-side gun, then gravity drops bills gracefully DOWN BELOW over the sheet!
      const angleDeg = isCompact
        ? -132 + Math.random() * 44
        : -168 + Math.random() * 34;
      const angle = (angleDeg * Math.PI) / 180;
      const speed = isCompact
        ? 230 + Math.random() * 140
        : 380 + Math.random() * 280;

      activeBills.push({
        el,
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: prefersReducedMotion ? 45 : 320 + Math.random() * 110,
        drag: 0.95 + Math.random() * 0.35,
        swayFreq: 3.8 + Math.random() * 2.8,
        swayAmp: prefersReducedMotion ? 0 : 32 + Math.random() * 36,
        flutterFreq: 5.2 + Math.random() * 2.8,
        phase: Math.random() * Math.PI * 2,
        rotZ: (Math.random() - 0.5) * 28,
        spinZ: prefersReducedMotion ? 0 : (Math.random() - 0.5) * 140,
        age: 0,
        life: 2.6 + Math.random() * 0.9
      });

      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    const stopHoldFire = () => {
      if (holdTimer) {
        clearInterval(holdTimer);
        holdTimer = null;
      }
    };

    gunTrigger.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      shootSkill();
      stopHoldFire();
      holdTimer = setInterval(() => shootSkill(), 165);
    });
    window.addEventListener('pointerup', stopHoldFire);
    window.addEventListener('pointercancel', stopHoldFire);
    gunTrigger.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        shootSkill();
      }
    });

    skillRowMap.forEach((row, skillName) => {
      const match = SKILLS_AMMO.find((s) => s.name === skillName);
      if (!match) return;
      row.setAttribute('role', 'button');
      row.setAttribute('tabindex', '0');
      row.title = `Fire ${skillName} from the cannon`;
      const fireRow = () => {
        const rect = cannonStage.getBoundingClientRect();
        if (rect.bottom < 80 || rect.top > window.innerHeight * 0.72) {
          if (lenis) {
            lenis.scrollTo(cannonStage, { offset: -100, duration: 0.75 });
          } else {
            cannonStage.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          setTimeout(() => shootSkill(match), 420);
        } else {
          shootSkill(match);
        }
      };
      row.addEventListener('click', fireRow);
      row.addEventListener('keydown', (e) => {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          fireRow();
        }
      });
    });

    if (burstBtn) {
      burstBtn.addEventListener('click', () => {
        burstTimers.forEach((t) => clearTimeout(t));
        burstTimers = [];
        for (let i = 0; i < 5; i++) burstTimers.push(setTimeout(() => shootSkill(), i * 115));
      });
    }

    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        sfxEnabled = !sfxEnabled;
        soundBtn.setAttribute('aria-pressed', String(sfxEnabled));
        soundBtn.innerHTML = sfxEnabled
          ? '<i class="ri-volume-up-fill" aria-hidden="true"></i><span>SFX On</span>'
          : '<i class="ri-volume-mute-fill" aria-hidden="true"></i><span>SFX Off</span>';
        if (sfxEnabled) playShotSfx();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        burstTimers.forEach((t) => clearTimeout(t));
        burstTimers = [];
        stopHoldFire();
        while (activeBills.length > 0) releaseBill(0);
        collectedSkills.clear();
        ammoIndex = 0;
        if (shotCountEl) shotCountEl.textContent = '0';
        if (cannonDot) cannonDot.classList.remove('complete');
        cannonStage.classList.remove('has-fired');
        if (trayList) trayList.innerHTML = '<span class="cannon-tray-empty">No skills fired yet — pull the trigger →</span>';
        skillRowMap.forEach((row) => row.classList.remove('skill-fired', 'skill-pulse'));
      });
    }
  }
});
