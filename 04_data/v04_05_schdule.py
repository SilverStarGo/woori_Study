import os
import cv2
from datetime import datetime
import schedule
import time

# 사진 캡처 간격 설정
interval_time = 5

def capture_images():
    
    save_dir = "04_data/captured_images"
    os.makedirs(save_dir, exist_ok=True)
    
    cap = cv2.VideoCapture(0)
    
    success, frame = cap.read()
    if success:
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        file_path = os.path.join(save_dir, f"{timestamp}.jpg")
        
        cv2.imwrite(file_path, frame)
        print(f"성공적으로 이미지 수집 완료 {file_path}")
    else:
        print("사진 저장 실패!!")
        
    cap.release()

# 스케줄러 설정 (초단위)
schedule.every(interval_time).seconds.do(capture_images)
print(f"{interval_time}초 간격으로 데이터를 수집합니다.")

# 스케줄러 실행
while True:
    schedule.run_pending()  # 설정된 작업을 실행
    time.sleep(1)   # 1초 대기