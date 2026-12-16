import streamlit as st
from ultralytics import YOLO
import cv2

# 1. st 페이지 기본 설정
st.set_page_config(layout="wide")
st.title("YOLO 실시간 CCTV 탐지")

# 2. 영상 출력용 공간 설정
frame_placeholder = st.empty()

# 3. 비디오 경로 설정
cap = cv2.VideoCapture("https://strm4.spatic.go.kr/live/344.stream/chunklist_w1466199259.m3u8")

# 4. 모델 로드
model = YOLO("yolo11n.pt")

# 5. 프레임 처리
while cap.isOpened():
    success, frame = cap.read()
    if not success:
        print("프레임 읽기 실패")
        st.warning("프레임 읽기 실패")
        break
    
    # 5-1. 모델 추론
    results = model(frame)
    
    # 5-2. 탐지 결과 이미지
    annotated_frame = results[0].plot()
    
    # 5-3. frame placeholer에 프레임 갱신
    frame_placeholder.image(annotated_frame, channels="BGR")

# 6. 자원 해제
cap.release()
# cv2.destroyAllWindows    