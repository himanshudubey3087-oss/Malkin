/**
 * MALKIN — A LITTLE UNIVERSE OF SORRY 💗
 * A Premium, Magical, Cinematic Personal Apology Experience
 * Author & Engineering: Creative Director & Frontend Lead
 */

(function () {
  'use strict';

  // =========================================================================
  // 1. STATE & CONSTANTS
  // =========================================================================
  const state = {
    audioEnabled: false,
    audioInitialized: false,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    envelopeOpen: false,
    noDodgeCount: 0,
    currentCelebrationStep: 0,
    ambientParticles: [],
    burstParticles: [],
    celebrationParticles: [],
    celebrationActive: false
  };

  // =========================================================================
  // 2. DOM ELEMENTS
  // =========================================================================
  const elements = {
    ambientCanvas: document.getElementById('ambientCanvas'),
    sparkleBurstCanvas: document.getElementById('sparkleBurstCanvas'),
    celebrationCanvas: document.getElementById('celebrationCanvas'),

    musicToggleBtn: document.getElementById('musicToggleBtn'),
    musicIcon: document.getElementById('musicIcon'),
    musicLabel: document.getElementById('musicLabel'),
    soundWave: document.getElementById('soundWave'),
    motionToggleBtn: document.getElementById('motionToggleBtn'),
    motionIcon: document.getElementById('motionIcon'),

    // Entrance
    entranceStep1: document.getElementById('entranceStep1'),
    entranceStep2: document.getElementById('entranceStep2'),
    entranceStep3: document.getElementById('entranceStep3'),
    entranceActionArea: document.getElementById('entranceActionArea'),
    enterWorldBtn: document.getElementById('enterWorldBtn'),

    // Scenes
    sceneGarden: document.getElementById('scene-garden'),
    sceneApology: document.getElementById('scene-apology'),
    flowerCards: document.querySelectorAll('.flower-card'),

    // Envelope
    envelopeWrapper: document.getElementById('envelopeWrapper'),
    toggleLetterBtn: document.getElementById('toggleLetterBtn'),
    letterBtnText: document.getElementById('letterBtnText'),
    waxSealContainer: document.getElementById('waxSealContainer'),

    // Night Sky
    stargazingArea: document.getElementById('stargazingArea'),
    constellationBox: document.getElementById('constellationBox'),

    // Smile scene
    smileBubbleBtns: document.querySelectorAll('.smile-bubble-btn'),
    bubbleFeedback: document.getElementById('bubbleFeedback'),

    // Finale
    choiceContainer: document.getElementById('choiceContainer'),
    yesBtn: document.getElementById('yesBtn'),
    noBtn: document.getElementById('noBtn'),
    dodgeCommentary: document.getElementById('dodgeCommentary'),

    // Modals & Celebration
    noChoiceModal: document.getElementById('noChoiceModal'),
    closeNoModalBtn: document.getElementById('closeNoModalBtn'),
    reconsiderBtn: document.getElementById('reconsiderBtn'),

    celebrationOverlay: document.getElementById('celebrationOverlay'),
    celebrationStream: document.getElementById('celebrationStream'),
    nextCelebrationMsgBtn: document.getElementById('nextCelebrationMsgBtn'),
    replayCelebrationBtn: document.getElementById('replayCelebrationBtn'),
    closeCelebrationBtn: document.getElementById('closeCelebrationBtn'),

    reveals: document.querySelectorAll('[data-reveal]')
  };

  // =========================================================================
  // 3. PROCEDURAL WEB AUDIO SYNTHESIZER (Gentle Lullaby & Acoustic Chimes)
  // Zero external MP3 downloads required! 100% reliable, zero CORS/network failure.
  // =========================================================================
  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.isPlayingMusic = false;
      this.musicTimer = null;
      this.stepIndex = 0;

      // Soothing music-box melody progression in C Major / A Minor
      // Pentatonic warmth, delicate bell harmonics
      this.melody = [
        { note: 'E5', dur: 0.6 },
        { note: 'G5', dur: 0.6 },
        { note: 'C6', dur: 1.2 },
        { note: 'B5', dur: 0.6 },
        { note: 'A5', dur: 0.6 },
        { note: 'G5', dur: 1.2 },
        { note: 'E5', dur: 0.6 },
        { note: 'F5', dur: 0.6 },
        { note: 'A5', dur: 1.2 },
        { note: 'G5', dur: 0.6 },
        { note: 'F5', dur: 0.6 },
        { note: 'E5', dur: 1.4 },

        { note: 'D5', dur: 0.6 },
        { note: 'E5', dur: 0.6 },
        { note: 'F5', dur: 1.0 },
        { note: 'G5', dur: 0.6 },
        { note: 'A5', dur: 0.8 },
        { note: 'B5', dur: 0.8 },
        { note: 'C6', dur: 2.2 }
      ];

      // Note frequency dictionary
      this.freqs = {
        'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
        'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880.00, 'B5': 987.77,
        'C6': 1046.50, 'D6': 1174.66, 'E6': 1318.51, 'F6': 1396.91, 'G6': 1567.98, 'A6': 1760.00, 'B6': 1975.53,
        'C7': 2093.00
      };
    }

    init() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }

    playTone(freq, duration = 0.8, type = 'sine', volume = 0.15) {
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Gentle lowpass filter for warm acoustic bell tone
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2400, now);

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      // Music-box bell envelope: crisp soft ping, exponential decay
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    }

    playSparkleChime() {
      if (!this.ctx) return;
      const notes = ['G5', 'B5', 'D6', 'G6'];
      notes.forEach((n, i) => {
        setTimeout(() => {
          this.playTone(this.freqs[n], 0.7, 'sine', 0.12);
        }, i * 75);
      });
    }

    playEnvelopeOpenSound() {
      if (!this.ctx) return;
      const notes = ['C5', 'E5', 'G5', 'C6'];
      notes.forEach((n, i) => {
        setTimeout(() => {
          this.playTone(this.freqs[n], 0.9, 'triangle', 0.15);
        }, i * 90);
      });
    }

    playGentleBlossomChime() {
      if (!this.ctx) return;
      const notes = ['E5', 'A5', 'C6'];
      notes.forEach((n, i) => {
        setTimeout(() => {
          this.playTone(this.freqs[n], 0.8, 'sine', 0.1);
        }, i * 80);
      });
    }

    playSuccessFanfare() {
      if (!this.ctx) return;
      const fanfare = [
        { note: 'C5', time: 0 },
        { note: 'E5', time: 100 },
        { note: 'G5', time: 200 },
        { note: 'C6', time: 300 },
        { note: 'E6', time: 420 },
        { note: 'G6', time: 550 },
        { note: 'C7', time: 700 }
      ];
      fanfare.forEach(item => {
        setTimeout(() => {
          this.playTone(this.freqs[item.note], 1.6, 'sine', 0.2);
        }, item.time);
      });
    }

    startMusicLoop() {
      if (!this.ctx) this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }

      this.isPlayingMusic = true;
      this.stepIndex = 0;
      this.playNextMusicNote();
    }

    playNextMusicNote() {
      if (!this.isPlayingMusic || !this.ctx) return;

      const item = this.melody[this.stepIndex];
      const freq = this.freqs[item.note] || 523.25;

      // Play soft primary music box note
      this.playTone(freq, item.dur * 1.5, 'sine', 0.09);

      // Play subtle lower bass note on first beat
      if (this.stepIndex % 3 === 0) {
        const bassFreq = freq / 2;
        this.playTone(bassFreq, item.dur * 1.8, 'triangle', 0.05);
      }

      this.stepIndex = (this.stepIndex + 1) % this.melody.length;

      const delay = item.dur * 900;
      this.musicTimer = setTimeout(() => {
        this.playNextMusicNote();
      }, delay);
    }

    stopMusicLoop() {
      this.isPlayingMusic = false;
      if (this.musicTimer) {
        clearTimeout(this.musicTimer);
        this.musicTimer = null;
      }
    }
  }

  const audio = new AudioEngine();

  // =========================================================================
  // 4. CANVAS PARTICLE SYSTEM
  // Rose petals, stardust sparkles, floating glowing bokeh orbs
  // =========================================================================
  class ParticleWorld {
    constructor() {
      this.ambientCanvas = elements.ambientCanvas;
      this.burstCanvas = elements.sparkleBurstCanvas;
      this.celebrationCanvas = elements.celebrationCanvas;

      this.ambientCtx = this.ambientCanvas.getContext('2d');
      this.burstCtx = this.burstCanvas.getContext('2d');
      this.celebrationCtx = this.celebrationCanvas.getContext('2d');

      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.ambientList = [];
      this.burstList = [];
      this.celebrationList = [];

      this.initCanvases();
      this.populateAmbient();
      this.bindEvents();
      this.loop = this.loop.bind(this);
      requestAnimationFrame(this.loop);
    }

    initCanvases() {
      this.resize();
      window.addEventListener('resize', () => this.resize(), { passive: true });
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;

      [
        { cvs: this.ambientCanvas, ctx: this.ambientCtx },
        { cvs: this.burstCanvas, ctx: this.burstCtx },
        { cvs: this.celebrationCanvas, ctx: this.celebrationCtx }
      ].forEach(({ cvs, ctx }) => {
        cvs.width = this.width * this.dpr;
        cvs.height = this.height * this.dpr;
        cvs.style.width = `${this.width}px`;
        cvs.style.height = `${this.height}px`;
        ctx.resetTransform?.();
        ctx.scale(this.dpr, this.dpr);
      });
    }

    populateAmbient() {
      this.ambientList = [];
      const petalCount = state.reducedMotion ? 12 : 36;
      const starCount = state.reducedMotion ? 25 : 65;

      // Rose Petals
      for (let i = 0; i < petalCount; i++) {
        this.ambientList.push({
          type: 'petal',
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          size: Math.random() * 9 + 8,
          speedY: Math.random() * 0.8 + 0.5,
          speedX: Math.random() * 0.4 - 0.2,
          swaySpeed: Math.random() * 0.02 + 0.01,
          swayAngle: Math.random() * Math.PI * 2,
          rotation: Math.random() * 360,
          rotationSpeed: (Math.random() - 0.5) * 1.2,
          opacity: Math.random() * 0.45 + 0.4,
          color: Math.random() > 0.4 ? 'rgba(255, 182, 193, ' : 'rgba(254, 205, 211, '
        });
      }

      // Twinkling Stardust
      for (let i = 0; i < starCount; i++) {
        this.ambientList.push({
          type: 'star',
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          radius: Math.random() * 2 + 0.8,
          alpha: Math.random() * 0.7 + 0.3,
          pulseSpeed: Math.random() * 0.025 + 0.01,
          pulseVal: Math.random() * Math.PI * 2,
          color: Math.random() > 0.5 ? '#FFFBEB' : '#FDE68A'
        });
      }
    }

    bindEvents() {
      // Gentle cursor trailing stardust
      let lastMoveTime = 0;
      window.addEventListener('mousemove', (e) => {
        const now = Date.now();
        if (now - lastMoveTime > 45 && !state.reducedMotion) {
          this.createCursorTrail(e.clientX, e.clientY);
          lastMoveTime = now;
        }
      }, { passive: true });

      // Interactive Click Sparkles anywhere on screen
      window.addEventListener('click', (e) => {
        // Exclude interactive buttons from blocking bursts
        this.createBurst(e.clientX, e.clientY, 14);
      });
    }

    createCursorTrail(x, y) {
      for (let i = 0; i < 2; i++) {
        this.burstList.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 0.8,
          vy: Math.random() * 0.8 + 0.2,
          size: Math.random() * 4 + 2,
          life: 1.0,
          decay: 0.03,
          color: Math.random() > 0.5 ? '#F472B6' : '#FDE68A'
        });
      }
    }

    createBurst(x, y, count = 16) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 / count) * i + Math.random() * 0.4;
        const speed = Math.random() * 3.5 + 1.5;
        this.burstList.push({
          x: x,
          y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 5 + 3,
          life: 1.0,
          decay: Math.random() * 0.025 + 0.018,
          isHeart: Math.random() > 0.7,
          color: ['#F43F5E', '#FDA4AF', '#FDE68A', '#E9D5FF'][Math.floor(Math.random() * 4)]
        });
      }
    }

    startCelebration() {
      state.celebrationActive = true;
      this.celebrationList = [];

      // Shower of 140 rich confetti ribbons & floating hearts
      const count = state.reducedMotion ? 40 : 160;
      const palette = ['#FF6B8B', '#FFD1DC', '#FDE68A', '#D4AF37', '#A855F7', '#FFF1F2', '#FB7185'];

      for (let i = 0; i < count; i++) {
        this.celebrationList.push({
          x: Math.random() * this.width,
          y: Math.random() * -this.height * 0.8,
          vx: (Math.random() - 0.5) * 2.5,
          vy: Math.random() * 2.8 + 2.0,
          width: Math.random() * 12 + 6,
          height: Math.random() * 7 + 4,
          angle: Math.random() * 360,
          rotSpeed: (Math.random() - 0.5) * 6,
          color: palette[Math.floor(Math.random() * palette.length)],
          isHeart: Math.random() > 0.65,
          osc: Math.random() * 10
        });
      }
    }

    loop() {
      // 1. Render Ambient Layer (Floating Petals & Stars)
      this.ambientCtx.clearRect(0, 0, this.width, this.height);

      for (let i = 0; i < this.ambientList.length; i++) {
        const p = this.ambientList[i];

        if (p.type === 'petal') {
          p.swayAngle += p.swaySpeed;
          p.x += Math.sin(p.swayAngle) * 0.7 + p.speedX;
          p.y += p.speedY;
          p.rotation += p.rotationSpeed;

          // Screen wrap
          if (p.y > this.height + 20) {
            p.y = -20;
            p.x = Math.random() * this.width;
          }
          if (p.x > this.width + 20) p.x = -20;
          if (p.x < -20) p.x = this.width + 20;

          // Draw Soft Petal
          this.ambientCtx.save();
          this.ambientCtx.translate(p.x, p.y);
          this.ambientCtx.rotate((p.rotation * Math.PI) / 180);
          this.ambientCtx.fillStyle = `${p.color}${p.opacity})`;
          this.ambientCtx.beginPath();
          this.ambientCtx.moveTo(0, 0);
          this.ambientCtx.quadraticCurveTo(p.size * 0.8, -p.size * 0.5, p.size, 0);
          this.ambientCtx.quadraticCurveTo(p.size * 0.8, p.size * 0.7, 0, p.size);
          this.ambientCtx.quadraticCurveTo(-p.size * 0.8, p.size * 0.7, -p.size, 0);
          this.ambientCtx.quadraticCurveTo(-p.size * 0.8, -p.size * 0.5, 0, 0);
          this.ambientCtx.fill();
          this.ambientCtx.restore();

        } else if (p.type === 'star') {
          p.pulseVal += p.pulseSpeed;
          const currentAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.pulseVal));

          this.ambientCtx.fillStyle = p.color;
          this.ambientCtx.globalAlpha = Math.max(0.1, currentAlpha);
          this.ambientCtx.beginPath();
          this.ambientCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          this.ambientCtx.fill();
          this.ambientCtx.globalAlpha = 1.0;
        }
      }

      // 2. Render Interactive Sparkle Bursts
      this.burstCtx.clearRect(0, 0, this.width, this.height);
      for (let i = this.burstList.length - 1; i >= 0; i--) {
        const b = this.burstList[i];
        b.x += b.vx;
        b.y += b.vy;
        b.life -= b.decay;

        if (b.life <= 0) {
          this.burstList.splice(i, 1);
          continue;
        }

        this.burstCtx.save();
        this.burstCtx.globalAlpha = b.life;
        this.burstCtx.fillStyle = b.color;
        this.burstCtx.translate(b.x, b.y);

        if (b.isHeart) {
          // Draw mini heart
          const s = b.size * 0.7;
          this.burstCtx.beginPath();
          this.burstCtx.moveTo(0, s * 0.3);
          this.burstCtx.bezierCurveTo(-s, -s * 0.8, -s * 1.5, s * 0.5, 0, s * 1.4);
          this.burstCtx.bezierCurveTo(s * 1.5, s * 0.5, s, -s * 0.8, 0, s * 0.3);
          this.burstCtx.fill();
        } else {
          // Draw star sparkle
          this.burstCtx.beginPath();
          this.burstCtx.arc(0, 0, b.size * 0.6, 0, Math.PI * 2);
          this.burstCtx.fill();
        }
        this.burstCtx.restore();
      }

      // 3. Render Celebration Confetti (When Active)
      if (state.celebrationActive) {
        this.celebrationCtx.clearRect(0, 0, this.width, this.height);

        for (let i = 0; i < this.celebrationList.length; i++) {
          const c = this.celebrationList[i];
          c.osc += 0.05;
          c.x += c.vx + Math.sin(c.osc) * 0.8;
          c.y += c.vy;
          c.angle += c.rotSpeed;

          // Wrap celebration particles smoothly
          if (c.y > this.height + 30) {
            c.y = -30;
            c.x = Math.random() * this.width;
          }

          this.celebrationCtx.save();
          this.celebrationCtx.translate(c.x, c.y);
          this.celebrationCtx.rotate((c.angle * Math.PI) / 180);
          this.celebrationCtx.fillStyle = c.color;

          if (c.isHeart) {
            const h = c.width * 0.5;
            this.celebrationCtx.beginPath();
            this.celebrationCtx.moveTo(0, h * 0.3);
            this.celebrationCtx.bezierCurveTo(-h, -h * 0.8, -h * 1.5, h * 0.5, 0, h * 1.4);
            this.celebrationCtx.bezierCurveTo(h * 1.5, h * 0.5, h, -h * 0.8, 0, h * 0.3);
            this.celebrationCtx.fill();
          } else {
            this.celebrationCtx.fillRect(-c.width / 2, -c.height / 2, c.width, c.height);
          }

          this.celebrationCtx.restore();
        }
      }

      requestAnimationFrame(this.loop);
    }
  }

  // =========================================================================
  // 5. OPENING CINEMATIC SEQUENCE (Section 1)
  // =========================================================================
  function initEntranceSequence() {
    // Stage 1: Step 1 ("Hey Malkin... 💗") is shown immediately
    // Stage 2: After 2 seconds, reveal Step 2 ("Someone made a little something for you...")
    setTimeout(() => {
      if (elements.entranceStep2) {
        elements.entranceStep2.classList.remove('hidden');
      }
    }, 1800);

    // Stage 3: After 3.8 seconds, reveal Step 3 ("Just for you. 🌷")
    setTimeout(() => {
      if (elements.entranceStep3) {
        elements.entranceStep3.classList.remove('hidden');
      }
    }, 3600);

    // Stage 4: After 5.2 seconds, reveal "Enter This Little World" button and scroll prompt
    setTimeout(() => {
      if (elements.entranceActionArea) {
        elements.entranceActionArea.classList.remove('hidden');
      }
    }, 5000);

    // Enter Button Click
    elements.enterWorldBtn?.addEventListener('click', () => {
      audio.playSparkleChime();
      // If user hasn't toggled audio yet, start gentle background melody!
      if (!state.audioEnabled) {
        toggleMusic(true);
      }
      elements.sceneGarden?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // =========================================================================
  // 6. AUDIO CONTROLS & MOTION TOGGLE
  // =========================================================================
  function toggleMusic(forceState) {
    const newState = typeof forceState === 'boolean' ? forceState : !state.audioEnabled;
    state.audioEnabled = newState;

    if (newState) {
      audio.startMusicLoop();
      if (elements.musicLabel) elements.musicLabel.textContent = 'Soft Music: Playing';
      if (elements.soundWave) elements.soundWave.classList.add('playing');
    } else {
      audio.stopMusicLoop();
      if (elements.musicLabel) elements.musicLabel.textContent = 'Soft Music: Off';
      if (elements.soundWave) elements.soundWave.classList.remove('playing');
    }
  }

  function initControls() {
    elements.musicToggleBtn?.addEventListener('click', () => {
      audio.init();
      toggleMusic();
    });

    elements.motionToggleBtn?.addEventListener('click', () => {
      state.reducedMotion = !state.reducedMotion;
      document.body.classList.toggle('reduce-motion', state.reducedMotion);
      if (elements.motionIcon) {
        elements.motionIcon.textContent = state.reducedMotion ? '🌱' : '🌸';
      }
      // Re-populate ambient particles to reflect reduced motion
      particles?.populateAmbient();
    });
  }

  // =========================================================================
  // 7. INTERACTIVE FLOWER GARDEN (Section 2)
  // =========================================================================
  function initGarden() {
    const whispers = [
      'A blossoming petal for your sweet smile 🌸',
      'May all your days be filled with gentle peace ✨',
      'Sending you calm thoughts and gentle warmth 🌷'
    ];

    elements.flowerCards.forEach((card, index) => {
      card.addEventListener('click', (e) => {
        audio.playGentleBlossomChime();
        particles.createBurst(e.clientX, e.clientY, 18);

        // Card wiggle animation
        card.style.transform = 'scale(1.15) rotate(4deg)';
        setTimeout(() => {
          card.style.transform = '';
        }, 400);

        // Show cute toast whisper
        showWhisperToast(whispers[index % whispers.length], e.clientX, e.clientY);
      });
    });
  }

  function showWhisperToast(msg, x, y) {
    const toast = document.createElement('div');
    toast.className = 'whisper-floating-toast';
    toast.textContent = msg;
    toast.style.cssText = `
      position: fixed;
      left: ${Math.min(Math.max(x, 150), window.innerWidth - 180)}px;
      top: ${Math.max(y - 50, 40)}px;
      transform: translate(-50%, 0);
      background: rgba(255, 255, 255, 0.95);
      border: 1px solid #FDA4AF;
      color: #881337;
      padding: 8px 16px;
      border-radius: 999px;
      font-size: 0.88rem;
      font-weight: 600;
      box-shadow: 0 10px 25px rgba(244, 63, 94, 0.2);
      pointer-events: none;
      z-index: 250;
      transition: all 0.6s var(--ease-spring);
    `;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      toast.style.transform = 'translate(-50%, -24px) scale(1.05)';
    });

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translate(-50%, -40px) scale(0.9)';
      setTimeout(() => toast.remove(), 600);
    }, 2200);
  }

  // =========================================================================
  // 8. 3D ENVELOPE INTERACTION (Section 4)
  // =========================================================================
  function initEnvelope() {
    function toggleEnvelope() {
      state.envelopeOpen = !state.envelopeOpen;

      if (state.envelopeOpen) {
        audio.playEnvelopeOpenSound();
        elements.envelopeWrapper?.classList.add('open');
        if (elements.letterBtnText) elements.letterBtnText.textContent = 'Fold Back Envelope';

        // Burst golden wax sparkles
        const rect = elements.waxSealContainer?.getBoundingClientRect();
        if (rect) {
          particles.createBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
        }
      } else {
        audio.playSparkleChime();
        elements.envelopeWrapper?.classList.remove('open');
        if (elements.letterBtnText) elements.letterBtnText.textContent = 'Open The Letter';
      }
    }

    elements.envelopeWrapper?.addEventListener('click', (e) => {
      // Don't toggle if selecting text inside letter
      if (window.getSelection() && window.getSelection().toString().length > 0) return;
      toggleEnvelope();
    });

    // Keyboard accessibility (Space / Enter)
    elements.envelopeWrapper?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleEnvelope();
      }
    });

    elements.toggleLetterBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleEnvelope();
    });
  }

  // =========================================================================
  // 9. NIGHT SKY STARGAZING INTERACTIVE (Section 5)
  // =========================================================================
  function initNightSky() {
    elements.stargazingArea?.addEventListener('click', (e) => {
      const rect = elements.stargazingArea.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      audio.playTone(880 + Math.random() * 440, 0.7, 'sine', 0.1);

      // Create a persistent glowing star
      const star = document.createElement('div');
      star.className = 'custom-star';
      star.style.left = `${x}px`;
      star.style.top = `${y}px`;
      star.innerHTML = ['★', '✦', '✧', '✨'][Math.floor(Math.random() * 4)];
      elements.constellationBox?.appendChild(star);

      // Sparkle burst at click point
      particles.createBurst(e.clientX, e.clientY, 10);
    });
  }

  // =========================================================================
  // 10. THE LITTLE SMILE MOMENT (Section 6)
  // =========================================================================
  function initSmileMoments() {
    elements.smileBubbleBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const cheerText = btn.getAttribute('data-cheer');
        audio.playSparkleChime();
        particles.createBurst(e.clientX, e.clientY, 18);

        if (elements.bubbleFeedback) {
          elements.bubbleFeedback.textContent = cheerText;
          elements.bubbleFeedback.style.transform = 'scale(1.08)';
          setTimeout(() => {
            elements.bubbleFeedback.style.transform = 'scale(1)';
          }, 300);
        }
      });
    });
  }

  // =========================================================================
  // 11. THE GRAND FINALE: YES & NO BUTTON BEHAVIOUR (Section 7, 8, 9)
  // =========================================================================
  function initFinale() {
    const dodgeComments = [
      'Wait, catch me first! 🙈',
      'Are you really sure? 🥺',
      'Pwease think again? 🌸',
      'Look how much effort went into this! 🥺',
      'Aww, your smile is too precious to say no! 💖',
      'Okay fine, catch me if you can! 🏃‍♀️'
    ];

    // Playful NO button dodge logic
    function dodgeNoButton() {
      state.noDodgeCount++;
      audio.playTone(392 + (state.noDodgeCount * 30), 0.3, 'triangle', 0.08);

      // Choose comment
      const commentIndex = Math.min(state.noDodgeCount - 1, dodgeComments.length - 1);
      if (elements.dodgeCommentary) {
        elements.dodgeCommentary.textContent = dodgeComments[commentIndex];
      }

      // Generate playful translation coordinates
      const maxOffset = 110;
      const randomX = (Math.random() - 0.5) * maxOffset * 2;
      const randomY = (Math.random() - 0.5) * 80;

      if (elements.noBtn) {
        elements.noBtn.style.transform = `translate(${randomX}px, ${randomY}px) scale(0.92)`;
      }

      // Re-center gently after short delay if mouse leaves
      setTimeout(() => {
        if (state.noDodgeCount > 6) {
          elements.noBtn.style.transform = 'translate(0, 0) scale(1)';
        }
      }, 3500);
    }

    // Hover dodging on desktop
    elements.noBtn?.addEventListener('mouseenter', () => {
      if (state.noDodgeCount < 5) {
        dodgeNoButton();
      }
    });

    // Touch dodging on mobile
    elements.noBtn?.addEventListener('touchstart', (e) => {
      if (state.noDodgeCount < 3) {
        e.preventDefault();
        dodgeNoButton();
      }
    });

    // If user actually clicks NO or uses keyboard Enter: Show respectful dialog
    elements.noBtn?.addEventListener('click', () => {
      elements.noChoiceModal?.classList.remove('hidden');
    });

    elements.closeNoModalBtn?.addEventListener('click', () => {
      elements.noChoiceModal?.classList.add('hidden');
    });

    elements.reconsiderBtn?.addEventListener('click', () => {
      elements.noChoiceModal?.classList.add('hidden');
      triggerYesCelebration();
    });

    // YES BUTTON: Trigger the Grand Celebration!
    elements.yesBtn?.addEventListener('click', () => {
      triggerYesCelebration();
    });

    // Celebration Messages Sequence Handler
    elements.nextCelebrationMsgBtn?.addEventListener('click', () => {
      audio.playSparkleChime();
      advanceCelebrationMessage();
    });

    elements.replayCelebrationBtn?.addEventListener('click', () => {
      audio.playSuccessFanfare();
      particles.startCelebration();
      state.currentCelebrationStep = 0;
      showCelebrationStep(0);
      elements.nextCelebrationMsgBtn?.classList.remove('hidden');
      elements.replayCelebrationBtn?.classList.add('hidden');
    });

    elements.closeCelebrationBtn?.addEventListener('click', () => {
      elements.celebrationOverlay?.classList.add('hidden');
      state.celebrationActive = false;
    });
  }

  function triggerYesCelebration() {
    audio.playSuccessFanfare();
    particles.startCelebration();

    state.currentCelebrationStep = 0;
    showCelebrationStep(0);

    elements.celebrationOverlay?.classList.remove('hidden');

    if (elements.nextCelebrationMsgBtn) elements.nextCelebrationMsgBtn.classList.remove('hidden');
    if (elements.replayCelebrationBtn) elements.replayCelebrationBtn.classList.add('hidden');
  }

  function showCelebrationStep(index) {
    const steps = elements.celebrationStream?.querySelectorAll('.stream-msg');
    if (!steps) return;

    steps.forEach((step, idx) => {
      step.classList.toggle('active', idx === index);
    });

    // If reached last message
    if (index === steps.length - 1) {
      elements.nextCelebrationMsgBtn?.classList.add('hidden');
      elements.replayCelebrationBtn?.classList.remove('hidden');
    }
  }

  function advanceCelebrationMessage() {
    const steps = elements.celebrationStream?.querySelectorAll('.stream-msg');
    if (!steps) return;

    state.currentCelebrationStep++;
    if (state.currentCelebrationStep < steps.length) {
      showCelebrationStep(state.currentCelebrationStep);
    }
  }

  // =========================================================================
  // 12. SCROLL REVEAL (IntersectionObserver)
  // =========================================================================
  function initScrollReveals() {
    if (!('IntersectionObserver' in window)) {
      elements.reveals.forEach(el => el.classList.add('revealed'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15
    });

    elements.reveals.forEach(el => observer.observe(el));
  }

  // =========================================================================
  // 13. INITIALIZATION ON DOM READY
  // =========================================================================
  let particles = null;

  document.addEventListener('DOMContentLoaded', () => {
    particles = new ParticleWorld();
    initControls();
    initEntranceSequence();
    initGarden();
    initEnvelope();
    initNightSky();
    initSmileMoments();
    initFinale();
    initScrollReveals();
  });

})();
