from ultralytics import YOLO

# 동영상
# # 1. 모델 로드
# model = YOLO("yolo11n.pt")

# # 2. 모델 추론
# model (
#     "05_yolo/01_basic/video.mp4",
#     save=True,
# )

import cv2

# 스트리밍
# 1. CCTV 스트림 주소
stream_url = "https://strm3.spatic.go.kr/live/423.stream/playlist.m3u8"
cap = cv2.VideoCapture(stream_url)

# 2. 실시간 프레임 처리
while cap.isOpened():
    success, frame = cap.read()
    if not success:
        print("CCTV URl 확인해주세요.")
        break
    
    cv2.imshow("CCTV", frame)

    # 2-1. 'q' 키를 눌러서 종료
    if cv2.waitKey(1) & 0xFF == ord('q'):
        print("q키를 눌러서 종료")
        break
        
# 3. 자원 해제
cap.release()
cv2.destroyAllWindows()