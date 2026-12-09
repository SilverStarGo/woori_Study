import os
import cv2
from datetime import datetime

# 03번 코드를 함수로 만들어주세요.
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
    cv2.destroyAllWindows() # OpenCV가 cv2.imshow()로 띄운 화면 창을 모두 닫기

# 함수 호출    
capture_images()