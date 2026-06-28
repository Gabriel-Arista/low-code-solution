/**
 * UCEDID – Sistema de Constancias Extracurriculares
 * Lógica de aplicación completa (mock data + DMN engine + UI)
 */

// ═══════════════════════════════════════════════════════════
// MOCK DATA – Banco de alumnos simulados
// ═══════════════════════════════════════════════════════════
const STUDENTS = {
  A: {
    id: 'A',
    name: 'Ana García Flores',
    code: 'U202301045',
    career: 'Ingeniería de Sistemas',
    hours: 45,
    surveyDone: false,   // Encuesta pendiente
    status: 'Regular',
    avatar: 'A',
    email: 'a.garcia@ucedid.edu.pe',
    cycle: '2025-II',
  },
  B: {
    id: 'B',
    name: 'Bruno Torres Mendoza',
    code: 'U202204812',
    career: 'Administración de Empresas',
    hours: 42,
    surveyDone: true,
    status: 'Regular',
    avatar: 'B',
    email: 'b.torres@ucedid.edu.pe',
    cycle: '2025-II',
  },
  C: {
    id: 'C',
    name: 'Carla Quispe Huanca',
    code: 'U202100237',
    career: 'Contabilidad y Finanzas',
    hours: 15,
    surveyDone: true,
    status: 'Regular',
    avatar: 'C',
    email: 'c.quispe@ucedid.edu.pe',
    cycle: '2025-II',
  },
  D: {
    id: 'D',
    name: 'Diego Mamani Salazar',
    code: 'U201907634',
    career: 'Derecho y Ciencias Políticas',
    hours: 50,
    surveyDone: true,
    status: 'Inactivo/Separado',
    avatar: 'D',
    email: 'd.mamani@ucedid.edu.pe',
    cycle: '2025-II',
  },
};

// ═══════════════════════════════════════════════════════════
// STATE
// ═══════════════════════════════════════════════════════════
const state = {
  currentRole: 'student',
  currentStudent: STUDENTS.A,
  surveyAnswers: { rg1: 0, rg2: 0, rg3: 0 },
  surveySubmitted: false,
  expedientes: [
    {
      name: 'Elena Rojas Paz',
      code: 'U202210543',
      datetime: '28/06/2026 10:15',
      hours: 48,
      survey: true,
      academicStatus: 'Regular',
      verdict: 'aprobado',
      rule: 'Regla 1',
    },
    {
      name: 'Marcos Delgado Ruiz',
      code: 'U202302419',
      datetime: '28/06/2026 11:20',
      hours: 38,
      survey: true,
      academicStatus: 'Regular',
      verdict: 'rechazado',
      rule: 'Regla 2',
    },
    {
      name: 'Sofía Benítez Luna',
      code: 'U202108721',
      datetime: '28/06/2026 13:40',
      hours: 45,
      survey: false,
      academicStatus: 'Regular',
      verdict: 'retenido',
      rule: 'Regla 3',
    },
    {
      name: 'Javier Chavez Ortiz',
      code: 'U202003112',
      datetime: '28/06/2026 14:15',
      hours: 52,
      survey: true,
      academicStatus: 'Inactivo/Separado',
      verdict: 'observado',
      rule: 'Regla 4',
    },
    {
      name: 'Patricia Loli Vega',
      code: 'U202209845',
      datetime: '28/06/2026 15:05',
      hours: 40,
      survey: true,
      academicStatus: 'Regular',
      verdict: 'aprobado',
      rule: 'Regla 1',
    }
  ],
  pieChart: null,
  barChart: null,
};

// ═══════════════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  loadStudent();
  initCharts();
  updateKPIs();
});

// ═══════════════════════════════════════════════════════════
// ROLE SWITCHER
// ═══════════════════════════════════════════════════════════
function switchRole(role) {
  state.currentRole = role;
  document.getElementById('view-student').style.display = role === 'student' ? 'flex' : 'none';
  document.getElementById('view-admin').style.display   = role === 'admin'   ? 'flex' : 'none';

  document.getElementById('btn-student').classList.toggle('active', role === 'student');
  document.getElementById('btn-admin').classList.toggle('active', role === 'admin');
}

