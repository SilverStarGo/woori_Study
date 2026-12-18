# 📺 Streamlit — 파이썬만으로 만드는 AI 웹 앱

> HTML·CSS·JS 없이 **파이썬 코드만으로** 웹 화면을 만들고,
> CCTV 영상에 **YOLO 실시간 탐지** 결과와 **실시간 그래프**를 띄워 보는 실습

---

## 1. 한 줄 요약

**Streamlit**은 파이썬 코드를 그대로 웹 화면으로 바꿔 주는 도구다.
`st.title()`, `st.image()` 같은 함수를 위에서 아래로 적으면 그 순서대로 화면에 쌓이고,
`streamlit run 파일명.py` 한 줄로 브라우저에서 바로 열린다.

```
[CCTV 스트림] ──cv2로 한 장씩──▶ [YOLO 탐지] ──박스 그린 사진──▶ [st.empty() 액자에 덮어쓰기] ──▶ 브라우저
```

---

## 2. 설치 & 실행

```bash
pip install streamlit
```

```bash
cd C:\Users\Woori\Desktop\woori                       # yolo11n.pt 가 있는 폴더에서 실행
streamlit run 11_streamlit/v11_02_streamlit_basic.py
```

- 실행하면 브라우저가 자동으로 열림 (안 열리면 `http://localhost:8501`)
- 끄기 : 터미널에서 `Ctrl + C`
- ⚠ `python 파일.py`로 실행하면 화면이 안 뜸 → 꼭 **`streamlit run`**
- ⚠ `streamlit run`만 쓰고 파일명을 빼면 `File does not exist: streamlit_app.py` 오류
- ⚠ 8501 포트를 이미 쓰고 있으면 8502, 8503… 으로 열림

---

## 3. 주요 `st.*` 함수

| 함수 | 역할 |
|---|---|
| `st.set_page_config()` | 페이지 레이아웃·제목 설정 (**반드시 코드 맨 위**) |
| `st.title()` | 앱 제목 표시 |
| `st.empty()` | 나중에 내용을 채울 **빈 공간(액자) 예약** |
| `st.columns(n)` | 화면을 n개 컬럼으로 나누기 |
| `st.warning()` | 노란 경고 메시지 출력 |
| `placeholder.image()` | 예약한 공간에 이미지(프레임)를 덮어쓰기 |
| `placeholder.bar_chart()` | 예약한 공간에 막대 그래프를 덮어쓰기 |
| `st.button()` · `st.sidebar` | 버튼, 사이드바 같은 조작 위젯 |
| `@st.cache_resource` | 무거운 자원(AI 모델)을 한 번만 불러와 재사용 |

---

## 4. 기본 CCTV 실시간 탐지 (`v11_02_streamlit_basic.py`)

### 6단계 레시피
1. **페이지 설정** : `st.set_page_config(layout="wide")`, `st.title()`
2. **영상 액자 자리 비워 두기** : `frame_placeholder = st.empty()`
3. **CCTV 연결** : `cv2.VideoCapture("...m3u8")` (m3u8 = 실시간 방송 주소)
4. **YOLO 모델 불러오기** : `YOLO("yolo11n.pt")` (이미 학습된 가장 작은 YOLO 모델)
5. **프레임마다 탐지·표시** : 사진 한 장 읽기 → `model(frame)` → `results[0].plot()` → 액자에 덮어쓰기
6. **끝나면 정리** : `cap.release()`

```python
while cap.isOpened():
    success, frame = cap.read()            # 영상에서 사진 한 장
    if not success:
        st.warning("프레임 읽기 실패")
        break
    results = model(frame)                 # YOLO 탐지
    annotated_frame = results[0].plot()    # 찾은 사물에 네모 박스
    frame_placeholder.image(annotated_frame, channels="BGR")   # 같은 자리에 계속 덮어쓰기
cap.release()
```

| 코드 | 역할 |
|---|---|
| `st.empty()` + 루프 안 `.image()` | 같은 자리에 사진을 계속 갈아 끼워서 **영상처럼 보이게** 함 |
| `channels="BGR"` | OpenCV 색 순서가 BGR이라, 안 쓰면 색이 뒤바뀌어 보임 |
| `results[0]` | 사진 1장을 넣어도 결과가 리스트로 나와서 첫 번째를 꺼냄 |

**실행 결과** : 도로 CCTV 영상 위에 `car 0.59`, `bus 0.38`처럼 탐지한 차량에 박스와 신뢰도가 실시간으로 표시됨

- 이 컴퓨터는 CPU로 추론해서 영상이 조금 끊겨 보일 수 있음
- 터미널에 매 프레임 YOLO 로그가 찍히는 건 정상
- 브라우저 탭을 닫으면 그 화면의 처리도 멈춤

---

## 5. 위아래 레이아웃 + 실시간 그래프 (`v11_03_streamlit_graph.py`)

위에는 **CCTV 영상**, 아래에는 **탐지한 사물 개수 막대 그래프**를 매 프레임 갱신

```python
frame_box = st.empty()     # 위 : 영상 액자
chart_box = st.empty()     # 아래 : 그래프 액자 (적은 순서대로 위 → 아래)

@st.cache_resource
def load_model():
    return YOLO("yolo11n.pt")
model = load_model()

# 루프 안에서
result = model(frame)[0]
labels = [model.names[int(c)] for c in result.boxes.cls]   # 번호 → 이름, 예: ["car", "person", "car"]
frame_box.image(result.plot(), channels="BGR")
counts = pd.Series(labels, dtype=str).value_counts()       # 이름별 개수 : car 2, person 1
chart_box.bar_chart(counts)
```

### labels가 그래프가 되기까지

| 단계 | 구조 | 예시 |
|---|---|---|
| `labels` | 리스트 (값만 순서대로) | `["car", "person", "car"]` |
| ① `pd.Series(labels, dtype=str)` | 이름표(index) + 값으로 된 한 줄 표 | `0 car` / `1 person` / `2 car` |
| ② `.value_counts()` | index = 사물 이름, 값 = 개수 (많은 순) | `car 2` / `person 1` |
| ③ `chart_box.bar_chart(counts)` | index → 가로축, 값 → 세로축 | 막대 car 2칸 · person 1칸 |

- `dtype=str` : 탐지가 0개(빈 리스트)여도 오류가 나지 않게 함
- `result.boxes.cls` : 탐지한 사물의 클래스 번호 → `model.names[...]`로 이름 변환
- `@st.cache_resource` : 화면이 다시 실행돼도 모델은 한 번만 불러옴

---

## 6. 용어 정리

| 용어 | 뜻 |
|---|---|
| **Streamlit** | 파이썬 코드로 웹 앱을 만드는 라이브러리 |
| **placeholder (`st.empty()`)** | 나중에 내용을 채우거나 계속 바꿔 끼울 빈 자리 |
| **m3u8** | 인터넷 실시간 방송(HLS) 주소 형식 |
| **프레임 (frame)** | 영상을 이루는 사진 한 장 |
| **BGR** | OpenCV가 쓰는 색 순서 (파랑·초록·빨강). 보통 이미지는 RGB |
| **YOLO** | 사진 한 장을 한 번만 보고 사물 위치와 종류를 찾는 탐지 모델 |
| **캐시 (cache)** | 한 번 불러온 것을 저장해 두고 다시 쓰는 것 |

---

참고 : [Streamlit 학습 허브](https://261207-260126-bucheon.vercel.app/streamlit.html) · [Streamlit 공식 문서](https://docs.streamlit.io)
