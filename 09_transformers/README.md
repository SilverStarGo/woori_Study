# 🤖 Transformers — 문장을 이해하는 AI

> Hugging Face `transformers`의 **`pipeline`** 한 줄로
> 문장 유사도 · 감정 분석 · 텍스트 생성 · 요약 · 번역을 해 보는 실습

---

## 1. 한 줄 요약

**`pipeline("태스크명", model="모델ID")`** 한 줄이면 모델 다운로드 → 토크나이즈 → 추론 → 후처리까지 자동으로 묶어 준다.
모델은 처음 실행할 때 한 번 내려받아 캐시(`~/.cache`)에 저장되고, 그다음부터는 바로 불러온다.

```
문장 ──▶ 토크나이즈(조각내기) ──▶ 모델 추론 ──▶ 후처리(softmax 등) ──▶ 결과(label·score·text)
```

| 번호 | 실습 | 영어 모델 | 결과 |
|---|---|---|---|
| 01 | 문장 유사도 | `all-MiniLM-L6-v2` (SentenceTransformer) | 유사도 숫자 (-1 ~ 1) |
| 02 | 감정 분석 | 기본 모델 (`distilbert-sst2`) | POSITIVE / NEGATIVE + 점수 |
| 03 | 텍스트 생성 | `gpt2` | 이어 쓴 문장 |
| 04 | 영문 요약 | `t5-small` | 영어 요약 |
| 05 | 요약 + 번역 | `t5-small` + MyMemory | 한국어 요약 |

---

## 2. 설치

```bash
pip install "transformers<5" "sentence-transformers<6"   # 버전 고정
pip install deep-translator                              # 05번 번역용
```

---

## 3. 실습 내용

### 01. 문장 유사도 — 임베딩 & 코사인 유사도
- `SentenceTransformer`가 문장을 **숫자 384개(384차원 벡터)** 로 바꾼다 = **임베딩**
- 두 벡터(화살표)의 **각도**를 비교하는 **코사인 유사도**로 의미가 얼마나 비슷한지 계산
  - `1` : 같은 의미 · `0` : 상관없음 · `-1` : 반대 의미
  - 화살표 길이는 무시하고 방향만 보기 때문에 문장 길이의 영향을 받지 않음
- 어순만 다른 문장(`He is reading a book in the library` / `He is at the library reading a book`) → **약 0.94**
- 전혀 다른 문장(`The cat is sleeping on the sofa` / `Tomorrow, I have a math exam at school`) → **약 0.12**

```python
from sentence_transformers import SentenceTransformer, util
model = SentenceTransformer("all-MiniLM-L6-v2")
emb1 = model.encode(sen1, convert_to_tensor=True)
emb2 = model.encode(sen2, convert_to_tensor=True)
cos_sim = util.pytorch_cos_sim(emb1, emb2)
print(f"두 문장의 유사도 : {cos_sim.item():.4f}")   # .item() → 텐서를 파이썬 숫자로
```

### 02. 감정 분석 — Sentiment Analysis
- `pipeline("sentiment-analysis")` → 태스크명만 주면 검증된 기본 모델이 자동으로 붙음
- 결과는 `[{'label': ..., 'score': ...}]` 리스트
  - `label` : POSITIVE(긍정) / NEGATIVE(부정)
  - `score` : 0~1 확률 (softmax를 거친 값, 1에 가까울수록 확신)
- ⚠ 한계 : 영어 전용, 중립·복합 감정은 구분 못 함 (기본 모델 기준)

### 03. 텍스트 생성 — GPT-2
- 입력 문장(시드)을 받아 **다음 토큰을 하나씩 예측해서 이어 붙임** → 자동 글짓기

| 옵션 | 역할 |
|---|---|
| `max_new_tokens` | 새로 만들 토큰 수 상한 (안 정하면 길이 폭주 위험) |
| `num_return_sequences` | 같은 입력으로 만들 문장 후보 개수 |
| `truncation` | 입력이 최대 길이(1024 토큰)를 넘으면 자르기 |

- ⚠ 한계 : 한국어 약함, 내용이 사실인지 보장 안 됨

### 04. 영문 요약 — T5-small
- **인코더-디코더** 구조
  - 인코더 : 문장 전체의 뜻을 숫자 벡터로 압축 ("글자 → 숫자")
  - 디코더 : 그 벡터를 보고 토큰을 하나씩 이어 붙여 요약문 생성 ("숫자 → 글자")
- T5는 모든 작업을 "텍스트 → 텍스트"로 처리하고, `summarize: ` 같은 **태스크 접두사**로 할 일을 구분
  (`pipeline("summarization")`이 접두사를 자동으로 붙여 줌)
- `min_length` / `max_length` : 요약 길이(토큰), `do_sample=False` : 매번 같은 결과
- ⚠ 한계 : 영어 전용

