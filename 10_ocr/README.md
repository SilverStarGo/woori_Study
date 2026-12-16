# 🔍 OCR — 이미지에서 글자를 읽어 내는 AI 눈

> 구글 **Tesseract** 엔진을 파이썬 **pytesseract**로 불러서
> 사진 속 글자(문서·간판·영수증)를 텍스트로 바꿔 보는 실습

---

## 1. 한 줄 요약

**OCR (Optical Character Recognition, 광학 문자 인식)** 은 이미지 속 글자를 읽어서 문자열로 바꾸는 기술이다.
`pytesseract.image_to_string(이미지, lang="언어")` 한 줄이면 사진에서 글자를 뽑을 수 있다.

```
이미지 파일 ──▶ PIL로 열기 ──▶ (전처리) ──▶ Tesseract OCR ──▶ 텍스트 ──▶ (후처리)
```

| 구성 | 역할 |
|---|---|
| **Tesseract-OCR** | 실제로 글자를 읽는 엔진 (프로그램, 따로 설치) |
| **pytesseract** | 파이썬에서 Tesseract를 부르는 통역사 |
| **PIL (pillow)** | 사진 파일을 열고 고치는 파이썬 이미지 도구 |

---

## 2. 설치

**① Tesseract-OCR 프로그램 설치 (Windows)**
- 설치 파일 : https://github.com/UB-Mannheim/tesseract/wiki
- 기본 설치 경로 : `C:/Program Files/Tesseract-OCR/tesseract.exe`
- 한국어를 읽으려면 **한국어 언어팩(`kor.traineddata`)** 이 `tessdata` 폴더에 있어야 함

**② 파이썬 라이브러리 설치**
```bash
pip install pytesseract pillow
```

---

## 3. 기본 사용법 — 4단계 (`v10_02_ocr_img.py`)

```python
import pytesseract
from PIL import Image

# 1. Tesseract 실행 파일 경로 지정
pytesseract.pytesseract.tesseract_cmd = "C:/Program Files/Tesseract-OCR/tesseract.exe"

# 2. 이미지 불러오기
image = Image.open("10_ocr/ocr.png")

# 3. OCR 수행
results = pytesseract.image_to_string(image, lang="eng")

# 4. 결과 출력
print(results)
```

| 코드 | 역할 |
|---|---|
| `pytesseract.tesseract_cmd` | Tesseract 실행 파일 위치 알려 주기 |
| `Image.open(경로)` | PIL로 사진 파일 열기 |
| `image_to_string(image, lang)` | 사진에서 글자를 뽑아 문자열로 돌려줌 |
| `lang="eng"` | OCR이 쓸 언어 지정 (언어팩 설치 필수) |

- `ocr.png` (영어 문단) → 줄바꿈까지 원문 그대로 정확하게 인식

---

## 4. lang 옵션

| lang 값 | 설명 |
|---|---|
| `eng` | 영어 (기본값) |
| `kor` | 한국어 (한국어 언어팩 필요) |
| `eng+kor` | 영어 + 한국어 동시 인식 (`+`로 여러 언어 연결) |
| `chi_sim` | 중국어 간체 |
| `jpn` | 일본어 |

- 결과에 줄바꿈(`\n`)과 공백이 섞여 나옴 → `.strip()`으로 앞뒤 공백 정리
- 해상도가 낮거나 글꼴이 특이하면 인식률이 떨어짐 → **전처리**(흑백 변환·크기 조정)로 개선
- 더 똑똑한 대안 : **EasyOCR**, **PaddleOCR** (딥러닝 기반)

---

## 5. 한글 OCR 실습 (`v10_03_ocr_kor.py`)

실습 이미지 `ocr_receipt.png` (카페 영수증 : 한글 + 숫자 + 쉼표 + 날짜 + 점선)

```
카페 영수증
아메리카노 2잔      9,000원
카페라떼 1잔       5,500원
치즈케이크 1개     6,800원
-----------------------------
합계              21,300원
2026-12-16 15:42  부천점
```

