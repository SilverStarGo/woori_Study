# 상황 : 고객사마다 다른 데이터 수집 일정에 맞추어 스케줄링해보세요.
# 마무리 안된거 진행중

# import os
# import cv2
# import time
# from datetime import datetime
# import schedule

# def capture_images():
    
#     cap = cv2.VideoCapture(0)
    
#     frame = cap.read()
    
#     try:
#         timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
#         print(f"{timestamp} 데이터 수집 시작")
#         file_path = os.path.join(save_dir, f"{timestamp}.jpg")
                
#         cv2.imwrite(file_path, frame)
#         print(f"성공적으로 이미지 수집 완료 {file_path}")
#     except Exception as e:
#         print(f"{timestamp} 데이터 수집 실패: {e}")
        
# def register(customer):
#     name = customer["name"]
#     kind = customer["type"]
#     tz = customer.get("tz")  # 없으면 None → 컴퓨터 시간 기준

#     if kind == "minutes":
#         job = schedule.every(customer["every"]).minutes

#     elif kind == "hourly":
#         job = schedule.every().hour.at(customer["at"])

#     elif kind == "daily":
#         job = schedule.every().day.at(customer["at"], tz)

#     elif kind == "weekly":
#         # "monday" → schedule.every().monday 처럼 요일 속성을 이름으로 꺼냄
#         weekday = getattr(schedule.every(), customer["day"])
#         job = weekday.at(customer["at"], tz)

#     else:
#         print(f"⚠️ {name}: 알 수 없는 type '{kind}' → 건너뜀")
#         return

#     # .do(함수, 인자) → 고객사 이름을 collect_data에 넘김
#     # .tag(이름)      → 나중에 이 고객사 스케줄만 골라서 취소할 수 있음
#     job.do(capture_images, name).tag(name)


# def cancel(customer_name):
#     """특정 고객사 스케줄만 취소"""
#     schedule.clear(customer_name)
#     print(f"{customer_name} 스케줄 취소")


# # ─────────────────────────────────────────────
# # 4. 실행
# # ─────────────────────────────────────────────
# if __name__ == "__main__":
#     for c in CUSTOMERS:
#         register(c)

#     print("=== 등록된 스케줄 ===")
#     for j in schedule.get_jobs():
#         print(f"{list(j.tags)[0]:<6} → 다음 실행: {j.next_run}")
#     print("====================  (종료: Ctrl + C)\n")

#     while True:
#         schedule.run_pending()
#         time.sleep(1)