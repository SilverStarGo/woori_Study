import urllib.request   # 인터넷 주소로 자료 요청
import json # 글자로 된 자료를 dict 모양으로 변경
import pandas as pd  # 자료를 엑셀 같은 표로 다루는 도구 pip install pandas(터미널)
import os
from dotenv import load_dotenv   # .env 파일의 키를 불러오기

# .env 파일의 내용을 환경변수로 불러옴
load_dotenv()

# 함수명은 its_cctv 함수로 만들어주세요.
# 매개변수는 cctv_index
# 매개변수 기본값 설정
# 반환값은 cctv url
def its_cctv(cctv_index:int= 77):
    # 1. 키 인증 (.env 파일의 ITS_API_KEY 사용)
    key = os.getenv("ITS_API_KEY")

    # 2. 도로 유형(its= 일반도로, ex=고속도로)
    road_type = "its"

    # 3. 관심 영역(경도 위도)
    minX, maxX = 120.95, 127.02
    minY, maxY = 30.55, 37.65
    getType = "json"    # 응답 형식

    # 4. API 파라미터
    url_cctv = (
        f"https://openapi.its.go.kr:9443/cctvInfo"
        f"?apiKey={key}&type={road_type}&cctvType=1"
        f"&minX={minX}&maxX={maxX}"
        f"&minY={minY}&maxY={maxY}"
        f"&getType={getType}"
    )

    # 5. 요청
    response = urllib.request.urlopen(url_cctv)

    # 6. bytes => str
    json_str = response.read().decode("utf-8")  # 사람이 읽을 수 있는 글자

    # 7. str => dict
    json_dict = json.loads(json_str)

    # 8. dict => 데이터프레임
    cctv_play = pd.json_normalize(
        json_dict["response"]["data"]
    )

    # 9. 선택한 번호의 CCTV URL 반환
    cctv_test_url = cctv_play["cctvurl"][cctv_index]
    return cctv_test_url


# 10. 함수 사용
if __name__ == "__main__":
    test_url = its_cctv()
    print(f"선택된 CCTV URL : {test_url}")
