from transformers import pipeline
from deep_translator import MyMemoryTranslator

def trans_en_to_ko(sentence):
    translated_sen = MyMemoryTranslator(source="en-US", target="ko-KR").translate(sentence)
    return translated_sen

# 1. 요약 파이프라인 생성
summarizer = pipeline("summarization", model="t5-small")

# 2. 요약할 원문
text = """
The unanimous Declaration of the thirteen united States of America, When in the Course of human events, it becomes necessary for one people to dissolve the political bands which have connected them with another, and to assume among the powers of the earth, the separate and equal station to which the Laws of Nature and of Nature's God entitle them, a decent respect to the opinions of mankind requires that they should declare the causes which impel them to the separation.

We hold these truths to be self-evident, that all men are created equal, that they are endowed by their Creator with certain unalienable Rights, that among these are Life, Liberty and the pursuit of Happiness.--That to secure these rights, Governments are instituted among Men, deriving their just powers from the consent of the governed, --That whenever any Form of Government becomes destructive of these ends, it is the Right of the People to alter or to abolish it, and to institute new Government, laying its foundation on such principles and organizing its powers in such form, as to them shall seem most likely to effect their Safety and Happiness. Prudence, indeed, will dictate that Governments long established should not be changed for light and transient causes; and accordingly all experience hath shewn, that mankind are more disposed to suffer, while evils are sufferable, than to right themselves by abolishing the forms to which they are accustomed. But when a long train of abuses and usurpations, pursuing invariably the same Object evinces a design to reduce them under absolute Despotism, it is their right, it is their duty, to throw off such Government, and to provide new Guards for their future security.--Such has been the patient sufferance of these Colonies; and such is now the necessity which constrains them to alter their former Systems of Government. The history of the present King of Great Britain is a history of repeated injuries and usurpations, all having in direct object the establishment of an absolute Tyranny over these States. To prove this, let Facts be submitted to a candid world.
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
# 요약된 문장 : eric liu: it is necessary for one person to dissolve the political bands which have connected them with another . he says a decent respect to the opinions of mankind requires that they declare the causes which impel them to the separation . it's the right of the people to alter or to abolish it, he writes, and institute new Governments, laying foundation on such principles .

kr_sum_text = trans_en_to_ko(sum_text)
print(f"번역된 문장 : {kr_sum_text}")
# 번역된 문장 : 에릭 리우: 한 사람이 다른 사람들과 맺은 정치적 유대를 끊는 것이 필요합니다. 그는 인류의 의견을 적절히 존중하려면 그들이 분리를 촉구하는 원인을 선언해야 한다고 말합니다. 그는 사람들이 정부를 변경하거나 폐지하고 그러한 원칙에 기반을 둔 새로운 정부를 수립할 권리가 있다고 씁니다.