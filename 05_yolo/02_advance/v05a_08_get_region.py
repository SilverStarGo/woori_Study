import cv2

# 1. 비디오 경로 설정
cap = cv2.VideoCapture("https://strm4.spatic.go.kr/live/344.stream/chunklist_w1466199259.m3u8")

points = []
# 2. 마우스 이벤트 처리 함수
def mouse_callback(event, x, y, flags, param):
    if event == cv2.EVENT_LBUTTONDOWN:
        points.append((x, y))
        print(f"클릭된 좌표는 {x, y} 입니다.")
        
# 3. 윈도우 창 설정 및 콜백 함수 등록
cv2.namedWindow("GetXY", cv2.WINDOW_NORMAL)
cv2.setMouseCallback("GetXY", mouse_callback)

# 4. 비디오 프레임 처리
while cap.isOpened():
    success, frame = cap.read()
    if not success:
        print("프레임 읽기 실패")
        break
    
    # 4-1. 프레임 크기 조정
    re_frame = cv2.resize(frame, (640, 480))
    
    # 4-2. 윈도우 창 생성
    cv2.imshow("GetXY", re_frame)
    
    # 4-3. q 키를 눌러서 종료
    if cv2.waitKey(1) == ord('q'):
        print("q키를 눌러서 종료")
        break
    
# 5. 자원 해제
cap.release()
cv2.destroyAllWindows()

# 6. 좌표 사용 안내
# 좌상단 1번    우상단 4번
# 좌하단 2번    우하단 3번