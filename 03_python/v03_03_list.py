# 인덱싱 & 슬라이싱
colors = ["red", "green", "blue"]
# 순서 O
# 수정 가능
# 중복 허용

# print(colors[0])
# red

# print(colors[-1])
# blue

# 값 변경 * 주요 메서드
colors[-1] = "black"
# print(colors)
# ['red', 'green', 'black']

colors.append("pink")
# print(colors)
# ['red', 'green', 'black', 'pink']

colors.insert(0, "white") # 특정 위치에 추가
# print(colors)
# ['white', 'red', 'green', 'black', 'pink']

colors.remove("white")
# print(colors)
# ['red', 'green', 'black', 'pink']

numbers = [8, 5, 3, 2, 7]
# numbers.sort()  # 오름차순 정렬
# print(numbers)
# [2, 3, 5, 7, 8]

# numbers.sort(reverse=True) # 내림차순 정렬
# print(numbers)
# [8, 7, 5, 3, 2]

# numbers.reverse() # 순서 뒤집기
# print(numbers)
# [7, 2, 3, 5, 8]

# print(2 in numbers)
# True