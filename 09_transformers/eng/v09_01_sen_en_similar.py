# 1. 라이브러리 불러오기
from sentence_transformers import SentenceTransformer, util

# 2. 사전 학습 모델 로드
model = SentenceTransformer("all-MiniLM-L6-v2")

# 3. 비교할 두 문장 정의(의미가 완전히 다른 문장 예시)
# sen1 = "The cat is sleeping on the sofa"
# sen2 = "Tomorrow, I have a math exam at school"

# 3-1. 비교할 두 문장 정의(의미가 유사한 문장 예시)
sen1 = "He is reading a book in the library"
sen2 = "He is at the library reading a book"

# 4. 문장 -> 숫자 형태로 변경 (인코딩)
emb1 = model.encode(sen1, convert_to_tensor=True)
emb2 = model.encode(sen2, convert_to_tensor=True)

# 5. 두 좌표 유사도 측정
cos_sim = util.pytorch_cos_sim(emb1, emb2)
# -1 : 완전히 반대
#  0 : 의미 무관
#  1 : 완전히 동일 의미

# 6. 결과 출력
print(f"두 문장의 유사도 : {cos_sim.item():.4f}")
# 두 문장의 유사도 : 0.0208