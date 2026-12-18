const $ = (id) => document.getElementById(id);
const resultEl = $("result");
const keypad = $("keypad");

let tab = "bmi";
let target = $("height"); // 키패드 입력이 들어갈 칸

const won = (number) => number.toLocaleString("ko-KR") + "원";

function show(main, sub = "") {
  const strong = document.createElement("strong");
  strong.textContent = main;
  resultEl.className = "result";
  resultEl.replaceChildren(strong, sub);
}

function showMessage(text, isError = false) {
  resultEl.className = isError ? "result error" : "result";
  resultEl.textContent = text;
}

// 비어 있으면 null, 숫자가 아니면 NaN
function read(id) {
  const text = $(id).value.replaceAll(",", "").trim();
  return text === "" ? null : Number(text);
}

const calculators = {
  bmi() {
    const height = read("height");
    const weight = read("weight");
    if (height === null || weight === null) return showMessage("키와 몸무게를 입력하세요");
    if (!(height > 0 && weight > 0)) return showMessage("0보다 큰 숫자를 입력하세요", true);

    const bmi = Number((weight / (height / 100) ** 2).toFixed(1));
    if (!Number.isFinite(bmi)) return showMessage("값을 다시 확인하세요", true);
    const grade = bmi < 18.5 ? "저체중" : bmi < 23 ? "정상" : bmi < 25 ? "비만 전 단계" : "비만";
    show(bmi.toFixed(1), grade);
  },

  discount() {
    const price = read("price");
    const rate = read("rate");
    if (price === null || rate === null) return showMessage("가격과 할인율을 입력하세요");
    if (!(price >= 0 && Number.isFinite(price))) return showMessage("가격은 0 이상의 숫자여야 해요", true);
    if (!(rate >= 0 && rate <= 100)) return showMessage("할인율은 0~100 사이여야 해요", true);

    const saved = Math.round((price * rate) / 100);
    show(won(price - saved), `할인 금액 ${won(saved)}`);
  },

  split() {
    const total = read("total");
    const people = read("people");
    if (total === null || people === null) return showMessage("총 금액과 인원수를 입력하세요");
    if (!(total >= 0 && Number.isFinite(total))) return showMessage("금액은 0 이상의 숫자여야 해요", true);
    if (!(Number.isInteger(people) && people >= 1)) return showMessage("인원수는 1 이상의 정수여야 해요", true);

    const unit = Number($("unit").value);
    const each = Math.ceil(total / people / unit) * unit;
    show(`1인당 ${won(each)}`, `남는 금액 ${won(each * people - total)}`);
  },

  date() {
    const start = $("startDate").value;
    const end = $("endDate").value;
    if (!start || !end) return showMessage("시작일과 종료일을 선택하세요");

    // UTC 기준으로 계산해 시간대 오차를 막는다
    const toUTC = (value) => {
      const [y, m, d] = value.split("-").map(Number);
      return Date.UTC(y, m - 1, d);
    };
    const diff = Math.round((toUTC(end) - toUTC(start)) / 86400000);
    const days = Math.abs(diff);
    const dday = diff === 0 ? "D-DAY" : diff > 0 ? `D-${days}` : `D+${days}`;
    show(`${days.toLocaleString("ko-KR")}일`, `${Math.floor(days / 7)}주 ${days % 7}일 · ${dday}`);
  },
};

const update = () => calculators[tab]();

function setTarget(input) {
  target?.classList.remove("target");
  target = input;
  target?.classList.add("target");
}

$("tabs").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  tab = button.dataset.tab;
  for (const other of $("tabs").children) other.classList.toggle("active", other === button);
  for (const panel of document.querySelectorAll(".panel")) panel.hidden = panel.id !== tab;
  keypad.hidden = tab === "date";
  setTarget(tab === "date" ? null : $(tab).querySelector("input"));
  update();
});

for (const panel of document.querySelectorAll(".panel")) {
  panel.addEventListener("input", update);
  panel.addEventListener("focusin", (event) => {
    if (tab !== "date" && event.target.tagName === "INPUT") setTarget(event.target);
  });
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button || !target) return;
  const { action } = button.dataset;
  const key = button.textContent;

  if (action === "clear") {
    for (const input of $(tab).querySelectorAll("input")) input.value = "";
    setTarget($(tab).querySelector("input"));
  } else if (action === "backspace") {
    target.value = target.value.slice(0, -1);
  } else if (key === ".") {
    if (!target.value.includes(".")) target.value += target.value ? "." : "0.";
  } else if (target.value.length < 15) {
    target.value = target.value === "0" ? key : target.value + key;
  }
  update();
});

// 시작일 기본값은 오늘
const now = new Date();
const pad = (number) => String(number).padStart(2, "0");
$("startDate").value = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

setTarget(target);
update();
