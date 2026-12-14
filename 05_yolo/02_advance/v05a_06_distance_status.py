# 거리 기반 상태 분류
# 입력 영상은 자유롭게
# 거리는 자유롭게 설정(~px)
# 기본 상태는 Danger, Warning, Safe + @
# 영상이 아닌 터미널에 출력이 되도록 해주세요.

import cv2
from ultralytics import solutions

# 1. 비디오 경로 설정
cap = cv2.VideoCapture("05_yolo/02_advance/people_distance_status.mp4")

# 2. 모델 로드
distance = solutions.DistanceCalculation(
    model="yolo11n.pt"
)

# 3. 윈도우 창 설정(크기 조절 및 클릭 등록)
cv2.namedWindow("Distance", cv2.WINDOW_NORMAL)
cv2.setMouseCallback("Distance", distance.mouse_event_for_distance)

# 4. 프레임 처리
while cap.isOpened():
    success, frame = cap.read()
    if not success:
        print("프레임 읽기 실패")
        break
    # 4-1. 모델 추론
    results = distance(frame)
    
    # + 픽셀 거리 추출
    pixel_distance = results.pixels_distance
    print(pixel_distance)
    
    # 4-2. 결과 시각화 정보
    annotated_frame = results.plot_im
    
    # 4-3. 윈도우 창 생성
    cv2.imshow("Distance", annotated_frame)
    
    # 4-4. q키를 눌러서 종료
    if cv2.waitKey(1) == ord('q'):
        print("q키를 눌러서 종료!!")
        break
    
    # + 아직 거리 클릭 안 됐을 때
    if pixel_distance is None or pixel_distance == 0:
        print("[거리] ---px [상태] 입력 안됨")
        continue # 에러나지 않도록 코드 계속 실행
    
    # + 거리 조건에 따른 상태 정의
    if pixel_distance >= 150:
        status = "Safe"
    elif pixel_distance >= 100:
        status = "Warning"
    else:
        status = "Danger"
    print(f"[거리] : {pixel_distance}, [상태] : {status}")
    
# 5. 자원 해제
cap.release()
cv2.destroyAllWindows()