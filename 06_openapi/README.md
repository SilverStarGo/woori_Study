# 🌐 OpenAPI — 공공데이터를 코드로 가져오기

> **ITS 국가교통정보센터 CCTV 정보 API**로 전국 도로 CCTV 영상 주소를 받아오고,
> 그 영상을 **YOLO로 실시간 분석**하는 실습

---

## 1. 한 줄 요약

**OpenAPI**는 기관이나 회사가 가진 데이터를 **정해진 주소(URL)로 요청하면 꺼내 주는 창구**다.
주소에 조건(파라미터)을 붙여 요청하면, 결과를 **JSON** 같은 글자 형태로 돌려준다.

```
[내 코드]  ── 요청 (URL + 키 + 조건) ──▶  [ITS 서버]
[내 코드]  ◀── 응답 (JSON 글자) ─────────  [ITS 서버]
```

---

## 2. 사용한 API : ITS CCTV 정보

| 항목 | 내용 |
|---|---|
| 제공 | ITS 국가교통정보센터 (`openapi.its.go.kr`) |
| 주소 | `https://openapi.its.go.kr:9443/cctvInfo` |
| 인증 | 회원가입 후 발급받은 **API 키** 필요 |
| 결과 | 지정한 영역 안의 CCTV 목록 (이름, 좌표, **영상 주소**) |

### 요청 파라미터

| 파라미터 | 예시 값 | 의미 |
|---|---|---|
| `apiKey` | (발급받은 키) | 인증 키 |
| `type` | `its` / `ex` | 도로 유형 (`its` = 일반도로, `ex` = 고속도로) |
| `cctvType` | `1` | CCTV 영상 종류 (1 = 실시간 스트리밍) |
| `minX`, `maxX` | `120.95`, `127.02` | 관심 영역의 **경도** 범위 |
| `minY`, `maxY` | `30.55`, `37.65` | 관심 영역의 **위도** 범위 |
| `getType` | `json` | 응답 형식 |

```python
url_cctv = (
    f"https://openapi.its.go.kr:9443/cctvInfo"
    f"?apiKey={key}&type={road_type}&cctvType=1"
    f"&minX={minX}&maxX={maxX}"
    f"&minY={minY}&maxY={maxY}"
    f"&getType={getType}"
)
```
> 주소 뒤 `?` 다음부터가 파라미터이고, 각 파라미터는 `&`로 이어 붙인다.
> 여기서 받은 CCTV 주소(`.m3u8`)는 05 YOLO 실시간 탐지와 11 Streamlit CCTV 앱에서도 그대로 쓴다.

---

## 3. 데이터가 바뀌는 과정

API 응답은 바로 쓸 수 없어서, **bytes → str → dict → 표** 순서로 바꿔 준다.

```mermaid
flowchart LR
    A["urlopen(url)<br/>요청"] --> B["read()<br/>bytes"]
    B --> C["decode('utf-8')<br/>str (사람이 읽는 글자)"]
    C --> D["json.loads()<br/>dict"]
    D --> E["pd.json_normalize()<br/>DataFrame (표)"]
    E --> F["['cctvurl'][번호]<br/>영상 주소"]
```

| 단계 | 코드 | 결과 모양 |
|---|---|---|
| ① 요청 | `urllib.request.urlopen(url)` | 응답 객체 |
| ② 읽기 | `.read()` | `b'{"response": ...}'` (bytes) |
| ③ 글자로 | `.decode("utf-8")` | `'{"response": ...}'` (str) |
| ④ dict로 | `json.loads(json_str)` | `{"response": {...}}` (dict) |
| ⑤ 표로 | `pd.json_normalize(json_dict["response"]["data"])` | CCTV 한 대가 한 줄인 표 |

### 응답 표의 주요 열

| 열 이름 | 내용 |
|---|---|
| `cctvname` | CCTV 이름 (설치 위치) |
| `cctvurl` | 실시간 영상 주소 (`.m3u8`) |
| `coordx`, `coordy` | 경도, 위도 |

