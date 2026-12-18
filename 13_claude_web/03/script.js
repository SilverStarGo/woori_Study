const $ = (id) => document.getElementById(id);

const MAX_MONTHS = 600;
const MAX_AMOUNT = 1e12;
const MAX_RATE = 100;
const STORAGE_KEY = 'finance.inputs';
const FIELDS = [
  'loanAmount', 'loanRate', 'loanMonths', 'loanGrace', 'loanMethod',
  'savingType', 'savingAmount', 'savingRate', 'savingMonths', 'savingInterest', 'savingTax',
];

const won = (value) => `${Math.round(value).toLocaleString('ko-KR')}원`;

// ---------- 저장 (저장소를 못 쓰는 환경에서도 계산은 동작) ----------
function store(key, value) {
  try { localStorage.setItem(key, value); } catch (e) { /* 저장 생략 */ }
}

function load(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}

let currentTab = 'loan';

function saveInputs() {
  const values = { tab: currentTab };
  FIELDS.forEach((id) => { values[id] = $(id).value; });
  store(STORAGE_KEY, JSON.stringify(values));
}

function restoreInputs() {
  let values = {};
  try { values = JSON.parse(load(STORAGE_KEY)) || {}; } catch (e) { /* 손상된 값은 무시 */ }
  FIELDS.forEach((id) => {
    if (typeof values[id] === 'string') $(id).value = values[id];
  });
  return values.tab === 'saving' ? 'saving' : 'loan';
}

// ---------- 테마 ----------
function updateThemeButton() {
  const dark = document.documentElement.dataset.theme === 'dark';
  $('themeToggle').textContent = dark ? '☀️ 밝게' : '🌙 어둡게';
}

$('themeToggle').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  store('finance.theme', next);
  updateThemeButton();
});

// ---------- 탭 ----------
function showTab(name) {
  currentTab = name;
  document.querySelectorAll('[data-tab]').forEach((button) => {
    const active = button.dataset.tab === name;
    button.setAttribute('aria-selected', active);
    $(button.dataset.tab).hidden = !active;
  });
}

document.querySelectorAll('[data-tab]').forEach((button) => {
  button.addEventListener('click', () => {
    showTab(button.dataset.tab);
    saveInputs();
  });
});

// ---------- 입력 ----------
// 천 단위 쉼표를 넣으면서 커서 위치를 유지한다
function formatMoney(input) {
  const digitsBeforeCursor = input.value.slice(0, input.selectionStart).replace(/\D/g, '').length;
  const digits = input.value.replace(/\D/g, '').slice(0, 13);
  input.value = digits ? Number(digits).toLocaleString('ko-KR') : '';

  let position = 0;
  let seen = 0;
  while (position < input.value.length && seen < digitsBeforeCursor) {
    if (/\d/.test(input.value[position])) seen += 1;
    position += 1;
  }
  input.setSelectionRange(position, position);
}

function syncFormState() {
  $('loanGrace').disabled = $('loanMethod').value === 'bullet';
  const deposit = $('savingType').value === 'deposit';
  $('savingAmountLabel').textContent = deposit ? '예치금 (원)' : '월 납입액 (원)';
  $('savingAmount').placeholder = deposit ? '예: 10,000,000' : '예: 500,000';
}

function setError(id, message) {
  document.querySelector(`[data-for="${id}"]`).textContent = message;
  $(id).setAttribute('aria-invalid', Boolean(message));
}

function readNumber(id, check) {
  const text = $(id).value.replace(/,/g, '').trim();
  const value = Number(text);
  const message = text === '' || !Number.isFinite(value) ? '숫자를 입력해 주세요.' : check(value);
  setError(id, message);
  return message ? null : value;
}

const checkAmount = (v) => {
  if (v <= 0) return '0보다 큰 금액을 입력해 주세요.';
  return v > MAX_AMOUNT ? '1조 원 이하로 입력해 주세요.' : '';
};
const checkRate = (v) => (v < 0 || v > MAX_RATE ? `0 ~ ${MAX_RATE} 사이로 입력해 주세요.` : '');
const checkMonths = (v) => (
  !Number.isInteger(v) || v < 1 || v > MAX_MONTHS ? `1 ~ ${MAX_MONTHS} 사이의 정수를 입력해 주세요.` : ''
);

