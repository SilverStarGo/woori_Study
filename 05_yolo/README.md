# 🎯 YOLO — 사진·영상 속 물체를 찾는 AI

> **Ultralytics YOLO11**로 분류 · 탐지 · 자세 · 분할부터
> CCTV 실시간 탐지, 추적 · 히트맵 · 구역 카운팅 · 속도 측정, SAHI · SAM까지 해 보는 실습

---

## 1. 한 줄 요약

**YOLO (You Only Look Once)** 는 사진을 **한 번만 보고** 어디에 무엇이 있는지 찾는 모델이다.
`model = YOLO("모델.pt")` → `results = model(이미지)` → `results[0].plot()` 세 줄이면 결과 그림이 나온다.

```bash
pip install ultralytics
```

```
이미지·영상·CCTV ──▶ YOLO 추론 ──▶ results (박스·라벨·신뢰도) ──▶ plot() 그림 / 저장 / 화면 출력
```

---

## 2. 4가지 작업 (`01_basic`)

| 파일 | 작업 | 모델 | 결과 |
|---|---|---|---|
| `v05b_02_cls.py` | **분류** (Classification) | `yolo11n-cls.pt` | 사진 전체가 무엇인지 (1000개 클래스) |
| `v05b_03_det.py` | **탐지** (Detection) | `yolo11n.pt` | 물체마다 네모 박스 + 이름 (COCO 80개 클래스) |
| `v05b_04_pose.py` | **자세** (Pose) | `yolo11n-pose.pt` | 사람 관절 점 17개 |
| `v05b_05_seg.py` | **분할** (Segmentation) | `yolo11n-seg.pt` | 물체 모양대로 색칠 |

```python
model = YOLO("yolo11n.pt")
results = model("05_yolo/01_basic/det_input.jpg")
cv2.imwrite("./result_image_det.jpg", results[0].plot())
```

**모델 크기** : `n` → `s` → `m` → `l` → `x` (뒤로 갈수록 정확하지만 느림, `yolo11x.pt`는 CPU에서 많이 느림)

---

## 3. 추론 옵션 (`v05b_07` ~ `v05b_09`)

| 옵션 | 뜻 | 예 |
|---|---|---|
| `save=True` | 결과를 `runs/detect/predict...`에 자동 저장 | |
| `conf=0.1` | 이 신뢰도 이상만 표시 | 낮추면 더 많이, 높이면 확실한 것만 |
| `max_det=3` | 최대 탐지 개수 | |
| `classes=[0, 2]` | 원하는 클래스만 | 0 = person, 2 = car |
| `iou=0.01` | 겹친 박스를 얼마나 합칠지 | |
| `save_txt=True` | 박스 좌표를 txt로 저장 | |
| `visualize=True` | 모델 내부 특징 맵 저장 | |
| `verbose=False` | 터미널 로그 끄기 | 실시간 영상에서 유용 |

> 클래스 번호는 `print(model.names)`로 확인 → `{0: 'person', 1: 'bicycle', 2: 'car', ...}`

---

## 4. 영상 · CCTV 실시간 탐지 (`v05b_10` ~ `v05b_12`)

```python
cap = cv2.VideoCapture("https://strm3.spatic.go.kr/live/423.stream/playlist.m3u8")   # CCTV 주소
while cap.isOpened():
    success, frame = cap.read()            # 사진 한 장
    if not success: break
    results = model(frame, conf=0.3, verbose=False)
    cv2.imshow("CCTV YOLO", results[0].plot())
    if cv2.waitKey(1) & 0xFF == ord('q'):  # q 누르면 종료
        break
cap.release(); cv2.destroyAllWindows()
```

**`v05b_12_puttext.py`** — 탐지 개수에 따라 화면에 상태 글자 표시

| 탐지 수 | 상태 | 색 (BGR) |
|---|---|---|
| 10개 이상 | Danger | `(0, 0, 255)` 빨강 |
| 5개 이상 | Warning | `(0, 255, 255)` 노랑 |
| 그 외 | Safe | `(255, 0, 0)` 파랑 |

```python
count = len(results[0].boxes)
cv2.putText(annotated_frame, f"Detected : {count}, {status}", (10, 30),
            cv2.FONT_HERSHEY_SIMPLEX, 1, color, 2)
```
> OpenCV 색은 RGB가 아니라 **BGR** 순서

---

## 5. Solutions — 응용 기능 (`02_advance`)

