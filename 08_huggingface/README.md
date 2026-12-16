# 🤗 Hugging Face — AI 모델을 모아 둔 오픈소스 허브

> [huggingface.co](https://huggingface.co)에서 남들이 만든 **AI 모델·데이터셋**을 찾아서,
> 파이썬 `transformers`로 **내 컴퓨터에서 돌려 보거나**, `InferenceClient`로 **HF 서버에서 실행해 보는** 실습
> (실습 : LLM 질문하기 `v08_02_llm.py` · 글자로 이미지 만들기 `v08_03_tti.py`)

---

## 1. 한 줄 요약

**Hugging Face**는 AI 모델과 데이터셋을 올리고 내려받는 **AI계의 깃허브**다.
모델 이름만 알면 `pipeline` 한 줄로 내려받아서 문장 분류, 요약, 번역, 이미지 분류 등을 할 수 있다.

```
[huggingface.co 허브]  ── 모델 파일 내려받기 (처음 1번) ──▶  [내 컴퓨터 캐시]
[내 코드]  ── 입력 (글자·이미지) ──▶  [내 컴퓨터에서 모델 실행]  ──▶  결과
```

| 비교 | Groq (07) | Hugging Face (08) |
|---|---|---|
| 모델이 도는 곳 | Groq 서버 | **내 컴퓨터** (또는 HF 서버) |
| 필요한 것 | API 키 | 라이브러리 설치 (공개 모델은 키 없이도 됨) |
| 인터넷 | 매번 필요 | 처음 내려받을 때만 필요 |

---

## 2. 사이트 둘러보기

| 메뉴 | 내용 |
|---|---|
| **Models** | 공개된 AI 모델 목록. 작업 종류(Tasks), 언어, 라이브러리로 필터링 |
| **Datasets** | 학습·평가용 데이터셋 |
| **Spaces** | 다른 사람이 만든 AI 데모 웹앱 (Gradio, Streamlit 등) — 브라우저에서 바로 체험 |
| **Docs** | `transformers`, `huggingface_hub` 등 공식 문서 |

### 모델 페이지(Model Card) 보는 법
- **모델 이름** : `만든사람/모델이름` 모양 (예: `distilbert/distilbert-base-uncased-finetuned-sst-2-english`)
- **Task 태그** : 어떤 작업을 하는 모델인지 (Text Classification, Translation 등)
- **Use this model** 버튼 : 바로 복사해서 쓸 수 있는 예제 코드
- **Files and versions** : 실제 모델 파일과 크기 (용량이 크면 내려받는 데 오래 걸림)
- **License** : 상업적 사용 가능 여부 확인

---

## 3. 준비하기

### ① 회원가입 + 토큰 발급 (선택)
1. [huggingface.co](https://huggingface.co) 회원가입
2. 오른쪽 위 프로필 → **Settings → Access Tokens** → **Create new token**
3. 권한은 **Read**로 충분 → `hf_`로 시작하는 토큰이 나옴

> 공개 모델은 토큰 없이도 내려받을 수 있다.
> **로그인이 필요한 모델(gated)**, **HF 서버에서 모델 실행(Inference)** 을 쓸 때 토큰이 필요하다.

### ② 라이브러리 설치
```
pip install transformers torch huggingface_hub python-dotenv
```

| 라이브러리 | 역할 |
|---|---|
| `transformers` | 모델 불러오기·실행 (`pipeline`) |
| `torch` | 모델을 실제로 계산하는 엔진 (PyTorch) |
| `huggingface_hub` | 허브에서 파일 받기, 로그인, HF 서버에 질문 보내기 |
| `python-dotenv` | `.env`에서 토큰 불러오기 |

### ③ `.env` 파일에 토큰 넣기
```
HF_TOKEN="hf_발급받은_토큰"
```
> `HF_TOKEN`이라는 이름의 환경변수는 `huggingface_hub`가 **자동으로 찾아서 사용**한다.
> Groq 때처럼 `.env`는 `.gitignore`에 등록해서 깃허브에 올라가지 않게 한다.

---

## 4. pipeline — 한 줄로 모델 쓰기

`pipeline("작업 이름", model="모델 이름")`을 쓰면 **모델 내려받기 → 입력 변환 → 실행 → 결과 정리**를 한 번에 해 준다.

```python
from transformers import pipeline

clf = pipeline("sentiment-analysis",
               model="distilbert/distilbert-base-uncased-finetuned-sst-2-english")
print(clf("I love this movie!"))
# [{'label': 'POSITIVE', 'score': 0.9998}]
```

```mermaid
flowchart LR
    A["입력 문장"] --> B["Tokenizer<br/>글자 → 숫자"]
    B --> C["Model<br/>숫자 계산"]
    C --> D["후처리<br/>숫자 → 라벨·점수"]
    D --> E["결과"]
```

| 부분 | 의미 |
|---|---|
| `"sentiment-analysis"` | 작업 이름 (감정 분석) |
| `model=` | 허브의 모델 이름. 안 적으면 기본 모델을 쓰지만 **경고가 나오니 적어 주는 게 좋다** |
| `label` | 결과 분류 이름 |
| `score` | 확신 정도 (0 ~ 1) |

> 💾 처음 실행할 때 모델을 내려받아 **캐시 폴더**(`C:\Users\사용자\.cache\huggingface`)에 저장한다.
> 두 번째부터는 저장된 파일을 써서 빠르다.

---

## 5. 자주 쓰는 작업(Task)

| 작업 이름 | 하는 일 | 입력 → 출력 |
|---|---|---|
| `sentiment-analysis` (`text-classification`) | 문장 분류 (긍정/부정 등) | 문장 → 라벨 + 점수 |
| `summarization` | 긴 글 요약 | 긴 글 → 짧은 글 |
| `translation` | 번역 | 문장 → 다른 언어 문장 |
| `text-generation` | 이어서 글 쓰기 | 앞부분 → 이어진 글 |
| `fill-mask` | 빈칸 채우기 | `[MASK]`가 있는 문장 → 후보 단어 |
| `question-answering` | 본문에서 답 찾기 | 질문 + 본문 → 답 |
| `zero-shot-classification` | 미리 학습 안 한 라벨로 분류 | 문장 + 라벨 목록 → 라벨별 점수 |
| `image-classification` | 이미지 분류 | 이미지 → 라벨 + 점수 |
| `object-detection` | 물체 찾기 (05 YOLO와 비슷) | 이미지 → 박스 + 라벨 |
| `automatic-speech-recognition` | 음성 → 글자 | 음성 파일 → 문장 |

> 모델 찾는 법 : 사이트 **Models → 왼쪽 Tasks에서 작업 선택 → Languages에서 Korean** → 다운로드 수가 많은 모델부터 써 보기
> 한국어 문장은 한국어(또는 다국어) 모델을 골라야 결과가 제대로 나온다.

---

## 6. 토크나이저와 모델 직접 불러오기

`pipeline` 안에서 일어나는 일을 직접 나눠서 하는 방법.

```python
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import torch

name = "distilbert/distilbert-base-uncased-finetuned-sst-2-english"
tokenizer = AutoTokenizer.from_pretrained(name)                     # 글자 → 숫자 변환기
model = AutoModelForSequenceClassification.from_pretrained(name)    # 분류 모델

inputs = tokenizer("I love this movie!", return_tensors="pt")      # pt = PyTorch 모양
with torch.no_grad():                                              # 학습이 아니라서 계산 기록 끄기
    logits = model(**inputs).logits
pred = logits.argmax(dim=-1).item()                                # 가장 큰 값의 번호
print(model.config.id2label[pred])                                 # 번호 → 라벨 이름
```

| 부분 | 의미 |
|---|---|
| `Auto...` | 모델 이름만 주면 알맞은 종류를 **자동으로** 골라 줌 |
| `from_pretrained` | 허브(또는 캐시)에서 학습된 모델 불러오기 |
| `logits` | 라벨별 점수 (확률로 바꾸기 전 값) |
| `id2label` | 번호 → 라벨 이름 표 |

---

## 7. HF 서버에서 실행하기 (Inference Providers)

모델이 너무 커서 내 컴퓨터로 못 돌릴 때는, Groq처럼 **서버에 질문을 보내고 답만 받을** 수 있다. 이때는 토큰이 필요하다.

```python
import os
from dotenv import load_dotenv
from huggingface_hub import InferenceClient

load_dotenv()
client = InferenceClient(api_key=os.getenv("HF_TOKEN"))

res = client.chat.completions.create(
    model="openai/gpt-oss-20b",
    messages=[{"role": "user", "content": "한 문장으로 자기 소개 해줘"}],
)
print(res.choices[0].message.content)
```

> 07 Groq와 **`messages` 모양이 똑같다.** (`system` / `user` / `assistant`)
> 무료 사용량이 정해져 있으니 사이트의 **Settings → Billing**에서 남은 양을 확인한다.
> 모델 페이지 오른쪽의 **Inference Providers** 칸에 서버 실행을 지원하는지 나와 있다.

---

## 8. 실습 — HF 서버로 LLM 질문 · 이미지 생성

두 실습 모두 모델을 내 컴퓨터에 내려받지 않고, **`InferenceClient`로 HF 서버(Inference Providers)에 요청**해서 결과만 받는다.
그래서 `.env`의 `HF_TOKEN`이 꼭 필요하고, 실행할 때마다 **크레딧**을 쓴다.

### 공통 — `.env` 불러오기
```python
base_dir = os.path.dirname(os.path.abspath(__file__))   # 이 파일이 있는 폴더 (08_huggingface)
load_dotenv(os.path.join(base_dir, "..", ".env"))        # 한 칸 위 폴더(woori)의 .env
```
> `load_dotenv()`만 쓰면 **터미널 위치**에서 `.env`를 찾는다. 다른 폴더에서 실행하면 못 찾아서 `KeyError: 'HF_TOKEN'`이 난다.
> 파일 위치를 기준으로 경로를 만들면 어디서 실행해도 찾을 수 있다.

### 8-1. LLM에게 질문하기 (`v08_02_llm.py`)
```python
client = InferenceClient(api_key=os.environ["HF_TOKEN"])

q = input("질문을 입력해주세요 : ")
completion = client.chat.completions.create(
    model="deepseek-ai/DeepSeek-V3.2",
    messages=[{"role": "user", "content": q}],
)
print(completion.choices[0].message.content)
```

| 부분 | 의미 |
|---|---|
| `InferenceClient(api_key=...)` | HF 서버에 요청을 보내는 클라이언트. `provider`를 안 쓰면 알맞은 서버를 자동으로 고름 |
| `model="deepseek-ai/DeepSeek-V3.2"` | 질문에 답할 LLM (`만든사람/모델이름`) |
| `messages` | 07 Groq와 같은 대화 모양. `"content": q`처럼 **입력 변수**를 넣어야 내 질문이 들어감 |
| `.choices[0].message.content` | 답변 글자만 꺼내기 (`.message`를 빼먹으면 오류) |

### 8-2. 글자로 이미지 만들기 — Text to Image (`v08_03_tti.py`)
```python
client = InferenceClient(provider="fal-ai", api_key=os.environ["HF_TOKEN"])

q = input("생성할 이미지를 설명해주세요 : ")
image = client.text_to_image(q, model="black-forest-labs/FLUX.1-dev")   # 결과 = PIL 이미지

save_path = os.path.join(base_dir, "tti_result.jpg")   # 이 파일과 같은 폴더에 저장
image.save(save_path)
```

| 부분 | 의미 |
|---|---|
| `provider="fal-ai"` | 이미지 모델을 실제로 돌려 주는 서버 회사 |
| `text_to_image(설명, model=...)` | 설명 글 → 이미지. 결과는 PIL 이미지라 `.save()`로 바로 저장 |
| `FLUX.1-dev` | 고화질 이미지 모델 (빠르고 싼 모델은 `FLUX.1-schnell`) |
| 영어로 설명하기 | 이미지 모델은 영어 설명을 더 잘 알아들음 |

**실행 결과** (`tti_result.jpg`) — 노트북 앞에 앉은 주황색 고양이

![tti 결과](tti_result.jpg)

### 8-3. 실습하면서 고친 것

| 문제 | 원인 | 고친 방법 |
|---|---|---|
| `KeyError: 'HF_TOKEN'` | `.env`를 터미널 위치에서 찾음 | 파일 위치 기준 경로로 `load_dotenv` |
| 내 질문이 안 들어감 | `content`에 고정 문장이 들어 있음 | `"content": q` |
| 답변 출력 오류 | `.choices[0].content` | `.choices[0].message.content` |
| 이미지가 엉뚱한 폴더에 저장 | 저장 경로가 터미널 위치 기준 | `os.path.join(base_dir, ...)` |
| `402 Payment Required` | 계정의 무료 크레딧을 다 씀 | 크레딧이 남은 계정의 새 토큰을 `.env`에 등록 |

> 토큰은 따옴표가 있어도 없어도 된다 (`HF_TOKEN=hf_...` / `HF_TOKEN="hf_..."`). `.env`는 절대 깃허브에 올리지 않는다.

### 8-4. 과제 — HF 모델로 만든 웹 서비스
위 두 실습(LLM + 이미지 생성)을 합쳐 Streamlit 웹 서비스로 만들었다.
- 레포 : [261216_bucheon_huggingface_JES](https://github.com/SilverStarGo/261216_bucheon_huggingface_JES) — 🛋️ 방 인테리어 상상
- DeepSeek-V3.2로 인테리어 계획(JSON) → FLUX.1로 상상도 → FLUX.1-Kontext로 추가 요청만 고치기 → Qwen3-VL 비전 AI로 가구 위치 파악
- 429 / 402 오류 구분, 대체 모델(gpt-oss-20b), `max_tokens`, 대화 기록 자르기 등 토큰 대응

---

## 9. 로그인 (터미널)

토큰을 `.env` 대신 컴퓨터에 저장해 두는 방법.

```
hf auth login
```
> 토큰을 붙여 넣으면 된다. `hf auth whoami`로 로그인된 계정을 확인할 수 있다.
> 예전 자료의 `huggingface-cli` 명령어는 최신 버전(2.x)에서는 없어졌고 `hf`로 바뀌었다.

---

## 10. 자주 만나는 오류

| 오류 | 원인 | 해결 |
|---|---|---|
| `ModuleNotFoundError: No module named 'transformers'` | 설치 안 함 | `pip install transformers` |
| `... requires PyTorch ...` / `None of PyTorch, TensorFlow ... have been found` | 계산 엔진이 없음 | `pip install torch` |
| `401 Unauthorized` / `GatedRepoError` | 토큰이 없거나, 로그인이 필요한 모델 | 토큰 발급 + 모델 페이지에서 사용 동의(Agree) |
| `402 Payment Required` / `Purchase pre-paid credits ...` | HF 서버 실행(Inference Providers)의 **무료 사용량(크레딧)을 다 씀** — 큰 모델일수록 빨리 닳음 | 다음 달 초기화까지 기다리기, 크레딧 구매·PRO 구독, 또는 작은 모델을 내 컴퓨터에서 `pipeline`으로 실행 |
| `OSError: ... is not a valid model identifier` | 모델 이름 오타 | 모델 페이지에서 이름 복사 버튼으로 복사 |
| `To support symlinks on Windows, you either need to activate Developer Mode ...` | 윈도우에서 캐시 바로가기(심볼릭 링크)를 못 만든다는 **경고** | 무시해도 실행은 된다 (캐시 용량만 조금 더 씀) |
| 처음 실행이 아주 느림 | 모델 내려받는 중 | 기다리기 (두 번째부터 캐시 사용) |
| 디스크 용량 부족 | 캐시에 모델이 쌓임 | `hf cache ls`로 확인, `hf cache rm 모델이름`으로 정리 |

---

## 11. 파일 구성

| 파일 | 내용 |
|---|---|
| `README.md` | Hugging Face 정리 (이 문서) |
| `v08_02_llm.py` | HF 서버의 LLM(DeepSeek-V3.2)에게 질문하고 답 받기 |
| `v08_03_tti.py` | 설명 글로 이미지 만들기 (FLUX.1-dev, fal-ai) |
| `tti_result.jpg` | `v08_03_tti.py` 실행 결과 이미지 |
| `../.env` | `HF_TOKEN` 저장 (woori 폴더, 깃허브에 올리지 않음) |

---

## 참고 사이트
- [Hugging Face 허브](https://huggingface.co)
- [Transformers 문서](https://huggingface.co/docs/transformers)
- [Pipelines 문서](https://huggingface.co/docs/transformers/main_classes/pipelines)
- [Inference Providers 문서](https://huggingface.co/docs/inference-providers)
- [Hugging Face LLM 강좌 (한국어 지원)](https://huggingface.co/learn/llm-course)
