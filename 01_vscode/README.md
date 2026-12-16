# Visual Studio Code

> 정밀하게 코딩하고, 에이전트와 협업하고, 에이전트 팀을 운용하며, 어디서든 작업을 이어가세요.

공식 사이트: https://code.visualstudio.com/

## 내용 요약

Visual Studio Code는 Microsoft가 만든 오픈소스 코드 편집기입니다. 정밀한 코드 편집에 더해 AI 에이전트와의 협업, 여러 에이전트의 병렬 운용, 여러 기기와 서비스에 걸친 작업 이어가기를 내세웁니다.

모델은 Anthropic, OpenAI, Google, Microsoft, 오픈 웨이트 중에서 고를 수 있고, 에이전트 하니스(Copilot, Claude, Codex)도 선택할 수 있습니다. Windows, macOS, Linux와 브라우저(vscode.dev)에서 사용할 수 있으며, 수천 개의 확장으로 기능을 넓힐 수 있습니다.

## 핵심 기능

| 기능 | 설명 |
| --- | --- |
| 정밀한 코딩 | 풍부한 언어 지원, 정교한 코드 탐색, 통합 디버거로 작성·디버깅·테스트·리팩터링 지원 |
| 에이전트 협업 | 코드베이스를 이해하는 에이전트와 계획을 세우고, 변경 사항을 에디터 안에서 검토 |
| 에이전트 팀 운용 | Agents 창에서 여러 에이전트가 백로그를 병렬 처리하고, 여러 저장소의 진행 상황과 변경 사항을 한곳에서 관리 |
| 모델·하니스 선택 | 여러 회사의 모델 중 선택하거나 직접 API 키(BYOK) 사용, 하니스는 Copilot / Claude / Codex 중 선택 |
| 작업 이어가기 | VS Code, GitHub Mobile, Copilot CLI, GitHub.com 사이에서 하나의 작업을 이어서 진행 |

## 커스터마이징

- **언어**: JavaScript, TypeScript, HTML, CSS는 기본 지원합니다. Python, Java, C++ 등은 확장을 통해 IntelliSense, 린팅, 디버깅을 추가합니다.
- **확장**: Visual Studio Marketplace에서 테마, 도구, 통합, 워크플로 확장을 설치할 수 있습니다.
- **환경**: Windows, macOS, Linux, 브라우저(vscode.dev)에서 사용하며, 컨테이너, SSH, WSL 기반 원격 개발도 지원합니다.

## 오픈소스

- 기여자 3,000명 이상
- 병합된 PR 56,000건 이상
- 로드맵, 반복 계획, 이슈가 모두 공개

저장소: https://github.com/microsoft/vscode

## 공지

> ⚠️ **Local 하니스는 지원 중단(deprecated)** 되어 2027년 2월에 제거될 예정입니다. Copilot 하니스로 전환하도록 안내하고 있습니다.

## 최근 블로그

- 2026-12-01 — GitHub Copilot 통합 인라인 제안 모델 기술 보고서
- 2026-11-18 — The Copilot harness: Building on a shared foundation
- 2026-10-28 — VS Code Wrapped: GitHub Universe 2026
- 2026-10-26 — Configurable Eagerness로 Copilot 인라인 제안 조정하기

## 링크

- [다운로드](https://code.visualstudio.com/download)
- [문서](https://code.visualstudio.com/docs)
- [릴리스 노트](https://code.visualstudio.com/updates)
- [확장 마켓플레이스](https://marketplace.visualstudio.com/VSCode)
- [vscode.dev](https://vscode.dev)

---

## 실습 환경에서 쓰는 방법

### 설치한 확장

| 확장 | 역할 |
| --- | --- |
| **Python** (`ms-python.python`) | 파이썬 실행 · 인터프리터 선택 |
| **Pylance** | 자동 완성, 타입 힌트 검사 |
| **Python Debugger** (`debugpy`) | 중단점 걸고 한 줄씩 실행 (F5) |
| **Python Environments** | conda 가상환경 목록 보기 · 바꾸기 |
| **Error Lens** | 오류 메시지를 코드 줄 옆에 바로 표시 |
| **autoDocstring** | `"""` 입력하면 독스트링 양식 자동 완성 |
| **IntelliCode** | AI 추천 자동 완성 |

### 인터프리터(가상환경) 고르기
- `Ctrl + Shift + P` → **Python: Select Interpreter** → `py311` 또는 `llm` 선택
- 오른쪽 아래 상태 표시줄에서도 바꿀 수 있음
- 라이브러리가 있는데 `ModuleNotFoundError`가 나면 → **다른 가상환경이 선택된 것**이 원인인 경우가 많음

### 터미널
- `` Ctrl + ` `` (숫자 1 왼쪽 백틱 키) : 터미널 열기
- 실습 코드의 경로는 `05_yolo/...`, `10_ocr/...`처럼 **`woori` 폴더 기준**이라, 터미널 위치를 `woori`로 두고 실행
- Streamlit 앱은 ▶ 실행 버튼이 아니라 터미널에서 `streamlit run 파일.py`

### 자주 쓰는 단축키

| 단축키 | 기능 |
| --- | --- |
| `Ctrl + S` | 저장 (탭에 ● 가 있으면 저장 안 된 상태) |
| `Ctrl + /` | 주석 켜기 / 끄기 |
| `Alt + ↑ / ↓` | 줄 위아래로 옮기기 |
| `Shift + Alt + ↓` | 줄 복사 |
| `Ctrl + D` | 같은 단어 여러 개 선택 |
| `F5` | 디버그 실행 |

### 자주 만난 문제

| 문제 | 원인 | 해결 |
| --- | --- | --- |
| `Failed to save ... The content of the file is newer` | 다른 프로그램이 파일을 먼저 바꿈 | **Compare**로 비교 → 내 것이 맞으면 **Overwrite**, 바뀐 것이 맞으면 **Revert** |
| 디버그(F5)로 실행하면 `.env`를 못 찾음 | 디버그는 실행 폴더가 달라질 수 있음 | 코드에서 파일 위치 기준으로 `.env` 경로 지정 |
| 저장했는데 예전 결과가 나옴 | 저장 안 하고 실행 | `Ctrl + S` 후 실행 (또는 Auto Save 켜기) |