| 파일 | 기능 | 핵심 코드 |
|---|---|---|
| `v05a_01_track.py` | **추적** — 같은 물체에 같은 ID | `model.track(frame, persist=True)` |
| `v05a_02_heatmap.py` | **히트맵** — 많이 지나간 곳 색칠 | `solutions.Heatmap(colormap=cv2.COLORMAP_HSV)` |
| `v05a_03_alarm.py` | **보안 알람** — 일정 수 이상 감지 시 캡처 메일 | `solutions.SecurityAlarm` 상속해 메일 내용 바꾸기 |
| `v05a_04_blur.py` | **얼굴 블러** | `solutions.ObjectBlurrer(model="yolov11n-face.pt", blur_ratio=0.3)` |
| `v05a_05_distance.py` | **거리 측정** — 두 물체 클릭 | `solutions.DistanceCalculation` + `setMouseCallback` |
| `v05a_06_distance_status.py` | 거리별 상태 (Danger · Warning · Safe) 터미널 출력 | `results.pixels_distance` |
| `v05a_08_get_region.py` | 마우스로 **좌표 따기** | `cv2.EVENT_LBUTTONDOWN` |
| `v05a_07_region.py` | **구역 카운팅** — 다각형 안의 물체 수 | `solutions.RegionCounter(region={...})` |
| `v05a_09_inandout.py` | **선 통과 카운팅** — IN / OUT | `solutions.ObjectCounter(region=[(x1,y1),(x2,y2)])` |
| `v05a_13_speed.py` | **속도 측정** | `solutions.SpeedEstimator(meter_per_pixel=0.5, max_speed=120)` |
| `v05a_16_search.py` | **이미지 검색 앱** (글자로 사진 찾기) | `solutions.SearchApp().run()` |
| `v05a_17_streamlit.py` | **웹 UI** 로 추론 | `solutions.Inference(model="yolo11n.pt").inference()` |

```python
# 구역 좌표 따기 → 구역 카운팅 순서
# ① v05a_08 로 영상을 640×480 으로 줄여 띄우고 꼭짓점 클릭 → 좌표 출력
# ② 그 좌표를 region_points 에 넣기 (좌상 → 좌하 → 우하 → 우상)
region_points = {"region-01": [(276, 298), (295, 447), (468, 433), (456, 257)]}
re_frame = cv2.resize(frame, (640, 480))     # 좌표를 딴 크기와 같게!
results = yolo_region(re_frame)
```
> Solutions 결과 그림은 `results[0].plot()`이 아니라 **`results.plot_im`**

---

## 6. 작은 물체 · 분할 모델

| 파일 | 기능 | 설명 |
|---|---|---|
| `v05a_10_sahi_img.py` | SAHI 예제 이미지 받기 | 멀리서 찍은 작은 차량 사진 |
| `v05a_11_sahi_basic.py` | SAHI 기본 추론 | `get_prediction` → 작은 차량을 많이 놓침 |
| `v05a_12_sahi_slice.py` | **SAHI 조각 추론** | `get_sliced_prediction(slice_height=200, overlap=0.1)` → 이미지를 잘라서 보면 작은 물체도 찾음 |
| `v05a_14_sam.py` | **SAM** — 모든 물체 분할 | `SAM("sam_b.pt")` · 추론 시간 측정 |
| `v05a_15_fastsam.py` | **FastSAM** — 글자로 분할 | `FastSAM("FastSAM-s.pt")(img, texts="bread")` |

> `overlap_*_ratio` : 조각 경계에 걸친 물체가 잘려서 놓치지 않게 조금씩 겹쳐 자름

---

## 7. 분류 모델 직접 학습 (`01_basic/cls_submit`)

```python
model = YOLO("yolo11n-cls.pt")
model.train(data="dataset", epochs=30, batch=16, imgsz=256, name="exp3")
```
> 데이터셋 구조 : `dataset/train|val|test/클래스이름/사진.jpg` · 실험마다 **하나만 바꾸고** `name=`을 다르게

| 모델 | 클래스 | 베스트 실험 | test 정확도 |
|---|---|---|---|
| **A 스포츠 공 분류** | soccer · baseball · basketball · tennis (클래스당 100장) | exp3 : `yolo11n-cls`, batch 16 | **97.5%** (39/40) |
| **B 표정 분류** | happy · sad · normal (FER2013, 클래스당 1000장) | face_exp1 : `yolo11n-cls`, batch 32 | **75.0%** (225/300) |

- 결과 파일 : `best.pt`(최고 성능 가중치) · `results.png`(loss·정확도 그래프) · `confusion_matrix.png`(어디서 헷갈리는지)
- 더 큰 모델(`yolo11s-cls`)이 항상 좋은 건 아님 → 공 분류에서는 85.0%로 오히려 낮았음
- 학습한 모델로 추론 : `YOLO(".../A_custom_model/best.pt")` (`v05b_08_param.py`)

---

## 8. 자주 만난 문제

| 문제 | 원인 | 해결 |
|---|---|---|
| `프레임 읽기 실패` / `CCTV URl 확인해주세요` | 스트림 주소가 바뀌거나 끊김 | 다른 CCTV 주소 사용 (06 OpenAPI로 새 주소 받기) |
| 창이 안 닫힘 | `waitKey` 없음 | `if cv2.waitKey(1) & 0xFF == ord('q'): break` |
| 구역 위치가 어긋남 | 좌표 딴 크기와 추론 크기가 다름 | 둘 다 `cv2.resize(frame, (640, 480))` |
| 영상이 매우 느림 | 큰 모델(`x`) + CPU | `yolo11n.pt` 사용, `verbose=False` |
| 상대 경로 파일을 못 찾음 | 터미널 위치가 다름 | `woori` 폴더에서 실행 (`05_yolo/...` 경로 기준) |
