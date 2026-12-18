const test = require('node:test');
const assert = require('node:assert');
const { press, evaluate, normalize, formatNumber, formatExpression } = require('./calc.js');

// 키를 차례로 눌러 만들어진 식을 돌려줍니다.
const type = (keys, start = { expr: '', done: false }) => keys.reduce(press, start).expr;

test('곱셈과 나눗셈을 먼저 계산합니다', () => {
  assert.strictEqual(evaluate('2+3×4'), 14);
  assert.strictEqual(evaluate('10−6÷2'), 7);
  assert.strictEqual(evaluate('(2+3)×4'), 20);
});

test('퍼센트', () => {
  assert.strictEqual(evaluate('200+10%'), 220);
  assert.strictEqual(evaluate('200−10%'), 180);
  assert.strictEqual(evaluate('200×10%'), 20);
  assert.strictEqual(evaluate('200÷10%'), 2000);
  assert.strictEqual(evaluate('50%'), 0.5);
});

test('소수 오차를 정리합니다', () => {
  assert.strictEqual(evaluate('0.1+0.2'), 0.3);
  assert.strictEqual(evaluate('0.1+0.2−0.3'), 0);
  assert.strictEqual(evaluate('1234567890123+1'), 1234567890124);
});

test('0으로 나누면 오류를 냅니다', () => {
  assert.throws(() => evaluate('5÷0'), /0으로 나눌 수 없습니다/);
  assert.throws(() => evaluate('5÷(3−3)'), /0으로 나눌 수 없습니다/);
});

test('끝에 남은 연산자와 괄호를 정리합니다', () => {
  assert.strictEqual(normalize('2×(3+4'), '2×(3+4)');
  assert.strictEqual(normalize('2+3×('), '2+3');
  assert.strictEqual(evaluate('2×(3+4'), 14);
});

test('입력 규칙', () => {
  assert.strictEqual(type(['2', '+', '×']), '2×');
  assert.strictEqual(type(['2', '(', '3']), '2×(3');
  assert.strictEqual(type(['0', '7']), '7');
  assert.strictEqual(type(['1', '.', '.', '5']), '1.5');
  assert.strictEqual(type([')']), '');
  assert.strictEqual(type(['5', '%', '%']), '5%');
});

test('부호 전환', () => {
  assert.strictEqual(type(['5', 'neg']), '−5');
  assert.strictEqual(type(['5', 'neg', 'neg']), '5');
  assert.strictEqual(type(['3', '−', '5', 'neg']), '3−−5');
  assert.strictEqual(evaluate('3−−5'), 8);
  assert.strictEqual(type(['(', '2', '+', '1', ')', 'neg']), '−(2+1)');
  assert.strictEqual(evaluate('200+−10%'), 180);
});

test('결과 다음 입력', () => {
  const done = { expr: '14', done: true };
  assert.strictEqual(type(['2'], done), '2');
  assert.strictEqual(type(['+', '1'], done), '14+1');
  assert.strictEqual(type(['back'], done), '');
});

test('표시 형식', () => {
  assert.strictEqual(formatNumber(1234567.5), '1,234,567.5');
  assert.strictEqual(formatNumber(-3), '−3');
  assert.strictEqual(formatNumber(1e20), '1e+20');
  assert.strictEqual(formatExpression('1200+10%'), '1,200 + 10%');
  assert.strictEqual(formatExpression('−5×−2'), '−5 × −2');
});