### 05. 요약 + 한국어 번역 — MyMemoryTranslator
- T5 영어 요약 결과를 `deep_translator`의 **MyMemoryTranslator**로 한국어 번역 → 영어 모델의 한계 보완

```python
from deep_translator import MyMemoryTranslator
MyMemoryTranslator(source="en-US", target="ko-KR").translate(sum_text)
```

| 번역기 | 언어 코드 | 무료 한도 | 상태 |
|---|---|---|---|
| GoogleTranslator | `'en'` → `'ko'` | 초당 5회 (IP 기준) | 강의장 IP 차단 (TooManyRequests) |
| MyMemoryTranslator | `'en-US'` → `'ko-KR'` | IP당 하루 5,000자 | 정상 동작 |

- ⚠ 언어 코드는 `'en-US'`, `'ko-KR'` 형식 (`'en'`, `'ko'`는 `LanguageNotSupportedException`)
- ⚠ `target` 철자 주의 : `traget`으로 쓰면 목표 언어가 기본값 `en`이 되어 같은 오류가 남

---

## 4. 한국어 실습 과제 (`kor/` 폴더)

영어 실습 파일을 복사해 파일명의 `_en_` → `_kor_`로 바꾸고, **입력 문장을 한국어로 + 한국어 모델로 교체**

| 파일 | 한국어 모델 | 바꾼 점 · 결과 |
|---|---|---|
| `v09_01_sen_kor_similar.py` | `jhgan/ko-sroberta-multitask` | 모델명만 교체 → 비슷한 두 문장 유사도 **0.8886** |
| `v09_02_sen_kor_senti.py` | `tabularisai/multilingual-sentiment-analysis` | 라벨 **5단계** (Very Negative ~ Very Positive), 문장 리스트로 한 번에 분석 |
| `v09_03_sen_kor_generation.py` | `skt/kogpt2-base-v2` | `repetition_penalty=1.5`로 같은 말 반복 억제 |
| `v09_04_sen_kor_summary.py` | `eenzeenee/t5-base-korean-summarization` | 원문도 한국어 글로 교체 |
| `v09_05_sen_kor_summary_trans.py` | 위 요약 모델 + MyMemory | 한국어 요약 → **영어 번역** (`ko-KR` → `en-US`) |

**실습하면서 알게 된 점**
- 영어 전용 모델(`t5-small`)에 한국어를 넣으면 한글이 모두 사라지고 숫자·기호만 남는다
- 감정 분석 5단계 모델은 확률을 5개로 나누기 때문에 1등 점수가 0.4 안팎으로 낮게 나오기 쉽다
- 긴 문장에 부정적인 낱말(막막해, 흔들리지 않게)이 섞이면 긍정문도 Negative로 나올 수 있다
- `text = ...`를 두 번 쓰면 마지막 문장만 남는다 → 여러 문장은 **리스트**로 넣고 `for`문으로 결과 출력

---

## 5. 용어 정리

| 용어 | 뜻 |
|---|---|
| **임베딩 (Embedding)** | 문장·단어를 숫자 좌표로 바꾸기. 의미가 비슷하면 좌표도 가까움 |
| **코퍼스 (Corpus)** | AI 학습용 텍스트 창고 (인터넷·위키·뉴스 등 수십억 문장) |
| **토크나이즈 (Tokenize)** | 문장을 작은 조각(토큰)으로 쪼개기 |
| **트랜스포머 (Transformer)** | 2017년 구글이 발표한 AI 구조. 단어끼리의 관계를 한꺼번에 살핌 (ChatGPT·번역기의 기반) |
| **벡터 / 텐서** | 벡터 = 숫자를 한 줄로 늘어놓은 것, 텐서 = 이를 N차원으로 넓힌 그릇 (PyTorch 데이터 형식) |
| **Softmax** | 모델의 날숫자를 합이 1인 0~1 확률로 바꾸는 함수 (예: `[2.0, 1.0, 0.1]` → `[0.66, 0.24, 0.10]`) |
| **인코더 / 디코더** | 인코더 = 글자 → 의미 벡터, 디코더 = 의미 벡터 → 글자 |
| **태스크 접두사** | 모델에게 할 일을 알려 주는 머리말 (`summarize: `, `translate English to Korean: `) |
| **태스크명** | `pipeline("summarization")`처럼 첫 인자로 넣는 할 일 이름 |
| **모델 ID** | `작성자/모델명` 형식, Hugging Face 모델 주소의 뒷부분 (예: `skt/kogpt2-base-v2`) |
| **TooManyRequests (429)** | 짧은 시간에 요청이 너무 많아 서버가 거절하는 응답 |

---

참고 : [Transformers 학습 허브](https://261207-260126-bucheon.vercel.app/transformers.html) · [Hugging Face Models](https://huggingface.co/models)
