import pyfiglet

# 람다 양식
# 함수명 = lambda 매개변수 : 반환값

# def add(a, b):
#     return a + b

# print(add(5, 5))
# 10

# add = lambda a, b : a + b
# print(add(5, 5))
# 10

# def decorate_text(text):
#     return pyfiglet.figlet_format(text)

# print(decorate_text("Good day!!"))
#   ____                 _       _             _ _ 
#  / ___| ___   ___   __| |   __| | __ _ _   _| | |
# | |  _ / _ \ / _ \ / _` |  / _` |/ _` | | | | | |
# | |_| | (_) | (_) | (_| | | (_| | (_| | |_| |_|_|
#  \____|\___/ \___/ \__,_|  \__,_|\__,_|\__, (_|_)
#                                        |___/     


# decorate_text() 함수를 람다함수로 만들어주세요!
# decorate_text = lambda text : pyfiglet.figlet_format(text) 
# print(decorate_text("Hello Lambda"))
#  _   _      _ _         _                    _         _       
# | | | | ___| | | ___   | |    __ _ _ __ ___ | |__   __| | __ _ 
# | |_| |/ _ \ | |/ _ \  | |   / _` | '_ ` _ \| '_ \ / _` |/ _` |
# |  _  |  __/ | | (_) | | |__| (_| | | | | | | |_) | (_| | (_| |
# |_| |_|\___|_|_|\___/  |_____\__,_|_| |_| |_|_.__/ \__,_|\__,_|