// ═══════════════════════════════════════════════════════════
// STUDENT TAB NAVIGATION
// ═══════════════════════════════════════════════════════════
function showStudentTab(tab) {
  ['dashboard','tramite'].forEach(t => {
    document.getElementById('tab-' + t).classList.toggle('active', t === tab);
    document.getElementById('nav-' + t).classList.toggle('active', t === tab);
  });
}

// ═══════════════════════════════════════════════════════════
// ADMIN TAB NAVIGATION
// ═══════════════════════════════════════════════════════════
function showAdminTab(tab) {
  ['kpi','expedientes'].forEach(t => {
    document.getElementById('tab-' + t).classList.toggle('active', t === tab);
    document.getElementById('nav-' + t).classList.toggle('active', t === tab);
  });
  if (tab === 'expedientes') renderExpedientesTable();
}

// ═══════════════════════════════════════════════════════════
// LOAD STUDENT (called on dropdown change)
// ═══════════════════════════════════════════════════════════
function loadStudent() {
  const key = document.getElementById('studentSelect').value;
  const s = STUDENTS[key];
  state.currentStudent = s;

  // Reset survey state based on mock data
  state.surveySubmitted = s.surveyDone;
  state.surveyAnswers = { rg1: 0, rg2: 0, rg3: 0 };

  // Reset result panel
  const rp = document.getElementById('resultPanel');
  rp.style.display = 'none';
  rp.innerHTML = '';
  document.getElementById('requestBtn').disabled = false;

  updateDashboard(s);
  updateTramiteInfo(s);
  updateSurveyUI(s);
}

// ── Dashboard ──────────────────────────────────────────────
function updateDashboard(s) {
  document.getElementById('profileAvatar').textContent = s.avatar;
  document.getElementById('profileName').textContent   = s.name;
  document.getElementById('profileCode').textContent   = s.code;
  document.getElementById('profileCareer').textContent = s.career;

  // Status chip
  const chip = document.getElementById('profileStatusChip');
  const isRegular = s.status === 'Regular';
  chip.textContent = s.status;
  chip.className = 'status-chip ' + (isRegular ? 'status-regular' : 'status-inactive');

  // Hours
  document.getElementById('hoursCount').textContent = s.hours;
  document.getElementById('indHours').textContent   = s.hours;

  const pct = Math.min((s.hours / 60) * 100, 100);
  setTimeout(() => {
    document.getElementById('progressFill').style.width = pct + '%';
  }, 100);

  // Survey indicator
  document.getElementById('indSurvey').innerHTML =
    `Encuesta: <strong>${s.surveyDone || state.surveySubmitted ? 'Completada ✓' : 'Pendiente'}</strong>`;

  // Requirements
  updateRequirementIcons(s);
}

function updateRequirementIcons(s) {
  const surveyOk = s.surveyDone || state.surveySubmitted;
  const hoursOk  = s.hours >= 40;
  const statusOk = s.status === 'Regular';

  setReqIcon('reqHoursIcon',  hoursOk,  true);
  setReqIcon('reqSurveyIcon', surveyOk, true);
  setReqIcon('reqStatusIcon', statusOk, true);

  document.getElementById('reqHoursDetail').textContent =
    hoursOk ? `${s.hours} horas – ✓ Cumple requisito` : `${s.hours} horas – Faltan ${40 - s.hours}h`;
  document.getElementById('reqSurveyDetail').textContent =
    surveyOk ? 'Completada correctamente' : 'Pendiente de completar';
  document.getElementById('reqStatusDetail').textContent = s.status;
}

function setReqIcon(id, ok, neutral) {
  const el = document.getElementById(id);
  if (ok) {
    el.className = 'req-icon req-ok';
    el.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
  } else {
    el.className = 'req-icon req-fail';
    el.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
  }
}

// ── Tramite Info ───────────────────────────────────────────
function updateTramiteInfo(s) {
  document.getElementById('reqInfoName').textContent   = s.name;
  document.getElementById('reqInfoCode').textContent   = s.code;
  document.getElementById('reqInfoHours').textContent  = s.hours + ' horas';
  document.getElementById('reqInfoStatus').textContent = s.status;
  updateReqInfoSurvey(s.surveyDone || state.surveySubmitted);
}

