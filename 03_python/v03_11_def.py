import pyfiglet

def print_figlet(sentence: str) -> None:
    """
    입력된 문자열을 pyfiglet 형식으로 출력합니다.
    \n 매개 변수 : sentence (str)
    \n 반환값 : None (출력만 수행)
    """
    py_sentence = pyfiglet.figlet_format(sentence)
    print(py_sentence)
    
print_figlet("Hello")
# print_figlet("GOOD")
# print_figlet("SKY")
# print_figlet("Happy")

#  _   _      _ _       
# | | | | ___| | | ___  
# | |_| |/ _ \ | |/ _ \ 
# |  _  |  __/ | | (_) |
# |_| |_|\___|_|_|\___/ 