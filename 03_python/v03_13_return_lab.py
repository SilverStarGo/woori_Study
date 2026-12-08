import pyfiglet

# def print_figlet(sentence: str) -> None:
#     """
#     입력된 문자열을 pyfiglet 형식으로 출력합니다.
#     \n 매개 변수 : sentence (str)
#     \n 반환값 : None (출력만 수행)
#     """
#     py_sentence = pyfiglet.figlet_format(sentence)
#     print(py_sentence)
    
# print_figlet("Hello")

def print_figlet(sentence: str):
    """
    입력된 문자열을 pyfiglet 형식으로 출력합니다.
    \n 매개 변수 : sentence (str)
    \n 반환값 : None (출력만 수행)
    """
    py_sentence = pyfiglet.figlet_format(sentence)
    # print(py_sentence)
    return py_sentence
    
print_figlet("Hello")   # 값이 안 나옴

# 값이 출력되도록 만들어주세요.

print(print_figlet("Hello"))    # 함수 호출하는 부분을 print로 감싸줘야 나옴
#  _   _      _ _       
# | | | | ___| | | ___  
# | |_| |/ _ \ | |/ _ \ 
# |  _  |  __/ | | (_) |
# |_| |_|\___|_|_|\___/ 

result = print_figlet("Hello")
print(result)
#  _   _      _ _       
# | | | | ___| | | ___  
# | |_| |/ _ \ | |/ _ \ 
# |  _  |  __/ | | (_) |
# |_| |_|\___|_|_|\___/ 