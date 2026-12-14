from ultralytics import solutions
import cv2
from datetime import datetime
from email.mime.multipart import MIMEMultipart
from email.header import Header
from email.mime.text import MIMEText
from email.mime.image import MIMEImage

class MyAlarm(solutions.SecurityAlarm):
    def send_email(self, im0, records=5):
        now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        message = MIMEMultipart()
        message["From"] = self.from_email
        message["To"] = self.to_email
        # 제목 (한글은 Header로 감싸야 깨지지 않아요)
        message["Subject"] = Header(f"[부천 CCTV 알람] 차량 {records}대 감지 - {now}", "utf-8")

        # 본문
        body = (
            "🚨 보안 알람이 발생했습니다.\n\n"
            f"- 감지 대상: 차량\n"
            f"- 감지 수량: {records}대\n"
            f"- 발생 시각: {now}\n"
            f"- 카메라: 부천 TM090TC08P\n\n"
            "첨부된 캡처 사진을 확인해 주세요."
        )
        message.attach(MIMEText(body, "plain", "utf-8"))

        # 캡처 사진 첨부
        img_bytes = cv2.imencode(".jpg", im0)[1].tobytes()
        message.attach(MIMEImage(img_bytes, name=f"alert_{now.replace(':', '-')}.jpg"))

        try:
            self.server.send_message(message)
            print("메일 전송 완료:", now)
        except Exception as e:
            print("메일 전송 실패:", e)

# 1. 비디오 경로 설정
cap = cv2.VideoCapture("https://stream6.bcits.go.kr/bucheon/TM090TC08P.stream/chunklist_w1617998056.m3u8")

# 2. 이메일 정보 설정
from_email = "your_email@gmail.com"  # 발신자 이메일
password = "your_app_password"  # Gmail 앱 비밀번호
to_email = "receiver_email@gmail.com"  # 수신자 이메일

# 3. 모델 로드
google_alarm = MyAlarm(
    model="yolo11n.pt",
    classes=[2],
    records=2,
)

# 4. SMTP 서버 인증
google_alarm.authenticate(from_email, password, to_email)

# 5. 비디오 프레임 처리
while cap.isOpened():
    success, frame = cap.read()
    if not success:
        print("프레임 읽기 실패")
        break
    
    # 성공했을 때
    results = google_alarm(frame)
    
    # 윈도우 창 생성
    cv2.imshow("ALARM", results.plot_im)
    
    # q 키를 눌러서 종료
    if cv2.waitKey(1) == ord('q'):
        print("q키를 눌러서 종료합니다")
        break

# 6. 자원 해제
cap.release()
cv2.destroyAllWindows()

# - 이메일 알람으로 오는 문구를 변경해주세요.
