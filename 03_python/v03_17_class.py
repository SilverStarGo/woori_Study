# 클래스 : 객체를 만드는 설계도
# 생성자 : 객체 생성 시 자동 실행
# 속성 : 객체가 가진 값
# 메서드 : 클래스 안에서 정의한 함수
# 객체 : 클래스로 만든 제품

# # 클래스 정의 - (붕어빵 만들기)
# class Bbang:
#     def __init__(self, flavor, price): # 생성자
#         self.flavor = flavor # 속성
#         self.price = price   # 속성
        
#     def introduce(self): # 메서드
#         print(f"이건 {self.flavor} 붕어빵이고, {self.price}원입니다.")
        
# # 객체 생성 - 클래스로 제품 만들기
# red_been = Bbang("팥", 300)

# # 메서드 호출
# red_been.introduce()
# # 이건 팥 붕어빵이고, 300원입니다.

# 이번 시간까지 진행
    # 자유롭게 클래스 생성
    # 타입 힌트, 반환 힌트, 독스트링
    # 속성 3, 메서드 2, 객체 2, 메서드 호출 2

class Hairshop:
    """
    미용실 시술 정보를 담고 소개하는 클래스입니다.

    Attributes:
        stylename (str): 시술 이름 (예: "컷", "파마")
        time (int): 소요 시간(분)
        price (int): 가격(원)

    Examples:
        >>> cut = Hairshop("컷", 30, 20000)
        >>> cut.introduce()
        이 시술의 이름은 컷입니다. 소요시간은 30 분 정도이며, 20000원입니다.
        
    """
    def __init__(self, stylename, time, price):
        self.stylename = stylename
        self.time = time
        self.price = price
        
    def introduce(self) -> None:
        print(f"이 시술의 이름은 {self.stylename}입니다. 소요시간은 {self.time} 분 정도이며, {self.price}원입니다.")
        
    def discount_price(self, rate:float) -> int:
        """
        할인율을 적용한 가격을 계산해 반환합니다.

        Args:
            rate (float): 할인율 --> ex) 0.1은 10%할인
        Returns:
            int: 할인이 적용된 가격(원)
            
        """
        return int(self.price * (1 - rate))
        
cut = Hairshop("컷", 30 ,20000)
perm = Hairshop("파마", 60 ,40000)

cut.introduce()
perm.introduce()

print(f"{cut.stylename} 10% 할인가 적용되어서 총합{cut.discount_price(0.1)}원입니다.")
print(f"{perm.stylename} 20% 할인가 적용되어서 총합{perm.discount_price(0.2)}원입니다.")