function updateReqInfoSurvey(done) {
  const el = document.getElementById('reqInfoSurvey');
  el.textContent = done ? 'Completada ✓' : 'Pendiente';
  el.style.color = done ? 'var(--green)' : 'var(--amber)';
}

// ═══════════════════════════════════════════════════════════
// SURVEY LOGIC
// ═══════════════════════════════════════════════════════════
function updateSurveyUI(s) {
  const done = s.surveyDone;
  const sf   = document.getElementById('surveyForm');
  const sd   = document.getElementById('surveyDone');

  if (done) {
    sf.style.display = 'none';
    sd.style.display = 'flex';
  } else {
    sf.style.display = 'flex';
    sd.style.display = 'none';
    // Reset ratings visually
    ['rg1','rg2','rg3'].forEach(g => {
      state.surveyAnswers[g] = 0;
      document.querySelectorAll(`#${g} .rating-btn`).forEach(b => b.classList.remove('selected'));
    });
  }
}

function rate(groupId, value) {
  state.surveyAnswers[groupId] = value;
  document.querySelectorAll(`#${groupId} .rating-btn`).forEach((btn, i) => {
    btn.classList.toggle('selected', i + 1 <= value);
  });
  checkSurveyStatus();
}

function checkSurveyStatus() {
  const filled = Object.values(state.surveyAnswers).every(v => v > 0);
  const statusEl = document.getElementById('surveyStatus');
  if (filled) {
    statusEl.textContent = '';
  } else {
    const missing = 3 - Object.values(state.surveyAnswers).filter(v => v > 0).length;
    statusEl.textContent = `Faltan ${missing} pregunta(s) por responder`;
  }
}

function submitSurvey() {
  const allFilled = Object.values(state.surveyAnswers).every(v => v > 0);
  if (!allFilled) {
    document.getElementById('surveyStatus').textContent = 'Por favor responda todas las preguntas antes de enviar.';
    document.getElementById('surveyStatus').style.color = 'var(--red)';
    // Shake animation
    const sf = document.getElementById('surveyForm');
    sf.style.animation = 'none';
    setTimeout(() => { sf.style.animation = ''; }, 10);
    return;
  }

  const btn = document.getElementById('submitSurveyBtn');
  btn.disabled = true;
  btn.innerHTML = `<div style="width:14px;height:14px;border:2px solid rgba(255,255,255,.4);border-top-color:#fff;border-radius:50%;animation:spin .6s linear infinite"></div> Enviando...`;

  setTimeout(() => {
    state.surveySubmitted = true;
    document.getElementById('surveyForm').style.display = 'none';
    document.getElementById('surveyDone').style.display = 'flex';

    // Update req info in tramite tab
    updateReqInfoSurvey(true);
    updateRequirementIcons(state.currentStudent);

    // Update dashboard indicator
    document.getElementById('indSurvey').innerHTML = `Encuesta: <strong>Completada ✓</strong>`;
  }, 1200);
}

// ═══════════════════════════════════════════════════════════
// DMN ENGINE – Reglas de negocio
// ═══════════════════════════════════════════════════════════
function applyDMN(student, surveyDone) {
  const h = student.hours;
  const survey = surveyDone;
  const statusReg = student.status === 'Regular';

  if (h < 40) {
    return {
      verdict: 'rechazado',
      rule: 'Regla 2',
      title: 'Solicitud Rechazada',
      message: `No cumple con el mínimo de horas requerido. Actualmente cuenta con <strong>${h} horas</strong>. Le faltan <strong>${40 - h} horas</strong> para poder solicitar la constancia. Puede continuar participando en talleres para completar su saldo.`,
    };
  }

  if (h >= 40 && !survey) {
    return {
      verdict: 'retenido',
      rule: 'Regla 3',
      title: 'Flujo Retenido',
      message: `Cuenta con <strong>${h} horas</strong> acumuladas (cumple el requisito), sin embargo, <strong>la encuesta de satisfacción no ha sido completada</strong>. Debe completar la encuesta obligatoria en el Paso 01 para continuar con el trámite.`,
    };
  }

  if (h >= 40 && survey && !statusReg) {
    return {
      verdict: 'observado',
      rule: 'Regla 4',
      title: 'Expediente en Observación',
      message: `Su expediente cumple con las horas (<strong>${h}h</strong>) y la encuesta, pero su estado académico actual es <strong>"${student.status}"</strong>. El caso ha sido derivado automáticamente al Panel del Coordinador para revisión manual. Recibirá una notificación cuando se resuelva.`,
    };
  }

  if (h >= 40 && survey && statusReg) {
    return {
      verdict: 'aprobado',
      rule: 'Regla 1',
      title: 'Constancia Aprobada',
      message: `Felicitaciones, <strong>${student.name}</strong>. Su solicitud ha sido <strong>APROBADA</strong> de forma automática. Cuenta con <strong>${h} horas extracurriculares</strong>, encuesta completada y estado académico Regular. Su constancia digital ha sido generada y firmada digitalmente.`,
    };
  }
}

