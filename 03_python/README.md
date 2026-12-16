# 🐍 Python 기초 문법

> 변수·자료형부터 함수, 예외 처리, 파일, 클래스, 람다까지
> AI 실습에 필요한 파이썬 기본기를 코드로 익히는 실습

---

## 1. 한눈에 보기

| 파일 | 주제 | 핵심 |
|---|---|---|
| `v03_01_var_type.py` | 변수 · 자료형 | int, float, str, bool, list, tuple, dict, set, None / `isinstance()` |
| `v03_02_operations.py` | 연산자 | `+ - * / // % **`, 문자열 `+` `*`, 복합 대입 `+=` |
| `v03_03_list.py` | 리스트 | 인덱싱 · 슬라이싱, `append` `insert` `remove` `sort` `reverse`, `in` |
| `v03_04_f_string.py` | 문자열 포맷 | f-string `f"{name}"`, 소수점 `:.2f`, `.format()` |
| `v03_05_if.py` | 조건문 | `if` / `elif` / `else` |
| `v03_06_for.py` | 반복문 | `for`, `enumerate()` |
| `v03_07_zip.py` | 묶기 | `zip()`, `list(zip())`, `dict(zip())` |
| `v03_08_pyfiglet.py` | 외부 라이브러리 | `pyfiglet` 큰 글씨(아스키 아트) |
| `v03_09_termcolor.py` | 외부 라이브러리 | `termcolor` 글자 색 |
| `v03_10_figlet_termcolor_lab .py` | 실습 | pyfiglet + termcolor 같이 쓰기 |
| `v03_11_def.py` | 함수 | `def`, 타입 힌트, 독스트링 |
| `v03_12_figlet_termcolor_lab.py` | 실습 | 기본값 있는 매개변수 함수 |
| `v03_13_return_lab.py` | 실습 | `print` vs `return` |
| `v03_14_try_except.py` | 예외 처리 | `try` / `except ValueError` |
| `v03_15_while.py` | 반복 + 예외 | `while True` + `break` 로 올바른 입력까지 다시 묻기 |
| `v03_16_with.py` | 파일 | `with open()` 쓰기 `w` · 읽기 `r` · 이어 쓰기 `a` |
| `v03_17_class.py` | 클래스 | 생성자, 속성, 메서드, 객체 |
| `v03_18_lambda.py` | 람다 | `함수명 = lambda 매개변수 : 반환값` |

```bash
pip install pyfiglet termcolor
```

---

## 2. 자료형 (`v03_01`)

| 자료형 | 예시 | 특징 |
|---|---|---|
| `int` | `age = 25` | 정수 |
| `float` | `temperature = 36.5` | 실수 |
| `str` | `name = "홍길동"` | 문자열 |
| `bool` | `is_student = True` | 참 / 거짓 |
| `list` | `["사과", "바나나"]` | 순서 O, 수정 O, 중복 O |
| `tuple` | `(37.56, 126.97)` | 순서 O, **수정 X** (위도·경도처럼 안 바뀌는 값) |
| `dict` | `{"name": "홍길동", "age": 25}` | 키 : 값 쌍 |
| `set` | `{3, 12, 25}` | **중복 없음**, 순서 없음 |
| `NoneType` | `phone = None` | 값이 없음 |

```python
print(isinstance(age, int))   # True  → age가 int인지 확인
```

---

## 3. 연산자 · 리스트 · 문자열 (`v03_02` ~ `v03_04`)

| 연산 | 결과 (a=5, b=2) | 연산 | 결과 |
|---|---|---|---|
| `a / b` | `2.5` 나눗셈 | `a // b` | `2` 몫 |
| `a % b` | `1` 나머지 | `a ** b` | `25` 거듭제곱 |
| `"Hello" + "Python"` | `HelloPython` | `"Hello" * 2` | `HelloHello` |

```python
colors = ["red", "green", "blue"]
colors[-1]              # 'blue'  → 뒤에서 첫 번째
colors.insert(0, "white")   # 특정 위치에 추가
numbers.sort(reverse=True)  # 내림차순 정렬

print(f"소수점 2자리 : {3.14159:.2f}")   # 3.14
```

---

## 4. 조건문 · 반복문 · zip (`v03_05` ~ `v03_07`)

