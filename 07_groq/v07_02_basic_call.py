from groq import Groq
import os
from dotenv import load_dotenv
from termcolor import colored

# 1. .env의 키를 환경변수로 불러옴
load_dotenv()

# 2. Groq 클라이언트 생성
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# 3. 질문 보내기
res = client.chat.completions.create(
    # 사용 모델
    model="openai/gpt-oss-20b", # 가성비 좋은 빠른 모델(무료)
    # 역할 및 보낼 질문
    messages=[{"role": "user", "content": "한 문장으로 자기 소개 해줘"}]
)

# 4. 답변 출력
color_res = colored(res.choices[0].message.content, "red")
print(f"Groq 답변 : {color_res}")