import cv2
from ultralytics import solutions

# 1. 비디오 경로 설정
cap = cv2.VideoCapture("https://stream6.bcits.go.kr/bucheon/TM090TC08P.stream/chunklist_w1617998056.m3u8")

# 2. 모델 로드
heatmap = solutions.Heatmap(
    model="yolo11n.pt",
    colormap=cv2.COLORMAP_HSV
    # colormap=cv2.COLORMAP_MAGMA
)

# 3. 비디오 프레임 처리
while cap.isOpened():
    success, frame = cap.read()
    if not success:
        print("비디오 읽기 실패")
        break
    
    results = heatmap(frame)
    
    annotated_frame = results.plot_im
    
    # 윈도우 창 생성
    cv2.imshow("HEATMAP", annotated_frame)
    
    # q 키를 눌러서 종료
    if cv2.waitKey(1) == ord('q'):
        print("q키를 눌러서 종료")
        break
        
# 4. 자원 해제
cap.release()
cv2.destroyAllWindows()