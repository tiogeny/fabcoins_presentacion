(() => {
  // =========================================================================
  // CONFIGURACIÓN DE ENCUESTA EN VIVO (Google Sheets CSV publicado)
  // 1. En Google Sheets: Archivo → Compartir → Publicar en la web → CSV
  // 2. Pega el enlace aquí. Si está vacío, se usa automáticamente el MODO DEMO.
  // =========================================================================
  const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vT1RJCVOfLXyzH0aSh3W1M1fRcd_P2MDzqJZXMqz5KqWXS_2oMD8Wg0kI1alYdDkSqaqbM8TEZmhEgw/pub?output=csv';
  const POLL_QR_IMAGE = 'assets/qr-encuesta.png';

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

  const POLL_INDEX = 3; // Slide 4 (0-based)
  const SIM_INDEX = 8;  // Slide 9 (0-based)

  // =========================================================================
  // ENCUESTA EN VIVO (5 PREGUNTAS — DATOS DE EJEMPLO REALISTAS)
  // =========================================================================
  const pollQuestions = [
    {
      short: 'P1 · Ociosa',
      type: 'Opción única',
      csvCol: 1,
      multi: false,
      question: '¿Qué % del tiempo tus máquinas están sin uso?',
      insightPrefix: 'Oportunidad directa:',
      options: [
        { label: 'Menos de 25%', count: 1 },
        { label: '25% – 50%', count: 3 },
        { label: '50% – 75%', count: 6 },
        { label: 'Más de 75%', count: 2 }
      ]
    },
    {
      short: 'P2 · Equipos',
      type: 'Opción múltiple',
      csvCol: 2,
      multi: true,
      question: '¿Qué equipos tienes con horas disponibles?',
      insightPrefix: 'Equipo más disponible:',
      options: [
        { label: 'Impresora 3D', count: 11 },
        { label: 'Cortadora Láser', count: 8 },
        { label: 'CNC / Fresadora', count: 5 },
        { label: 'Escáner 3D', count: 4 },
        { label: 'Plotter de corte', count: 6 }
      ]
    },
    {
      short: 'P3 · Urgencias',
      type: 'Opción única',
      csvCol: 3,
      multi: false,
      question: '¿Qué tarea o necesidad te urge más resolver en tu Lab?',
      insightPrefix: 'Primera necesidad detectada:',
      options: [
        { label: 'Mantenimiento / reparación', count: 5 },
        { label: 'Redes y contenido', count: 3 },
        { label: 'Talleres / OpenFab', count: 2 },
        { label: 'Formulación de proyectos', count: 1 },
        { label: 'Inventario / orden', count: 1 }
      ]
    },
    {
      short: 'P4 · Horario',
      type: 'Opción única',
      csvCol: 4,
      multi: false,
      question: '¿En qué horario tienes más capacidad libre?',
      insightPrefix: 'Franja ideal para activar:',
      options: [
        { label: 'Mañanas', count: 5 },
        { label: 'Tardes', count: 2 },
        { label: 'Fines de semana', count: 4 },
        { label: 'Casi todo el día', count: 1 }
      ]
    },
    {
      short: 'P5 · Coordinación',
      type: 'Opción única',
      csvCol: 5,
      multi: false,
      question: '¿Tienen a alguien que pueda apoyar coordinando actividades del Lab?',
      insightPrefix: 'Preparación para el piloto:',
      options: [
        { label: 'Sí', count: 4 },
        { label: 'Podríamos asignarlo', count: 6 },
        { label: 'Necesitamos apoyo', count: 2 }
      ]
    }
  ];

  let pollTotalRespondents = 12;
  let currentPollStep = 0;
  let isLiveCsv = false;
  let lastPollSignature = '';
  let renderedPollStep = -1;

  const pollModeBadge = document.getElementById('pollModeBadge');
  const pollModeText = document.getElementById('pollModeText');
  const pollResponsesCount = document.getElementById('pollResponsesCount');
  const pollSimulateBtn = document.getElementById('pollSimulateBtn');
  const pollTabsWrap = document.getElementById('pollTabs');
  const pollQNum = document.getElementById('pollQNum');
  const pollQType = document.getElementById('pollQType');
  const pollQuestionEl = document.getElementById('pollQuestion');
  const pollBarsEl = document.getElementById('pollBars');
  const pollInsightEl = document.getElementById('pollInsight');
  const pollDotsWrap = document.getElementById('pollDots');
  const pollQrImg = document.getElementById('pollQrImg');
  const pollQrHint = document.getElementById('pollQrHint');

  if (pollQrImg) pollQrImg.src = POLL_QR_IMAGE;

  // Cuando hay CSV real conectado, arrancar limpio en 0 hasta que llegue la primera lectura
  if (SHEET_CSV_URL) {
    pollTotalRespondents = 0;
    pollQuestions.forEach((q) => {
      q.options.forEach((o) => { o.count = 0; });
    });
  }

  pollQuestions.forEach((q, idx) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'poll-tab';
    tab.textContent = q.short;
    tab.addEventListener('click', () => updatePollUI(idx));
    pollTabsWrap.appendChild(tab);

    const dot = document.createElement('span');
    dot.className = 'poll-dot';
    dot.addEventListener('click', () => updatePollUI(idx));
    pollDotsWrap.appendChild(dot);
  });

  const pollTabs = Array.from(pollTabsWrap.querySelectorAll('.poll-tab'));
  const pollDots = Array.from(pollDotsWrap.querySelectorAll('.poll-dot'));

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function updatePollUI(step, inPlace = false) {
    currentPollStep = Math.max(0, Math.min(pollQuestions.length - 1, step));
    const q = pollQuestions[currentPollStep];

    pollQNum.textContent = `Pregunta ${pad(currentPollStep + 1)} / ${pad(pollQuestions.length)}`;
    pollQType.textContent = q.type;
    pollQuestionEl.textContent = q.question;
    pollResponsesCount.textContent = `${pollTotalRespondents} ${pollTotalRespondents === 1 ? 'Lab' : 'Labs'}`;

    const totalVotes = q.options.reduce((acc, o) => acc + o.count, 0);
    const maxCount = Math.max(0, ...q.options.map((o) => o.count));
    const denom = q.multi ? Math.max(1, pollTotalRespondents) : Math.max(1, totalVotes);

    const existingRows = pollBarsEl.querySelectorAll('.poll-bar-row');
    const canPatch = inPlace && renderedPollStep === currentPollStep && existingRows.length === q.options.length;

    if (canPatch) {
      q.options.forEach((o, idx) => {
        const pct = totalVotes === 0 && !q.multi ? 0 : Math.round((o.count / denom) * 100);
        const isLeader = maxCount > 0 && o.count === maxCount;
        const row = existingRows[idx];
        row.classList.toggle('is-leader', isLeader);
        row.querySelector('.poll-bar-stats').innerHTML = `${pct}%<small>${o.count} ${o.count === 1 ? 'voto' : 'votos'}</small>`;
        row.querySelector('.poll-bar-fill').style.width = `${Math.min(100, pct)}%`;
      });
    } else {
      pollBarsEl.innerHTML = q.options.map((o) => {
        const pct = totalVotes === 0 && !q.multi ? 0 : Math.round((o.count / denom) * 100);
        const isLeader = maxCount > 0 && o.count === maxCount;
        return `
          <div class="poll-bar-row ${isLeader ? 'is-leader' : ''}">
            <div class="poll-bar-head">
              <span class="poll-bar-label">${o.label}</span>
              <span class="poll-bar-stats">${pct}%<small>${o.count} ${o.count === 1 ? 'voto' : 'votos'}</small></span>
            </div>
            <div class="poll-bar-track">
              <div class="poll-bar-fill" data-target="${Math.min(100, pct)}"></div>
            </div>
          </div>
        `;
      }).join('');

      // Animate bars smoothly on next frame
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          pollBarsEl.querySelectorAll('.poll-bar-fill').forEach((bar) => {
            bar.style.width = `${bar.dataset.target}%`;
          });
        });
      });
      renderedPollStep = currentPollStep;
    }

    const leaders = q.options.filter((o) => o.count === maxCount && maxCount > 0).map((o) => o.label);
    if (leaders.length) {
      const pctLeader = Math.round((maxCount / denom) * 100);
      pollInsightEl.innerHTML = `✦ ${q.insightPrefix} <strong>${leaders.join(' / ')} (${pctLeader}%)</strong>`;
    } else {
      pollInsightEl.innerHTML = '✦ Esperando las primeras respuestas…';
    }

    pollTabs.forEach((t, idx) => t.classList.toggle('is-active', idx === currentPollStep));
    pollDots.forEach((d, idx) => {
      d.classList.toggle('is-lit', idx <= currentPollStep);
      d.classList.toggle('is-current', idx === currentPollStep);
    });
  }

  // Demo vote simulator
  pollSimulateBtn.addEventListener('click', () => {
    if (isLiveCsv) return;
    pollTotalRespondents += 1;
    pollQuestions.forEach((q) => {
      if (q.multi) {
        const picks = Math.max(1, Math.floor(Math.random() * 3) + 1);
        const idxs = new Set();
        while (idxs.size < picks) idxs.add(Math.floor(Math.random() * q.options.length));
        idxs.forEach((i) => { q.options[i].count += 1; });
      } else {
        const pick = Math.floor(Math.random() * q.options.length);
        q.options[pick].count += 1;
      }
    });
    updatePollUI(currentPollStep);
  });

  // Minimal CSV parser (handles quoted cells)
  function parseCsv(text) {
    const rows = [];
    let row = [];
    let cell = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];
      if (ch === '"' && inQuotes && next === '"') { cell += '"'; i++; }
      else if (ch === '"') { inQuotes = !inQuotes; }
      else if (ch === ',' && !inQuotes) { row.push(cell.trim()); cell = ''; }
      else if ((ch === '\n' || ch === '\r') && !inQuotes) {
        if (ch === '\r' && next === '\n') i++;
        row.push(cell.trim());
        if (row.some((c) => c !== '')) rows.push(row);
        row = []; cell = '';
      } else {
        cell += ch;
      }
    }
    row.push(cell.trim());
    if (row.some((c) => c !== '')) rows.push(row);
    return rows;
  }

  async function fetchLiveCsv() {
    if (!SHEET_CSV_URL) return;
    try {
      const res = await fetch(`${SHEET_CSV_URL}${SHEET_CSV_URL.includes('?') ? '&' : '?'}t=${Date.now()}`);
      if (!res.ok) return;
      const csv = await res.text();
      const rows = parseCsv(csv).slice(1); // Skip header row
      const nextTotal = rows.length;
      const nextCounts = pollQuestions.map((q) => {
        const counts = q.options.map(() => 0);
        rows.forEach((r) => {
          const raw = (r[q.csvCol] || '').toLowerCase();
          if (!raw) return;
          q.options.forEach((o, idx) => {
            const key = o.label.toLowerCase();
            if (q.multi ? raw.includes(key) : raw === key || raw.includes(key)) {
              counts[idx] += 1;
            }
          });
        });
        return counts;
      });

      const nextSignature = `${nextTotal}|${JSON.stringify(nextCounts)}`;

      if (!isLiveCsv) {
        isLiveCsv = true;
        pollModeBadge.classList.add('is-live');
        pollModeText.textContent = 'En vivo · Google Sheets';
        pollSimulateBtn.style.display = 'none';
        if (pollQrHint) pollQrHint.textContent = 'Escanea con tu celular para responder.';
      }

      // Solo actualizar el DOM si realmente llegaron respuestas nuevas o cambiaron conteos
      if (nextSignature === lastPollSignature) return;
      lastPollSignature = nextSignature;

      pollTotalRespondents = nextTotal;
      pollQuestions.forEach((q, qi) => {
        q.options.forEach((o, oi) => { o.count = nextCounts[qi][oi]; });
      });

      updatePollUI(currentPollStep, true);
    } catch (_) {
      // Keep current state silently if offline
    }
  }

  if (SHEET_CSV_URL) {
    fetchLiveCsv();
    setInterval(fetchLiveCsv, 5000);
  }

  // =========================================================================
  // SIMULACIÓN EN VIVO (SLIDE 8 · 10,000 FC + CONSUMIDOS EN PRODUCCIÓN)
  // =========================================================================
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
        { name: 'Total anual', eq: '<strong>10,000 FC</strong>', cls: 'is-green' },
        { name: 'Ritmo sugerido (÷ 12)', eq: '≈ <strong>833 FC / mes</strong>', cls: 'is-amber' }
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

    if (currentSlide === POLL_INDEX) {
      updatePollUI(currentPollStep);
    }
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

    if (currentSlide === POLL_INDEX && currentPollStep < pollQuestions.length - 1) {
      updatePollUI(currentPollStep + 1);
      return;
    }

    if (currentSlide === SIM_INDEX && currentSimStep < simSteps.length - 1) {
      updateSimUI(currentSimStep + 1);
      return;
    }

    if (currentSlide < totalSlides - 1) {
      currentSlide += 1;
      if (currentSlide === POLL_INDEX) updatePollUI(0);
      if (currentSlide === SIM_INDEX) updateSimUI(0);
      renderSlide();
    }
  }

  function goPrev() {
    if (currentSlide === POLL_INDEX && currentPollStep > 0) {
      updatePollUI(currentPollStep - 1);
      return;
    }

    if (currentSlide === SIM_INDEX && currentSimStep > 0) {
      updateSimUI(currentSimStep - 1);
      return;
    }

    if (currentSlide > 0) {
      currentSlide -= 1;
      if (currentSlide === POLL_INDEX) updatePollUI(pollQuestions.length - 1);
      if (currentSlide === SIM_INDEX) updateSimUI(simSteps.length - 1);
      renderSlide();
    }
  }

  function restart() {
    currentSlide = 0;
    currentPollStep = 0;
    currentSimStep = 0;
    updatePollUI(0);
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
  updatePollUI(0);
  updateSimUI(0);
  renderSlide();
  syncFullscreenIcon();
})();
