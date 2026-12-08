import pyfiglet
from termcolor import colored

# pyfiglet + colored 를 적용한 함수 정의 후 호출
# 1. 타입 힌트, 2. 반환 힌트, 3. 독스트링
def print_color_figlet(sentence: str,
                       color: str = "white",
                       back_color: str = "on_red") -> None :
    """
    입력된 문자열을 pyfiglet 으로 바꾸고 색을 입혀 출력합니다.
    \n 매개변수: 
        sentence (str): 변환할 문자열
        color (str): 글자 색 (기본값 "white")
        back_color (str): 배경 색, "on_" 으로 시작 (기본값 "on_red")
    \n 반환: None — 출력만 수행
    """
    py_sentence = pyfiglet.figlet_format(sentence)
    color_text = colored(py_sentence, color, back_color)
    print(color_text)

print_color_figlet("Good", "blue", "on_red")
print_color_figlet("Bad", "yellow", "on_blue")