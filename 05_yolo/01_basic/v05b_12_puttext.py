import cv2
from ultralytics import YOLO

# 1. 모델 로드
model = YOLO("yolo11n.pt")

# 2. stream url 설정
stream_url = "https://strm3.spatic.go.kr/live/423.stream/playlist.m3u8"
cap = cv2.VideoCapture(stream_url)

# 3. 실시간 프레임 처리
while cap.isOpened():
    success, frame = cap.read()
    if not success:
        print("웹캠 읽기 실패")
        break
    
    # 3-1. YOLO 추론
    results = model(frame)
    
    # 3-2 탐지 결과
    annotated_frame = results[0].plot() # 탐지 박스가 그려진 프레임
    
    # 3-3 표시할 값    
    count = len(results[0].boxes)
    # status = "Safe"
    # color = (255, 0, 0)
    # 탐지되는 객체 수에 따라서 status, color 변경되도록 코드 작성해주세요.
    if count >= 10:
        status = "Danger"
        color = (0, 0, 255) # B, G, R 빨강
    elif count >=5:
        status = "Warning"
        color = (0, 255, 255) # B, G, R 노랑
    else:
        status = "Safe"
        color = (255, 0, 0) # B, G, R 
    
    # 3-4 탐지 객체 내용 표시
    cv2.putText(
        annotated_frame,                    # 글자를 그릴 영상
        f"Detected : {count}, {status}",    # 출력할 문자열
        (10, 30),                           # 글자 좌측 시작 좌표
        cv2.FONT_HERSHEY_SIMPLEX,           # 폰트 스타일
        1,                                  # 폰트 크기
        color,                              # 글자 색상
        2,                                  # 글자 두께
    )
    
    # 3-5 윈도우 창 출력
    cv2.imshow("CCTV YOLO PUTTEXT", annotated_frame)
    
    # 3-6 q키를 눌러서 종료
    if cv2.waitKey(1) & 0xFF == ord('q'):
        print("q키를 눌러서 종료합니다.")
        break
    
# 4. 자원 해제
cap.release()
cv2.destroyAllWindows()