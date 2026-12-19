(() => {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const totalSlides = slides.length;
  const slideCounter = document.getElementById('slideCounter');
  const progressFill = document.getElementById('progressFill');
  const startBtn = document.getElementById('startBtn');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const restartBtn = document.getElementById('restartBtn');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const fsEnterIcon = document.getElementById('fsEnterIcon');
  const fsExitIcon = document.getElementById('fsExitIcon');
  const themeToggle = document.getElementById('themeToggle');
  const themeIconMoon = document.getElementById('themeIconMoon');
  const themeIconSun = document.getElementById('themeIconSun');

  const SIM_INDEX = 5; // Slide 6 (0-based)

  const simSteps = [
    {
      lab: 0, mission: 0, fabber: 0,
      dLab: '', dLabType: '', dMission: '', dMissionType: '', dFabber: '', dFabberType: '',
      pulse: [],
      subLab: 'Capacidad aún sin tokenizar',
      subMission: 'Sin misiones activas',
      subFabber: 'Listo para aportar',
      title: 'Un Lab con equipos en horario de oficina',
      desc: 'En 1 año, cada máquina tiene ~2,000 horas disponibles. El Lab parte con 0 FC y decide cuánto comprometer.',
      math: [
        { name: 'Impresora 3D FDM (ej.)', eq: '2,000 h/año · <strong>5 FC/h</strong>', cls: '' },
        { name: 'Cortadora Láser CO2 (ej.)', eq: '2,000 h/año · <strong>20 FC/h</strong>', cls: '' }
      ]
    },
    {
      lab: 10000, mission: 0, fabber: 0,
      dLab: '+10,000 FC', dLabType: 'pos', dMission: '', dMissionType: '', dFabber: '', dFabberType: '',
      pulse: ['lab'],
      subLab: 'Respaldo real en 800 h comprometidas',
      subMission: 'Listo para publicar misiones',
      subFabber: 'Puede postular a misiones',
      title: 'El Lab compromete solo el 20%',
      desc: 'Sin gastar dinero nuevo, transforma parte de sus horas disponibles en FabCoins con respaldo real.',
      math: [
        { name: 'Impresora 3D FDM', eq: '400 h × 5 FC = <strong>2,000 FC</strong>', cls: 'is-green' },
        { name: 'Cortadora Láser CO2', eq: '400 h × 20 FC = <strong>8,000 FC</strong>', cls: 'is-green' },
        { name: 'Total inicial', eq: '<strong>10,000 FC</strong>', cls: 'is-green' }
      ]
    },
    {
      lab: 9400, mission: 600, fabber: 0,
      dLab: '-600 FC', dLabType: 'neg', dMission: '+600 FC', dMissionType: 'hold', dFabber: '', dFabberType: '',
      pulse: ['mission'],
      subLab: '9,400 FC disponibles en el Lab',
      subMission: 'Apartados hasta aprobar la entrega',
      subFabber: 'Ejecutando la misión',
      title: 'El Lab publica una misión segura',
      desc: 'Necesita apoyo técnico o prototipado y separa 600 FC. El monto queda protegido hasta validar el trabajo.',
      math: [
        { name: 'Misión publicada', eq: '<strong>600 FC</strong> separados', cls: 'is-amber' },
        { name: 'Garantía', eq: 'Si se cumple, los FC se entregan', cls: 'is-amber' }
      ]
    },
    {
      lab: 9400, mission: 0, fabber: 600,
      dLab: '', dLabType: '', dMission: '-600 FC', dMissionType: 'neg', dFabber: '+600 FC', dFabberType: 'pos',
      pulse: ['fabber'],
      subLab: 'Misión completada y aprobada',
      subMission: 'Saldo liberado al fabber',
      subFabber: 'Ya puede reservar equipos',
      title: 'El fabber completa y recibe sus FC',
      desc: 'El Lab aprueba la entrega y los 600 FC pasan directo al fabber como reconocimiento de valor real.',
      math: [
        { name: 'Resultado', eq: 'Entrega aprobada → <strong>+600 FC al fabber</strong>', cls: 'is-green' }
      ]
    },
    {
      lab: 9400, mission: 0, fabber: 500,
      dLab: '-5 h reales', dLabType: 'hold', dMission: '100 FC fuera', dMissionType: 'neg', dFabber: '-100 FC', dFabberType: 'neg',
      pulse: ['fabber', 'mission'],
      subLab: 'No vuelven al Lab: se descuentan 5 h',
      subMission: 'Consumidos en producción',
      subFabber: '5 h de Láser CO2 reservadas',
      title: 'Al usar la máquina, los FC se consumen',
      desc: 'El fabber reserva 5 h de Láser CO2 (5 × 20 FC = 100 FC). No vuelven al Lab: se marcan como consumidos y salen de circulación.',
      math: [
        { name: 'Capacidad consumida', eq: '5 h Láser × 20 FC = <strong>100 FC consumidos</strong>', cls: 'is-amber' },
        { name: 'Sin inflación', eq: 'Cada FC respalda <strong>horas reales disponibles</strong>', cls: 'is-green' }
      ]
    }
  ];

  const balLab = document.getElementById('balLab');
  const balMission = document.getElementById('balMission');
  const balFabber = document.getElementById('balFabber');
  const deltaLab = document.getElementById('deltaLab');
  const deltaMission = document.getElementById('deltaMission');
  const deltaFabber = document.getElementById('deltaFabber');
  const subLab = document.getElementById('subLab');
  const subMission = document.getElementById('subMission');
  const subFabber = document.getElementById('subFabber');
  const walletLab = document.getElementById('walletLab');
  const walletMission = document.getElementById('walletMission');
  const walletFabber = document.getElementById('walletFabber');
  const simStepBadge = document.getElementById('simStepBadge');
  const simTitle = document.getElementById('simTitle');
  const simDesc = document.getElementById('simDesc');
  const simMath = document.getElementById('simMath');
  const simDotsWrap = document.getElementById('simDots');

  let currentSlide = 0;
  let currentSimStep = 0;
  let firstAdvanceHandled = false;
  const shownBalances = { lab: 0, mission: 0, fabber: 0 };
  const activeRafs = {};

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function formatNum(n) {
    return Math.round(n).toLocaleString('en-US');
  }

  function animateBalance(key, el, target) {
    if (activeRafs[key]) cancelAnimationFrame(activeRafs[key]);
    const start = shownBalances[key];
    if (start === target) {
      el.innerHTML = `${formatNum(target)} <span>FC</span>`;
      return;
    }
    const duration = 620;
    const t0 = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = start + (target - start) * eased;
      shownBalances[key] = val;
      el.innerHTML = `${formatNum(val)} <span>FC</span>`;
      if (p < 1) {
        activeRafs[key] = requestAnimationFrame(tick);
      } else {
        shownBalances[key] = target;
        el.innerHTML = `${formatNum(target)} <span>FC</span>`;
      }
    }
    activeRafs[key] = requestAnimationFrame(tick);
  }

  function setDelta(el, text, type) {
    if (!text) {
      el.textContent = '';
      el.className = 'wallet-delta';
      return;
    }
    el.textContent = text;
    el.className = `wallet-delta show ${type}`;
  }

  simSteps.forEach((_, idx) => {
    const dot = document.createElement('span');
    dot.className = 'sim-dot';
    dot.addEventListener('click', () => updateSimUI(idx));
    simDotsWrap.appendChild(dot);
  });
  const simDots = Array.from(simDotsWrap.querySelectorAll('.sim-dot'));

  function updateSimUI(step) {
    currentSimStep = Math.max(0, Math.min(simSteps.length - 1, step));
    const s = simSteps[currentSimStep];

    animateBalance('lab', balLab, s.lab);
    animateBalance('mission', balMission, s.mission);
    animateBalance('fabber', balFabber, s.fabber);

    setDelta(deltaLab, s.dLab, s.dLabType);
    setDelta(deltaMission, s.dMission, s.dMissionType);
    setDelta(deltaFabber, s.dFabber, s.dFabberType);

    subLab.textContent = s.subLab;
    subMission.textContent = s.subMission;
    subFabber.textContent = s.subFabber;

    walletLab.classList.toggle('is-pulse', s.pulse.includes('lab'));
    walletMission.classList.toggle('is-pulse', s.pulse.includes('mission'));
    walletFabber.classList.toggle('is-pulse', s.pulse.includes('fabber'));

    simStepBadge.textContent = `Paso ${pad(currentSimStep + 1)} / ${pad(simSteps.length)}`;
    simTitle.textContent = s.title;
    simDesc.textContent = s.desc;
    simMath.innerHTML = s.math
      .map((m) => `<div class="math-chip ${m.cls}"><span class="mc-name">${m.name}</span><span class="mc-eq">${m.eq}</span></div>`)
      .join('');

    simDots.forEach((dot, idx) => {
      dot.classList.toggle('is-lit', idx <= currentSimStep);
      dot.classList.toggle('is-current', idx === currentSimStep);
    });
  }

  function renderSlide() {
    slides.forEach((slide, idx) => {
      slide.classList.toggle('is-active', idx === currentSlide);
      slide.classList.toggle('is-prev', idx < currentSlide);
    });

    slideCounter.textContent = `${pad(currentSlide + 1)} / ${pad(totalSlides)}`;
    const pct = totalSlides > 1 ? (currentSlide / (totalSlides - 1)) * 100 : 100;
    progressFill.style.width = `${pct}%`;

    prevBtn.style.opacity = currentSlide === 0 ? '0.35' : '1';
    nextBtn.style.opacity = currentSlide === totalSlides - 1 ? '0.35' : '1';
  }

  async function enterFullscreenSafe() {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch (_) {}
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await enterFullscreenSafe();
      }
    } catch (_) {}
  }

  function syncFullscreenIcon() {
    const isFs = Boolean(document.fullscreenElement);
    fsEnterIcon.style.display = isFs ? 'none' : 'block';
    fsExitIcon.style.display = isFs ? 'block' : 'none';
  }

  function goNext(fromUserAction = false) {
    if (fromUserAction && !firstAdvanceHandled && currentSlide === 0 && !document.fullscreenElement) {
      firstAdvanceHandled = true;
      enterFullscreenSafe();
      return;
    }
    firstAdvanceHandled = true;

    if (currentSlide === SIM_INDEX && currentSimStep < simSteps.length - 1) {
      updateSimUI(currentSimStep + 1);
      return;
    }

    if (currentSlide < totalSlides - 1) {
      currentSlide += 1;
      if (currentSlide === SIM_INDEX) {
        updateSimUI(0);
      }
      renderSlide();
    }
  }

  function goPrev() {
    if (currentSlide === SIM_INDEX && currentSimStep > 0) {
      updateSimUI(currentSimStep - 1);
      return;
    }

    if (currentSlide > 0) {
      currentSlide -= 1;
      if (currentSlide === SIM_INDEX) {
        updateSimUI(simSteps.length - 1);
      }
      renderSlide();
    }
  }

  function restart() {
    currentSlide = 0;
    currentSimStep = 0;
    updateSimUI(0);
    renderSlide();
  }

  // Theme handling
  function applyTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    themeIconMoon.style.display = next === 'dark' ? 'block' : 'none';
    themeIconSun.style.display = next === 'light' ? 'block' : 'none';
    try {
      localStorage.setItem('fabcoins_deck_theme', next);
    } catch (_) {}
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  try {
    const saved = localStorage.getItem('fabcoins_deck_theme');
    if (saved) applyTheme(saved);
  } catch (_) {}

  // Event bindings
  startBtn.addEventListener('click', () => goNext(true));
  nextBtn.addEventListener('click', () => goNext(true));
  prevBtn.addEventListener('click', () => goPrev());
  restartBtn.addEventListener('click', () => restart());
  fullscreenBtn.addEventListener('click', () => toggleFullscreen());
  themeToggle.addEventListener('click', () => toggleTheme());
  document.addEventListener('fullscreenchange', syncFullscreenIcon);

  document.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

    if (e.code === 'ArrowRight' || e.code === 'Space' || e.code === 'PageDown') {
      e.preventDefault();
      goNext(true);
    } else if (e.code === 'ArrowLeft' || e.code === 'PageUp' || e.code === 'Backspace') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      toggleFullscreen();
    } else if (e.key === 't' || e.key === 'T') {
      e.preventDefault();
      toggleTheme();
    } else if (e.key === 'r' || e.key === 'R' || e.code === 'Home') {
      e.preventDefault();
      restart();
    } else if (e.code === 'End') {
      e.preventDefault();
      currentSlide = totalSlides - 1;
      renderSlide();
    }
  });

  // Touch swipe navigation
  let touchStartX = null;
  document.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) touchStartX = e.touches[0].clientX;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) > 55) {
      if (dx < 0) goNext(true);
      else goPrev();
    }
  }, { passive: true });

  // Initial render
  updateSimUI(0);
  renderSlide();
  syncFullscreenIcon();
})();
