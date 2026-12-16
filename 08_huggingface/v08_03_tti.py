import os
from dotenv import load_dotenv
from huggingface_hub import InferenceClient

# .env 가져오기 (이 파일의 한 칸 위 폴더 woori/.env) → 어디서 실행해도 찾을 수 있음
base_dir = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(base_dir, "..", ".env"))

client = InferenceClient(
    provider="fal-ai",
    api_key=os.environ["HF_TOKEN"],
)

q = input("생성할 이미지를 설명해주세요 : ")

# output is a PIL.Image object
image = client.text_to_image(
    q,
    model="black-forest-labs/FLUX.1-dev",
)

# 이 파일과 같은 폴더(08_huggingface)에 저장
save_path = os.path.join(base_dir, "tti_result.jpg")
image.save(save_path)
print(f"이미지 생성 완료 : {save_path}")