// ═══════════════════════════════════════════════════════════
// REQUEST CERTIFICATE FLOW
// ═══════════════════════════════════════════════════════════
function requestCertificate() {
  const s = state.currentStudent;
  const surveyOk = s.surveyDone || state.surveySubmitted;

  if (!surveyOk) {
    // Show corrective warning modal for pending survey (TS-03)
    document.getElementById('surveyWarningModal').style.display = 'flex';
    return;
  }

  document.getElementById('requestBtn').disabled = true;

  // Show processing modal
  const modal = document.getElementById('processingModal');
  modal.style.display = 'flex';

  const steps = [
    { id: 'ms1d', label: 'Verificando expediente en el sistema...', delay: 0 },
    { id: 'ms2d', label: 'Aplicando reglas DMN al expediente...', delay: 1100 },
    { id: 'ms3d', label: 'Generando dictamen y registro...', delay: 2100 },
  ];

  steps.forEach((step, i) => {
    setTimeout(() => {
      document.getElementById('modalStep').textContent = step.label;
      // Mark previous done
      if (i > 0) {
        const prev = document.getElementById(steps[i-1].id);
        prev.classList.remove('active');
        prev.classList.add('done');
      }
      document.getElementById(step.id).classList.add('active');
    }, step.delay);
  });

  // Complete
  setTimeout(() => {
    const last = document.getElementById('ms3d');
    last.classList.remove('active');
    last.classList.add('done');
    document.getElementById('modalStep').textContent = 'Dictamen listo.';

    setTimeout(() => {
      modal.style.display = 'none';
      showResult();
    }, 500);
  }, 3100);
}

function closeSurveyWarningAndRedirect() {
  document.getElementById('surveyWarningModal').style.display = 'none';
  const surveyCard = document.getElementById('surveyCard');
  if (surveyCard) {
    surveyCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    surveyCard.classList.add('survey-highlight');
    setTimeout(() => {
      surveyCard.classList.remove('survey-highlight');
    }, 2500);
  }
}