```python
if temp >= 30:   print("덥다 더워~ 나시 입자")
elif temp >= 20: print("괜찮다. 반팔 입자")      # temp = 28 → 이 줄
else:            print("너무 추워 코트를 입자")

for index, item in enumerate(mix):       # 번호와 값을 같이
    print(f"index : {index}, item : {item}")

dict(zip(["뽀삐", "초코"], [95, 88]))      # {'뽀삐': 95, '초코': 88}
```

---

## 5. 함수 — 타입 힌트 · 독스트링 · return (`v03_11` ~ `v03_13`)

```python
def print_color_figlet(sentence: str,          # 타입 힌트
                       color: str = "white",   # 기본값
                       back_color: str = "on_red") -> None:   # 반환 힌트
    """입력된 문자열을 pyfiglet 으로 바꾸고 색을 입혀 출력합니다."""   # 독스트링
    print(colored(pyfiglet.figlet_format(sentence), color, back_color))
```

| `print` | `return` |
|---|---|
| 화면에 보여 주기만 하고 끝 | 값을 **돌려줘서** 변수에 담거나 이어서 쓸 수 있음 |
| `print_figlet("Hello")` → 출력됨 | `print_figlet("Hello")` → **아무것도 안 나옴** → `print(print_figlet("Hello"))` 로 감싸야 함 |

---

## 6. 예외 처리 · while (`v03_14`, `v03_15`)

```python
while True:
    user_input = input("미터를 입력해주세요.")
    try:
        meter = float(user_input)         # 숫자가 아니면 ValueError
        print(f"{meter}m는 {meters_to_feet(meter):.2f}ft 입니다.")
        break                             # 성공하면 반복 끝
    except ValueError:
        print("숫자를 입력해주세요.")       # 실패하면 다시 묻기
```
> 오류가 나도 프로그램이 멈추지 않게 하는 방법. 이후 API 실습(07 Groq, 08 HF)에서 `try/except`로 429·402 오류를 처리할 때 그대로 쓰인다.

---

## 7. 파일 다루기 — with (`v03_16`)

| 모드 | 뜻 |
|---|---|
| `"w"` | 쓰기 (이미 있으면 **덮어씀**) |
| `"r"` | 읽기 |
| `"a"` | 이어 쓰기 (뒤에 추가) |

```python
with open("memo.txt", "r", encoding="utf-8") as f:   # with → 끝나면 자동으로 닫힘
    text = f.read()
```
> 한글이 깨지지 않게 `encoding="utf-8"`을 꼭 쓴다.

---

## 8. 클래스 (`v03_17`)

| 용어 | 뜻 | 예 (`Hairshop`) |
|---|---|---|
| **클래스** | 객체를 만드는 설계도 | `class Hairshop:` |
| **생성자** | 객체를 만들 때 자동 실행 | `__init__(self, stylename, time, price)` |
| **속성** | 객체가 가진 값 | `self.price` |
| **메서드** | 클래스 안의 함수 | `introduce()`, `discount_price(rate)` |
| **객체** | 클래스로 만든 제품 | `cut = Hairshop("컷", 30, 20000)` |

```python
cut.introduce()
# 이 시술의 이름은 컷입니다. 소요시간은 30 분 정도이며, 20000원입니다.
print(cut.discount_price(0.1))   # 18000
```

---

## 9. 람다 (`v03_18`)

```python
# 함수명 = lambda 매개변수 : 반환값
add = lambda a, b : a + b
decorate_text = lambda text : pyfiglet.figlet_format(text)
```
> 한 줄로 끝나는 짧은 함수를 `def` 없이 만들 때 쓴다.

---

## 10. 자주 만난 실수

| 실수 | 결과 | 해결 |
|---|---|---|
| `return`만 하고 `print` 안 함 | 아무것도 안 보임 | `print(함수())` 또는 변수에 담아 출력 |
| `float("abc")` | `ValueError` | `try / except ValueError` |
| 파일명에 빈칸 (`lab .py`) | 터미널에서 실행할 때 경로가 끊김 | 따옴표로 감싸거나 빈칸 없는 이름 쓰기 |
| `open()`에 `encoding` 빼먹음 | 한글 깨짐 | `encoding="utf-8"` |
