/* ============================================
   GAURAV KARMILKAR — PORTFOLIO SCRIPTS
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  // ---- THEME SWITCHER (Persisted + Syncs Canvas & Cannon) ----
  const themeSwatches = document.querySelectorAll('.theme-swatch');
  let accentRgb = '255, 106, 26';

  function syncAccentRgb() {
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--accent-rgb').trim();
    if (raw) accentRgb = raw;
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('gk-theme', theme);
    } catch (_) {
      // Ignore storage restrictions
    }
    themeSwatches.forEach(btn => {
      const isActive = btn.dataset.setTheme === theme;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
    syncAccentRgb();
  }

  applyTheme(document.documentElement.getAttribute('data-theme') || 'ember');

  themeSwatches.forEach(btn => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.setTheme);
    });
  });

  // ---- NAVBAR SCROLL EFFECT ----
  const navbar = document.querySelector('.navbar');
  const navLinks = document.querySelectorAll('.nav-links a:not(.nav-cta)');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    updateActiveNavLink();
  });

  function updateActiveNavLink() {
    const scrollY = window.scrollY + 120;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      const link = document.querySelector(`.nav-links a[href="#${id}"]`);
      if (link) {
        if (scrollY >= top && scrollY < top + height) {
          navLinks.forEach(l => l.classList.remove('active'));
          link.classList.add('active');
        }
      }
    });
  }

  // ---- MOBILE MENU TOGGLE ----
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-links');

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
    document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
  });

  // Close menu on link click
  navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      navMenu.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // ---- TYPING ANIMATION ----
  const typedTextEl = document.querySelector('.typed-text');
  const roles = [
    'Full Stack Developer',
    'UI/UX Designer',
    'Cloud & DevOps Enthusiast',
    'Problem Solver'
  ];
  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typingSpeed = 80;

  function typeText() {
    const currentRole = roles[roleIndex];

    if (isDeleting) {
      typedTextEl.textContent = currentRole.substring(0, charIndex - 1);
      charIndex--;
      typingSpeed = 40;
    } else {
      typedTextEl.textContent = currentRole.substring(0, charIndex + 1);
      charIndex++;
      typingSpeed = 80;
    }

    if (!isDeleting && charIndex === currentRole.length) {
      typingSpeed = 2000; // Pause at end
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      typingSpeed = 400; // Pause before new word
    }

    setTimeout(typeText, typingSpeed);
  }

  if (typedTextEl) {
    setTimeout(typeText, 1000);
  }

  // ---- PARTICLE CANVAS ----
  const canvas = document.getElementById('heroCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animId;

    function resizeCanvas() {
      const hero = canvas.parentElement;
      canvas.width = hero.offsetWidth;
      canvas.height = hero.offsetHeight;
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = (Math.random() - 0.5) * 0.5;
        this.opacity = Math.random() * 0.5 + 0.1;
        this.fadeSpeed = Math.random() * 0.005 + 0.002;
        this.fadingIn = true;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.fadingIn) {
          this.opacity += this.fadeSpeed;
          if (this.opacity >= 0.6) this.fadingIn = false;
        } else {
          this.opacity -= this.fadeSpeed;
          if (this.opacity <= 0) this.reset();
        }

        if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
        if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${accentRgb}, ${this.opacity})`;
        ctx.fill();
      }
    }

    // Create particles
    const particleCount = Math.min(60, Math.floor((canvas.width * canvas.height) / 15000));
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    // Draw connections
    function drawConnections() {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 150) {
            const opacity = (1 - dist / 150) * 0.15;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${accentRgb}, ${opacity})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
    }

    function animateParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      drawConnections();
      animId = requestAnimationFrame(animateParticles);
    }

    animateParticles();
  }

  // ---- SCROLL REVEAL ANIMATIONS ----
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // ---- SKILL BAR ANIMATION ----
  const skillBars = document.querySelectorAll('.skill-bar-fill');

  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const width = bar.getAttribute('data-width');
        bar.style.width = width + '%';
      }
    });
  }, {
    threshold: 0.3
  });

  skillBars.forEach(bar => skillObserver.observe(bar));

  // ---- COUNTER ANIMATION ----
  const counters = document.querySelectorAll('[data-count]');

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        if (el.dataset.counted) return;
        el.dataset.counted = 'true';

        const target = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const isDecimal = target % 1 !== 0;
        const duration = 2000;
        const start = performance.now();

        function updateCount(now) {
          const elapsed = now - start;
          const progress = Math.min(elapsed / duration, 1);
          // ease-out
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = eased * target;

          if (isDecimal) {
            el.textContent = current.toFixed(1) + suffix;
          } else {
            el.textContent = Math.floor(current) + suffix;
          }

          if (progress < 1) {
            requestAnimationFrame(updateCount);
          }
        }

        requestAnimationFrame(updateCount);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => counterObserver.observe(c));

  // ---- SMOOTH SCROLL FOR ANCHOR LINKS ----
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // ---- FORM HANDLING ----
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = this.querySelector('.form-submit');
      const originalText = btn.innerHTML;
      btn.innerHTML = '<i class="ri-check-line"></i> Message Sent!';
      btn.style.background = 'var(--accent-dim)';
      setTimeout(() => {
        btn.innerHTML = originalText;
        btn.style.background = '';
        contactForm.reset();
      }, 3000);
    });
  }

  // ---- MY SKILLS CASH CANNON (OPTIMIZED POOL + IDLE-SAFE rAF) ----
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
      { name: 'Python', cat: 'Programming', pct: '85%', icon: 'ri-terminal-box-fill', color: 'var(--bill-c1)' },
      { name: 'Java', cat: 'Programming', pct: '80%', icon: 'ri-cup-fill', color: 'var(--bill-c1)' },
      { name: 'JavaScript', cat: 'Programming', pct: '78%', icon: 'ri-javascript-fill', color: 'var(--bill-c1)' },
      { name: 'HTML5', cat: 'Web Dev', pct: '92%', icon: 'ri-html5-fill', color: 'var(--bill-c2)' },
      { name: 'CSS3', cat: 'Web Dev', pct: '88%', icon: 'ri-css3-fill', color: 'var(--bill-c2)' },
      { name: 'Responsive Design', cat: 'Web Dev', pct: '85%', icon: 'ri-smartphone-line', color: 'var(--bill-c2)' },
      { name: 'AWS Services', cat: 'Cloud', pct: '75%', icon: 'ri-amazon-fill', color: 'var(--bill-c3)' },
      { name: 'Git & GitHub', cat: 'DevOps', pct: '82%', icon: 'ri-git-branch-fill', color: 'var(--bill-c3)' },
      { name: 'Cloud Architecture', cat: 'Cloud', pct: '70%', icon: 'ri-cloud-fill', color: 'var(--bill-c3)' },
      { name: 'Figma', cat: 'UI/UX', pct: '82%', icon: 'ri-pen-nib-fill', color: 'var(--bill-c4)' },
      { name: 'Stitch (Google)', cat: 'UI/UX', pct: '75%', icon: 'ri-sparkling-fill', color: 'var(--bill-c4)' },
      { name: 'Canva', cat: 'Design', pct: '88%', icon: 'ri-palette-fill', color: 'var(--bill-c4)' },
      { name: 'VS Code', cat: 'Tools', pct: '90%', icon: 'ri-code-box-fill', color: 'var(--bill-c4)' }
    ];

    if (totalCountEl) totalCountEl.textContent = SKILLS_AMMO.length;

    const MAX_ACTIVE_BILLS = 18;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

    // Cache skill row elements once (avoids querySelector per shot)
    const skillRowMap = new Map();
    document.querySelectorAll('.skill-item[data-skill]').forEach(row => {
      skillRowMap.set(row.dataset.skill, row);
    });

    // Optional lightweight Web Audio synth (click + flutter, zero external audio files)
    function playShotSfx() {
      if (!sfxEnabled) return;
      try {
        if (!audioCtx) {
          const AudioContextClass = window.AudioContext || window.webkitAudioContext;
          if (!AudioContextClass) return;
          audioCtx = new AudioContextClass();
        }
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const now = audioCtx.currentTime;
        // Crisp mechanical snap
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

        // Short airy bill-flutter noise burst
        const bufLen = Math.floor(audioCtx.sampleRate * 0.07);
        const buffer = audioCtx.createBuffer(1, bufLen, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufLen; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
        }
        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1800;
        filter.Q.value = 1.1;
        const nGain = audioCtx.createGain();
        nGain.gain.setValueAtTime(0.08, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(audioCtx.destination);
        noise.start(now);
      } catch (_) {
        // Ignore audio errors gracefully
      }
    }

    // Object pool: recycle bill DOM nodes instead of thrashing create/remove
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

    function updateBillContent(el, skill) {
      el.style.setProperty('--bill-color', skill.color);
      const iconEl = el.firstElementChild.firstElementChild;
      iconEl.className = skill.icon;
      const body = el.children[1];
      body.firstElementChild.textContent = skill.cat;
      body.lastElementChild.textContent = skill.name;
      el.lastElementChild.textContent = skill.pct;
    }

    function markSkillCollected(skill) {
      if (!collectedSkills.has(skill.name)) {
        collectedSkills.add(skill.name);
        if (collectedSkills.size === 1 && trayList) {
          trayList.innerHTML = '';
        }
        if (trayList) {
          const chip = document.createElement('span');
          chip.className = 'cannon-chip';
          chip.style.setProperty('--chip-color', skill.color);
          chip.innerHTML = `<i class="${skill.icon}"></i>${skill.name}`;
          trayList.appendChild(chip);
        }
        if (shotCountEl) shotCountEl.textContent = collectedSkills.size;
        if (cannonDot && collectedSkills.size === SKILLS_AMMO.length) {
          cannonDot.classList.add('complete');
        }
      }

      // Gently pulse the matching skill bar row in the grid below
      const row = skillRowMap.get(skill.name);
      if (row) {
        row.classList.add('skill-fired');
        row.classList.remove('skill-pulse');
        void row.offsetWidth;
        row.classList.add('skill-pulse');
      }
    }

    function triggerMuzzleFx(mx, my) {
      if (!muzzleFx || prefersReducedMotion) return;
      muzzleFx.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      muzzleFx.classList.remove('is-firing');
      void muzzleFx.offsetWidth;
      muzzleFx.classList.add('is-firing');
    }

    function playRecoil() {
      gunTrigger.classList.add('is-pulled');
      setTimeout(() => gunTrigger.classList.remove('is-pulled'), 95);
      if (prefersReducedMotion) return;
      gunWrap.classList.remove('is-recoiling');
      void gunWrap.offsetWidth;
      gunWrap.classList.add('is-recoiling');
    }

    // Shared rAF physics loop — stops automatically when idle (0% CPU)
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

        // Crisp cash-cannon physics: fast burst launch, air drag, gentle flutter
        const drag = Math.exp(-b.drag * dt);
        b.vx *= drag;
        b.vy = b.vy * drag + b.gravity * dt;
        b.x += b.vx * dt + Math.sin(b.age * b.swayFreq + b.phase) * b.swayAmp * dt;
        b.y += b.vy * dt;
        b.rotZ += b.spinZ * dt * Math.max(0.3, 1 - b.age / b.life);
        const tiltX = prefersReducedMotion ? 0 : Math.sin(b.age * b.flutterFreq + b.phase) * 32;
        const scale = Math.min(1, 0.45 + b.age * 3.8);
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

    function shootSkill() {
      const skill = SKILLS_AMMO[ammoIndex % SKILLS_AMMO.length];
      ammoIndex++;

      cannonStage.classList.add('has-fired');
      playRecoil();
      playShotSfx();
      markSkillCollected(skill);

      // Compute exact muzzle position relative to arena once per shot
      const arenaRect = cannonArena.getBoundingClientRect();
      const muzzleRect = muzzleAnchor.getBoundingClientRect();
      const startX = muzzleRect.left + muzzleRect.width * 0.5 - arenaRect.left;
      const startY = muzzleRect.top + muzzleRect.height * 0.5 - arenaRect.top;
      const isCompact = arenaRect.width < 680;

      triggerMuzzleFx(startX, startY);

      // Enforce hard cap on simultaneous bills
      if (activeBills.length >= MAX_ACTIVE_BILLS) {
        releaseBill(0);
      }

      const el = acquireBillNode();
      updateBillContent(el, skill);

      // Launch trajectory adapted for desktop (rightward arc) vs mobile (tight upward fan)
      const angleDeg = isCompact
        ? -128 + Math.random() * 44
        : -32 + Math.random() * 40;
      const angle = (angleDeg * Math.PI) / 180;
      const speed = isCompact
        ? 220 + Math.random() * 115
        : 430 + Math.random() * 250;

      activeBills.push({
        el,
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: prefersReducedMotion ? 22 : isCompact ? 190 + Math.random() * 70 : 210 + Math.random() * 85,
        drag: 1.45 + Math.random() * 0.45,
        swayFreq: 4 + Math.random() * 3,
        swayAmp: prefersReducedMotion ? 0 : 28 + Math.random() * 32,
        flutterFreq: 5.5 + Math.random() * 3.5,
        phase: Math.random() * Math.PI * 2,
        rotZ: (Math.random() - 0.5) * 28,
        spinZ: prefersReducedMotion ? 0 : (Math.random() - 0.5) * 140,
        age: 0,
        life: 2.3 + Math.random() * 0.8
      });

      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    function stopHoldFire() {
      if (holdTimer) {
        clearInterval(holdTimer);
        holdTimer = null;
      }
    }

    function fireBurst(count) {
      burstTimers.forEach(t => clearTimeout(t));
      burstTimers = [];
      for (let i = 0; i < count; i++) {
        burstTimers.push(setTimeout(shootSkill, i * 115));
      }
    }

    // Trigger pointer interactions (click = single shot, hold = rapid-fire!)
    gunTrigger.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      shootSkill();
      stopHoldFire();
      holdTimer = setInterval(shootSkill, 165);
    });

    window.addEventListener('pointerup', stopHoldFire);
    window.addEventListener('pointercancel', stopHoldFire);

    // Keyboard accessibility (Enter / Space on focused trigger)
    gunTrigger.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        shootSkill();
      }
    });

    // HUD Controls
    if (burstBtn) {
      burstBtn.addEventListener('click', () => fireBurst(5));
    }

    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        sfxEnabled = !sfxEnabled;
        soundBtn.setAttribute('aria-pressed', String(sfxEnabled));
        soundBtn.innerHTML = sfxEnabled
          ? '<i class="ri-volume-up-fill"></i><span>SFX On</span>'
          : '<i class="ri-volume-mute-fill"></i><span>SFX Off</span>';
        if (sfxEnabled) playShotSfx();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        burstTimers.forEach(t => clearTimeout(t));
        burstTimers = [];
        stopHoldFire();
        while (activeBills.length > 0) releaseBill(0);
        collectedSkills.clear();
        ammoIndex = 0;
        if (shotCountEl) shotCountEl.textContent = '0';
        if (cannonDot) cannonDot.classList.remove('complete');
        cannonStage.classList.remove('has-fired');
        if (trayList) {
          trayList.innerHTML = '<span class="cannon-tray-empty">No skills fired yet — pull the trigger!</span>';
        }
        skillRowMap.forEach(row => row.classList.remove('skill-fired', 'skill-pulse'));
      });
    }
  }
});
