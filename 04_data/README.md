# 📊 데이터 수집 (공개 데이터)

> AI 학습에는 예시 사진·영상이 많이 필요하다 — 무료 공개 사이트에서 받거나,
> **웹캠으로 직접 찍어 모으고(cv2 · schedule)**, **증강으로 늘린다(PIL)**

---

## 01. 데이터 수집 — 한눈에 보기

```mermaid
flowchart TD
    A["① 공개 데이터 사이트"] --> B["② 다운로드<br/>CSV · JSON · 이미지"]
    B --> C["③ 내 데이터셋"]
    style C stroke:#9acd32,stroke-width:2px
```

텍스트 버전:

```
① 공개 데이터 사이트
        ↓
② 다운로드 (CSV · JSON · 이미지)
        ↓
③ 내 데이터셋 ✅
```

| 단계 | 내용 |
|:-:|---|
| 1 | 공개 데이터 사이트에서 필요한 데이터 찾기 |
| 2 | CSV · JSON · 이미지 형식으로 다운로드 |
| 3 | 내 데이터셋으로 정리 |

---

## 🗂️ 5가지 공개 데이터 소스

| | 사이트 | 설명 | 링크 |
|:-:|---|---|:-:|
| 🇰🇷 | **AIhub** — aihub.or.kr | 한국 정부가 만든 AI 데이터 모음. 한국어 음성, 이미지, 영상 등 무료로 다운로드 가능 | [바로가기](https://www.aihub.or.kr) |
| 🧍 | **CrowdHuman** — crowdhuman.org | 사람을 탐지하는 AI 학습용 사진 모음. 이미 "어디에 사람이 있는지" 표시가 되어 있음 | [바로가기](https://www.crowdhuman.org) |
| 🏙️ | **서울 열린데이터광장** — data.seoul.go.kr | 서울시의 다양한 실시간 데이터. CCTV 정보, 교통, 인구 등 | [바로가기](https://data.seoul.go.kr) |
| 📷 | **Pexels** — pexels.com | 고화질 사진·영상을 무료로 사용 가능. 상업적 이용도 허용 | [바로가기](https://www.pexels.com) |
| 🌍 | **EarthCam** — earthcam.com | 전 세계 실시간 CCTV 영상. 야외 환경 데이터 수집에 활용 | [바로가기](https://www.earthcam.com) |

---

## 📚 추가 데이터 링크 모음

| | 사이트 | 설명 | 링크 |
|:-:|---|---|:-:|
| 🏛️ | **공공데이터포털** — data.go.kr | 대한민국 정부 부처 공개 데이터 통합 포털. 100,000개 이상 데이터셋 무료 제공 | [바로가기](https://www.data.go.kr) |
| 🏆 | **Kaggle** — kaggle.com/datasets | 수백만 개 공개 데이터셋과 머신러닝 커뮤니티. 데이터 경진대회 및 노트북 환경 제공 | [바로가기](https://www.kaggle.com/datasets) |
| 🤗 | **Hugging Face Datasets** — huggingface.co/datasets | NLP·컴퓨터 비전 등 최신 AI 모델 학습용 데이터셋 허브. 오픈소스 커뮤니티 운영 | [바로가기](https://huggingface.co/datasets) |
| 🎓 | **UCI ML Repository** — archive.ics.uci.edu | 머신러닝 연구용 클래식 데이터셋 689종. 분류·회귀 등 전통 ML 벤치마크 모음 | [바로가기](https://archive.ics.uci.edu) |
| 🔍 | **Google Dataset Search** | 웹상의 2,500만 개 데이터셋을 한 곳에서 검색 가능한 Google 제공 메타 검색 엔진 | [바로가기](https://datasetsearch.research.google.com) |
| 🤖 | **Roboflow Universe** — universe.roboflow.com | 컴퓨터 비전 데이터셋 공유 플랫폼. 200,000개 이상 데이터셋, 1억+ 이미지 보유 | [바로가기](https://universe.roboflow.com) |
| 🖼️ | **Open Images Dataset** — Google | Google이 제공하는 900만 개 이미지 대규모 객체 인식 데이터셋. 라벨·바운딩 박스 포함 | [바로가기](https://storage.googleapis.com/openimages/web/index.html) |
| 🐯 | **COCO Dataset** — cocodataset.org | 객체 감지·분할·캡셔닝용 대규모 컴퓨터 비전 데이터셋. 330,000개 이미지·80개 카테고리 | [바로가기](https://cocodataset.org) |
| 🌐 | **ImageNet** — image-net.org | 1,400만 개 이미지·20,000개 카테고리의 시각 객체 인식 기준 데이터베이스 | [바로가기](https://www.image-net.org) |

---

## 02. 데이터 수집 탐구 (과제)

> 만들고 싶은 서비스를 정하고 **필요한 데이터**를 탐구한다

### 탐구 질문 — 한눈에 보기

```mermaid
flowchart TD
    A["① 서비스<br/>어떤 서비스를 만들고 싶은가?"] --> B["② 필요한 데이터<br/>서비스를 만들려면 어떤 데이터가 필요한가?"]
    B --> C["③ 입력값 · 출력값<br/>입력값 → 내 서비스 → 출력값"]
    C --> D["④ 타겟층<br/>누가 이 서비스를 쓰는가?"]
    D --> E["⑤ 자유 작성<br/>그 외 떠오르는 아이디어 자유롭게"]
    E --> F["⑥ 📎 제출<br/>data_이름.md"]
    style A stroke:#f5b800,stroke-width:2px
    style F stroke:#9acd32,stroke-width:2px
```

텍스트 버전:

```
① 서비스          ← 출발점: 서비스부터 정한다
        ↓
② 필요한 데이터
        ↓
③ 입력값 · 출력값   [입력값] → [내 서비스] → [출력값]
        ↓
④ 타겟층
        ↓
⑤ 자유 작성
        ↓
⑥ 제출 (data_이름.md) ✅
```

### 단계별 탐구 질문

| 단계 | 항목 | 탐구 질문 |
|:-:|---|---|
| 1 | **서비스** | 어떤 서비스를 만들고 싶은가? |
| 2 | **필요한 데이터** | 서비스를 만들려면 어떤 데이터가 필요한가? |
| 3 | **입력값 · 출력값** | 무엇이 들어가서(입력값) 내 서비스를 거쳐 무엇이 나오는가(출력값)? |
| 4 | **타겟층** | 누가 이 서비스를 쓰는가? |
| 5 | **자유 작성** | 그 외 떠오르는 아이디어 자유롭게 |
| 6 | **📎 제출** | `data_이름.md` 파일을 구글 드라이브 제출 폴더에 업로드 |

> 💡 **출발점은 서비스!** 서비스부터 정해야 필요한 데이터, 입력·출력, 타겟층이 따라 정해진다.

### 📎 제출 방법

- **파일명:** `data_이름.md`
- **제출처:** 구글 드라이브 제출 폴더에 업로드

---

## 03. 실습 — 웹캠으로 데이터 직접 모으기

```bash
pip install opencv-python schedule pillow matplotlib
```

### ① 사진 한 장 찍어 저장 (`v04_03_cv2_capture.py`)
```python
save_dir = "04_data/captured_images"
os.makedirs(save_dir, exist_ok=True)          # 폴더가 없으면 만들기

cap = cv2.VideoCapture(0)                     # 0 = 기본 웹캠
success, frame = cap.read()                   # 사진 한 장 (성공 여부, 사진)
if success:
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")   # 20261216_153000 → 겹치지 않는 파일명
    cv2.imwrite(os.path.join(save_dir, f"{timestamp}.jpg"), frame)
cap.release()                                 # 카메라 끄기
```

| 코드 | 역할 |
|---|---|
| `os.makedirs(..., exist_ok=True)` | 폴더가 이미 있어도 오류 없이 넘어감 |
| `cv2.VideoCapture(0)` | 웹캠 켜기 (영상 파일 경로·CCTV 주소도 넣을 수 있음) |
| `cap.read()` | `(success, frame)` 두 값을 돌려줌 |
| `strftime("%Y%m%d_%H%M%S")` | 지금 시간을 글자로 → 파일 이름이 겹치지 않음 |
| `cv2.imwrite(경로, 사진)` | 사진을 파일로 저장 |

### ② 함수로 만들기 (`v04_04_cv2_capture_def.py`)
- 위 코드를 `capture_images()` 함수로 묶어서 **필요할 때마다 호출**할 수 있게 함

### ③ 일정 간격으로 자동 수집 (`v04_05_schdule.py`)
```python
schedule.every(5).seconds.do(capture_images)   # 5초마다 실행 예약

while True:
    schedule.run_pending()   # 시간이 된 작업 실행
    time.sleep(1)            # 1초 쉬기 (CPU 낭비 방지)
```

| 예약 방법 | 뜻 |
|---|---|
| `schedule.every(5).seconds` | 5초마다 |
| `schedule.every(10).minutes` | 10분마다 |
| `schedule.every().hour.at(":30")` | 매시 30분 |
| `schedule.every().day.at("09:00")` | 매일 9시 |
| `schedule.every().monday.at("09:00")` | 매주 월요일 9시 |
| `.tag("고객사")` / `schedule.clear("고객사")` | 이름표를 붙여 두고 그 스케줄만 취소 |

> `v04_05_schdule_lab.py` : 고객사마다 다른 수집 일정(분·시간·일·요일)을 등록하는 실습 (진행 중)
> 끄기 : 터미널에서 `Ctrl + C`

---

## 04. 실습 — 이미지 증강 (`v04_06_augmentation.py`)

사진 한 장을 돌리고, 밝기를 바꾸고, 뒤집어서 **학습 데이터를 여러 장으로 늘리는** 방법

```python
img = Image.open("04_data/captured_images/input.jpg").convert("RGB")   # RGBA → RGB (투명 채널 제거)
```

| 증강 | 코드 | 결과 |
|---|---|---|
| 회전 | `img.rotate(90)` | 90도 회전 |
| 밝기 | `ImageEnhance.Brightness(img).enhance(0.5)` | 밝기 50% |
| 좌우 반전 | `ImageOps.mirror(img)` | 거울처럼 뒤집기 |
| 흐림 | `img.filter(ImageFilter.GaussianBlur(20))` | 흐리게 |
| 흑백 | `img.convert("L")` | 회색조 |

```python
fig, ax = plt.subplots(2, 3, figsize=(20, 10))   # 2행 3열로 6장 한 번에 비교
ax[0, 0].imshow(img); ax[0, 0].set_title("Original"); ax[0, 0].axis("off")
ax[1, 2].imshow(img_bw, cmap="gray", vmin=0, vmax=255)   # 흑백은 cmap="gray" 를 줘야 제대로 보임
plt.show()
img_rotated.save("./img_rotated.jpg")            # 결과 저장
```
> 증강한 데이터는 실제로 05 YOLO 분류 모델 학습에서 데이터를 늘리는 데 쓰인다.

---

## 05. 파일 구성

| 파일 | 내용 |
|---|---|
| `v04_03_cv2_capture.py` | 웹캠으로 사진 한 장 찍어 시간 이름으로 저장 |
| `v04_04_cv2_capture_def.py` | 위 코드를 `capture_images()` 함수로 |
| `v04_05_schdule.py` | `schedule`로 5초마다 자동 촬영 |
| `v04_05_schdule_lab.py` | 고객사별 수집 일정 등록 실습 (진행 중) |
| `v04_06_augmentation.py` | 회전·밝기·반전·흐림·흑백 증강 + 한 화면 비교 |
| `captured_images/` | 모은 사진 |

## 06. 자주 만난 문제

| 문제 | 원인 | 해결 |
|---|---|---|
| `카메라를 찾을 수 없습니다` | 웹캠이 없거나 다른 프로그램이 사용 중 | 다른 앱(줌 등) 끄기, `VideoCapture(1)` 시도 |
| 사진이 엉뚱한 폴더에 저장 | 경로가 터미널 위치 기준 | `woori` 폴더에서 실행 |
| 흑백 사진이 초록색으로 보임 | matplotlib 기본 색상표 | `cmap="gray"` |
| `cannot write mode RGBA as JPEG` | PNG의 투명 채널 | `.convert("RGB")` |
