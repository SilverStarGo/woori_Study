# ⚡ Groq — 무료로 빠르게 쓰는 AI API

> **Groq API**로 파이썬에서 AI에게 질문하고,
> 대화 기록을 쌓아 **이어서 대화하는 터미널 챗봇**을 만드는 실습

---

## 1. 한 줄 요약

**Groq**는 AI 모델을 **아주 빠른 속도로** 돌려 주는 서비스다.
API 키를 발급받으면 파이썬 코드에서 AI에게 질문을 보내고 답변을 받을 수 있다.

```
[내 코드]  ── 질문 (messages + 모델 이름 + 키) ──▶  [Groq 서버의 AI]
[내 코드]  ◀── 답변 (글자) ──────────────────────  [Groq 서버의 AI]
```

---

## 2. 준비하기

### ① API 키 발급
1. [console.groq.com](https://console.groq.com) 회원가입
2. **API Keys** 메뉴에서 키 만들기 → `gsk_`로 시작하는 키가 나옴

### ② 라이브러리 설치
```
pip install groq python-dotenv termcolor pyfiglet
```

| 라이브러리 | 역할 |
|---|---|
| `groq` | Groq API에 질문 보내기 |
| `python-dotenv` | `.env` 파일의 키를 불러오기 (`import dotenv`) |
| `termcolor` | 터미널 글자에 색 넣기 |
| `pyfiglet` | 큰 글씨(아스키 아트) 만들기 |

> import 이름과 설치 이름이 다를 수 있다. `import dotenv`로 쓰지만 설치는 `python-dotenv`

### ③ `.env` 파일에 키 넣기
```
GROQ_API_KEY="발급받은_키"
```
```python
from dotenv import load_dotenv
load_dotenv()                                     # .env 내용을 환경변수로 불러옴
client = Groq(api_key=os.getenv("GROQ_API_KEY"))  # 환경변수에서 키 꺼내기
```
> 🔑 키를 코드에 직접 적지 않고 `.env`에 두는 이유 : `.gitignore`에 `.env`를 등록하면 **깃허브에 키가 올라가지 않는다.**

---

## 3. 기본 호출 (`v07_02_basic_call.py`)

```python
res = client.chat.completions.create(
    model="openai/gpt-oss-20b",                                       # 사용할 모델
    messages=[{"role": "user", "content": "한 문장으로 자기 소개 해줘"}]  # 보낼 질문
)
print(res.choices[0].message.content)   # 답변 꺼내기
```

| 부분 | 의미 |
|---|---|
| `model` | 사용할 AI 모델 이름 |
| `messages` | 보낼 메시지 **목록** (여러 개라서 복수형 `s`) |
| `res.choices[0]` | 답변 후보 중 첫 번째 |
| `.message.content` | 답변 글자 (답변은 한 개라서 단수형) |

> ⚠️ 보낼 때는 `messages`(복수), 받을 때는 `message`(단수). 한 글자라도 다르면 에러가 난다.

---

## 4. 메시지의 역할 (role)

| role | 누가 | 용도 |
|---|---|---|
| `system` | 개발자 | AI의 **성격과 규칙** 지정 (예: "항상 한국말로 짧게 답해줘") |
| `user` | 사용자 | 내 질문 |
| `assistant` | AI | AI가 했던 답변 |

```python
messages = [
    {"role": "system", "content": "너는 아주 친절한 AI 전문가야 대답은 짧게 대답하고 항상 한국말로 답해줘"},
    {"role": "user", "content": "안녕?"},
    {"role": "assistant", "content": "안녕하세요! 무엇을 도와드릴까요?"},
]
```

---

## 5. 대화형 챗봇 (`v07_03_chatbot_1.py`, `v07_03_chatbot_2.py`)

AI는 **앞의 대화를 스스로 기억하지 못한다.**
그래서 질문과 답변을 `messages`에 계속 쌓아서 **매번 전체 기록을 함께 보낸다.**

```mermaid
flowchart TD
    A["messages = [system 규칙]"] --> B["나 : 질문 입력"]
    B -->|exit| Z["종료"]
    B --> C["messages에 user 질문 추가"]
    C --> D["Groq에 messages 전체 보내기"]
    D --> E["AI 답변 출력"]
    E --> F["messages에 assistant 답변 추가"]
    F --> B
```

```python
while True:
    q = input("나 : ")
    if q == "exit":
        break
    messages.append({"role": "user", "content": q})          # 질문 쌓기
    res = client.chat.completions.create(model="openai/gpt-oss-20b", messages=messages)
    answer = res.choices[0].message.content
    print(f"AI 답변 : {answer}")
    messages.append({"role": "assistant", "content": answer})  # 답변 쌓기
```

| 파일 | 차이 |
|---|---|
| `v07_03_chatbot_1.py` | 기본 대화형 챗봇 (`messages = []`로 시작) |
| `v07_03_chatbot_2.py` | `system` 규칙으로 AI 성격 지정 + `pyfiglet` 시작 화면 + `temperature=0.7` |

### 답변 옵션 — temperature
```python
res = client.chat.completions.create(model="openai/gpt-oss-20b", messages=messages, temperature=0.7)
```
| 값 | 답변 |
|---|---|
| `0` 에 가까움 | 매번 비슷하고 정확한 답 |
| `1` 에 가까움 | 매번 다르고 다양한 답 |

> `max_tokens=500`처럼 답변 길이 상한을 걸면 토큰(무료 사용량)을 아낄 수 있다.
> 대화가 길어질수록 `messages` 전체를 보내서 토큰을 많이 쓴다 → 오래된 기록은 잘라서 보내는 방법도 있다 (`messages[-6:]`).

---

## 6. 사용 모델

| 모델 | 특징 |
|---|---|
| `openai/gpt-oss-20b` | 빠르고 가성비 좋은 모델, 무료로 사용 가능 |

> Groq 키 사용량이 다 떨어지면 Gemini 키(`GEMINI_API_KEY`)로 바꿔서 사용할 수 있다.

---

## 7. 파일 구성

| 파일 | 내용 |
|---|---|
| `v07_02_basic_call.py` | 질문 1개 보내고 답변 받기 + `termcolor`로 색 넣기 |
| `v07_03_chatbot_1.py` | `while` 반복 + 대화 기록으로 이어서 대화 |
| `v07_03_chatbot_2.py` | `system` 규칙 추가 + `pyfiglet` 시작 화면 |

---

## 8. 자주 만난 오류

| 오류 | 원인 | 해결 |
|---|---|---|
| `GroqError: The api_key client option must be set` | `.env`를 못 찾아서 키가 비어 있음 (디버그 모드는 실행 폴더 기준으로 찾는 경우가 있음) | `load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))`로 위치 지정 |
| `TypeError: ... unexpected keyword argument 'message'` | 매개변수 이름 오타 | `messages` (끝에 `s`) |
| `NameError: name 'pyfiglet' is not defined` | `import`를 안 함 | 맨 위에 `import pyfiglet` |
| `ModuleNotFoundError: No module named '...'` | 라이브러리 설치를 안 함 | `pip install 라이브러리` (groq는 `llm` 환경에 설치됨) |
| `429 Too Many Requests` / `rate limit` | 짧은 시간에 요청이 너무 많거나 하루 한도 초과 | 잠깐 기다렸다 다시, `try/except`로 잡아서 안내 문구 출력 |

---

## 9. 응용 : 환율 챗봇 과제

이 실습을 바탕으로 **Groq + 무료 환율 API**를 합친 환율 챗봇을 만들어 별도 레포로 제출했다.

👉 [261215_bucheon_chatbot_JES](https://github.com/SilverStarGo/261215_bucheon_chatbot_JES)

- 환율 API에서 받은 실제 환율을 `system` 메시지에 넣어 AI가 지어낸 숫자를 말하지 않게 함
- README는 투표 사이트가 읽을 수 있게 `## 기능` 목록과 `SYSTEM_PROMPT = """..."""` 지침 상수로 정리
