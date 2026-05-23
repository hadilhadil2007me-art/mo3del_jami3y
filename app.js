// ===========================
//  STATE
// ===========================
const semAvg = { '1': null, '2': null };
let rowCounter = 0;

// ===========================
//  INIT — add 5 default rows
// ===========================
document.addEventListener('DOMContentLoaded', () => {
  const defaultSubjects = [
    { name: 'الرياضيات',        coef: 3 },
    { name: 'الفيزياء',         coef: 2 },
    { name: 'الكيمياء',         coef: 2 },
    { name: 'الإعلام الآلي',    coef: 2 },
    { name: 'اللغة الإنجليزية', coef: 1 },
  ];

  ['table-1', 'table-2'].forEach(tableId => {
    defaultSubjects.forEach(sub => addRow(tableId, sub.name, sub.coef));
  });
});

// ===========================
//  SWITCH SEMESTER TAB
// ===========================
function switchSemester(sem) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.semester-panel').forEach(p => p.classList.remove('active'));

  document.querySelector(`.tab[data-sem="${sem}"]`).classList.add('active');
  document.getElementById(`panel-${sem}`).classList.add('active');

  if (sem === 'annual') {
    if (semAvg['1'] !== null) document.getElementById('sem1-manual').value = semAvg['1'];
    if (semAvg['2'] !== null) document.getElementById('sem2-manual').value = semAvg['2'];
  }
}

// ===========================
//  ADD ROW
// ===========================
function addRow(tableId, subjectName = '', coef = 2) {
  const tbody = document.querySelector(`#${tableId} tbody`);
  const id = ++rowCounter;
  const sem = tableId.split('-')[1];

  const tr = document.createElement('tr');
  tr.id = `row-${id}`;
  tr.dataset.rowId = id;
  tr.innerHTML = buildRowHTML(id, subjectName, coef);
  tbody.appendChild(tr);

  // Append breakdown row (hidden by default)
  const trBreak = document.createElement('tr');
  trBreak.id = `breakdown-${id}`;
  trBreak.className = 'breakdown-row';
  trBreak.style.display = 'none';
  trBreak.innerHTML = buildBreakdownHTML(id);
  tbody.appendChild(trBreak);

  // Animate new row
  tr.style.opacity = '0';
  tr.style.transform = 'translateX(20px)';
  requestAnimationFrame(() => {
    tr.style.transition = 'opacity 0.3s, transform 0.3s';
    tr.style.opacity = '1';
    tr.style.transform = 'translateX(0)';
  });
}

function buildRowHTML(id, name, coef) {
  return `
    <td><input type="text" placeholder="اسم المادة" value="${name}" id="name-${id}" /></td>
    <td>
      <div class="grade-display-wrapper">
        <input type="number" min="0" max="20" step="0.25" placeholder="0.00" id="grade-${id}" oninput="syncGradeFromManual(${id})" />
        <span class="grade-lock-icon" id="lock-icon-${id}" title="محسوب من التفاصيل" style="display:none">🔒</span>
      </div>
    </td>
    <td><input type="number" min="1" max="10" step="1" value="${coef}" id="coef-${id}" /></td>
    <td>
      <div class="row-actions-wrap">
        <button class="btn-expand" onclick="toggleBreakdown(${id})" id="expand-btn-${id}" title="تفاصيل الاختبار/TD/TP">📋</button>
        <button class="btn-delete" onclick="deleteRow(${id})" title="حذف">🗑️</button>
      </div>
    </td>
  `;
}

