# 📊 데이터 수집 (공개 데이터)

> AI 학습에는 예시 사진·영상이 많이 필요하다 — 무료 공개 사이트에서 받는다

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