function showResult() {
  const s = state.currentStudent;
  const surveyOk = s.surveyDone || state.surveySubmitted;
  const result = applyDMN(s, surveyOk);

  // Record in expedientes
  addExpediente(s, surveyOk, result);

  const panel = document.getElementById('resultPanel');
  panel.style.display = 'block';

  const configs = {
    aprobado:  { panelClass: 'result-approved',  iconClass: 'ri-green', titleClass: 'result-title-green', icon: iconCheck() },
    rechazado: { panelClass: 'result-rejected',  iconClass: 'ri-red',   titleClass: 'result-title-red',   icon: iconX()     },
    retenido:  { panelClass: 'result-retained',  iconClass: 'ri-amber', titleClass: 'result-title-amber', icon: iconWarn()  },
    observado: { panelClass: 'result-observed',  iconClass: 'ri-blue',  titleClass: 'result-title-blue',  icon: iconInfo()  },
  };

  const cfg = configs[result.verdict];
  panel.className = 'result-panel ' + cfg.panelClass;

  const downloadBtn = result.verdict === 'aprobado'
    ? `<button class="download-btn" id="downloadPdfBtn" onclick="openPdfModal()">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        Ver y Descargar Constancia PDF
      </button>`
    : '';

  panel.innerHTML = `
    <div class="result-header">
      <div class="result-icon ${cfg.iconClass}">${cfg.icon}</div>
      <div>
        <div class="result-title ${cfg.titleClass}">${result.title}</div>
        <div class="result-sub">${result.rule} aplicada · ${now()}</div>
      </div>
    </div>
    <div class="result-body">${result.message}</div>
    ${downloadBtn}
  `;

  // Update KPIs
  updateKPIs();
  panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ═══════════════════════════════════════════════════════════
// EXPEDIENTES TABLE
// ═══════════════════════════════════════════════════════════
function addExpediente(s, surveyOk, result) {
  state.expedientes.push({
    name: s.name,
    code: s.code,
    datetime: now(),
    hours: s.hours,
    survey: surveyOk,
    academicStatus: s.status,
    verdict: result.verdict,
    rule: result.rule,
  });
}

function renderExpedientesTable(filter) {
  filter = filter || document.getElementById('filterStatus').value;
  const tbody = document.getElementById('expedientesBody');
  const records = state.expedientes.filter(e => filter === 'all' || e.verdict === filter);

  if (records.length === 0) {
    tbody.innerHTML = `
      <tr class="empty-row">
        <td colspan="8">
          <div class="empty-state">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            <p>${state.expedientes.length === 0
              ? 'No hay expedientes aún. Use el portal del Estudiante para generar solicitudes.'
              : 'No se encontraron expedientes con el filtro seleccionado.'}</p>
          </div>
        </td>
      </tr>`;
    return;
  }

  const verdictBadge = {
    aprobado:  '<span class="badge badge-approved">✓ Aprobado</span>',
    rechazado: '<span class="badge badge-rejected">✗ Rechazado</span>',
    observado: '<span class="badge badge-observed">⚑ Observado</span>',
    retenido:  '<span class="badge badge-retained">⏸ Retenido</span>',
  };
  const statusBadge = s => s === 'Regular'
    ? '<span class="badge badge-regular">Regular</span>'
    : '<span class="badge badge-inactive">Inactivo</span>';

  tbody.innerHTML = records.slice().reverse().map(e => `
    <tr>
      <td><strong>${e.name}</strong></td>
      <td style="font-family:monospace;font-size:12px;color:var(--text3)">${e.code}</td>
      <td style="color:var(--text3)">${e.datetime}</td>
      <td><strong>${e.hours}h</strong></td>
      <td style="color:${e.survey ? 'var(--green)' : 'var(--amber)'}">${e.survey ? '✓ Sí' : '✗ No'}</td>
      <td>${statusBadge(e.academicStatus)}</td>
      <td style="color:var(--text3);font-size:12px">${e.rule}</td>
      <td>${verdictBadge[e.verdict] || e.verdict}</td>
    </tr>
  `).join('');
}

function filterTable() {
  renderExpedientesTable(document.getElementById('filterStatus').value);
}

// ═══════════════════════════════════════════════════════════
// KPI UPDATE
// ═══════════════════════════════════════════════════════════
function updateKPIs() {
  const emitidas   = 118 + state.expedientes.filter(e => e.verdict === 'aprobado').length;
  const observadas = 11 + state.expedientes.filter(e => e.verdict === 'observado').length;
  const rechazadas = 7 + state.expedientes.filter(e => e.verdict === 'rechazado').length;
  const completados = 152 + state.expedientes.filter(e => e.hours >= 40).length;
  const matriculados = 200;

  animateCount('kpiEmitidas',   emitidas);
  animateCount('kpiObservado',  observadas);
  animateCount('kpiRechazadas', rechazadas);
  animateCount('kpiCompletados', completados);
  animateCount('kpiMatriculados', matriculados);

  updateCharts();
}

function animateCount(id, target) {
  const el = document.getElementById(id);
  const start = parseInt(el.textContent) || 0;
  const diff = target - start;
  const steps = 20;
  let s = 0;
  const timer = setInterval(() => {
    s++;
    el.textContent = Math.round(start + (diff * s / steps));
    if (s >= steps) clearInterval(timer);
  }, 30);
}

// ═══════════════════════════════════════════════════════════
// CHARTS
// ═══════════════════════════════════════════════════════════
function initCharts() {
  // Pie chart
  const pieCtx = document.getElementById('pieChart').getContext('2d');
  state.pieChart = new Chart(pieCtx, {
    type: 'doughnut',
    data: {
      labels: ['Aprobadas', 'Rechazadas', 'Observadas', 'Retenidas'],
      datasets: [{
        data: [0, 0, 0, 0],
        backgroundColor: ['#16a34a', '#dc2626', '#2563eb', '#d97706'],
        borderColor: '#1c0e0c',
        borderWidth: 3,
        hoverOffset: 6,
      }]
    },
    options: {
      responsive: true,
      cutout: '68%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#c2a8a3', font: { size: 11, family: 'Inter' }, padding: 12, boxWidth: 10 },
        },
        tooltip: { titleColor: '#f5eeec', bodyColor: '#c2a8a3' },
      },
    }
  });