### 5-1. lang 비교

| 항목 | `lang="kor"` | `lang="eng+kor"` |
|---|---|---|
| 한글 띄어쓰기 | ✅ 정상 | ❌ 글자 사이에 빈칸 (`카 페`, `치 즈`, `부 전 점`) |
| `원` | ✅ 정상 | ❌ `2!`로 잘못 읽음 |
| 부천점 | ❌ `부전점` (`천` ↔ `전` 혼동) | ❌ `부 전 점` |
| 빈칸 | ⚠ `_`로 읽음 (2곳) | ⚠ `_`로 읽음 (1곳) |
| 점선 `-----` | ❌ 사라짐 | ❌ 사라짐 |

→ **한글 위주의 이미지는 `kor`가 더 정확**하다. `eng+kor`는 영어 단어가 많이 섞인 이미지에 쓰는 게 좋다.

### 5-2. 전처리 — 흑백 → 2배 확대 → 이진화

```python
image = image.convert("L")                                                # 흑백(회색조)
image = image.resize((image.width * 2, image.height * 2), Image.LANCZOS)  # 2배 확대
image = image.point(lambda p: 255 if p > 160 else 0)                      # 이진화 (흰색 / 검은색)
```

| 코드 | 역할 |
|---|---|
| `convert("L")` | 색을 없애고 밝기(Luminance)만 남김 |
| `resize(..., Image.LANCZOS)` | 글자를 크게 키워 획을 또렷하게 (뭉개지지 않게 확대) |
| `point(lambda p: ...)` | 픽셀 밝기가 160보다 크면 흰색(255), 아니면 검은색(0) → 회색 없애기 |

**결과 (`lang="kor"` + 전처리)**
```
카페 영수증
아메리카노 2잔 _9,000원
카페라떼 1잔    5,500원
치즈케이크 1개 _ 6,800원
합계         21,300원
2026-12-16 15:42 부천점
```
- ✅ `부전점` → **`부천점`** 으로 바르게 인식, 불필요한 빈 줄도 사라짐
- ⚠ 흑백 + 확대만 하고 **이진화를 빼면 오히려 나빠짐** (합계가 `21,30`으로 잘림) → 전처리는 단계를 골라서 써야 함
- ⚠ 빈칸을 `_`로 읽는 문제와 점선이 사라지는 문제는 남음

### 5-3. 후처리 — 결과 글자 다듬기

```python
results = results.replace("_", "").strip()   # 잘못 읽은 밑줄 지우기 + 앞뒤 공백 정리
```
- 이미지로 못 고친 문제는 결과 문자열을 고쳐서 해결
- 단, 진짜 밑줄이 있는 이미지에서는 그 밑줄도 지워지니 주의

---

## 6. 정리 — OCR 실습 흐름

1. **기본 실행** : 경로 지정 → 이미지 열기 → `image_to_string` → 출력
2. **언어 옵션 비교** : `kor` vs `eng+kor`
3. **전처리** : 이미지를 고쳐서 인식률 높이기 (흑백 · 확대 · 이진화)
4. **후처리** : 결과 글자 다듬기 (`replace`, `strip`)

| 파일 | 내용 |
|---|---|
| `v10_02_ocr_img.py` | 영어 이미지 OCR (`lang="eng"`) |
| `v10_03_ocr_kor.py` | 한글 이미지 OCR + lang 비교 + 전처리 |
| `ocr.png` | 영어 문단 실습 이미지 |
| `ocr_kor.png` | 한글 문단 실습 이미지 |
| `ocr_receipt.png` | 한글 영수증 실습 이미지 |

---

참고 : [OCR 학습 허브](https://261207-260126-bucheon.vercel.app/ocr.html) · [Tesseract (UB Mannheim)](https://github.com/UB-Mannheim/tesseract/wiki)
