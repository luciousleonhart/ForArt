(function () {
  "use strict";

  const cfg = window.CONFESSION_CONFIG || {};
  const STORAGE_KEY = cfg.storageKey || "fourtyia_our_day_one_v1";

  // DOM References
  const screens = {
    envelope: document.getElementById("screen-envelope"),
    letter: document.getElementById("screen-letter"),
    celebration: document.getElementById("screen-celebration"),
  };

  const progressBar = document.getElementById("story-progress");
  const progressDots = Array.from(document.querySelectorAll(".progress-dot"));
  const soundToggle = document.getElementById("sound-toggle");
  const soundLabel = soundToggle.querySelector(".sound-label");

  const envelopeEl = document.getElementById("envelope");
  const openSealBtn = document.getElementById("open-seal-btn");
  const envelopeHint = document.getElementById("envelope-hint");

  const letterChapter = document.getElementById("letter-chapter");
  const beat1 = document.getElementById("beat-1");
  const beat2 = document.getElementById("beat-2");
  const beat3 = document.getElementById("beat-3");
  const beat4 = document.getElementById("beat-4");

  const interact1 = document.getElementById("interact-1");
  const interact2 = document.getElementById("interact-2");
  const interact3 = document.getElementById("interact-3");

  const ribbonInput = document.getElementById("ribbon-input");
  const ribbonFill = document.getElementById("ribbon-fill");
  const ribbonLabel = document.getElementById("ribbon-label");
  const tapStep1Btn = document.getElementById("tap-step-1");

  const holdSilenceBtn = document.getElementById("hold-silence-btn");
  const holdRingProgress = document.getElementById("hold-ring-progress");
  const holdBtnText = document.getElementById("hold-btn-text");

  const revealQuestionBtn = document.getElementById("reveal-question-btn");
  const btnYes = document.getElementById("btn-yes");
  const btnSure = document.getElementById("btn-sure");

  const celebrationAnswerNote = document.getElementById(
    "celebration-answer-note"
  );
  const keepsakeCouple = document.getElementById("keepsake-couple");
  const officialDateText = document.getElementById("official-date-text");
  const officialTimeText = document.getElementById("official-time-text");
  const cntDays = document.getElementById("cnt-days");
  const cntHours = document.getElementById("cnt-hours");
  const cntMins = document.getElementById("cnt-mins");
  const cntSecs = document.getElementById("cnt-secs");

  const dateChipsContainer = document.getElementById("date-chips");
  const keepsakeSelectedDate = document.getElementById(
    "keepsake-selected-date"
  );
  const keepsakeDateIdeaLabel = document.getElementById(
    "keepsake-date-idea-label"
  );

  const downloadCardBtn = document.getElementById("download-card-btn");
  const whatsappBtn = document.getElementById("whatsapp-btn");
  const copyReplyBtn = document.getElementById("copy-reply-btn");

  const psToggleBtn = document.getElementById("ps-toggle-btn");
  const psContent = document.getElementById("ps-content");
  const psNoteText = document.getElementById("ps-note-text");

  const rereadBtn = document.getElementById("reread-btn");
  const resetDemoBtn = document.getElementById("reset-demo-btn");
  const toastEl = document.getElementById("toast");

  // Polaroid Photo & Live Camera Elements
  const polaroidEmpty = document.getElementById("polaroid-empty");
  const polaroidFilled = document.getElementById("polaroid-filled");
  const polaroidPrompt = document.getElementById("polaroid-prompt");
  const dayOnePhotoImg = document.getElementById("day-one-photo-img");
  const polaroidCaption = document.getElementById("polaroid-caption");
  const openCameraBtn = document.getElementById("open-camera-btn");
  const choosePhotoBtn = document.getElementById("choose-photo-btn");
  const retakePhotoBtn = document.getElementById("retake-photo-btn");
  const removePhotoBtn = document.getElementById("remove-photo-btn");
  const nativeCameraInput = document.getElementById("native-camera-input");
  const photoFileInput = document.getElementById("photo-file-input");

  const cameraModal = document.getElementById("camera-modal");
  const closeCameraBtn = document.getElementById("close-camera-btn");
  const cameraVideo = document.getElementById("camera-video");
  const cameraFlash = document.getElementById("camera-flash");
  const cameraCountdown = document.getElementById("camera-countdown");
  const flipCameraBtn = document.getElementById("flip-camera-btn");
  const shutterBtn = document.getElementById("shutter-btn");
  const timerShutterBtn = document.getElementById("timer-shutter-btn");
  const cameraNativeFallbackBtn = document.getElementById(
    "camera-native-fallback-btn"
  );

  let counterTimer = null;
  let toastTimer = null;
  let isReviewMode = false;

  // =========================================================================
  // SOFT AMBIENT CHIME & PIANO ENGINE (Web Audio API — zero external audio)
  // =========================================================================
  const soundEngine = {
    ctx: null,
    enabled: false,
    loopId: null,
    chordIndex: 0,
    chords: [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0], // G6
    ],

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      return this.ctx;
    },

    playNote(freq, delaySec, durationSec, volume) {
      const ctx = this.ensureContext();
      if (!ctx || !this.enabled) return;

      const start = ctx.currentTime + (delaySec || 0);
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(900, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume || 0.032, start + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + durationSec + 0.05);
    },

    playChord(notes, spread, volume) {
      notes.forEach((freq, idx) => {
        this.playNote(freq, idx * (spread || 0.09), 2.2, volume || 0.025);
      });
    },

    playCelebration() {
      if (!this.enabled) return;
      const fanfare = [261.63, 329.63, 392.0, 493.88, 523.25, 659.25];
      fanfare.forEach((freq, idx) => {
        this.playNote(freq, idx * 0.09, 2.5, 0.035);
      });
    },

    startLoop() {
      if (this.loopId) return;
      this.playChord(this.chords[this.chordIndex], 0.14, 0.022);
      this.loopId = window.setInterval(() => {
        if (!this.enabled) return;
        this.chordIndex = (this.chordIndex + 1) % this.chords.length;
        this.playChord(this.chords[this.chordIndex], 0.14, 0.02);
      }, 3600);
    },

    stopLoop() {
      if (this.loopId) {
        clearInterval(this.loopId);
        this.loopId = null;
      }
    },

    toggle() {
      this.enabled = !this.enabled;
      soundToggle.setAttribute("aria-pressed", String(this.enabled));
      soundLabel.textContent = this.enabled ? "Sound on" : "Sound off";
      if (this.enabled) {
        this.ensureContext();
        this.startLoop();
      } else {
        this.stopLoop();
      }
    },
  };

  // =========================================================================
  // AMBIENT PETALS, HEARTS, SPARKLES, SHOCKWAVES & CONFETTI CANVAS
  // =========================================================================
  const canvas = document.getElementById("ambient-canvas");
  const ctx2d = canvas.getContext("2d");
  const celebratesBurstBtn = document.getElementById("celebrate-burst-btn");
  const reducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const particles = [];
  const confetti = [];
  const shockwaves = [];
  let ambientShowerTimer = null;
  let animFrameId = null;

  const ROMANTIC_PALETTE = [
    "#E0577C",
    "#FF8E72",
    "#F2C96B",
    "#B388EB",
    "#FFB3C6",
    "#C23557",
    "#FFFDF9",
  ];

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initAmbientMotes() {
    particles.length = 0;
    const isMobile = window.innerWidth < 600;
    const count = reducedMotion ? 10 : isMobile ? 32 : 48;
    const types = ["petal", "petal", "heart", "sparkle"];
    const colors = [
      "rgba(244, 130, 160, ",
      "rgba(255, 178, 135, ",
      "rgba(198, 152, 245, ",
      "rgba(235, 185, 88, ",
      "rgba(218, 72, 112, ",
    ];

    for (let i = 0; i < count; i++) {
      const kind = types[i % types.length];
      particles.push({
        kind,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size:
          kind === "petal"
            ? 5.5 + Math.random() * 5.5
            : kind === "heart"
            ? 5 + Math.random() * 5
            : 3.5 + Math.random() * 4,
        vy:
          kind === "petal"
            ? 0.35 + Math.random() * 0.55
            : kind === "heart"
            ? -0.25 - Math.random() * 0.45
            : -0.08 - Math.random() * 0.16,
        vx: (Math.random() - 0.5) * 0.35,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.012 + Math.random() * 0.018,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.025,
        alpha: 0.25 + Math.random() * 0.4,
        colorBase: colors[i % colors.length],
      });
    }
  }

  function addShockwave(x, y, color) {
    if (reducedMotion) return;
    shockwaves.push({
      x,
      y,
      r: 12,
      maxR: Math.min(window.innerWidth, 420) * 0.52,
      alpha: 0.65,
      color: color || "rgba(224, 87, 124, ",
    });
  }

  function burstParticles(originX, originY, amount, isCelebration) {
    if (reducedMotion) return;
    const kinds = isCelebration
      ? ["heart", "petal", "sparkle", "ribbon"]
      : ["heart", "sparkle", "petal"];
    for (let i = 0; i < amount; i++) {
      const angle = isCelebration
        ? -Math.PI / 2 + (Math.random() - 0.5) * 2.35
        : Math.random() * Math.PI * 2;
      const speed = isCelebration
        ? 3.8 + Math.random() * 8.5
        : 1.4 + Math.random() * 4.4;
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      confetti.push({
        kind,
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (isCelebration ? 1.8 : 0.6),
        gravity:
          kind === "sparkle"
            ? 0.035
            : isCelebration
            ? 0.1
            : 0.04,
        drag: 0.982,
        size: isCelebration ? 6 + Math.random() * 6 : 3.5 + Math.random() * 4,
        color:
          ROMANTIC_PALETTE[Math.floor(Math.random() * ROMANTIC_PALETTE.length)],
        alpha: 1,
        decay: isCelebration ? 0.0072 : 0.017,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.18,
      });
    }
  }

  function drawPetal(x, y, size, rot, color, alpha) {
    ctx2d.save();
    ctx2d.translate(x, y);
    ctx2d.rotate(rot);
    ctx2d.globalAlpha = Math.max(0, alpha);
    ctx2d.fillStyle = color;
    ctx2d.beginPath();
    ctx2d.moveTo(0, -size);
    ctx2d.bezierCurveTo(size * 0.9, -size * 0.4, size * 0.75, size * 0.9, 0, size);
    ctx2d.bezierCurveTo(-size * 0.75, size * 0.9, -size * 0.9, -size * 0.4, 0, -size);
    ctx2d.fill();
    ctx2d.restore();
  }

  function drawSparkle(x, y, size, rot, color, alpha) {
    ctx2d.save();
    ctx2d.translate(x, y);
    ctx2d.rotate(rot);
    ctx2d.globalAlpha = Math.max(0, alpha);
    ctx2d.fillStyle = color;
    ctx2d.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const b = a + Math.PI / 4;
      const ox = Math.cos(a) * size;
      const oy = Math.sin(a) * size;
      const ix = Math.cos(b) * (size * 0.28);
      const iy = Math.sin(b) * (size * 0.28);
      if (i === 0) ctx2d.moveTo(ox, oy);
      else ctx2d.lineTo(ox, oy);
      ctx2d.lineTo(ix, iy);
    }
    ctx2d.closePath();
    ctx2d.fill();
    ctx2d.restore();
  }

  function drawMiniHeart(x, y, size, rot, color, alpha) {
    ctx2d.save();
    ctx2d.translate(x, y);
    ctx2d.rotate(rot);
    ctx2d.globalAlpha = Math.max(0, alpha);
    ctx2d.fillStyle = color;
    ctx2d.beginPath();
    const s = size * 0.62;
    ctx2d.moveTo(0, s * 0.35);
    ctx2d.bezierCurveTo(-s, -s * 0.4, -s * 1.1, s * 0.7, 0, s * 1.25);
    ctx2d.bezierCurveTo(s * 1.1, s * 0.7, s, -s * 0.4, 0, s * 0.35);
    ctx2d.fill();
    ctx2d.restore();
  }

  function renderCanvas() {
    ctx2d.clearRect(0, 0, window.innerWidth, window.innerHeight);

    // 1. Ambient drifting petals, rising hearts & twinkling sparkles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.swayPhase += p.swaySpeed;
      p.x += p.vx + Math.sin(p.swayPhase) * 0.45;
      p.y += p.vy;
      p.rot += p.vRot;

      if (p.vy > 0 && p.y > window.innerHeight + 20) {
        p.y = -20;
        p.x = Math.random() * window.innerWidth;
      } else if (p.vy < 0 && p.y < -20) {
        p.y = window.innerHeight + 20;
        p.x = Math.random() * window.innerWidth;
      }
      if (p.x < -20) p.x = window.innerWidth + 20;
      if (p.x > window.innerWidth + 20) p.x = -20;

      const twinkle =
        p.kind === "sparkle"
          ? p.alpha * (0.45 + 0.55 * Math.sin(p.swayPhase * 2.2))
          : p.alpha;
      const color = `${p.colorBase}1)`;

      if (p.kind === "petal") {
        drawPetal(p.x, p.y, p.size, p.rot, color, twinkle);
      } else if (p.kind === "heart") {
        drawMiniHeart(p.x, p.y, p.size, Math.sin(p.swayPhase) * 0.25, color, twinkle);
      } else {
        drawSparkle(p.x, p.y, p.size, p.rot, color, twinkle);
      }
    }

    // 2. Expanding shockwave rings
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.r += 7.5;
      s.alpha *= 0.93;
      if (s.alpha < 0.02 || s.r > s.maxR) {
        shockwaves.splice(i, 1);
        continue;
      }
      ctx2d.beginPath();
      ctx2d.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx2d.strokeStyle = `${s.color}${s.alpha})`;
      ctx2d.lineWidth = 3;
      ctx2d.stroke();
    }

    // 3. Burst confetti, petals, hearts & sparkles
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.vx *= c.drag;
      c.vy = c.vy * c.drag + c.gravity;
      c.x += c.vx;
      c.y += c.vy;
      c.rot += c.vRot;
      c.alpha -= c.decay;

      if (c.alpha <= 0 || c.y > window.innerHeight + 40) {
        confetti.splice(i, 1);
        continue;
      }

      if (c.kind === "heart") {
        drawMiniHeart(c.x, c.y, c.size, c.rot, c.color, c.alpha);
      } else if (c.kind === "petal") {
        drawPetal(c.x, c.y, c.size * 0.9, c.rot, c.color, c.alpha);
      } else if (c.kind === "sparkle") {
        drawSparkle(c.x, c.y, c.size * 0.85, c.rot, c.color, c.alpha);
      } else {
        ctx2d.save();
        ctx2d.translate(c.x, c.y);
        ctx2d.rotate(c.rot);
        ctx2d.globalAlpha = Math.max(0, c.alpha);
        ctx2d.fillStyle = c.color;
        ctx2d.fillRect(-c.size / 2, -c.size / 3, c.size, c.size * 0.55);
        ctx2d.restore();
      }
    }

    animFrameId = requestAnimationFrame(renderCanvas);
  }

  function startCelebrationShower() {
    if (reducedMotion || ambientShowerTimer) return;
    ambientShowerTimer = window.setInterval(() => {
      if (screens.celebration.hidden) return;
      const sideX = Math.random() > 0.5 ? window.innerWidth * 0.14 : window.innerWidth * 0.86;
      burstParticles(sideX, window.innerHeight * 0.18, 12, true);
    }, 3800);
  }

  // Gentle tap-anywhere pastel sparkle burst
  document.addEventListener("pointerdown", (e) => {
    if (reducedMotion) return;
    if (!cameraModal.hidden) return;
    if (e.target.closest("input, textarea, select")) return;
    burstParticles(e.clientX, e.clientY, 6, false);
  });

  // =========================================================================
  // HELPERS & STATE STORAGE
  // =========================================================================
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("visible");
    }, 2600);
  }

  function showScreen(name) {
    Object.keys(screens).forEach((key) => {
      const el = screens[key];
      if (key === name) {
        el.hidden = false;
        requestAnimationFrame(() => {
          el.classList.add("active");
        });
      } else {
        el.classList.remove("active");
        el.hidden = true;
      }
    });

    progressBar.hidden = name !== "letter";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateProgress(step) {
    const chapters = ["Chapter I", "Chapter II", "Chapter III", "For You"];
    letterChapter.textContent = chapters[step - 1] || "For You";
    progressDots.forEach((dot, idx) => {
      dot.classList.remove("active", "done");
      if (idx + 1 < step) dot.classList.add("done");
      if (idx + 1 === step) dot.classList.add("active");
    });
  }

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage disabled — continue gracefully in memory
    }
  }

  function clearSavedState() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }

  function formatOfficialDate(dateObj) {
    return dateObj.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  function formatWeekdayTime(dateObj) {
    const weekday = dateObj.toLocaleDateString("en-US", { weekday: "long" });
    const time = dateObj.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `${weekday} · ${time}`;
  }

  function getCoupleLine() {
    const recipient = cfg.recipientName || "Fourtyia Arteuary";
    const sender = (cfg.senderName || "").trim();
    return sender ? `${recipient} & ${sender}` : `${recipient} ♥`;
  }

  // =========================================================================
  // HYDRATE CONFIG CONTENT
  // =========================================================================
  function hydrateConfig() {
    const recipient = cfg.recipientName || "Fourtyia Arteuary";
    const sender = (cfg.senderName || "").trim();
    const letter = cfg.letter || {};

    document.title = `For ${recipient}`;
    document.getElementById("envelope-tag").textContent =
      cfg.envelopeTag || "A quiet confession";
    document.getElementById("envelope-recipient").textContent = recipient;
    document.getElementById("letter-to-pill").textContent = `To ${recipient}`;

    document.getElementById("text-greeting").textContent =
      letter.greeting || "Hey,";
    document.getElementById("text-part1").textContent = letter.part1 || "";
    document.getElementById("text-part2").textContent = letter.part2 || "";
    document.getElementById("text-part3").textContent = letter.part3 || "";
    document.getElementById("text-question").textContent =
      letter.question || "Will you be my girlfriend?";
    document.getElementById("text-closing").textContent =
      letter.closing || "Always,";
    document.getElementById("text-sender").textContent = sender;

    const yesLabel = (cfg.buttons && cfg.buttons.yesLabel) || "Yes";
    const sureLabel = (cfg.buttons && cfg.buttons.sureLabel) || "Sure";
    btnYes.querySelector(".btn-main-text").textContent = yesLabel;
    btnYes.dataset.choice = yesLabel;
    btnSure.querySelector(".btn-main-text").textContent = sureLabel;
    btnSure.dataset.choice = sureLabel;

    psNoteText.textContent =
      cfg.psNote ||
      "I meant every single word. Thank you for letting me finally say this out loud—and for making today my favorite date.";
    polaroidPrompt.textContent =
      cfg.photoPrompt || "Capture our Day One moment";
    keepsakeCouple.textContent = getCoupleLine();

    // Render date ideas
    const ideas = cfg.dateIdeas || [
      "Coffee & long walk",
      "Dinner together",
      "Night drive",
      "Movie & ice cream",
    ];
    dateChipsContainer.innerHTML = "";
    ideas.forEach((idea) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "date-chip";
      chip.textContent = idea;
      chip.dataset.idea = idea;
      chip.addEventListener("click", () => selectDateIdea(idea));
      dateChipsContainer.appendChild(chip);
    });
  }

  // =========================================================================
  // SCREEN 1 -> SCREEN 2: BREAK WAX SEAL & OPEN ENVELOPE
  // =========================================================================
  function handleOpenEnvelope() {
    if (envelopeEl.classList.contains("opened")) return;
    envelopeEl.classList.add("opened");
    envelopeHint.style.opacity = "0";

    const rect = openSealBtn.getBoundingClientRect();
    const ox = rect.left + rect.width / 2;
    const oy = rect.top + rect.height / 2;
    addShockwave(ox, oy, "rgba(224, 87, 124, ");
    setTimeout(() => addShockwave(ox, oy, "rgba(207, 147, 62, "), 140);
    burstParticles(ox, oy, 48, true);
    soundEngine.playChord([293.66, 369.99, 440.0, 587.33], 0.08, 0.028);

    setTimeout(() => {
      showScreen("letter");
      updateProgress(1);
    }, 950);
  }

  openSealBtn.addEventListener("click", handleOpenEnvelope);
  envelopeEl.addEventListener("click", (e) => {
    if (e.target !== openSealBtn) handleOpenEnvelope();
  });

  // =========================================================================
  // SCREEN 2: INTERACTIVE STORY BEATS
  // =========================================================================
  let step1Done = false;
  let step2Done = false;
  let step3Done = false;

  function revealBeat2() {
    if (step1Done) return;
    step1Done = true;
    interact1.hidden = true;
    beat2.hidden = false;
    interact2.hidden = false;
    requestAnimationFrame(() => beat2.classList.add("visible"));
    updateProgress(2);
    soundEngine.playNote(392.0, 0, 1.4, 0.024);
    setTimeout(() => {
      beat2.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
  }

  ribbonInput.addEventListener("input", () => {
    const val = Number(ribbonInput.value);
    ribbonFill.style.width = `${val}%`;
    if (val >= 76) {
      ribbonInput.value = 100;
      ribbonFill.style.width = "100%";
      ribbonLabel.textContent = "Unfolded ♥";
      revealBeat2();
    }
  });

  tapStep1Btn.addEventListener("click", revealBeat2);

  // Beat 2 -> Beat 3: Press & Hold with forgiving 2-tap fallback
  let holdRaf = null;
  let holdStart = 0;
  let quickTapCount = 0;
  const HOLD_DURATION = 720;

  function setHoldProgress(ratio) {
    const clamped = Math.max(0, Math.min(1, ratio));
    holdRingProgress.style.strokeDashoffset = String(170 * (1 - clamped));
  }

  function revealBeat3() {
    if (step2Done) return;
    step2Done = true;
    cancelAnimationFrame(holdRaf);
    interact2.hidden = true;
    beat3.hidden = false;
    interact3.hidden = false;
    requestAnimationFrame(() => beat3.classList.add("visible"));
    updateProgress(3);
    soundEngine.playNote(440.0, 0, 1.5, 0.024);
    setTimeout(() => {
      beat3.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
  }

  function startHold(e) {
    if (step2Done) return;
    if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
    if (e.type === "keydown") e.preventDefault();

    holdSilenceBtn.classList.add("holding");
    holdStart = performance.now();
    let lastSpark = 0;

    function tick(now) {
      const elapsed = now - holdStart;
      const ratio = elapsed / HOLD_DURATION;
      setHoldProgress(ratio);
      if (now - lastSpark > 140) {
        lastSpark = now;
        const r = holdSilenceBtn.getBoundingClientRect();
        burstParticles(r.left + 32, r.top + r.height / 2, 3, false);
      }
      if (ratio >= 1) {
        const r = holdSilenceBtn.getBoundingClientRect();
        addShockwave(r.left + r.width / 2, r.top + r.height / 2, "rgba(179, 136, 235, ");
        burstParticles(r.left + r.width / 2, r.top + r.height / 2, 18, false);
        revealBeat3();
      } else {
        holdRaf = requestAnimationFrame(tick);
      }
    }
    cancelAnimationFrame(holdRaf);
    holdRaf = requestAnimationFrame(tick);
  }

  function cancelHold() {
    if (step2Done) return;
    holdSilenceBtn.classList.remove("holding");
    const elapsed = performance.now() - holdStart;
    cancelAnimationFrame(holdRaf);

    // If user quickly taps twice instead of holding, allow smoothly
    if (elapsed < 260) {
      quickTapCount += 1;
      if (quickTapCount >= 2) {
        revealBeat3();
        return;
      }
      holdBtnText.textContent = "Hold a moment (or tap once more)";
    }
    setHoldProgress(0);
  }

  holdSilenceBtn.addEventListener("pointerdown", startHold);
  holdSilenceBtn.addEventListener("pointerup", cancelHold);
  holdSilenceBtn.addEventListener("pointerleave", cancelHold);
  holdSilenceBtn.addEventListener("pointercancel", cancelHold);
  holdSilenceBtn.addEventListener("keydown", startHold);
  holdSilenceBtn.addEventListener("keyup", cancelHold);

  // Beat 3 -> Beat 4: Reveal The Question
  function revealBeat4() {
    if (step3Done) return;
    step3Done = true;
    interact3.hidden = true;
    beat4.hidden = false;
    requestAnimationFrame(() => beat4.classList.add("visible"));
    updateProgress(4);
    const qr = beat4.getBoundingClientRect();
    addShockwave(
      window.innerWidth / 2,
      Math.max(180, Math.min(window.innerHeight - 160, qr.top + 80)),
      "rgba(242, 201, 107, "
    );
    burstParticles(window.innerWidth / 2, window.innerHeight * 0.55, 26, true);
    soundEngine.playChord([261.63, 329.63, 392.0, 523.25], 0.1, 0.025);
    setTimeout(() => {
      beat4.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 150);
  }

  revealQuestionBtn.addEventListener("click", revealBeat4);

  // =========================================================================
  // SCREEN 3: OFFICIAL RELATIONSHIP DATE CELEBRATION
  // =========================================================================
  let currentRecord = null;

  function updateLiveCounter(startIso) {
    const startMs = new Date(startIso).getTime();
    const diff = Math.max(0, Date.now() - startMs);

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    const prevSec = cntSecs.textContent;
    const nextSec = String(secs).padStart(2, "0");
    cntDays.textContent = String(days);
    cntHours.textContent = String(hours).padStart(2, "0");
    cntMins.textContent = String(mins).padStart(2, "0");
    cntSecs.textContent = nextSec;
    if (prevSec !== nextSec && !reducedMotion) {
      cntSecs.classList.remove("tick-pop");
      void cntSecs.offsetWidth;
      cntSecs.classList.add("tick-pop");
    }
  }

  function updateShareLinks(record) {
    const dateObj = new Date(record.acceptedAt);
    const dateStr = formatOfficialDate(dateObj);
    const couple = getCoupleLine();
    const ideaText = record.dateIdea
      ? ` First date idea: ${record.dateIdea}.`
      : "";

    const msg = `Hey! I answered "${record.choice}" — we’re officially together since ${dateStr}! (${couple})${ideaText} ♥`;

    const waNumber = (cfg.whatsappNumber || "").replace(/\D/g, "");
    if (waNumber) {
      whatsappBtn.hidden = false;
      whatsappBtn.href = `https://wa.me/${waNumber}?text=${encodeURIComponent(
        msg
      )}`;
    } else {
      whatsappBtn.hidden = true;
    }

    copyReplyBtn.dataset.message = msg;
  }

  function selectDateIdea(idea) {
    if (!currentRecord) return;
    currentRecord.dateIdea =
      currentRecord.dateIdea === idea ? "" : idea;
    saveState(currentRecord);
    renderDateIdeaSelection(currentRecord.dateIdea);
    updateShareLinks(currentRecord);
    if (currentRecord.dateIdea) {
      const activeChip = dateChipsContainer.querySelector(".date-chip.selected");
      if (activeChip) {
        const r = activeChip.getBoundingClientRect();
        burstParticles(r.left + r.width / 2, r.top + r.height / 2, 16, true);
      }
    }
  }

  function renderDateIdeaSelection(selectedIdea) {
    const chips = dateChipsContainer.querySelectorAll(".date-chip");
    chips.forEach((chip) => {
      chip.classList.toggle("selected", chip.dataset.idea === selectedIdea);
    });

    if (selectedIdea) {
      keepsakeSelectedDate.hidden = false;
      keepsakeDateIdeaLabel.textContent = selectedIdea;
    } else {
      keepsakeSelectedDate.hidden = true;
      keepsakeDateIdeaLabel.textContent = "";
    }
  }

  function renderCelebration(record, shouldBurst) {
    currentRecord = record;
    const dateObj = new Date(record.acceptedAt);

    celebrationAnswerNote.textContent = `You answered "${record.choice}" — and made today unforgettable.`;
    officialDateText.textContent = formatOfficialDate(dateObj);
    officialTimeText.textContent = formatWeekdayTime(dateObj);
    renderDayOnePhoto(record);
    renderDateIdeaSelection(record.dateIdea || "");
    updateShareLinks(record);

    if (counterTimer) clearInterval(counterTimer);
    updateLiveCounter(record.acceptedAt);
    counterTimer = setInterval(
      () => updateLiveCounter(record.acceptedAt),
      1000
    );

    showScreen("celebration");
    startCelebrationShower();

    if (shouldBurst) {
      soundEngine.playCelebration();
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight * 0.42;
      addShockwave(cx, cy, "rgba(224, 87, 124, ");
      burstParticles(cx, cy, 85, true);
      setTimeout(() => {
        addShockwave(cx * 0.5, cy * 0.85, "rgba(242, 201, 107, ");
        burstParticles(cx * 0.48, cy * 0.82, 50, true);
      }, 240);
      setTimeout(() => {
        addShockwave(cx * 1.5, cy * 0.85, "rgba(179, 136, 235, ");
        burstParticles(cx * 1.52, cy * 0.82, 50, true);
      }, 480);
    }
  }

  if (celebratesBurstBtn) {
    celebratesBurstBtn.addEventListener("click", () => {
      const r = celebratesBurstBtn.getBoundingClientRect();
      const ox = r.left + r.width / 2;
      const oy = r.top + r.height / 2;
      addShockwave(ox, oy, "rgba(224, 87, 124, ");
      burstParticles(ox, oy, 48, true);
      soundEngine.playNote(587.33, 0, 1.0, 0.024);
    });
  }

  function handleAnswer(choice) {
    const existing = loadSavedState();
    const record = existing || {
      acceptedAt: new Date().toISOString(),
      choice,
      dateIdea: "",
    };
    saveState(record);
    renderCelebration(record, true);
  }

  btnYes.addEventListener("click", () => handleAnswer(btnYes.dataset.choice));
  btnSure.addEventListener("click", () =>
    handleAnswer(btnSure.dataset.choice)
  );

  // Copy Reply Button
  copyReplyBtn.addEventListener("click", async () => {
    const text =
      copyReplyBtn.dataset.message ||
      `Officially together since ${officialDateText.textContent} ♥`;
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copied! Ready to send ♥");
    } catch {
      showToast("Screenshot this card to save & share ♥");
    }
  });

  // Secret P.S. Drawer
  psToggleBtn.addEventListener("click", () => {
    const expanded = psToggleBtn.getAttribute("aria-expanded") === "true";
    psToggleBtn.setAttribute("aria-expanded", String(!expanded));
    psContent.hidden = expanded;
  });

  // Read Letter Again (without resetting official date)
  rereadBtn.addEventListener("click", () => {
    isReviewMode = true;
    step1Done = true;
    step2Done = true;
    step3Done = true;

    [beat1, beat2, beat3, beat4].forEach((b) => {
      b.hidden = false;
      b.classList.add("visible");
    });
    interact1.hidden = true;
    interact2.hidden = true;
    interact3.hidden = true;
    updateProgress(4);

    // Swap buttons cleanly in review mode to return to keepsake
    const choiceZone = document.querySelector(".choice-zone");
    if (choiceZone && currentRecord && !document.getElementById("back-to-day-one")) {
      const dateStr = formatOfficialDate(new Date(currentRecord.acceptedAt));
      choiceZone.dataset.originalHtml = choiceZone.innerHTML;
      choiceZone.innerHTML = `
        <p class="choice-whisper">Answered "${currentRecord.choice}" on ${dateStr}</p>
        <button type="button" class="review-back-btn" id="back-to-day-one">
          Back to Our Day One ♥
        </button>
      `;
      document
        .getElementById("back-to-day-one")
        .addEventListener("click", () => {
          showScreen("celebration");
        });
    }

    showScreen("letter");
  });

  // Reset Preview (useful while testing before sharing QR)
  function resetAll() {
    clearSavedState();
    window.location.href = window.location.pathname;
  }

  resetDemoBtn.addEventListener("click", () => {
    if (
      window.confirm(
        "Reset this preview back to the sealed envelope? (Use this after testing before sharing the QR code.)"
      )
    ) {
      resetAll();
    }
  });

  // =========================================================================
  // DAY ONE POLAROID PHOTO BOOTH (Live Camera + Gallery + 4:3 Compression)
  // =========================================================================
  let cameraStream = null;
  let cameraFacing = "user";
  let countdownTimerId = null;

  function renderDayOnePhoto(record) {
    if (record && record.photoDataUrl) {
      polaroidEmpty.hidden = true;
      polaroidFilled.hidden = false;
      dayOnePhotoImg.src = record.photoDataUrl;
      const dateStr = formatOfficialDate(new Date(record.acceptedAt));
      polaroidCaption.textContent = `Day One · ${dateStr}`;
    } else {
      polaroidEmpty.hidden = false;
      polaroidFilled.hidden = true;
      dayOnePhotoImg.removeAttribute("src");
    }
  }

  function savePhotoDataUrl(dataUrl) {
    if (!currentRecord) return;
    currentRecord.photoDataUrl = dataUrl;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentRecord));
    } catch {
      showToast("Photo added! (Save PNG to keep it permanently)");
    }
    renderDayOnePhoto(currentRecord);
    soundEngine.playNote(523.25, 0, 1.2, 0.025);
    const rect = polaroidFilled.getBoundingClientRect();
    burstParticles(
      rect.left + rect.width / 2 || window.innerWidth / 2,
      rect.top + 100 || window.innerHeight * 0.4,
      24,
      true
    );
    showToast("Moment captured on Our Day One ♥");
  }

  function coverCropToDataUrl(source, srcW, srcH, mirrorX) {
    const targetW = 800;
    const targetH = 600;
    const offscreen = document.createElement("canvas");
    offscreen.width = targetW;
    offscreen.height = targetH;
    const g = offscreen.getContext("2d");

    const targetRatio = targetW / targetH;
    const srcRatio = srcW / srcH;
    let sx = 0;
    let sy = 0;
    let sw = srcW;
    let sh = srcH;

    if (srcRatio > targetRatio) {
      sw = srcH * targetRatio;
      sx = (srcW - sw) / 2;
    } else {
      sh = srcW / targetRatio;
      sy = (srcH - sh) / 2;
    }

    g.save();
    if (mirrorX) {
      g.translate(targetW, 0);
      g.scale(-1, 1);
    }
    g.drawImage(source, sx, sy, sw, sh, 0, 0, targetW, targetH);
    g.restore();

    return offscreen.toDataURL("image/jpeg", 0.84);
  }

  function handleSelectedImageFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      showToast("Please choose an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const dataUrl = coverCropToDataUrl(
          img,
          img.naturalWidth || img.width,
          img.naturalHeight || img.height,
          false
        );
        savePhotoDataUrl(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function stopCameraStream() {
    if (countdownTimerId) {
      clearInterval(countdownTimerId);
      countdownTimerId = null;
    }
    cameraCountdown.textContent = "";
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      cameraStream = null;
    }
    cameraVideo.srcObject = null;
  }

  function closeCameraModal() {
    stopCameraStream();
    cameraModal.hidden = true;
  }

  async function startCameraStream() {
    stopCameraStream();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error("Camera API unavailable");
    }
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: cameraFacing,
        width: { ideal: 1280 },
        height: { ideal: 960 },
      },
      audio: false,
    });
    cameraVideo.srcObject = cameraStream;
    cameraVideo.classList.toggle("mirrored", cameraFacing === "user");
    await cameraVideo.play();
  }

  async function openCameraBooth() {
    cameraModal.hidden = false;
    try {
      await startCameraStream();
    } catch {
      closeCameraModal();
      showToast("Opening phone camera / photo picker...");
      nativeCameraInput.click();
    }
  }

  function snapCameraFrame() {
    if (!cameraVideo.videoWidth || !cameraVideo.videoHeight) return;
    cameraFlash.classList.remove("flash-on");
    void cameraFlash.offsetWidth;
    cameraFlash.classList.add("flash-on");

    const dataUrl = coverCropToDataUrl(
      cameraVideo,
      cameraVideo.videoWidth,
      cameraVideo.videoHeight,
      cameraFacing === "user"
    );
    setTimeout(() => {
      closeCameraModal();
      savePhotoDataUrl(dataUrl);
    }, 240);
  }

  function triggerCountdownSnap() {
    if (countdownTimerId) return;
    let count = 3;
    cameraCountdown.textContent = String(count);
    soundEngine.playNote(440, 0, 0.25, 0.02);

    countdownTimerId = setInterval(() => {
      count -= 1;
      if (count > 0) {
        cameraCountdown.textContent = String(count);
        soundEngine.playNote(440, 0, 0.25, 0.02);
      } else {
        clearInterval(countdownTimerId);
        countdownTimerId = null;
        cameraCountdown.textContent = "";
        snapCameraFrame();
      }
    }, 900);
  }

  openCameraBtn.addEventListener("click", openCameraBooth);
  retakePhotoBtn.addEventListener("click", openCameraBooth);
  choosePhotoBtn.addEventListener("click", () => photoFileInput.click());

  removePhotoBtn.addEventListener("click", () => {
    if (!currentRecord) return;
    delete currentRecord.photoDataUrl;
    saveState(currentRecord);
    renderDayOnePhoto(currentRecord);
    showToast("Photo removed");
  });

  photoFileInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleSelectedImageFile(file);
    e.target.value = "";
  });

  nativeCameraInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleSelectedImageFile(file);
    e.target.value = "";
  });

  closeCameraBtn.addEventListener("click", closeCameraModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !cameraModal.hidden) {
      closeCameraModal();
    }
  });
  cameraModal.addEventListener("click", (e) => {
    if (e.target === cameraModal) closeCameraModal();
  });
  flipCameraBtn.addEventListener("click", async () => {
    cameraFacing = cameraFacing === "user" ? "environment" : "user";
    try {
      await startCameraStream();
    } catch {
      cameraFacing = cameraFacing === "user" ? "environment" : "user";
      showToast("Other camera is not available on this device");
    }
  });
  shutterBtn.addEventListener("click", snapCameraFrame);
  timerShutterBtn.addEventListener("click", triggerCountdownSnap);
  cameraNativeFallbackBtn.addEventListener("click", () => {
    closeCameraModal();
    photoFileInput.click();
  });

  // =========================================================================
  // KEEPSAKE PNG GENERATOR (1080x1350 or 1080x1640 with Day One Polaroid)
  // =========================================================================
  function wrapCanvasText(context, text, x, y, maxWidth, lineHeight) {
    const words = text.split(" ");
    let line = "";
    let currY = y;
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + " ";
      const metrics = context.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        context.fillText(line.trim(), x, currY);
        line = words[n] + " ";
        currY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line.trim()) {
      context.fillText(line.trim(), x, currY);
    }
    return currY;
  }

  function loadImageAsync(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  async function downloadKeepsakePng() {
    if (!currentRecord) return;

    let photoImg = null;
    if (currentRecord.photoDataUrl) {
      try {
        photoImg = await loadImageAsync(currentRecord.photoDataUrl);
      } catch {
        photoImg = null;
      }
    }

    const hasPhoto = Boolean(photoImg);
    const canvasW = 1080;
    const canvasH = hasPhoto ? 1660 : 1350;

    const c = document.createElement("canvas");
    c.width = canvasW;
    c.height = canvasH;
    const g = c.getContext("2d");

    // Background gradient
    const bg = g.createLinearGradient(0, 0, canvasW, canvasH);
    bg.addColorStop(0, "#FBF6F0");
    bg.addColorStop(1, "#EFE1D3");
    g.fillStyle = bg;
    g.fillRect(0, 0, canvasW, canvasH);

    // Inner stationery card
    g.save();
    g.shadowColor = "rgba(72, 37, 45, 0.14)";
    g.shadowBlur = 45;
    g.shadowOffsetY = 18;
    g.fillStyle = "#FFFDF9";
    roundRect(g, 90, 95, 900, canvasH - 190, 32);
    g.fill();
    g.restore();

    // Gold hairline frame
    g.strokeStyle = "rgba(184, 139, 88, 0.4)";
    g.lineWidth = 2;
    roundRect(g, 116, 121, 848, canvasH - 242, 22);
    g.stroke();

    g.textAlign = "center";
    g.textBaseline = "middle";

    let cursorY = 235;
    if (!hasPhoto) {
      // Heart badge
      g.fillStyle = "#F8E9EC";
      g.beginPath();
      g.arc(540, 245, 44, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#9E374A";
      g.font = "36px Georgia, serif";
      g.fillText("♥", 540, 248);
      cursorY = 335;
    } else {
      cursorY = 188;
    }

    // Top label
    g.fillStyle = "#9E374A";
    g.font = "600 22px sans-serif";
    g.fillText("OFFICIALLY TOGETHER", 540, cursorY);

    // Couple Title
    g.fillStyle = "#2D1F24";
    g.font = "italic 600 54px Georgia, serif";
    const lastLineY = wrapCanvasText(
      g,
      getCoupleLine(),
      540,
      cursorY + 72,
      760,
      64
    );

    let afterHeaderY = Math.max(cursorY + 175, lastLineY + 52);

    // Polaroid Photo Frame if photo captured
    if (hasPhoto) {
      const matW = 540;
      const matH = 445;
      const matX = (canvasW - matW) / 2;
      const matY = afterHeaderY;

      g.save();
      g.translate(540, matY + matH / 2);
      g.rotate(-0.018);
      g.shadowColor = "rgba(45, 31, 36, 0.18)";
      g.shadowBlur = 28;
      g.shadowOffsetY = 12;
      g.fillStyle = "#FFFFFF";
      roundRect(g, -matW / 2, -matH / 2, matW, matH, 16);
      g.fill();
      g.restore();

      g.save();
      g.translate(540, matY + matH / 2);
      g.rotate(-0.018);
      g.strokeStyle = "rgba(184, 139, 88, 0.3)";
      g.lineWidth = 2;
      roundRect(g, -matW / 2, -matH / 2, matW, matH, 16);
      g.stroke();

      // Photo inside Polaroid mat
      const imgX = -matW / 2 + 24;
      const imgY = -matH / 2 + 24;
      const imgW = matW - 48;
      const imgH = 345;
      g.beginPath();
      roundRect(g, imgX, imgY, imgW, imgH, 8);
      g.clip();
      g.drawImage(photoImg, imgX, imgY, imgW, imgH);
      g.restore();

      // Polaroid caption
      g.save();
      g.translate(540, matY + matH / 2);
      g.rotate(-0.018);
      g.fillStyle = "#2D1F24";
      g.font = "italic 30px Georgia, serif";
      g.fillText(
        `Day One · ${formatOfficialDate(new Date(currentRecord.acceptedAt))}`,
        0,
        matH / 2 - 36
      );
      g.restore();

      afterHeaderY = matY + matH + 38;
    }

    // Date highlight box
    const boxY = afterHeaderY;
    g.fillStyle = "#FAF0EA";
    roundRect(g, 175, boxY, 730, 230, 22);
    g.fill();
    g.strokeStyle = "rgba(184, 139, 88, 0.35)";
    g.stroke();

    const dateObj = new Date(currentRecord.acceptedAt);
    g.fillStyle = "#9E374A";
    g.font = "600 20px sans-serif";
    g.fillText("OUR DAY ONE", 540, boxY + 52);

    g.fillStyle = "#2D1F24";
    g.font = "600 62px Georgia, serif";
    g.fillText(formatOfficialDate(dateObj), 540, boxY + 125);

    g.fillStyle = "#6F585F";
    g.font = "28px sans-serif";
    g.fillText(
      `${formatWeekdayTime(dateObj)} · Answered "${currentRecord.choice}"`,
      540,
      boxY + 186
    );

    // Quote from letter
    g.fillStyle = "#6F585F";
    g.font = "italic 34px Georgia, serif";
    wrapCanvasText(
      g,
      "“Now that you’re on your own again, I don’t want to hide it anymore.”",
      540,
      boxY + 322,
      700,
      48
    );

    // First date wish if picked
    if (currentRecord.dateIdea) {
      g.fillStyle = "#F6EDE0";
      roundRect(g, 240, boxY + 432, 600, 64, 32);
      g.fill();
      g.fillStyle = "#7D2535";
      g.font = "600 26px sans-serif";
      g.fillText(`First date wish: ${currentRecord.dateIdea}`, 540, boxY + 465);
    }

    // Footer signature
    g.fillStyle = "#988087";
    g.font = "italic 32px Georgia, serif";
    const sender = (cfg.senderName || "").trim();
    g.fillText(
      sender ? `Always, ${sender}` : "Always,",
      540,
      canvasH - 175
    );

    const link = document.createElement("a");
    link.download = "fourtyia-our-day-one.png";
    link.href = c.toDataURL("image/png");
    link.click();
    showToast("Keepsake card saved! ♥");
  }

  function roundRect(context, x, y, w, h, r) {
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
  }

  downloadCardBtn.addEventListener("click", downloadKeepsakePng);
  soundToggle.addEventListener("click", () => soundEngine.toggle());

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================
  function init() {
    hydrateConfig();
    resizeCanvas();
    initAmbientMotes();
    renderCanvas();

    window.addEventListener("resize", () => {
      resizeCanvas();
      initAmbientMotes();
    });

    // Support ?reset=1 URL query to reset test state easily
    const params = new URLSearchParams(window.location.search);
    if (params.get("reset") === "1") {
      clearSavedState();
      window.history.replaceState({}, "", window.location.pathname);
    }

    // If she already said Yes/Sure on this device, restore Our Day One!
    const saved = loadSavedState();
    if (saved && saved.acceptedAt && !isReviewMode) {
      renderCelebration(saved, false);
    } else {
      showScreen("envelope");
    }
  }

  init();
})();