// Helper mapping functions for Workshops
function getStudentWorkshop(name) {
  if (name.includes('García') || name.includes('Ana')) return 'Natación';
  if (name.includes('Torres') || name.includes('Bruno') || name.includes('Delgado') || name.includes('Marcos')) return 'Fútbol';
  if (name.includes('Quispe') || name.includes('Carla') || name.includes('Benítez') || name.includes('Sofía')) return 'Vóley';
  if (name.includes('Mamani') || name.includes('Diego') || name.includes('Chavez') || name.includes('Javier')) return 'Básquet';
  if (name.includes('Rojas') || name.includes('Elena') || name.includes('Loli') || name.includes('Patricia')) return 'Ajedrez';
  return 'Natación'; // Default fallback
}

function getWorkshopStats() {
  const stats = {
    'Fútbol': { matriculados: 60, completaron: 45, constancia: 35 },
    'Básquet': { matriculados: 40, completaron: 31, constancia: 25 },
    'Vóley': { matriculados: 45, completaron: 36, constancia: 28 },
    'Ajedrez': { matriculados: 30, completaron: 22, constancia: 16 },
    'Natación': { matriculados: 25, completaron: 16, constancia: 10 },
  };

  state.expedientes.forEach(e => {
    const initialNames = ['Elena Rojas Paz', 'Marcos Delgado Ruiz', 'Sofía Benítez Luna', 'Javier Chavez Ortiz', 'Patricia Loli Vega'];
    if (initialNames.includes(e.name)) {
      return; // Skip initial mock records as they are already accounted for in the baseline
    }
    const ws = getStudentWorkshop(e.name);
    if (stats[ws]) {
      if (e.hours >= 40) {
        stats[ws].completaron += 1;
      }
      if (e.verdict === 'aprobado') {
        stats[ws].constancia += 1;
      }
    }
  });

  return stats;
}

  // Bar chart
  const barCtx = document.getElementById('barChart').getContext('2d');
  state.barChart = new Chart(barCtx, {
    type: 'bar',
    data: {
      labels: ['Fútbol', 'Básquet', 'Vóley', 'Ajedrez', 'Natación'],
      datasets: [
        {
          label: 'Matriculados',
          data: [60, 40, 45, 30, 25],
          backgroundColor: 'rgba(37, 99, 235, 0.45)', // Blue
          borderColor: '#2563eb',
          borderWidth: 1.5,
          borderRadius: 4,
        },
        {
          label: 'Completaron Talleres',
          data: [45, 31, 36, 22, 16],
          backgroundColor: 'rgba(109, 40, 217, 0.45)', // Purple
          borderColor: '#6d28d9',
          borderWidth: 1.5,
          borderRadius: 4,
        },
        {
          label: 'Obtuvieron Constancia',
          data: [35, 25, 28, 16, 10],
          backgroundColor: 'rgba(113, 22, 16, 0.45)', // Guinda
          borderColor: '#711610',
          borderWidth: 1.5,
          borderRadius: 4,
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { labels: { color: '#c2a8a3', font: { size: 11, family: 'Inter' } } },
        tooltip: {
          callbacks: {
            label: ctx => {
              const datasetLabel = ctx.dataset.label;
              const val = ctx.parsed.y;
              const workshops = ['Fútbol', 'Básquet', 'Vóley', 'Ajedrez', 'Natación'];
              const currentWS = workshops[ctx.dataIndex];
              const stats = getWorkshopStats();
              const matriculados = stats[currentWS].matriculados;
              const pct = ((val / matriculados) * 100).toFixed(1);
              return ` ${datasetLabel}: ${val} alumnos (${pct}%)`;
            }
          },
          titleColor: '#f5eeec', bodyColor: '#c2a8a3',
        }
      },
      scales: {
        x: { ticks: { color: '#8a6560', font: { size: 11 } }, grid: { color: 'rgba(255,255,255,.03)' } },
        y: {
          ticks: {
            color: '#8a6560', font: { size: 11 }
          },
          grid: { color: 'rgba(255,255,255,.03)' },
          suggestedMax: 70,
        }
      }
    }
  });
}

