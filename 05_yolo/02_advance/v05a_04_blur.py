import cv2
from ultralytics import solutions

# 1. 비디오 경로 설정
# cap = cv2.VideoCapture(0) # 캠 경로
cap = cv2.VideoCapture("05_yolo/02_advance/people_blur.mp4") # 영상 경로

# 2. 모델 로드
blurer = solutions.ObjectBlurrer(
    model="05_yolo/02_advance/yolov11n-face.pt", # 얼굴 1개 클래스만 학습된 모델 로드
    blur_ratio=0.3, # 블러 강도
    classes=[0] # 사람만 blur 처리

)

# 3. 비디오 프레임 처리
while cap.isOpened():
    success, frame = cap.read()
    if not success:
        print("프레임 읽기 실패")
        break
    
    # 3-1. 모델 추론
    results = blurer(frame)
    
    # 3-2. 윈도우 창 생성
    cv2.imshow("Blur", results.plot_im)
    
    # 3-3. q 키를 눌러서 종료
    if cv2.waitKey(1) == ord('q'):
        print("q키를 눌러서 종료합니다.")
        break

# 4. 자원 해제
cap.release()
cv2.destroyAllWindows()