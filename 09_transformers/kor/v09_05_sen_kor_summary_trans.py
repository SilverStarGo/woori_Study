from transformers import pipeline
from deep_translator import MyMemoryTranslator

def trans_ko_to_en(sentence):
    translated_sen = MyMemoryTranslator(source="ko-KR", target="en-US").translate(sentence)
    return translated_sen

# 1. 요약 파이프라인 생성
summarizer = pipeline("summarization", model="eenzeenee/t5-base-korean-summarization")

# 2. 요약할 원문
text = """
꾸준한 운동은 몸과 마음의 건강을 지키는 가장 좋은 방법이다. 하루 30분 정도 걷기만 해도 심장과 폐가 튼튼해지고, 혈압과 혈당을 안정시키는 데 도움이 된다.
운동은 스트레스를 줄이고 기분을 좋게 만드는 효과도 있다. 몸을 움직이면 뇌에서 기분을 좋게 하는 물질이 나와 우울감과 불안이 줄어든다.
또한 규칙적인 운동은 잠을 깊게 자도록 돕고, 집중력과 기억력을 높여 공부나 일의 효율도 좋아진다.
하지만 처음부터 무리하게 운동하면 다치기 쉬우므로, 자신의 체력에 맞게 가벼운 운동부터 시작해 조금씩 늘려 가는 것이 중요하다.
"""

# 3. 요약 실행
summary = summarizer(
    text,
    min_length=50,  # 최소 토큰 수
    max_length=70,  # 최대 토큰 수
    do_sample=False # 매번 동일 결과
)

# 4. 결과 출력
sum_text = summary[0]["summary_text"]
print(f"요약된 문장 : {sum_text}")
# 요약된 문장 : 꾸준한 운동은 몸과 마음의 건강을 지키는 가장 좋은 방법으로 하루 30분 정도 걷기만 해도 심장과 폐가 튼튼해지고 혈압과 혈당을 안정시키는 데 도움이 된다.

kr_sum_text = trans_ko_to_en(sum_text)
print(f"번역된 문장 : {kr_sum_text}")
# 번역된 문장 : Regular exercise is the best way to maintain physical and mental health. Even just walking for about 30 minutes a day can strengthen your heart and lungs and help stabilize your blood pressure and blood sugar levels.