function updateCharts() {
  const e = state.expedientes;
  const counts = [
    118 + e.filter(x => x.verdict === 'aprobado').length,
    7 + e.filter(x => x.verdict === 'rechazado').length,
    11 + e.filter(x => x.verdict === 'observado').length,
    4 + e.filter(x => x.verdict === 'retenido').length,
  ];
  state.pieChart.data.datasets[0].data = counts;
  state.pieChart.update();

  // Update bar chart data dynamically
  const stats = getWorkshopStats();
  const workshops = ['Fútbol', 'Básquet', 'Vóley', 'Ajedrez', 'Natación'];
  
  workshops.forEach((ws, index) => {
    state.barChart.data.datasets[0].data[index] = stats[ws].matriculados;
    state.barChart.data.datasets[1].data[index] = stats[ws].completaron;
    state.barChart.data.datasets[2].data[index] = stats[ws].constancia;
  });
  
  state.barChart.update();
}

// ═══════════════════════════════════════════════════════════
// PDF PREVIEW
// ═══════════════════════════════════════════════════════════
function openPdfModal() {
  const s = state.currentStudent;
  const folio = 'UCE-' + Date.now().toString().slice(-6) + '-' + s.id;

  document.getElementById('pdfContent').innerHTML = generatePdfHTML(s, folio);
  document.getElementById('pdfModal').style.display = 'flex';
}

function closePdfModal(e) {
  if (!e || e.target === document.getElementById('pdfModal')) {
    document.getElementById('pdfModal').style.display = 'none';
  }
}

