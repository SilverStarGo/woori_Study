from ultralytics import YOLO

# 1. 모델 로드
model = YOLO("yolo11n.pt")
# print(model.names)
# ---> 0: 'person', 1: 'bicycle', 2: 'car', 3: 'motorcycle', 4: 'airplane', 5: 'bus', 6: 'train'

# 2. 모델 추론
model (
    "05_yolo/01_basic/yolo_09_input.jpg",
    classes=[0, 2],
    save=True,
    # 겹친 이미지에 따라 표시할지말지
    iou=0.01
)

# - 입력 이미지에서 사람, 자동차만 탐지될 수 있도록 해주세요.
