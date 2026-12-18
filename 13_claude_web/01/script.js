const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const historyList = document.getElementById("historyList");

let tokens = [];      // 지금까지 입력한 숫자와 연산자
let current = "0";    // 입력 중인 숫자
let finished = false; // 방금 = 을 눌렀는지 여부
let error = "";

function render() {
  if (!finished) expressionEl.textContent = tokens.join(" ");
  resultEl.textContent = error || current || tokens[tokens.length - 2];
}

function reset() {
  tokens = [];
  current = "0";
  finished = false;
  error = "";
}

// 계산이 끝난 뒤 새 숫자를 입력하면 처음부터 다시 시작
function startNewIfFinished() {
  if (finished || error) reset();
}

function inputDigit(digit) {
  startNewIfFinished();
  if (current.replace(/\D/g, "").length >= 15) return;
  if (current === "0") current = digit;
  else if (current === "-0") current = "-" + digit;
  else current += digit;
}

function inputDot() {
  startNewIfFinished();
  if (current === "") current = "0.";
  else if (!current.includes(".")) current += ".";
}

function inputOperator(op) {
  if (error) return;
  if (finished) {
    tokens = [];
    finished = false;
  }
  if (current !== "") {
    tokens.push(format(Number(current)), op);
    current = "";
  } else {
    tokens[tokens.length - 1] = op; // 연산자 교체
  }
}

// 곱셈·나눗셈을 먼저 계산
function evaluate(list) {
  const terms = [Number(list[0])];
  for (let i = 1; i < list.length; i += 2) {
    const op = list[i];
    const num = Number(list[i + 1]);
    if (op === "×") terms.push(terms.pop() * num);
    else if (op === "÷") {
      if (num === 0) return null;
      terms.push(terms.pop() / num);
    } else terms.push(op === "−" ? -num : num);
  }
  return terms.reduce((sum, n) => sum + n, 0);
}

// 0.1 + 0.2 = 0.30000000000000004 같은 오차 제거
function format(number) {
  return String(parseFloat(number.toPrecision(12)));
}

function calculate() {
  if (error || finished || tokens.length === 0) return;

  const list = [...tokens];
  if (current !== "") list.push(format(Number(current)));
  else list.pop(); // 끝에 남은 연산자 제거

  const value = evaluate(list);
  const expression = list.join(" ");
  expressionEl.textContent = expression + " =";
  finished = true;
  tokens = [];

  if (value === null || !Number.isFinite(value)) {
    error = value === null ? "0으로 나눌 수 없어요" : "범위를 벗어났어요";
    current = "0";
    return;
  }
  current = format(value);
  addHistory(expression, current);
}

function addHistory(expression, value) {
  const item = document.createElement("li");
  const button = document.createElement("button");
  const strong = document.createElement("strong");
  strong.textContent = value;
  button.append(expression + " =", strong);
  button.addEventListener("click", () => {
    if (finished || error) reset();
    current = value;
    render();
  });
  item.append(button);
  historyList.prepend(item);
}

function backspace() {
  if (error) return reset();
  if (finished) {
    expressionEl.textContent = "";
    return;
  }
  current = current.slice(0, -1);
  if (current === "" || current === "-") current = tokens.length ? "" : "0";
}

function percent() {
  if (error || current === "") return;
  current = format(Number(current) / 100);
}

function toggleSign() {
  if (error) return;
  if (current === "") current = "-0";
  else current = current.startsWith("-") ? current.slice(1) : "-" + current;
}

const actions = {
  clear: reset,
  backspace,
  percent,
  sign: toggleSign,
  dot: inputDot,
  equals: calculate,
};

document.getElementById("keys").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const { digit, op, action } = button.dataset;
  if (digit) inputDigit(digit);
  else if (op) inputOperator(op);
  else actions[action]();
  render();
});

document.getElementById("clearHistory").addEventListener("click", () => {
  historyList.replaceChildren();
});

// 키보드 입력
document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key;
  const operators = { "+": "+", "-": "−", "*": "×", "/": "÷" };

  if (/^\d$/.test(key)) inputDigit(key);
  else if (operators[key]) inputOperator(operators[key]);
  else if (key === ".") inputDot();
  else if (key === "%") percent();
  else if (key === "Enter" || key === "=") calculate();
  else if (key === "Backspace") backspace();
  else if (key === "Escape") reset();
  else return;

  event.preventDefault();
  render();
});

render();