function generatePdfHTML(s, folio) {
  const qr = generateQRPattern();
  return `
    <div class="pdf-doc">
      <div class="pdf-header">
        <div class="pdf-logo-wrap">
          <div class="pdf-logo-icon">U</div>
          <div>
            <div class="pdf-inst-name">UCEDID</div>
            <div class="pdf-inst-sub">Unidad de Créditos Extracurriculares y Desarrollo Integral Docente</div>
          </div>
        </div>
        <div class="pdf-folio">
          <div class="pdf-folio-label">N° Folio</div>
          <div class="pdf-folio-value">${folio}</div>
        </div>
      </div>

      <div class="pdf-title-block">
        <div class="pdf-cert-title">Constancia de Crédito Académico Extracurricular</div>
        <div class="pdf-cert-sub">Documento digital con validez oficial · Firmado digitalmente</div>
      </div>

      <div class="pdf-body">
        La <span class="pdf-highlight">Unidad de Créditos Extracurriculares y Desarrollo Integral Docente (UCEDID)</span>
        de la institución, certifica que el/la estudiante
        <span class="pdf-highlight">${s.name}</span>,
        identificado(a) con código académico
        <span class="pdf-highlight">${s.code}</span>,
        perteneciente a la carrera de
        <span class="pdf-highlight">${s.career}</span>,
        ha cumplido satisfactoriamente con los requisitos establecidos para la obtención del crédito académico extracurricular,
        acumulando un total de
        <span class="pdf-highlight">${s.hours} horas</span>
        en actividades de formación complementaria durante el ciclo académico
        <span class="pdf-highlight">${s.cycle}</span>.
        La presente constancia es emitida automáticamente por el sistema de gestión académica, conforme a lo estipulado
        en el Reglamento de Créditos Extracurriculares vigente.
      </div>

      <div class="pdf-details-box">
        <div class="pdf-detail-row">
          <span class="pdf-dl">Nombre completo</span>
          <span class="pdf-dv">${s.name}</span>
        </div>
        <div class="pdf-detail-row">
          <span class="pdf-dl">Código de alumno</span>
          <span class="pdf-dv">${s.code}</span>
        </div>
        <div class="pdf-detail-row">
          <span class="pdf-dl">Carrera profesional</span>
          <span class="pdf-dv">${s.career}</span>
        </div>
        <div class="pdf-detail-row">
          <span class="pdf-dl">Horas extracurriculares acumuladas</span>
          <span class="pdf-dv">${s.hours} horas</span>
        </div>
        <div class="pdf-detail-row">
          <span class="pdf-dl">Ciclo académico</span>
          <span class="pdf-dv">${s.cycle}</span>
        </div>
        <div class="pdf-detail-row">
          <span class="pdf-dl">Estado académico</span>
          <span class="pdf-dv">${s.status}</span>
        </div>
        <div class="pdf-detail-row">
          <span class="pdf-dl">Fecha de emisión</span>
          <span class="pdf-dv">${now()}</span>
        </div>
        <div class="pdf-detail-row">
          <span class="pdf-dl">Dictamen del sistema</span>
          <span class="pdf-dv" style="color:#059669;font-weight:800">APROBADO</span>
        </div>
      </div>

      <div class="pdf-seal-section">
        <div class="pdf-signature-block">
          <div class="pdf-sig-line"></div>
          <div class="pdf-sig-name">Coordinadora UCEDID</div>
          <div class="pdf-sig-title">Unidad de Créditos Extracurriculares</div>
        </div>

        <div class="pdf-seal">
          <div class="pdf-seal-inner">
            <div class="pdf-seal-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#711610" stroke-width="2.5"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            </div>
            <div class="pdf-seal-text">FIRMADO<br>DIGITALMENTE<br>UCEDID</div>
          </div>
        </div>

        <div class="pdf-qr-block">
          ${qr}
          <div class="pdf-qr-label">Verificar en<br>portal.ucedid.edu.pe</div>
        </div>
      </div>

      <div class="pdf-footer">
        <div class="pdf-footer-text">
          Este documento ha sido generado y firmado digitalmente por el Sistema de Gestión de Créditos Extracurriculares de UCEDID.<br>
          Folio: ${folio} · Hash: ${randomHash()} · Sistema DMN v2.1
        </div>
        <div>
          <span class="pdf-digital-badge">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 11l3 3L22 4"/></svg>
            Documento con Firma Digital Válida
          </span>
        </div>
      </div>
    </div>
  `;
}

function generateQRPattern() {
  // Simulated QR code visual (decorative)
  const cells = [];
  const pattern = [
    1,1,1,1,1,1,1,
    1,0,0,0,0,0,1,
    1,0,1,0,1,0,1,
    1,0,0,1,0,0,1,
    1,0,1,0,1,0,1,
    1,0,0,0,0,0,1,
    1,1,1,1,1,1,1,
  ];
  const extra = Array.from({length: 49}, () => Math.random() > .5 ? 1 : 0);
  const combined = pattern.map((v,i) => v);

  combined.forEach((v, i) => {
    cells.push(`<div class="qr-cell${v ? '' : ' off'}"></div>`);
  });

  return `
    <div class="pdf-qr-box">
      <div class="pdf-qr-pattern">${cells.join('')}</div>
    </div>`;
}

// ═══════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════
function now() {
  return new Date().toLocaleString('es-PE', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function randomHash() {
  return [...Array(32)].map(() => Math.floor(Math.random()*16).toString(16)).join('').toUpperCase();
}

function iconCheck() {
  return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
}
function iconX() {
  return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
}
function iconWarn() {
  return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
}
function iconInfo() {
  return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
}
