import cv2
from ultralytics import YOLO

# 모델 로드
model = YOLO("yolo11x.pt")
# n => s => m => l => x

# 1. CCTV 스트림 주소
stream_url = "https://strm3.spatic.go.kr/live/423.stream/playlist.m3u8"
cap = cv2.VideoCapture(stream_url)

# 2. 실시간 프레임 처리
while cap.isOpened():
    success, frame = cap.read()
    if not success:
        print("CCTV URl 확인해주세요.")
        break
    
    # 잘 읽어왔을 때
    # 프레임 YOLO 추론
    results = model(frame, conf=0.3, verbose=False)
    
    # 탐지 결과 프레임
    annotated_frame = results[0].plot()
    
    cv2.imshow("CCTV YOLO", annotated_frame)

    # 2-1. 'q' 키를 눌러서 종료
    if cv2.waitKey(1) & 0xFF == ord('q'):
        print("q키를 눌러서 종료")
        break
        
# 3. 자원 해제
cap.release()
cv2.destroyAllWindows()