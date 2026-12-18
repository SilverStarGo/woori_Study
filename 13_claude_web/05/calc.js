/* 화면과 분리한 계산 로직. 식은 문자열로 다루며 eval 을 쓰지 않습니다. */
(function (root) {
  'use strict';

  const MINUS = '−'; // 화면에 보이는 빼기 기호(U+2212)
  const OPERATORS = ['+', MINUS, '×', '÷'];
  const MAX_LENGTH = 100;
  const MAX_DIGITS = 15;

  const LAST_NUMBER = /(\d+(?:\.\d*)?(?:e[+-]\d+)?)$/;
  const TRAILING_OPERATORS = /[+−×÷]+$/;

  function tokenize(expr) {
    const tokens = [];
    const pattern = /(\d+(?:\.\d*)?(?:e[+-]?\d+)?)|([+−×÷()%])/g;
    let match;
    while ((match = pattern.exec(expr)) !== null) {
      tokens.push(match[1] !== undefined ? { type: 'number', text: match[1] } : { type: match[2], text: match[2] });
    }
    return tokens;
  }

  function openCount(expr) {
    let count = 0;
    for (const ch of expr) {
      if (ch === '(') count += 1;
      if (ch === ')') count -= 1;
    }
    return count;
  }

  /* 끝에 남은 연산자와 여는 괄호를 지우고, 안 닫은 괄호를 닫습니다. */
  function normalize(expr) {
    const trimmed = expr.replace(/[+−×÷(]+$/, '');
    return trimmed + ')'.repeat(Math.max(0, openCount(trimmed)));
  }

  /* 부동소수점 오차 정리 */
  function clean(value) {
    if (!Number.isFinite(value)) throw new Error('계산할 수 있는 범위를 넘었습니다');
    if (Number.isSafeInteger(value)) return value === 0 ? 0 : value;
    return Number(value.toPrecision(12));
  }

  function evaluate(expr) {
    const tokens = tokenize(normalize(expr));
    let position = 0;
    const peek = () => (tokens[position] ? tokens[position].type : null);
    const next = () => tokens[position++];

    // 각 단계는 { value, percent } 를 돌려줍니다.
    // percent 는 "200+10%" 처럼 앞 값의 비율로 계산해야 하는 항인지 나타냅니다.
    function sum() {
      let left = product().value;
      while (peek() === '+' || peek() === MINUS) {
        const operator = next().type;
        const term = product();
        const right = term.percent ? left * term.value : term.value;
        const result = operator === '+' ? left + right : left - right;
        // 0.1+0.2−0.3 처럼 0 이 되어야 하는 값의 잔여 오차를 없앱니다.
        const noise = Math.max(Math.abs(left), Math.abs(right)) * 1e-14;
        left = Math.abs(result) <= noise ? 0 : result;
      }
      return { value: left, percent: false };
    }

    function product() {
      let left = unary();
      while (peek() === '×' || peek() === '÷') {
        const operator = next().type;
        const right = unary().value;
        if (operator === '÷' && right === 0) throw new Error('0으로 나눌 수 없습니다');
        left = { value: operator === '×' ? left.value * right : left.value / right, percent: false };
      }
      return left;
    }

    function unary() {
      if (peek() === MINUS) {
        next();
        const operand = unary();
        return { value: -operand.value, percent: operand.percent };
      }
      return postfix();
    }

    function postfix() {
      let result = { value: primary(), percent: false };
      while (peek() === '%') {
        next();
        result = { value: result.value / 100, percent: true };
      }
      return result;
    }

    function primary() {
      const token = next();
      if (token && token.type === 'number') return Number(token.text);
      if (token && token.type === '(') {
        const inner = sum().value;
        if (peek() === ')') next();
        return inner;
      }
      throw new Error('식을 다시 확인해 주세요');
    }

    const value = sum().value;
    if (position < tokens.length) throw new Error('식을 다시 확인해 주세요');
    return clean(value);
  }

  /* 계산 결과를 다시 식으로 쓸 수 있는 문자열로 바꿉니다. */
  function toExpression(value) {
    return String(value).replace(/^-/, MINUS);
  }

  function groupDigits(text) {
    if (text.includes('e')) return text;
    const [integer, fraction] = text.split('.');
    const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return fraction === undefined ? grouped : grouped + '.' + fraction;
  }

  function formatNumber(value) {
    const size = Math.abs(value);
    if (size !== 0 && (size >= 1e16 || size < 1e-9)) {
      return Number(value.toPrecision(10)).toExponential().replace(/^-/, MINUS);
    }
    const formatted = new Intl.NumberFormat('en-US', {
      maximumSignificantDigits: Number.isInteger(value) ? 16 : 12,
    }).format(value);
    return formatted.replace(/^-/, MINUS);
  }

  /* 화면에 보여줄 식: 천 단위 쉼표를 넣고 연산자 앞뒤를 띄웁니다. */
  function formatExpression(expr) {
    let output = '';
    let previous = null;
    for (const token of tokenize(expr)) {
      const binary = OPERATORS.includes(token.type) && ['number', ')', '%'].includes(previous);
      if (token.type === 'number') output += groupDigits(token.text);
      else output += binary ? ' ' + token.text + ' ' : token.text;
      previous = token.type;
    }
    return output;
  }

  function toggleSign(expr) {
    let start;
    if (expr.endsWith(')') || expr.endsWith(')%')) {
      let depth = 0;
      for (start = expr.lastIndexOf(')'); start >= 0; start -= 1) {
        if (expr[start] === ')') depth += 1;
        if (expr[start] === '(') depth -= 1;
        if (depth === 0) break;
      }
    } else {
      const match = expr.replace(/%$/, '').match(LAST_NUMBER);
      start = match ? match.index : expr.length;
    }
    const head = expr.slice(0, start);
    const tail = expr.slice(start);
    const hasSign = head.endsWith(MINUS) && !/[\d.)%]$/.test(head.slice(0, -1));
    return hasSign ? head.slice(0, -1) + tail : head + MINUS + tail;
  }

  /* 버튼 하나를 눌렀을 때의 다음 상태를 돌려줍니다. state = { expr, done } */
  function press(state, key) {
    let expr = state.expr;
    const done = state.done;
    const keep = { expr: state.expr, done: state.done };
    const result = (value) => (value.length > MAX_LENGTH ? keep : { expr: value, done: false });
    const lastNumber = () => {
      const match = expr.match(LAST_NUMBER);
      return match ? match[1] : '';
    };
    const closed = () => /[)%]$/.test(expr);

    if (key === 'clear') return { expr: '', done: false };

    if (key === 'back') {
      if (done) return { expr: '', done: false };
      const number = lastNumber();
      return result(number.includes('e') ? expr.slice(0, -number.length) : expr.slice(0, -1));
    }

    if (/^\d$/.test(key)) {
      if (done) return result(key);
      const number = lastNumber();
      if (number.includes('e')) return keep;
      if (number === '0') return result(expr.slice(0, -1) + key);
      if (number.replace('.', '').length >= MAX_DIGITS) return keep;
      return result(expr + (closed() ? '×' : '') + key);
    }

    if (key === '.') {
      if (done) return result('0.');
      const number = lastNumber();
      if (number) return /[.e]/.test(number) ? keep : result(expr + '.');
      return result(expr + (closed() ? '×' : '') + '0.');
    }

    if (OPERATORS.includes(key)) {
      if (expr === '') return result(key === MINUS ? MINUS : '0' + key);
      const base = expr.replace(TRAILING_OPERATORS, '');
      if (base === '' || base.endsWith('(')) return result(key === MINUS ? base + key : base);
      return result(base + key);
    }

    if (key === '(') {
      if (done) return result('(');
      return result(expr + (/[\d.)%]$/.test(expr) ? '×' : '') + '(');
    }

    if (key === ')') {
      return openCount(expr) > 0 && /[\d.)%]$/.test(expr) ? result(expr + ')') : keep;
    }

    if (key === '%') {
      return /[\d.)]$/.test(expr) ? result(expr + '%') : keep;
    }

    if (key === 'neg') return result(toggleSign(expr));

    return keep;
  }

  const api = { MINUS, press, evaluate, normalize, toExpression, formatNumber, formatExpression };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Calc = api;
})(this);