function buildBreakdownHTML(id) {
  return `
    <td colspan="4" class="breakdown-cell">
      <div class="breakdown-container">
        <div class="breakdown-title">📝 تفصيل نقطة المادة</div>
        <div class="breakdown-grid">

          <div class="breakdown-item">
            <div class="breakdown-header">
              <label>🎓 الاختبار (Examen)</label>
              <div class="pct-control">
                <input type="number" class="pct-input" id="pct-exam-${id}" min="0" max="100" value="60" oninput="balanceWeights(${id},'exam')" />
                <span>%</span>
              </div>
            </div>
            <input type="number" class="breakdown-grade" min="0" max="20" step="0.25" placeholder="—" id="g-exam-${id}" oninput="computeBreakdown(${id})" />
          </div>

          <div class="breakdown-item">
            <div class="breakdown-header">
              <label>📖 أعمال موجهة (TD)</label>
              <div class="pct-control">
                <input type="number" class="pct-input" id="pct-td-${id}" min="0" max="100" value="40" oninput="balanceWeights(${id},'td')" />
                <span>%</span>
              </div>
            </div>
            <input type="number" class="breakdown-grade" min="0" max="20" step="0.25" placeholder="—" id="g-td-${id}" oninput="computeBreakdown(${id})" />
          </div>

          <div class="breakdown-item">
            <div class="breakdown-header">
              <label>🔬 أعمال تطبيقية (TP)</label>
              <div class="pct-control">
                <input type="number" class="pct-input" id="pct-tp-${id}" min="0" max="100" value="0" oninput="balanceWeights(${id},'tp')" />
                <span>%</span>
              </div>
            </div>
            <input type="number" class="breakdown-grade" min="0" max="20" step="0.25" placeholder="—" id="g-tp-${id}" oninput="computeBreakdown(${id})" />
          </div>

        </div>

        <div class="breakdown-presets">
          <span class="preset-label">نماذج جاهزة:</span>
          <button class="preset-btn" onclick="applyPreset(${id}, 60, 40, 0)">60/40</button>
          <button class="preset-btn" onclick="applyPreset(${id}, 50, 30, 20)">50/30/20</button>
          <button class="preset-btn" onclick="applyPreset(${id}, 70, 30, 0)">70/30</button>
          <button class="preset-btn" onclick="applyPreset(${id}, 100, 0, 0)">100% Exam</button>
        </div>

        <div class="breakdown-result" id="bd-result-${id}" style="display:none">
          <span class="bd-label">النقطة المحسوبة:</span>
          <span class="bd-value" id="bd-value-${id}">—</span>
          <span class="bd-mention" id="bd-mention-${id}"></span>
        </div>

        <div class="breakdown-warning" id="bd-warn-${id}" style="display:none">
          ⚠️ مجموع النسب يجب أن يساوي 100%
        </div>
      </div>
    </td>
  `;
}

// ===========================
//  TOGGLE BREAKDOWN
// ===========================
function toggleBreakdown(id) {
  const row = document.getElementById(`breakdown-${id}`);
  const btn = document.getElementById(`expand-btn-${id}`);
  const isVisible = row.style.display !== 'none';

  if (isVisible) {
    row.style.opacity = '0';
    row.style.transform = 'translateY(-8px)';
    setTimeout(() => { row.style.display = 'none'; }, 200);
    btn.classList.remove('active');
    btn.title = 'تفاصيل الاختبار/TD/TP';
  } else {
    row.style.display = 'table-row';
    row.style.opacity = '0';
    row.style.transform = 'translateY(-8px)';
    row.style.transition = 'opacity 0.25s, transform 0.25s';
    requestAnimationFrame(() => {
      row.style.opacity = '1';
      row.style.transform = 'translateY(0)';
    });
    btn.classList.add('active');
    btn.title = 'إخفاء التفاصيل';
  }
}

// ===========================
//  PRESETS
// ===========================
function applyPreset(id, exam, td, tp) {
  document.getElementById(`pct-exam-${id}`).value = exam;
  document.getElementById(`pct-td-${id}`).value   = td;
  document.getElementById(`pct-tp-${id}`).value   = tp;
  computeBreakdown(id);
}

// ===========================
//  BALANCE WEIGHTS (keep sum = 100 loosely)
// ===========================
function balanceWeights(id, changed) {
  computeBreakdown(id);
}

