'use strict';

const HISTORY_KEY = 'devcalc.history';
const THEME_KEY = 'devcalc.theme';
const HISTORY_MAX = 20;

const $ = (id) => document.getElementById(id);
const input = $('expression');

const state = { width: 32, signed: true, value: 0n, valid: true };

/* ---------- 계산 ---------- */

// C 언어와 같은 우선순위. 숫자가 클수록 먼저 계산한다.
const PRECEDENCE = {
  '|': 1,
  '^': 2,
  '&': 3,
  '<<': 4, '>>': 4, '>>>': 4,
  '+': 5, '-': 5,
  '*': 6, '/': 6, '%': 6,
};

function tokenize(text) {
  const tokens = [];
  const pattern = /\s*(?:([0-9][0-9A-Za-z_]*)|(>>>|<<|>>|[-+*/%&|^~()])|([A-Za-z_]+)|(\S))/y;
  let match;
  while ((match = pattern.exec(text)) !== null) {
    const [, number, operator, word, other] = match;
    if (number) tokens.push({ type: 'number', text: number });
    else if (operator) tokens.push({ type: 'op', text: operator });
    else if (word) throw new Error(`"${word}"은(는) 숫자가 아닙니다. 16진수는 0xFF처럼 0x를 붙여 주세요.`);
    else throw new Error(`"${other}"은(는) 쓸 수 없는 글자입니다. 지우고 다시 입력해 주세요.`);
  }
  return tokens;
}

function parseLiteral(text) {
  const clean = text.replace(/_/g, '');
  const valid = /^(0[xX][0-9a-fA-F]+|0[bB][01]+|0[oO][0-7]+|[0-9]+)$/.test(clean);
  if (!valid) throw new Error(`"${text}"은(는) 올바른 숫자가 아닙니다. 접두어와 자릿수를 확인해 주세요.`);
  return { value: BigInt(clean), prefixed: /^0[xXbBoO]/.test(clean) };
}

function evaluate(text, width, signed) {
  const tokens = tokenize(text);
  let position = 0;
  let truncated = false;

  const wrap = (n) => (signed ? BigInt.asIntN(width, n) : BigInt.asUintN(width, n));

  // 결과가 범위를 넘으면 잘라내고 표시해 둔다
  const fit = (n) => {
    const wrapped = wrap(n);
    if (wrapped !== n) truncated = true;
    return wrapped;
  };

  // 접두어가 붙은 숫자는 비트 모양이므로 비트 폭 안에 들어오면 잘림이 아니다
  const literal = (token, negative) => {
    const { value, prefixed } = parseLiteral(token.text);
    if (prefixed) {
      if (BigInt.asUintN(width, value) !== value) truncated = true;
      const wrapped = wrap(value);
      return negative ? fit(-wrapped) : wrapped;
    }
    return fit(negative ? -value : value);
  };

  function primary() {
    const token = tokens[position++];
    if (!token) throw new Error('수식이 끝나지 않았습니다. 뒤에 숫자를 입력해 주세요.');
    if (token.type === 'number') return literal(token, false);

    if (token.text === '(') {
      const value = expression(1);
      if (!tokens[position] || tokens[position].text !== ')') {
        throw new Error('닫는 괄호 ")"를 추가해 주세요.');
      }
      position++;
      return value;
    }
    if (token.text === '-') {
      const next = tokens[position];
      if (next && next.type === 'number') {
        position++;
        return literal(next, true);
      }
      return fit(-primary());
    }
    if (token.text === '+') return primary();
    if (token.text === '~') return wrap(~primary());

    throw new Error(`"${token.text}" 앞에 숫자를 입력해 주세요.`);
  }

  function apply(op, a, b) {
    switch (op) {
      case '+': return fit(a + b);
      case '-': return fit(a - b);
      case '*': return fit(a * b);
      case '/':
      case '%':
        if (b === 0n) throw new Error('0으로는 나눌 수 없습니다. 나누는 수를 바꿔 주세요.');
        return op === '/' ? fit(a / b) : fit(a % b);
      case '&': return wrap(a & b);
      case '|': return wrap(a | b);
      case '^': return wrap(a ^ b);
      default:
        if (b < 0n || b >= BigInt(width)) {
          throw new Error(`${width}비트에서 시프트 크기는 0부터 ${width - 1}까지입니다.`);
        }
        if (op === '<<') return fit(a << b);
        if (op === '>>') return a >> b;
        return wrap(BigInt.asUintN(width, a) >> b);
    }
  }

  function expression(minimum) {
    let left = primary();
    while (position < tokens.length) {
      const op = tokens[position].text;
      const precedence = PRECEDENCE[op];
      if (!precedence || precedence < minimum) break;
      position++;
      left = apply(op, left, expression(precedence + 1));
    }
    return left;
  }

  if (tokens.length === 0) return { value: 0n, truncated: false };

  const value = expression(1);
  if (position < tokens.length) {
    const rest = tokens[position].text;
    if (rest === ')') throw new Error('여는 괄호 "("가 없습니다. ")"를 지워 주세요.');
    throw new Error(`"${rest}" 앞에 연산자를 넣어 주세요.`);
  }
  return { value, truncated };
}

