# 🎛️ Gradio — 함수 하나로 만드는 AI 웹 데모

> 파이썬 **함수 하나**를 웹 화면에 붙여 주는 도구.
> 인사 → 번역 → YOLO 이미지 탐지까지 만들고, 마지막에 **탭 3개짜리 웹 하나**로 묶어 보는 실습

---

## 1. 한 줄 요약

**Gradio**는 파이썬 함수를 입력창·출력창이 달린 웹 화면으로 바꿔 주는 라이브러리다.
`함수 + 입력 종류 + 출력 종류`만 알려 주면 웹 화면이 만들어지고, `launch()` 한 줄로 브라우저에서 열린다.

```
[입력창] ──값 전달──▶ [내가 만든 함수] ──결과 반환──▶ [출력창]
```

---

## 2. 설치 & 실행

```bash
pip install gradio
```

```bash
cd C:\Users\Woori\Desktop\woori                 # yolo11n.pt 가 있는 폴더에서 실행
python 12_gradio/v12_02_gradio.py
```

- Streamlit과 달리 그냥 **`python 파일.py`** 로 실행함
- 실행하면 터미널에 주소가 나옴 → `http://127.0.0.1:7860` 을 브라우저에서 열기
- 끄기 : 터미널에서 `Ctrl + C`
- `launch(share=True)` : 인터넷에서 누구나 열 수 있는 **임시 공개 주소**가 추가로 생김 (내 컴퓨터가 켜져 있는 동안만 작동)
- ⚠ 번역(03)은 인터넷 연결이 필요하고, YOLO(04·05)는 `yolo11n.pt` 파일이 필요함

---

## 3. 주요 `gr.*` 함수

| 함수 | 역할 |
|---|---|
| `gr.Interface()` | 함수 1개를 웹 화면으로 만드는 가장 간단한 방법 |
| `fn=` · `inputs=` · `outputs=` | 실행할 함수 · 입력창 종류 · 출력창 종류 |
| `gr.Textbox()` | 글자 입력/출력 상자 (`"text"`로 줄여 쓸 수 있음) |
| `gr.Image(type="numpy")` | 이미지 올리기/보여주기 (`numpy` = 파이썬이 다루기 쉬운 배열 형태로 받음) |
| `gr.Blocks()` | 화면을 직접 배치하는 방법 (여러 기능을 한 페이지에) |
| `gr.Tab()` | 탭 만들기 |
| `gr.Markdown()` | 제목·설명 글 표시 |
| `gr.Button().click(함수, 입력, 출력)` | 버튼을 누르면 함수를 실행해 결과를 출력창에 넣기 |
| `.launch()` | 웹 서버 실행 |

---

## 4. 단계별 실습

### 4-1. 기본 인터페이스 (`v12_02_gradio.py`)

```python
def say_hello(name):
    return "Hello" + name

gr.Interface(fn=say_hello, inputs="text", outputs="text").launch(share=True)
```

- 이름을 입력하면 `Hello` 뒤에 붙여서 돌려줌
- 코드에 띄어쓰기를 넣지 않았기 때문에 `Hello` 와 이름이 **붙어서** 나옴 (예: `Helloaaa`)

### 4-2. 영어 → 한국어 번역 웹 (`v12_03_gradio_trans.py`)

```python
from deep_translator import MyMemoryTranslator

def trans_en_to_ko(sentence):
    return MyMemoryTranslator(source="en-US", target="ko-KR").translate(sentence)

gr.Interface(fn=trans_en_to_ko, inputs="text", outputs="text",
             title="간단한 번역 웹 사이트",
             description="영어 문장을 입력하면 한국어로 번역됩니다.").launch()
```

- `title`, `description`으로 화면 위에 제목과 설명이 붙음
- 번역은 `deep_translator` 라이브러리가 인터넷으로 처리함 → 설치 : `pip install deep-translator`

### 4-3. YOLO 이미지 객체 탐지 웹 (`v12_04_gradio_yolo.py`)

```python
model = YOLO("yolo11n.pt")

def det_image(image):
    results = model(image)
    return results[0].plot()      # 찾은 사물에 박스를 그린 이미지

gr.Interface(fn=det_image, inputs=gr.Image(type="numpy"), outputs=gr.Image(),
             title="YOLO 이미지 객체 탐지",
             description="이미지를 업로드하면 YOLO 모델이 객체를 탐지합니다.").launch()
```

- 모델은 **함수 밖에서 한 번만** 불러옴 → 사진을 올릴 때마다 다시 불러오지 않아서 빠름
- 입력·출력이 글자가 아니라 이미지이므로 `"text"` 대신 `gr.Image()`를 씀

### 4-4. 탭 3개로 묶은 웹 모음 (`v12_05_gradio_block.py`)

앞에서 만든 **함수 3개를 그대로 가져와** 탭으로 묶음

```python
with gr.Blocks() as gr_web:
    gr.Markdown("# 내가 만든 웹 모음")

    with gr.Tab("인사"):
        name_box = gr.Textbox(label="이름")
        hello_out = gr.Textbox(label="인사말")
        gr.Button("인사하기").click(say_hello, name_box, hello_out)

    with gr.Tab("번역"):
        ...   # 같은 방식 : 입력 상자 + 출력 상자 + 버튼

    with gr.Tab("YOLO 탐지"):
        ...   # 같은 방식 : 입력 이미지 + 출력 이미지 + 버튼

gr_web.launch(share=True)
```

| 비교 | `Interface` (4-1 ~ 4-3) | `Blocks` (4-4) |
|---|---|---|
| 만드는 법 | 함수 + 입력 + 출력만 알려 주면 끝 | 입력창·출력창·버튼을 **직접 배치** |
| 실행 시점 | 입력하면 제출 버튼으로 실행 | 내가 만든 **버튼을 눌러서** 실행 |
| 적합한 경우 | 함수 1개짜리 간단한 데모 | 여러 기능을 한 페이지에 모을 때 |

---

## 5. Streamlit vs Gradio

| | Streamlit (11번) | Gradio (12번) |
|---|---|---|
| 실행 | `streamlit run 파일.py` | `python 파일.py` |
| 방식 | 코드를 **위에서 아래로** 적으면 화면이 쌓임 | **함수를 연결**하면 입력·출력 화면이 만들어짐 |
| 잘 맞는 것 | 영상·그래프가 계속 바뀌는 대시보드 | 사진·글을 넣고 결과를 보는 AI 데모 |

---

## 6. 용어 정리

| 용어 | 뜻 |
|---|---|
| **Gradio** | 파이썬 함수를 웹 화면으로 바꿔 주는 라이브러리 |
| **Interface** | 함수 1개를 입력·출력 화면으로 만드는 간단한 틀 |
| **Blocks** | 화면 요소를 직접 배치하는 자유로운 틀 |
| **컴포넌트** | 화면 부품 (Textbox, Image, Button 등) |
| **share=True** | 인터넷에서 열 수 있는 임시 공개 주소 만들기 |
| **numpy 배열** | 이미지를 숫자 표로 나타낸 형태. YOLO가 이 형태를 받음 |

---

참고 : [Gradio 공식 문서](https://www.gradio.app/docs)
