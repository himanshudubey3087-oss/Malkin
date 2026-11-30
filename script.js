/**
 * MALKIN — A WORLD MADE JUST FOR YOU | VERSION 3.0
 * Lightweight Interactive Storytelling, Web Audio & Particle Engine
 */

(function () {
  'use strict';

  // =========================================================================
  // CONFIGURABLE SETTINGS (No fake sender name; cleanly configurable)
  // =========================================================================
  const CONFIG = {
    senderClosing: 'With all the sincerity in my heart,',
    senderSignature: 'Always yours'
  };

  // =========================================================================
  // STATE
  // =========================================================================
  const state = {
    audioEnabled: false,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    letterOpen: false,
    letterTimers: [],
    celebrationActive: false,
    celebrationRaf: null,
    ambientRaf: null,
    wishCount: 0
  };

  // =========================================================================
  // DOM REFERENCES
  // =========================================================================
  const dom = {
    topNavBar: document.querySelector('.top-nav-bar'),
    navLinks: document.querySelectorAll('.nav-link'),
    railDots: document.querySelectorAll('.rail-dot'),
    railFill: document.getElementById('journeyRailFill'),
    scenes: document.querySelectorAll('.scene'),

    musicToggleBtn: document.getElementById('musicToggleBtn'),
    musicBtnLabel: document.getElementById('musicBtnLabel'),
    equalizerBars: document.getElementById('equalizerBars'),
    motionToggleBtn: document.getElementById('motionToggleBtn'),

    ambientCanvas: document.getElementById('ambientCanvas'),
    celebrationCanvas: document.getElementById('celebrationCanvas'),

    enterUniverseBtn: document.getElementById('enterUniverseBtn'),
    sceneGarden: document.getElementById('scene-garden'),
    floraSpecimens: document.querySelectorAll('.flora-specimen'),
    gardenWhisper: document.getElementById('gardenWhisper'),

    // Letter Section
    sceneLetter: document.getElementById('scene-letter'),
    envelopeShell: document.getElementById('envelopeShell'),
    openLetterBtn: document.getElementById('openLetterBtn'),
    unfoldedLetterWrapper: document.getElementById('unfoldedLetterWrapper'),
    readAllNowBtn: document.getElementById('readAllNowBtn'),
    foldLetterBtn: document.getElementById('foldLetterBtn'),
    letterParas: document.querySelectorAll('.letter-para'),
    signatureClosing: document.getElementById('signatureClosing'),
    signatureName: document.getElementById('signatureName'),

    // Sky Section
    sceneSky: document.getElementById('scene-sky'),
    starfieldTwinkles: document.getElementById('starfieldTwinkles'),
    shootingStarsStage: document.getElementById('shootingStarsStage'),
    launchShootingStarBtn: document.getElementById('launchShootingStarBtn'),
    skyWishNote: document.getElementById('skyWishNote'),

    // Happiness Section
    pastelCharmCards: document.querySelectorAll('.pastel-charm-card'),
    happinessFeedback: document.getElementById('happinessFeedback'),

    // Final Question & Outcomes
    yesTalkBtn: document.getElementById('yesTalkBtn'),
    notYetBtn: document.getElementById('notYetBtn'),
    happyEndingOverlay: document.getElementById('happyEndingOverlay'),
    replayHappyBtn: document.getElementById('replayHappyBtn'),
    closeHappyBtn: document.getElementById('closeHappyBtn'),
    notYetOverlay: document.getElementById('notYetOverlay'),
    revisitLetterBtn: document.getElementById('revisitLetterBtn'),
    closeNotYetBtn: document.getElementById('closeNotYetBtn'),

    reveals: document.querySelectorAll('[data-reveal]')
  };

  // =========================================================================
  // ORIGINAL INSTRUMENTAL WEB AUDIO ENGINE (Strictly Opt-In)
  // Zero autoplay, zero copyrighted tracks, warm acoustic piano-harp tone
  // =========================================================================
  class AmbientMusicEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.timer = null;
      this.step = 0;

      // Original peaceful composition in D Major / B Minor
      this.score = [
        { n: 587.33, d: 1.0, b: 146.83 }, // D5 + D3
        { n: 739.99, d: 0.9, b: null },   // F#5
        { n: 880.00, d: 1.2, b: null },   // A5
        { n: 1108.73, d: 1.4, b: null },  // C#6
        { n: 987.77, d: 1.0, b: 123.47 }, // B5 + B2
        { n: 880.00, d: 0.9, b: null },   // A5
        { n: 739.99, d: 1.4, b: null },   // F#5

        { n: 659.25, d: 1.0, b: 196.00 }, // E5 + G3
        { n: 739.99, d: 0.9, b: null },   // F#5
        { n: 880.00, d: 1.2, b: null },   // A5
        { n: 783.99, d: 1.0, b: null },   // G5
        { n: 739.99, d: 0.9, b: 220.00 }, // F#5 + A3
        { n: 659.25, d: 1.1, b: null },   // E5
        { n: 587.33, d: 2.0, b: 146.83 }  // D5 + D3
      ];
    }

    ensureContext() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
        return true;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
      return true;
    }

    playVoice(freq, duration, volume = 0.08, wave = 'sine') {
      if (!state.audioEnabled || !this.ctx || !this.masterGain) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1900, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(volume, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + duration + 0.05);
    }

    start() {
      if (!this.ensureContext()) return;
      this.stopTimer();
      this.step = 0;
      this.scheduleNext();
    }

    scheduleNext() {
      if (!state.audioEnabled) return;

      const note = this.score[this.step];
      this.playVoice(note.n, note.d * 1.9, 0.075, 'sine');
      if (note.b) {
        this.playVoice(note.b, note.d * 2.6, 0.045, 'triangle');
      }

      this.step = (this.step + 1) % this.score.length;
      this.timer = setTimeout(() => this.scheduleNext(), note.d * 880);
    }

    stopTimer() {
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }
    }

    stop() {
      this.stopTimer();
    }

    // Subtle opt-in UI chimes (only sound if visitor explicitly enabled music)
    playSubtleChime(freqs = [587.33, 880, 1174.66]) {
      if (!state.audioEnabled || !this.ctx) return;
      freqs.forEach((f, idx) => {
        setTimeout(() => {
          this.playVoice(f, 0.9, 0.06, 'sine');
        }, idx * 85);
      });
    }
  }

  const musicEngine = new AmbientMusicEngine();

  // =========================================================================
  // LIGHTWEIGHT AMBIENT CANVAS (Petals & Champagne Dust)
  // =========================================================================
  class LightweightParticles {
    constructor() {
      this.ambCanvas = dom.ambientCanvas;
      this.celCanvas = dom.celebrationCanvas;
      this.ambCtx = this.ambCanvas?.getContext('2d');
      this.celCtx = this.celCanvas?.getContext('2d');

      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      this.ambientItems = [];
      this.cursorDust = [];
      this.celebrationItems = [];

      this.resize();
      this.populateAmbient();
      this.bindLifecycle();
      this.bindCursorDust();
      this.renderAmbient();
    }

    bindCursorDust() {
      if (!window.matchMedia('(pointer: fine)').matches) return;
      let lastDust = 0;
      window.addEventListener('mousemove', (e) => {
        if (state.reducedMotion) return;
        const now = Date.now();
        if (now - lastDust < 55) return;
        lastDust = now;

        if (this.cursorDust.length >= 20) this.cursorDust.shift();
        this.cursorDust.push({
          x: e.clientX + (Math.random() - 0.5) * 8,
          y: e.clientY + (Math.random() - 0.5) * 8,
          r: Math.random() * 2 + 1.2,
          vy: Math.random() * 0.45 + 0.15,
          life: 1.0,
          isGold: Math.random() > 0.4
        });
      }, { passive: true });
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;

      [
        { c: this.ambCanvas, ctx: this.ambCtx },
        { c: this.celCanvas, ctx: this.celCtx }
      ].forEach(({ c, ctx }) => {
        if (!c || !ctx) return;
        c.width = this.width * this.dpr;
        c.height = this.height * this.dpr;
        c.style.width = `${this.width}px`;
        c.style.height = `${this.height}px`;
        ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      });
    }

    populateAmbient() {
      this.ambientItems = [];
      const isMobile = this.width < 768;
      const petalCount = state.reducedMotion ? 6 : (isMobile ? 10 : 18);
      const moteCount = state.reducedMotion ? 8 : (isMobile ? 14 : 24);

      for (let i = 0; i < petalCount; i++) {
        this.ambientItems.push({
          kind: 'petal',
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          size: Math.random() * 6 + 6,
          vy: Math.random() * 0.55 + 0.35,
          swayAmp: Math.random() * 0.55 + 0.25,
          phase: Math.random() * Math.PI * 2,
          rot: Math.random() * 360,
          rotSpeed: (Math.random() - 0.5) * 0.7,
          alpha: Math.random() * 0.35 + 0.25
        });
      }

      for (let i = 0; i < moteCount; i++) {
        this.ambientItems.push({
          kind: 'mote',
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: Math.random() * 1.8 + 0.8,
          vy: -(Math.random() * 0.25 + 0.08),
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    bindLifecycle() {
      let resizeTimer = null;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          this.resize();
          this.populateAmbient();
        }, 180);
      }, { passive: true });

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          cancelAnimationFrame(state.ambientRaf);
          cancelAnimationFrame(state.celebrationRaf);
        } else {
          this.renderAmbient();
          if (state.celebrationActive) this.renderCelebration();
        }
      });
    }

    renderAmbient = () => {
      if (!this.ambCtx || document.hidden) return;
      this.ambCtx.clearRect(0, 0, this.width, this.height);

      for (let i = 0; i < this.ambientItems.length; i++) {
        const item = this.ambientItems[i];
        if (item.kind === 'petal') {
          if (!state.reducedMotion) {
            item.phase += 0.015;
            item.x += Math.sin(item.phase) * item.swayAmp;
            item.y += item.vy;
            item.rot += item.rotSpeed;
          }
          if (item.y > this.height + 20) {
            item.y = -20;
            item.x = Math.random() * this.width;
          }
          this.ambCtx.save();
          this.ambCtx.translate(item.x, item.y);
          this.ambCtx.rotate((item.rot * Math.PI) / 180);
          this.ambCtx.fillStyle = `rgba(242, 165, 186, ${item.alpha})`;
          this.ambCtx.beginPath();
          this.ambCtx.ellipse(0, 0, item.size, item.size * 0.58, 0, 0, Math.PI * 2);
          this.ambCtx.fill();
          this.ambCtx.restore();
        } else {
          if (!state.reducedMotion) {
            item.phase += 0.025;
            item.y += item.vy;
          }
          if (item.y < -10) {
            item.y = this.height + 10;
            item.x = Math.random() * this.width;
          }
          const alpha = 0.25 + 0.35 * Math.sin(item.phase);
          this.ambCtx.fillStyle = `rgba(234, 214, 168, ${Math.max(0.08, alpha)})`;
          this.ambCtx.beginPath();
          this.ambCtx.arc(item.x, item.y, item.r, 0, Math.PI * 2);
          this.ambCtx.fill();
        }
      }

      // Render gentle fading cursor stardust
      for (let j = this.cursorDust.length - 1; j >= 0; j--) {
        const d = this.cursorDust[j];
        d.y += d.vy;
        d.life -= 0.032;
        if (d.life <= 0) {
          this.cursorDust.splice(j, 1);
          continue;
        }
        this.ambCtx.fillStyle = d.isGold
          ? `rgba(216, 178, 92, ${d.life * 0.65})`
          : `rgba(214, 90, 123, ${d.life * 0.55})`;
        this.ambCtx.beginPath();
        this.ambCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        this.ambCtx.fill();
      }

      if (!state.reducedMotion) {
        state.ambientRaf = requestAnimationFrame(this.renderAmbient);
      }
    };

    startCelebration() {
      state.celebrationActive = true;
      this.celebrationItems = [];
      const count = state.reducedMotion ? 36 : 95;
      const colors = ['#D65A7B', '#F7D4E0', '#C8A253', '#EAD6A8', '#D8C7F2', '#FFFDF7'];

      for (let i = 0; i < count; i++) {
        this.celebrationItems.push({
          x: Math.random() * this.width,
          y: Math.random() * -this.height * 0.7,
          vx: (Math.random() - 0.5) * 1.6,
          vy: Math.random() * 2.2 + 1.5,
          w: Math.random() * 9 + 5,
          h: Math.random() * 6 + 4,
          rot: Math.random() * 360,
          rotV: (Math.random() - 0.5) * 4,
          phase: Math.random() * Math.PI * 2,
          color: colors[i % colors.length],
          type: i % 3 === 0 ? 'heart' : (i % 3 === 1 ? 'petal' : 'confetti')
        });
      }

      cancelAnimationFrame(state.celebrationRaf);
      this.renderCelebration();
    }

    stopCelebration() {
      state.celebrationActive = false;
      cancelAnimationFrame(state.celebrationRaf);
      if (this.celCtx) {
        this.celCtx.clearRect(0, 0, this.width, this.height);
      }
    }

    renderCelebration = () => {
      if (!state.celebrationActive || !this.celCtx || document.hidden) return;
      this.celCtx.clearRect(0, 0, this.width, this.height);

      for (let i = 0; i < this.celebrationItems.length; i++) {
        const p = this.celebrationItems[i];
        p.phase += 0.04;
        p.x += p.vx + Math.sin(p.phase) * 0.6;
        p.y += p.vy;
        p.rot += p.rotV;

        if (p.y > this.height + 24) {
          p.y = -24;
          p.x = Math.random() * this.width;
        }

        this.celCtx.save();
        this.celCtx.translate(p.x, p.y);
        this.celCtx.rotate((p.rot * Math.PI) / 180);
        this.celCtx.fillStyle = p.color;

        if (p.type === 'heart') {
          const s = p.w * 0.55;
          this.celCtx.beginPath();
          this.celCtx.moveTo(0, s * 0.35);
          this.celCtx.bezierCurveTo(-s, -s * 0.7, -s * 1.4, s * 0.4, 0, s * 1.3);
          this.celCtx.bezierCurveTo(s * 1.4, s * 0.4, s, -s * 0.7, 0, s * 0.35);
          this.celCtx.fill();
        } else if (p.type === 'petal') {
          this.celCtx.beginPath();
          this.celCtx.ellipse(0, 0, p.w * 0.8, p.h * 0.6, 0, 0, Math.PI * 2);
          this.celCtx.fill();
        } else {
          this.celCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }

        this.celCtx.restore();
      }

      state.celebrationRaf = requestAnimationFrame(this.renderCelebration);
    };
  }

  let particles = null;

  // =========================================================================
  // NAVIGATION, CONTROLS & PROGRESS RAIL
  // =========================================================================
  function initControlsAndProgress() {
    // Configurable signature values
    if (dom.signatureClosing) dom.signatureClosing.textContent = CONFIG.senderClosing;
    if (dom.signatureName) dom.signatureName.textContent = CONFIG.senderSignature;

    // Music Toggle (Strictly opt-in only)
    dom.musicToggleBtn?.addEventListener('click', () => {
      state.audioEnabled = !state.audioEnabled;
      dom.musicToggleBtn.setAttribute('aria-pressed', String(state.audioEnabled));

      if (state.audioEnabled) {
        musicEngine.start();
        if (dom.musicBtnLabel) dom.musicBtnLabel.textContent = 'Music: On';
        dom.equalizerBars?.classList.add('playing');
      } else {
        musicEngine.stop();
        if (dom.musicBtnLabel) dom.musicBtnLabel.textContent = 'Music: Off';
        dom.equalizerBars?.classList.remove('playing');
      }
    });

    // Motion Preference Toggle
    dom.motionToggleBtn?.addEventListener('click', () => {
      state.reducedMotion = !state.reducedMotion;
      document.body.classList.toggle('reduce-motion', state.reducedMotion);
      dom.motionToggleBtn.setAttribute('aria-pressed', String(state.reducedMotion));

      particles?.populateAmbient();
      if (!state.reducedMotion) {
        particles?.renderAmbient();
      }
    });

    // Enter Universe CTA (Smooth scroll without triggering music unexpectedly)
    dom.enterUniverseBtn?.addEventListener('click', () => {
      musicEngine.playSubtleChime([587.33, 739.99, 880]);
      dom.sceneGarden?.scrollIntoView({ behavior: state.reducedMotion ? 'auto' : 'smooth' });
    });

    // Right Journey Rail click navigation
    dom.railDots.forEach(dot => {
      dot.addEventListener('click', () => {
        const selector = dot.getAttribute('data-target');
        const targetEl = selector ? document.querySelector(selector) : null;
        targetEl?.scrollIntoView({ behavior: state.reducedMotion ? 'auto' : 'smooth' });
      });
    });

    // Top bar scroll polish & progress sync
    window.addEventListener('scroll', () => {
      if (window.scrollY > 40) {
        dom.topNavBar?.classList.add('scrolled');
      } else {
        dom.topNavBar?.classList.remove('scrolled');
      }
    }, { passive: true });

    // Chapter active tracking
    if ('IntersectionObserver' in window) {
      const sceneObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-scene-index'));
            dom.navLinks.forEach((lnk, i) => lnk.classList.toggle('active', i === idx));
            dom.railDots.forEach((dot, i) => dot.classList.toggle('active', i === idx));
            if (dom.railFill && dom.scenes.length > 1) {
              const pct = (idx / (dom.scenes.length - 1)) * 100;
              dom.railFill.style.height = `${pct}%`;
            }
          }
        });
      }, { threshold: 0.42 });

      dom.scenes.forEach(sc => sceneObserver.observe(sc));
    }
  }

  // =========================================================================
  // SCENE 2 — FLOWER UNIVERSE INTERACTIONS
  // =========================================================================
  function initGarden() {
    dom.floraSpecimens.forEach(btn => {
      btn.addEventListener('click', () => {
        const msg = btn.getAttribute('data-whisper');
        if (dom.gardenWhisper && msg) {
          dom.gardenWhisper.textContent = msg;
        }
        musicEngine.playSubtleChime([739.99, 880, 1174.66]);
      });
    });
  }

  // =========================================================================
  // PART 4 — ENVELOPE OPENING & LETTER REVEAL
  // =========================================================================
  function initLetterExperience() {
    function clearLetterTimers() {
      state.letterTimers.forEach(t => clearTimeout(t));
      state.letterTimers = [];
    }

    function showAllParagraphsImmediately() {
      clearLetterTimers();
      dom.letterParas.forEach(p => p.classList.add('visible'));
      if (dom.readAllNowBtn) {
        dom.readAllNowBtn.classList.add('hidden');
      }
    }

    function openLetter() {
      if (state.letterOpen) return;
      state.letterOpen = true;
      musicEngine.playSubtleChime([587.33, 739.99, 880, 1174.66]);

      dom.envelopeShell?.classList.add('opening');

      const delay = state.reducedMotion ? 50 : 580;
      setTimeout(() => {
        dom.envelopeShell?.classList.add('hidden');
        dom.unfoldedLetterWrapper?.classList.remove('hidden');

        if (dom.readAllNowBtn) {
          dom.readAllNowBtn.classList.remove('hidden');
        }

        // Gentle staggered text reveal
        clearLetterTimers();
        if (state.reducedMotion) {
          showAllParagraphsImmediately();
        } else {
          dom.letterParas.forEach((para, idx) => {
            const t = setTimeout(() => {
              para.classList.add('visible');
              if (idx === dom.letterParas.length - 1 && dom.readAllNowBtn) {
                dom.readAllNowBtn.classList.add('hidden');
              }
            }, idx * 420);
            state.letterTimers.push(t);
          });
        }
      }, delay);
    }

    function foldLetter() {
      clearLetterTimers();
      state.letterOpen = false;
      dom.letterParas.forEach(p => p.classList.remove('visible'));
      dom.unfoldedLetterWrapper?.classList.add('hidden');
      dom.envelopeShell?.classList.remove('hidden', 'opening');
    }

    dom.envelopeShell?.addEventListener('click', openLetter);
    dom.openLetterBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      openLetter();
    });

    dom.envelopeShell?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLetter();
      }
    });

    dom.readAllNowBtn?.addEventListener('click', showAllParagraphsImmediately);
    dom.foldLetterBtn?.addEventListener('click', foldLetter);
  }

  // =========================================================================
  // PART 5 — SKY FULL OF DREAMS (Twinkles & Shooting Stars)
  // =========================================================================
  function initNightSky() {
    // Populate crisp CSS twinkling star dots
    if (dom.starfieldTwinkles) {
      const starCount = state.reducedMotion ? 18 : 42;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < starCount; i++) {
        const dot = document.createElement('span');
        dot.className = 'twinkle-dot';
        const size = (Math.random() * 2 + 1).toFixed(1);
        dot.style.width = `${size}px`;
        dot.style.height = `${size}px`;
        dot.style.left = `${(Math.random() * 98).toFixed(1)}%`;
        dot.style.top = `${(Math.random() * 95).toFixed(1)}%`;
        dot.style.setProperty('--dur', `${(Math.random() * 2.5 + 1.8).toFixed(1)}s`);
        dot.style.animationDelay = `${(Math.random() * 2.5).toFixed(1)}s`;
        frag.appendChild(dot);
      }
      dom.starfieldTwinkles.appendChild(frag);
    }

    const skyWishes = [
      'A quiet shooting star carries a wish for your happiness.',
      'May your night skies always glow with peace.',
      'Every bright star feels a little warmer thinking of you.'
    ];

    function launchShootingStar(manual = false) {
      if (!dom.shootingStarsStage) return;
      const streak = document.createElement('div');
      streak.className = 'shooting-star-streak';
      streak.style.left = `${Math.random() * 55 + 5}%`;
      streak.style.top = `${Math.random() * 40 + 6}%`;
      dom.shootingStarsStage.appendChild(streak);

      setTimeout(() => streak.remove(), 1400);

      if (manual) {
        musicEngine.playSubtleChime([880, 1174.66, 1479.98]);
        if (dom.skyWishNote) {
          dom.skyWishNote.textContent = skyWishes[state.wishCount % skyWishes.length];
          state.wishCount++;
        }
      }
    }

    dom.launchShootingStarBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      launchShootingStar(true);
    });

    dom.sceneSky?.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      launchShootingStar(true);
    });

    // Subtle ambient shooting star periodically when not reduced motion
    if (!state.reducedMotion) {
      setInterval(() => {
        if (!document.hidden) launchShootingStar(false);
      }, 6500);
    }
  }

  // =========================================================================
  // PART 6 — A LITTLE HAPPINESS BREAK
  // =========================================================================
  function initHappinessBreak() {
    dom.pastelCharmCards.forEach(card => {
      card.addEventListener('click', () => {
        const note = card.getAttribute('data-note');
        if (dom.happinessFeedback && note) {
          dom.happinessFeedback.textContent = note;
        }
        musicEngine.playSubtleChime([659.25, 880, 1046.5]);
      });
    });
  }

  // =========================================================================
  // PART 7 & 8 — THE FINAL QUESTION & RESPECTFUL OUTCOMES
  // =========================================================================
  function initFinale() {
    dom.yesTalkBtn?.addEventListener('click', () => {
      musicEngine.playSubtleChime([587.33, 739.99, 880, 1174.66, 1479.98]);
      dom.happyEndingOverlay?.classList.remove('hidden');
      particles?.startCelebration();
    });

    dom.replayHappyBtn?.addEventListener('click', () => {
      musicEngine.playSubtleChime([587.33, 880, 1174.66]);
      particles?.startCelebration();
    });

    dom.closeHappyBtn?.addEventListener('click', () => {
      dom.happyEndingOverlay?.classList.add('hidden');
      particles?.stopCelebration();
    });

    // Dignified, frictionless NOT YET option
    dom.notYetBtn?.addEventListener('click', () => {
      dom.notYetOverlay?.classList.remove('hidden');
    });

    dom.revisitLetterBtn?.addEventListener('click', () => {
      dom.notYetOverlay?.classList.add('hidden');
      dom.sceneLetter?.scrollIntoView({ behavior: state.reducedMotion ? 'auto' : 'smooth' });
    });

    dom.closeNotYetBtn?.addEventListener('click', () => {
      dom.notYetOverlay?.classList.add('hidden');
    });

    // Keyboard Escape closes active overlay
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (dom.happyEndingOverlay && !dom.happyEndingOverlay.classList.contains('hidden')) {
          dom.happyEndingOverlay.classList.add('hidden');
          particles?.stopCelebration();
        }
        if (dom.notYetOverlay && !dom.notYetOverlay.classList.contains('hidden')) {
          dom.notYetOverlay.classList.add('hidden');
        }
      }
    });
  }

  // =========================================================================
  // SCROLL REVEAL OBSERVER
  // =========================================================================
  function initScrollReveals() {
    if (!('IntersectionObserver' in window)) {
      dom.reveals.forEach(el => el.classList.add('is-revealed'));
      return;
    }

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });

    dom.reveals.forEach(el => revealObserver.observe(el));
  }

  // =========================================================================
  // SUBTLE PARALLAX DEPTH (Lightweight GPU transform)
  // =========================================================================
  function initParallax() {
    const moonEl = document.querySelector('.sky-moon-wrap');
    const gardenImg = document.querySelector('.garden-backdrop-img');
    if (!moonEl && !gardenImg) return;

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (state.reducedMotion || ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (moonEl) {
          const offset = Math.max(-24, Math.min(24, (y - 2400) * 0.025));
          moonEl.style.transform = `translate3d(0, ${offset}px, 0)`;
        }
        if (gardenImg) {
          const gOffset = Math.max(-20, Math.min(20, (y - 800) * 0.03));
          gardenImg.style.transform = `translate3d(0, ${gOffset}px, 0) scale(1.04)`;
        }
        ticking = false;
      });
    }, { passive: true });
  }

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    particles = new LightweightParticles();
    initControlsAndProgress();
    initGarden();
    initLetterExperience();
    initNightSky();
    initHappinessBreak();
    initFinale();
    initScrollReveals();
    initParallax();
  });
})();
