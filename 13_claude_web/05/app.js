(function () {
  'use strict';

  const Calc = window.Calc;
  const HISTORY_KEY = 'calc-history';
  const THEME_KEY = 'calc-theme';
  const HISTORY_LIMIT = 50;
  const FONT_STEPS = [72, 56, 48, 40, 32, 24];

  const $ = (id) => document.getElementById(id);
  const display = $('display');
  const previous = $('previous');
  const current = $('current');
  const copyButton = $('copy');
  const keypad = $('keypad');
  const calculator = $('calculator');
  const panel = $('history');
  const scrim = $('scrim');
  const list = $('history-list');
  const wide = window.matchMedia('(min-width: 1024px)');

  let state = { expr: '', done: false };
  let previousText = '';
  let errorText = '';
  let history = loadHistory();

  // 저장소를 쓸 수 없는 환경에서는 메모리에만 남깁니다.
  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function write(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* 저장하지 않고 계속 */ }
  }

  function loadHistory() {
    try {
      const saved = JSON.parse(read(HISTORY_KEY));
      if (!Array.isArray(saved)) return [];
      return saved.filter((item) => item && typeof item.expr === 'string' && typeof item.result === 'string');
    } catch (e) {
      return [];
    }
  }

  /* 표시창 */
  function canCopy() {
    return !errorText && (state.done || /^−?\d+(\.\d+)?$/.test(state.expr));
  }

  function fit() {
    current.style.fontSize = '';
    current.style.lineHeight = '';
    if (errorText) return;
    for (const size of FONT_STEPS) {
      current.style.fontSize = size + 'px';
      current.style.lineHeight = '86px';
      if (current.scrollWidth <= current.clientWidth) break;
    }
    current.scrollLeft = current.scrollWidth;
  }

  function resultText(expression) {
    return Calc.formatNumber(Calc.evaluate(expression));
  }

  function render() {
    previous.textContent = previousText;
    current.classList.toggle('is-error', Boolean(errorText));
    if (errorText) current.textContent = errorText;
    else if (state.done) current.textContent = resultText(state.expr);
    else current.textContent = Calc.formatExpression(state.expr) || '0';
    copyButton.disabled = !canCopy();
    fit();
  }

  function input(key) {
    display.classList.remove('is-evaluated');
    errorText = '';
    if (key === '=') {
      calculate();
      return;
    }
    const next = Calc.press(state, key);
    if (key === 'clear' || !next.done) previousText = '';
    state = next;
    render();
  }

  function calculate() {
    const expression = Calc.normalize(state.expr);
    if (state.done || !expression || expression === Calc.MINUS) {
      render();
      return;
    }
    try {
      const result = Calc.toExpression(Calc.evaluate(expression));
      previousText = Calc.formatExpression(expression) + ' =';
      state = { expr: result, done: true };
      if (expression !== result) addHistory(expression, result);
      render();
      void display.offsetWidth; // 애니메이션 다시 시작
      display.classList.add('is-evaluated');
    } catch (error) {
      errorText = error.message;
      render();
    }
  }

  /* 기록 */
  function addHistory(expr, result) {
    history = [{ expr, result }, ...history].slice(0, HISTORY_LIMIT);
    write(HISTORY_KEY, JSON.stringify(history));
    renderHistory();
  }

  function renderHistory() {
    list.textContent = '';
    for (const item of history) {
      let formatted;
      try { formatted = resultText(item.result); } catch (e) { continue; }

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'history-item';

      const expr = document.createElement('span');
      expr.className = 'history-expr';
      expr.textContent = Calc.formatExpression(item.expr) + ' =';

      const result = document.createElement('span');
      result.className = 'history-result';
      result.textContent = formatted;

      button.append(expr, result);
      button.addEventListener('click', () => recall(item));

      const row = document.createElement('li');
      row.append(button);
      list.append(row);
    }
    const empty = list.children.length === 0;
    $('history-empty').hidden = !empty;
    $('history-clear').disabled = empty;
  }

  // 식을 입력하던 중(연산자나 여는 괄호 뒤)이면 그 자리에 넣고, 아니면 결과를 불러옵니다.
  function recall(item) {
    errorText = '';
    display.classList.remove('is-evaluated');
    if (!state.done && /[+−×÷(]$/.test(state.expr)) {
      state = { expr: state.expr + item.result, done: false };
      previousText = '';
    } else {
      state = { expr: item.result, done: true };
      previousText = Calc.formatExpression(item.expr) + ' =';
    }
    setSheet(false);
    render();
  }

  function setSheet(open) {
    const wasOpen = panel.classList.contains('is-open');
    panel.classList.toggle('is-open', open);
    scrim.classList.toggle('is-open', open);
    calculator.inert = open;
    $('history-open').setAttribute('aria-expanded', String(open));
    if (open) {
      // 시트가 보이기 시작한 뒤에 포커스를 옮깁니다.
      requestAnimationFrame(() => $('history-close').focus());
    } else if (wasOpen && !wide.matches) {
      $('history-open').focus();
    }
  }

  /* 복사 */
  let toastTimer;

  function toast(message, isError) {
    const element = $('toast');
    $('toast-text').textContent = message;
    element.classList.toggle('is-error', Boolean(isError));
    element.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => element.classList.remove('is-open'), 3000);
  }

  function copyWithSelection(text) {
    const area = document.createElement('textarea');
    area.value = text;
    document.body.append(area);
    area.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (e) { copied = false; }
    area.remove();
    return copied;
  }

  async function copyResult() {
    if (!canCopy()) return;
    // 다른 프로그램에 붙여 넣기 좋도록 쉼표 없이, 일반 빼기 기호로 복사합니다.
    const text = state.expr.replace(/^−/, '-');
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch (e) {
      copied = copyWithSelection(text);
    }
    if (copied) toast('결과를 복사했습니다');
    else toast('복사하지 못했습니다. 숫자를 직접 선택해 복사해 주세요.', true);
  }

  /* 화면 모드 */
  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    $('theme-toggle').setAttribute('aria-label', theme === 'dark' ? '라이트 모드로 바꾸기' : '다크 모드로 바꾸기');
  }

  $('theme-toggle').addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(theme);
    write(THEME_KEY, theme);
  });

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
    if (!read(THEME_KEY)) setTheme(event.matches ? 'dark' : 'light');
  });

  /* 이벤트 연결 */
  keypad.addEventListener('click', (event) => {
    const key = event.target.closest('[data-key]');
    if (key) input(key.dataset.key);
  });

  // 마우스로 누른 버튼에 포커스가 남으면 다음 Enter 가 그 버튼을 다시 누르므로 막습니다.
  [keypad, copyButton, list].forEach((element) => {
    element.addEventListener('mousedown', (event) => event.preventDefault());
  });

  copyButton.addEventListener('click', copyResult);
  $('history-open').addEventListener('click', () => setSheet(true));
  $('history-close').addEventListener('click', () => setSheet(false));
  scrim.addEventListener('click', () => setSheet(false));

  $('history-clear').addEventListener('click', () => {
    history = [];
    write(HISTORY_KEY, '[]');
    renderHistory();
  });

  const KEY_MAP = { '*': '×', '/': '÷', '-': '−', Enter: '=', Backspace: 'back', Escape: 'clear' };

  document.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    if (panel.classList.contains('is-open')) {
      if (event.key === 'Escape') setSheet(false);
      return;
    }

    // 키보드로 버튼에 포커스를 둔 경우에는 Enter 가 그 버튼을 누르게 둡니다.
    if (event.key === 'Enter' && document.activeElement.matches('button:focus-visible')) return;

    const key = KEY_MAP[event.key] || event.key;
    const button = [...keypad.querySelectorAll('[data-key]')].find((element) => element.dataset.key === key);
    if (!button) return;

    event.preventDefault();
    input(key);
    button.classList.add('is-pressed');
    setTimeout(() => button.classList.remove('is-pressed'), 120);
  });

  wide.addEventListener('change', () => {
    setSheet(false);
    fit();
  });
  window.addEventListener('resize', fit);
  document.fonts.ready.then(fit);

  setTheme(document.documentElement.dataset.theme);
  renderHistory();
  render();
})();
