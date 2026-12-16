from transformers import pipeline

# 1. 텍스트 생성 파이프라인 생성
generator = pipeline("text-generation", model="gpt2")

# 2. 시드 문장 입력
q = input("생성될 문장을 입력해주세요 : ")

# 3. 텍스트 생성 실행
results = generator(
    q,
    max_new_tokens=50, # 50토큰으로 제한(책에 생성될)
    num_return_sequences=1,     # 반환 문장 개수
    truncation=True             # 입력이 모델 최대 길이 초과하면 자름
)

# 4. 결과 출력
print(results[0]["generated_text"])