// ===========================
//  COMPUTE BREAKDOWN → fill main grade
// ===========================
function computeBreakdown(id) {
  const pExam = parseFloat(document.getElementById(`pct-exam-${id}`).value) || 0;
  const pTd   = parseFloat(document.getElementById(`pct-td-${id}`).value)   || 0;
  const pTp   = parseFloat(document.getElementById(`pct-tp-${id}`).value)   || 0;
  const total = pExam + pTd + pTp;

  const warnEl  = document.getElementById(`bd-warn-${id}`);
  const resEl   = document.getElementById(`bd-result-${id}`);
  const valEl   = document.getElementById(`bd-value-${id}`);
  const mentEl  = document.getElementById(`bd-mention-${id}`);
  const lockEl  = document.getElementById(`lock-icon-${id}`);

  if (Math.abs(total - 100) > 0.5 && total > 0) {
    warnEl.style.display = 'block';
    resEl.style.display = 'none';
    return;
  }
  warnEl.style.display = 'none';

  const gExam = parseFloat(document.getElementById(`g-exam-${id}`).value);
  const gTd   = parseFloat(document.getElementById(`g-td-${id}`).value);
  const gTp   = parseFloat(document.getElementById(`g-tp-${id}`).value);

  let weightedSum = 0;
  let weightUsed  = 0;

  if (!isNaN(gExam) && pExam > 0) { weightedSum += gExam * pExam; weightUsed += pExam; }
  if (!isNaN(gTd)   && pTd   > 0) { weightedSum += gTd   * pTd;   weightUsed += pTd;   }
  if (!isNaN(gTp)   && pTp   > 0) { weightedSum += gTp   * pTp;   weightUsed += pTp;   }

  if (weightUsed === 0) {
    resEl.style.display = 'none';
    lockEl.style.display = 'none';
    return;
  }

  const computed = weightedSum / 100;
  const clamped  = Math.min(20, Math.max(0, computed));
  const { label, cls } = getMention(clamped);

  resEl.style.display  = 'flex';
  valEl.textContent    = clamped.toFixed(2);
  mentEl.textContent   = label;
  mentEl.className     = `bd-mention mention-${cls}`;

  // Push into main grade input
  const mainGrade = document.getElementById(`grade-${id}`);
  mainGrade.value = clamped.toFixed(2);
  mainGrade.readOnly = true;
  mainGrade.style.opacity = '0.7';
  lockEl.style.display = 'inline';
}

// ===========================
//  SYNC: if user types in main grade directly, clear lock
// ===========================
function syncGradeFromManual(id) {
  const lockEl    = document.getElementById(`lock-icon-${id}`);
  const mainGrade = document.getElementById(`grade-${id}`);
  mainGrade.readOnly = false;
  mainGrade.style.opacity = '1';
  lockEl.style.display = 'none';
  // Clear breakdown grades so no conflict
  ['exam','td','tp'].forEach(t => {
    const el = document.getElementById(`g-${t}-${id}`);
    if (el) el.value = '';
  });
  const resEl = document.getElementById(`bd-result-${id}`);
  if (resEl) resEl.style.display = 'none';
}

// ===========================
//  DELETE ROW
// ===========================
function deleteRow(id) {
  const tr      = document.getElementById(`row-${id}`);
  const trBreak = document.getElementById(`breakdown-${id}`);
  [tr, trBreak].forEach(el => {
    if (!el) return;
    el.style.transition = 'opacity 0.2s, transform 0.2s';
    el.style.opacity = '0';
    el.style.transform = 'translateX(-20px)';
    setTimeout(() => el.remove(), 220);
  });
}

