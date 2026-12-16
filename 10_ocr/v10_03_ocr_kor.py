# 한글 텍스트 이미지 인식 (성공)
# 한글 + 영어 텍스트 이미지 인식
import pytesseract
from PIL import Image

# 1. Tesseract 실행 파일 경로 지정
pytesseract.pytesseract.tesseract_cmd = "C:/Program Files/Tesseract-OCR/tesseract.exe"

# 2. 이미지 불러오기
image = Image.open("10_ocr/ocr_receipt.png")
image = image.convert("L")                                        # 흑백(회색조)
image = image.resize((image.width * 2, image.height * 2), Image.LANCZOS)  # 2배 확대
image = image.point(lambda p: 255 if p > 160 else 0)              # 160보다 밝으면 흰색, 아니면 검은색

# 3. OCR 수행
results = pytesseract.image_to_string(
    image,
    lang="kor"
)

# 4. 결과 출력
print("=========")
print(results)
print("=========")

# lang="kor"     : 거의 정확. 빈칸을 _ 로 읽음, 부천 → 부전, 점선은 사라짐
# lang="eng+kor" : 한글 글자 사이에 빈칸이 생김(카 페), 원 → 2! 로 잘못 읽음
# → 한글 위주 이미지는 kor 가 더 정확