> ⚠️ `cctvurl`은 **서버가 정한 열 이름**이라 바꾸면 안 된다. `cctv_url`처럼 쓰면 `KeyError`가 난다.
> 열 이름이 궁금하면 `print(cctv_play.columns)`로 확인한다.

---

## 4. 함수로 만들기 : `its_cctv()`

같은 코드를 여러 파일에서 쓰기 위해 함수로 묶었다.

```python
def its_cctv(cctv_index: int = 77):   # 매개변수 + 기본값
    ...
    cctv_url = cctv_play["cctvurl"][cctv_index]
    return cctv_url                    # 반환값 : CCTV 영상 주소
```

| 개념 | 설명 | 예시 |
|---|---|---|
| **매개변수** | 함수에 넘겨주는 값 | `its_cctv(100)` → 100번 CCTV |
| **기본값** | 값을 안 넣으면 대신 쓰는 값 | `its_cctv()` → 77번 CCTV |
| **반환값** | 함수가 돌려주는 값 (`return`) | 받은 주소를 `cv2.VideoCapture()`에 바로 넣음 |
| **`if __name__ == "__main__":`** | 직접 실행할 때만 아래 코드 실행 | 다른 파일에서 `import`하면 함수만 가져감 |

> `print`는 화면에 보여주기만 하고 끝나지만, `return`은 값을 돌려줘서 **다른 코드에서 이어 쓸 수 있다.**

---

## 5. YOLO와 합치기

`v06_04_openapi_yolo.py`에서 함수를 가져와 실시간 CCTV 영상에 YOLO를 적용했다.

```python
from v06_03_openapi_def import its_cctv   # 다른 파일의 함수 가져오기

cap = cv2.VideoCapture(its_cctv(100))     # 100번 CCTV 영상 열기
results = model(frame)                    # 프레임마다 YOLO 추론
cv2.imshow("ITS_YOLO", results[0].plot())
```

```mermaid
flowchart LR
    A["its_cctv(100)"] --> B["CCTV 영상 주소"]
    B --> C["cv2.VideoCapture"]
    C --> D["프레임 읽기"]
    D --> E["YOLO 추론"]
    E --> F["화면 출력"]
    F -->|q 누르면 종료| G["자원 해제"]
    F --> D
```

---

## 6. 파일 구성

| 파일 | 내용 |
|---|---|
| `v06_01_openapi.py` | API 요청 주소(URL) 구조 메모 |
| `v06_02_openapi.py` | API 요청 → JSON → DataFrame → CCTV 주소 꺼내기 |
| `v06_03_openapi_def.py` | 위 과정을 `its_cctv(cctv_index)` 함수로 만들기 |
| `v06_04_openapi_yolo.py` | `its_cctv()`로 받은 CCTV 영상을 YOLO로 실시간 분석 |

---

## 7. 자주 만난 오류

| 오류 | 원인 | 해결 |
|---|---|---|
| `KeyError: 'cctv_url'` | 서버가 정한 열 이름과 다름 | 열 이름은 `cctvurl` 그대로 쓰기 |
| `TypeError: ... missing 1 required positional argument` | 매개변수 없이 함수 호출 | 기본값 지정 (`cctv_index=77`) |
| `프레임 읽기 실패` | 실시간 스트림이 끊기거나 주소가 바뀜 | 다른 번호의 CCTV로 다시 시도 |
| `IndexError` / `KeyError: 100` | CCTV 번호가 목록 개수보다 큼 | `len(cctv_play)`로 개수 확인 후 그보다 작은 번호 |

---

## 8. 🔑 API 키 관리

- API 키는 **비밀번호와 같다.** 깃허브에 올라가면 다른 사람이 내 키를 쓸 수 있다.
- 키는 코드에 직접 적지 말고 `.env` 파일에 넣고 `.gitignore`에 `.env`를 등록한다.

```
# .env
ITS_API_KEY=발급받은_키
```
```python
from dotenv import load_dotenv
load_dotenv()
key = os.getenv("ITS_API_KEY")
```