// ===========================
//  CALCULATE SEMESTER
// ===========================
function calculate(sem) {
  const tableId = `table-${sem}`;
  const rows    = document.querySelectorAll(`#${tableId} tbody tr:not(.breakdown-row)`);

  let totalPoints = 0;
  let totalCoef   = 0;
  let errors      = [];
  let failCount   = 0;

  rows.forEach((row, i) => {
    const id         = row.dataset.rowId;
    const gradeInput = document.getElementById(`grade-${id}`);
    const coefInput  = document.getElementById(`coef-${id}`);

    const grade = parseFloat(gradeInput.value);
    const coef  = parseFloat(coefInput.value);

    gradeInput.style.border = '';
    coefInput.style.border  = '';

    if (isNaN(grade) || grade < 0 || grade > 20) {
      gradeInput.style.border = '1px solid #fc8181';
      errors.push(`صف ${i + 1}: النقطة يجب أن تكون بين 0 و 20`);
      return;
    }
    if (isNaN(coef) || coef < 1) {
      coefInput.style.border = '1px solid #fc8181';
      errors.push(`صف ${i + 1}: المعامل غير صحيح`);
      return;
    }

    if (grade < 10) failCount++;
    totalPoints += grade * coef;
    totalCoef   += coef;
  });

  if (errors.length) {
    alert('⚠️ يرجى تصحيح الأخطاء:\n' + errors.join('\n'));
    return;
  }
  if (totalCoef === 0) {
    alert('⚠️ لا توجد مواد صحيحة لحساب المعدل.');
    return;
  }

  const avg       = totalPoints / totalCoef;
  semAvg[sem]     = avg.toFixed(2);

  showResult(sem, avg, totalCoef, failCount);
}

// ===========================
//  SHOW RESULT
// ===========================
function showResult(sem, avg, totalCoef, failCount) {
  const card   = document.getElementById(`result-${sem}`);
  const valEl  = document.getElementById(`avg-${sem}`);
  const mentEl = document.getElementById(`mention-${sem}`);
  const credEl = document.getElementById(`credits-${sem}`);
  const failEl = document.getElementById(`fail-count-${sem}`);

  const { label, cls } = getMention(avg);

  card.style.display = 'block';
  animateNumber(valEl, 0, avg, 800);

  mentEl.textContent = label;
  mentEl.className   = `result-mention mention-${cls}`;

  if (credEl) credEl.textContent = `مجموع المعاملات: ${totalCoef}`;
  if (failEl) {
    if (failCount > 0) {
      failEl.textContent = `⚠️ مواد بنقطة أقل من 10: ${failCount}`;
      failEl.style.display = 'block';
    } else {
      failEl.textContent = '✅ جميع المواد ناجحة';
      failEl.style.display = 'block';
    }
  }

  card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ===========================
//  CALCULATE ANNUAL
// ===========================
function calculateAnnual() {
  const s1 = parseFloat(document.getElementById('sem1-manual').value);
  const s2 = parseFloat(document.getElementById('sem2-manual').value);

  if (isNaN(s1) || s1 < 0 || s1 > 20) {
    alert('⚠️ معدل الفصل الأول غير صحيح (0 – 20)');
    return;
  }
  if (isNaN(s2) || s2 < 0 || s2 > 20) {
    alert('⚠️ معدل الفصل الثاني غير صحيح (0 – 20)');
    return;
  }

  const annual = (s1 + s2) / 2;
  const { label, cls } = getMention(annual);
  const passed = annual >= 10;

  const card    = document.getElementById('result-annual');
  const valEl   = document.getElementById('avg-annual');
  const mentEl  = document.getElementById('mention-annual');
  const badgeEl = document.getElementById('pass-badge');

  card.style.display = 'block';
  animateNumber(valEl, 0, annual, 900);

  mentEl.textContent = label;
  mentEl.className   = `result-mention mention-${cls}`;

  badgeEl.textContent = passed ? '✅ ناجح' : '❌ راسب';
  badgeEl.className   = `success-badge ${passed ? 'badge-pass' : 'badge-fail'}`;

  card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ===========================
//  HELPERS
// ===========================
function getMention(avg) {
  if (avg >= 18) return { label: 'ممتاز 🌟',   cls: 'excellent' };
  if (avg >= 16) return { label: 'جيد جداً 🎯', cls: 'very-good' };
  if (avg >= 14) return { label: 'جيد 👍',       cls: 'good'     };
  if (avg >= 10) return { label: 'مقبول ✔️',     cls: 'pass'     };
  return              { label: 'راسب ❌',         cls: 'fail'     };
}

function animateNumber(el, from, to, duration) {
  const start  = performance.now();
  const update = (now) => {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    const current  = from + (to - from) * eased;
    el.textContent = current.toFixed(2);
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = to.toFixed(2);
  };
  requestAnimationFrame(update);
}
