from transformers import pipeline

# 1. 텍스트 생성 파이프라인 생성
generator = pipeline("text-generation", model="skt/kogpt2-base-v2")

# 2. 시드 문장 입력
q = input("생성될 문장을 입력해주세요 : ")

# 3. 텍스트 생성 실행
results = generator(
    q,
    max_new_tokens=50, # 50토큰으로 제한(책에 생성될)
    num_return_sequences=1,     # 반환 문장 개수
    truncation=True,            # 입력이 모델 최대 길이 초과하면 자름
    repetition_penalty=1.5      # 같은 말 반복 억제
)

# 4. 결과 출력
print(results[0]["generated_text"])
# 생성될 문장을 입력해주세요 : 오늘 아침에 일어나서
# Asking to truncate to max_length but no maximum length is provided and the model has no predefined maximum length. Default to no truncation.
# 오늘 아침에 일어나서 아침 7시 반까지 밥 먹고 자고 있었습니다.
# 저는 지금 병원에 도착했는데 어제 저녁에 입원한 거 같애요.
# 아직 갈 수 있는 상태는 아닌 것 같고.
# 그런데 제가 그걸 알 수가 없어. 라고 말씀드릴 수밖에 없는