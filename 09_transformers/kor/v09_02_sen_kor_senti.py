from transformers import pipeline   # 핵심 진입점 → 태스크명만으로 모델·토크나이저 자동 결합

# 1. 감정 분석 파이브라인 생성
classifier = pipeline("sentiment-analysis", model="tabularisai/multilingual-sentiment-analysis")

# 2. 분석할 문장 입력
texts = ["서두르지 않고 매일 조금씩 꾸준히 쌓아 올린 경험은 결국 가장 결정적인 순간에 나를 흔들리지 않게 지탱해 주는 단단한 힘이 되어, 처음에는 멀고 막막해 보였던 목표까지도 어느새 자연스럽게 닿을 수 있게 만들어 준다.", "눈앞의 번거로움을 피하려고 작은 문제들을 대충 덮어 둔 채 시간만 흘려보내다 보면, 나중에는 어디서부터 손을 대야 할지조차 막막할 만큼 일이 커져 결국 훨씬 더 큰 대가를 치르게 된다."]

# 3. 감정 추론
results = classifier(texts)

# 4. 결과 확인
for text, result in zip(texts, results):
    print(f"문장 : {text}")
    print(f"감정 분석 결과 : {result['label']}")
    print(f"감정 분석 점수 : {result['score']:.4f}")
# 긍정문
# 감정 분석 결과 : Negative
# 감정 분석 점수 : 0.4424

# 부정문
# 감정 분석 결과 : Very Negative
# 감정 분석 점수 : 0.3802