/* ---------- 표시 ---------- */

const bitPattern = (value) => BigInt.asUintN(state.width, value);

function formats(value) {
  const bits = bitPattern(value);
  return {
    dec: value.toString(10),
    hex: '0x' + bits.toString(16).toUpperCase().padStart(state.width / 4, '0'),
    oct: '0o' + bits.toString(8),
    bin: '0b' + bits.toString(2).padStart(state.width, '0'),
  };
}

// 접두어 뒤의 자릿수를 오른쪽부터 4개씩 띄운다
const group = (text) => text.slice(0, 2) + text.slice(2).replace(/\B(?=(.{4})+$)/g, ' ');

function render() {
  let message = '';
  state.valid = true;

  try {
    const result = evaluate(input.value, state.width, state.signed);
    state.value = result.value;
    if (result.truncated) {
      message = `범위를 넘어 ${state.width}비트에 맞게 잘렸습니다.`;
    }
  } catch (error) {
    state.valid = false;
    message = error instanceof RangeError ? '수식이 너무 깊습니다. 짧게 나눠 입력해 주세요.' : error.message;
  }

  $('message').textContent = message;
  $('message').classList.toggle('error', !state.valid);

  const text = state.valid ? formats(state.value) : null;
  $('outDec').textContent = text ? text.dec : '—';
  $('outHex').textContent = text ? group(text.hex) : '—';
  $('outOct').textContent = text ? text.oct : '—';
  $('outBin').textContent = text ? group(text.bin) : '—';
  document.querySelectorAll('.copy').forEach((button) => { button.disabled = !state.valid; });

  // 수식이 틀린 동안에는 마지막으로 계산된 값을 스위치에 남겨 둔다
  const bits = bitPattern(state.value);
  document.querySelectorAll('.bit').forEach((button) => {
    const on = (bits >> BigInt(button.dataset.bit)) & 1n;
    button.setAttribute('aria-pressed', on === 1n ? 'true' : 'false');
  });
}

/* ---------- 비트 스위치 ---------- */

function buildBoard() {
  const board = $('board');
  board.replaceChildren();

  for (let high = state.width - 1; high >= 0; high -= 8) {
    const byte = document.createElement('div');
    byte.className = 'byte';

    for (let index = high; index > high - 8; index--) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'bit';
      button.dataset.bit = index;
      button.setAttribute('aria-label', `비트 ${index}`);
      button.innerHTML = `<span class="slot"><span class="knob"></span></span><span class="number">${index}</span>`;
      byte.append(button);
    }
    board.append(byte);
  }
}

$('board').addEventListener('click', (event) => {
  const button = event.target.closest('.bit');
  if (!button) return;

  const bits = bitPattern(state.value) ^ (1n << BigInt(button.dataset.bit));
  input.value = '0x' + bits.toString(16).toUpperCase();
  render();
});

/* ---------- 입력 ---------- */

function insert(text) {
  input.setRangeText(text, input.selectionStart, input.selectionEnd, 'end');
  render();
}

function backspace() {
  let start = input.selectionStart;
  const end = input.selectionEnd;
  if (start === end) start = Math.max(0, start - 1);
  input.setRangeText('', start, end, 'end');
  render();
}

// 버튼을 눌러도 입력칸의 커서 위치가 유지되게 한다
$('keys').addEventListener('mousedown', (event) => event.preventDefault());

