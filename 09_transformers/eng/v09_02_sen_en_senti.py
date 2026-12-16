from transformers import pipeline   # 핵심 진입점 → 태스크명만으로 모델·토크나이저 자동 결합

# 1. 감정 분석 파이브라인 생성
classifier = pipeline("sentiment-analysis")

# 2. 분석할 문장 입력
# 긍정문
text = "I'm feeling really great today"
# 부정문
text = "I'm not feeling really great today"

# 3. 감정 추론
results = classifier(text)

# 4. 결과 확인
print(f"감정 분석 결과 : {results[0]['label']}")
print(f"감정 분석 점수 : {results[0]['score']:.4f}")
# 긍정문
# 감정 분석 결과 : POSITIVE
# 감정 분석 점수 : 0.9999

# 부정문
# 감정 분석 결과 : NEGATIVE
# 감정 분석 점수 : 0.9997
