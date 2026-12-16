import os
from dotenv import load_dotenv
from huggingface_hub import InferenceClient

# .env 가져오기 (이 파일의 한 칸 위 폴더 woori/.env) → 어디서 실행해도 찾을 수 있음
base_dir = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(base_dir, "..", ".env"))

client = InferenceClient(
    api_key=os.environ["HF_TOKEN"],
)

q = input("질문을 입력해주세요 : ")

completion = client.chat.completions.create(
    model="deepseek-ai/DeepSeek-V3.2",
    messages=[{"role": "user", "content": q}],
)

print(completion.choices[0].message.content)