$('keys').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  const { insert: text, action } = button.dataset;
  if (text !== undefined) {
    if (input.value.length + text.length <= input.maxLength) insert(text);
  } else if (action === 'clear') {
    input.value = '';
    render();
  } else if (action === 'backspace') {
    backspace();
  } else if (action === 'equals') {
    saveResult();
  }
});

input.addEventListener('input', render);
input.addEventListener('keydown', (event) => {
  if (event.isComposing) return;
  if (event.key === 'Enter' || event.key === '=') {
    event.preventDefault();
    saveResult();
  } else if (event.key === 'Escape') {
    input.value = '';
    render();
  }
});

document.querySelector('.settings').addEventListener('change', (event) => {
  const { name, value } = event.target;
  if (name === 'width') {
    state.width = Number(value);
    buildBoard();
  } else if (name === 'sign') {
    state.signed = value === 'signed';
  }
  // 수식이 틀린 상태라도 남아 있는 값은 새 형식에 맞춘다
  state.value = state.signed
    ? BigInt.asIntN(state.width, state.value)
    : BigInt.asUintN(state.width, state.value);
  render();
});

/* ---------- 복사 ---------- */

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    const area = document.createElement('textarea');
    area.value = text;
    document.body.append(area);
    area.select();
    const copied = document.execCommand('copy');
    area.remove();
    return copied;
  }
}

document.querySelector('.results').addEventListener('click', async (event) => {
  const button = event.target.closest('.copy');
  if (!button || !state.valid) return;

  const copied = await copyText(formats(state.value)[button.dataset.copy]);
  button.textContent = copied ? '복사됨' : '복사 실패';
  clearTimeout(button.timer);
  button.timer = setTimeout(() => { button.textContent = '복사'; }, 1200);
});

/* ---------- 계산 기록 ---------- */

function loadHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_KEY));
    if (!Array.isArray(saved)) return [];
    return saved.filter((item) =>
      item && typeof item.expression === 'string' && typeof item.result === 'string'
      && [8, 16, 32, 64].includes(item.width) && typeof item.signed === 'boolean'
    ).slice(0, HISTORY_MAX);
  } catch (e) {
    return [];
  }
}

let records = loadHistory();

function storeHistory() {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(records)); } catch (e) {}
  renderHistory();
}

function renderHistory() {
  const items = records.map((item, index) => {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.index = index;
    button.textContent = `${item.expression} = ${item.result}`;

    const detail = document.createElement('small');
    detail.textContent = `${item.width}비트, 부호 ${item.signed ? '있음' : '없음'}`;

    button.append(detail);
    li.append(button);
    return li;
  });

  $('historyList').replaceChildren(...items);
  $('historyEmpty').hidden = records.length > 0;
  $('clearHistory').hidden = records.length === 0;
}

function saveResult() {
  render();
  const expression = input.value.trim();
  if (!expression || !state.valid) return;

  const entry = { expression, result: state.value.toString(), width: state.width, signed: state.signed };
  const same = (a) => a.expression === entry.expression && a.width === entry.width && a.signed === entry.signed;
  records = [entry, ...records.filter((item) => !same(item))].slice(0, HISTORY_MAX);
  storeHistory();
}

$('historyList').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  const item = records[Number(button.dataset.index)];
  state.width = item.width;
  state.signed = item.signed;
  document.querySelector(`input[name="width"][value="${item.width}"]`).checked = true;
  document.querySelector(`input[name="sign"][value="${item.signed ? 'signed' : 'unsigned'}"]`).checked = true;
  input.value = item.expression;
  buildBoard();
  render();
});

$('clearHistory').addEventListener('click', () => {
  records = [];
  storeHistory();
});

/* ---------- 테마 ---------- */

function showThemeLabel() {
  const dark = document.documentElement.dataset.theme === 'dark';
  $('themeToggle').textContent = dark ? '밝은 화면' : '어두운 화면';
}

$('themeToggle').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  showThemeLabel();
});

/* ---------- 시작 ---------- */

// 새로고침 때 브라우저가 이전 선택을 복원할 수 있으므로 화면에서 읽어 온다
state.width = Number(document.querySelector('input[name="width"]:checked').value);
state.signed = document.querySelector('input[name="sign"]:checked').value === 'signed';

buildBoard();
renderHistory();
showThemeLabel();
render();
if (window.matchMedia('(pointer: fine)').matches) input.focus();
