from ultralytics import YOLO

# 1. 모델 로드
model = YOLO("05_yolo/01_basic/cls_submit/jeongeunseong/A_custom_model/best.pt")

# 2. 모델 추론
model(
    "1797213192678_hnkqia.jpg",
    save=True,
    conf=0.1,
    max_det=3,
    save_txt=True,
    visualize=True
)