// ---------- 계산 ----------
function calcLoan({ amount, rate, months, grace, method }) {
  const monthlyRate = rate / 100 / 12;
  const repayMonths = months - grace;
  const growth = (1 + monthlyRate) ** repayMonths;
  const annuity = Math.round(monthlyRate === 0
    ? amount / repayMonths
    : (amount * monthlyRate * growth) / (growth - 1));
  const equalPrincipal = Math.round(amount / repayMonths);

  const rows = [];
  let balance = amount;
  for (let month = 1; month <= months; month += 1) {
    const interest = Math.round(balance * monthlyRate);
    let principal = 0;
    if (month === months) principal = balance; // 남은 원금 정리
    else if (month > grace && method === 'annuity') principal = annuity - interest;
    else if (month > grace && method === 'principal') principal = equalPrincipal;
    principal = Math.min(Math.max(principal, 0), balance);
    balance -= principal;
    rows.push({ month, payment: principal + interest, principal, interest, balance });
  }
  return rows;
}

function calcSaving({ type, amount, rate, months, compound }) {
  const monthlyRate = rate / 100 / 12;
  const rows = [];
  let compoundValue = type === 'deposit' ? amount : 0;

  for (let month = 1; month <= months; month += 1) {
    const paid = type === 'deposit' ? amount : amount * month;
    let interest;
    if (compound) {
      if (type === 'installment') compoundValue += amount;
      compoundValue *= 1 + monthlyRate;
      interest = compoundValue - paid;
    } else {
      // 적금 단리: 매월 초 납입분이 남은 달만큼 이자를 받는다
      const units = type === 'deposit' ? month : (month * (month + 1)) / 2;
      interest = amount * monthlyRate * units;
    }
    interest = Math.round(interest);
    rows.push({ month, paid, interest, total: paid + interest });
  }
  return rows;
}

// ---------- 결과 표시 ----------
function chartHtml(points) {
  const maxBars = 60;
  const step = Math.max(1, Math.ceil(points.length / maxBars));
  // 긴 기간은 일정 간격으로 뽑되 마지막 달은 항상 포함한다
  const shown = points.filter((_, i) => (points.length - 1 - i) % step === 0);
  const max = Math.max(...shown.map((p) => p.principal + p.interest));
  const width = 600;
  const height = 200;
  const slot = width / shown.length;
  const barWidth = Math.min(slot * 0.75, 40);

  const bars = shown.map((p, i) => {
    const x = i * slot + (slot - barWidth) / 2;
    const principalHeight = (p.principal / max) * height;
    const interestHeight = (p.interest / max) * height;
    return `<g>
      <title>${p.month}개월: 원금 ${won(p.principal)}, 이자 ${won(p.interest)}</title>
      <rect class="principal" x="${x}" y="${height - principalHeight}" width="${barWidth}" height="${principalHeight}"/>
      <rect class="interest" x="${x}" y="${height - principalHeight - interestHeight}" width="${barWidth}" height="${interestHeight}"/>
    </g>`;
  }).join('');

  return `
    <div class="chart-max">최대 ${won(max)}</div>
    <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="원금과 이자의 누적 막대 그래프">${bars}</svg>
    <div class="chart-axis"><span>${shown[0].month}개월</span><span>${points.length}개월</span></div>`;
}

function render(outputId, { stats, chartTitle, points, headers, rows }) {
  const output = $(outputId);
  output.innerHTML = `
    <div class="summary">
      ${stats.map(([label, value]) => `<div class="card stat"><span>${label}</span><strong>${value}</strong></div>`).join('')}
    </div>
    <div class="card chart">
      <div class="legend">
        <span><i class="principal"></i>${chartTitle[0]}</span>
        <span><i class="interest"></i>${chartTitle[1]}</span>
      </div>
      ${chartHtml(points)}
    </div>
    <div class="card table-box" tabindex="0">
      <table>
        <thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
        <tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </div>`;
  output.hidden = false;
}

function submitLoan() {
  const method = $('loanMethod').value;
  const amount = readNumber('loanAmount', checkAmount);
  const rate = readNumber('loanRate', checkRate);
  const months = readNumber('loanMonths', checkMonths);
  let grace = 0;
  if (method !== 'bullet' && $('loanGrace').value.trim() !== '') {
    grace = readNumber('loanGrace', (v) => {
      if (!Number.isInteger(v) || v < 0) return '0 이상의 정수를 입력해 주세요.';
      return months !== null && v >= months ? '거치 기간은 대출 기간보다 짧아야 합니다.' : '';
    });
  } else {
    setError('loanGrace', '');
  }

  if ([amount, rate, months, grace].includes(null)) {
    $('loanOutput').hidden = true;
    return;
  }

  const rows = calcLoan({ amount, rate, months, grace, method });
  const totalInterest = rows.reduce((sum, r) => sum + r.interest, 0);
  const first = rows[grace];
  const last = rows[rows.length - 1];

  const stats = [];
  if (method === 'annuity') {
    stats.push(['월 상환액', won(first.payment)]);
  } else if (method === 'principal') {
    stats.push([grace ? '거치 후 첫 달 상환액' : '첫 달 상환액', won(first.payment)]);
    stats.push(['마지막 달 상환액', won(last.payment)]);
  } else {
    stats.push(['월 이자', won(rows[0].interest)]);
    stats.push(['만기 달 상환액', won(last.payment)]);
  }
  if (grace) stats.push(['거치 기간 월 이자', won(rows[0].payment)]);
  stats.push(['총이자', won(totalInterest)], ['총상환액', won(amount + totalInterest)]);

  let paidPrincipal = 0;
  let paidInterest = 0;
  const points = rows.map((r) => {
    paidPrincipal += r.principal;
    paidInterest += r.interest;
    return { month: r.month, principal: paidPrincipal, interest: paidInterest };
  });

  render('loanOutput', {
    stats,
    chartTitle: ['갚은 원금 (누적)', '낸 이자 (누적)'],
    points,
    headers: ['회차', '상환액', '원금', '이자', '잔액'],
    rows: rows.map((r) => [r.month, won(r.payment), won(r.principal), won(r.interest), won(r.balance)]),
  });
}

function submitSaving() {
  const amount = readNumber('savingAmount', checkAmount);
  const rate = readNumber('savingRate', checkRate);
  const months = readNumber('savingMonths', checkMonths);
  if ([amount, rate, months].includes(null)) {
    $('savingOutput').hidden = true;
    return;
  }

  const rows = calcSaving({
    type: $('savingType').value,
    amount,
    rate,
    months,
    compound: $('savingInterest').value === 'compound',
  });
  const last = rows[rows.length - 1];
  const tax = Math.round(last.interest * Number($('savingTax').value));

  render('savingOutput', {
    stats: [
      ['만기 수령액 (세후)', won(last.total - tax)],
      ['원금', won(last.paid)],
      ['세전 이자', won(last.interest)],
      ['세금', won(tax)],
    ],
    chartTitle: ['원금', '이자 (세전)'],
    points: rows.map((r) => ({ month: r.month, principal: r.paid, interest: r.interest })),
    headers: ['회차', '누적 원금', '누적 이자(세전)', '평가액'],
    rows: rows.map((r) => [r.month, won(r.paid), won(r.interest), won(r.total)]),
  });
}

[['loanForm', submitLoan], ['savingForm', submitSaving]].forEach(([id, submit]) => {
  const form = $(id);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    saveInputs();
    submit();
  });

  // 입력이 바뀌면 이전 결과는 숨겨서 오해를 막는다
  form.addEventListener('input', (event) => {
    if (event.target.hasAttribute('data-money')) formatMoney(event.target);
    $(id.replace('Form', 'Output')).hidden = true;
    syncFormState();
    saveInputs();
  });
});

// ---------- 시작 ----------
const savedTab = restoreInputs();
showTab(savedTab);
syncFormState();
updateThemeButton();
