# Anaconda(conda) 가상환경 관리 가이드

가상환경 관리, 라이브러리 설치, 환경 내보내기 및 공유 방법을 정리한 문서입니다.

- 공식 사이트: https://www.anaconda.com/
- 공식 문서: https://www.anaconda.com/docs/getting-started
- conda 문서: https://docs.conda.io/projects/conda/en/latest/user-guide/tasks/manage-environments.html

> 참고: anaconda.com 메인 페이지는 AI 플랫폼을 소개하는 홍보용 페이지이며, 아래 내용은 Anaconda 공식 문서와 conda 문서를 기준으로 정리했습니다.

## 목차

1. [기본 개념](#1-기본-개념)
2. [가상환경 관리](#2-가상환경-관리)
3. [라이브러리 설치](#3-라이브러리-설치)
4. [환경 내보내기와 공유](#4-환경-내보내기와-공유)
5. [더 엄격한 재현 (lockfile)](#5-더-엄격한-재현-lockfile)
6. [공유 팁](#6-공유-팁)
7. [실습에서 쓰는 가상환경](#7-실습에서-쓰는-가상환경)
8. [자주 만난 문제](#8-자주-만난-문제)

## 1. 기본 개념

conda는 Anaconda의 핵심인 오픈소스 패키지·환경 관리자입니다. 소프트웨어 설치, 의존성 해결, 프로젝트 간 격리를 담당합니다.

| 설치 방식 | 설명 |
| --- | --- |
| Anaconda Distribution | conda, Python, Navigator와 데이터 과학 패키지 수백 개가 미리 설치된 `base` 환경 제공 |
| Miniconda | conda와 Python만 설치하는 최소 버전 |

## 2. 가상환경 관리

Windows는 Anaconda Prompt, macOS/Linux는 터미널에서 실행합니다.

```bash
conda create -n myenv python=3.12      # 환경 생성 (이름, 파이썬 버전 지정)
conda activate myenv                   # 환경 활성화
conda deactivate                       # 비활성화
conda env list                         # 환경 목록 (conda info --envs도 가능)
conda remove -n myenv --all            # 환경 삭제
conda create -n newenv --clone myenv   # 환경 복제
```

`conda info --envs`는 기본 설치 경로 밖에 있는 환경까지 보여줍니다.

## 3. 라이브러리 설치

```bash
conda activate myenv
conda install numpy pandas                 # 기본 채널에서 설치
conda install -c conda-forge matplotlib    # 특정 채널(conda-forge)에서 설치
conda install numpy=1.26                   # 버전 지정
conda update numpy                         # 업데이트
conda remove numpy                         # 제거
conda list                                 # 설치된 패키지 확인
pip install some-package                   # conda에 없으면 pip 사용
```

> pip는 conda 패키지를 먼저 모두 설치한 뒤 마지막에 사용하는 편이 의존성 충돌을 줄입니다.

## 4. 환경 내보내기와 공유

환경을 활성화한 뒤 내보내면 conda와 pip 패키지가 모두 담긴 `environment.yml`이 현재 폴더에 만들어집니다. Anaconda 폴더를 통째로 복사해서는 환경이 재현되지 않으므로 반드시 내보내기를 사용합니다.

```bash
conda activate myenv
conda env export > environment.yml                  # 모든 패키지와 정확한 버전
conda env export --from-history > environment.yml   # 직접 설치한 패키지만 (OS 간 공유에 유리)
```

받는 사람은 아래처럼 같은 환경을 만듭니다.

```bash
conda env create -f environment.yml
conda activate myenv
```

### environment.yml 직접 작성

```yaml
name: myenv
channels:
  - conda-forge
dependencies:
  - python=3.12
  - numpy
  - pip
  - pip:
      - some-pip-package
```

### 파일 수정 후 기존 환경에 반영

```bash
conda env update --file environment.yml --prune
```

`--prune`은 파일에서 빠진 패키지를 제거합니다.

## 5. 더 엄격한 재현 (lockfile)

lockfile은 모든 패키지의 정확한 버전과 출처를 기록하므로, 환경을 다시 만들 때 의존성을 새로 풀지 않아도 됩니다.

```bash
conda export --format=environment-yaml --file environment.yaml
conda export --format=explicit --file explicit.txt        # 같은 플랫폼에서 동일 재현
conda export --format=requirements --file requirements.txt
```

프로젝트 단위로 관리하려면 아래 명령을 사용합니다.

```bash
conda-project init     # environment.yml이 없을 때 프로젝트 초기화
conda-project lock     # conda-lock.default.yml 생성 (공유 가능)
```

## 6. 공유 팁

| 상황 | 권장 방식 |
| --- | --- |
| 같은 OS끼리 정확히 똑같이 재현 | `conda env export` 또는 `explicit` 형식 |
| Windows와 Mac/Linux 간 공유 | `--from-history` 로 내보내기 |
| 팀 프로젝트, 배포 | `environment.yml`을 코드 저장소에 함께 커밋 |

## 7. 실습에서 쓰는 가상환경

수업용으로 만든 환경은 아래와 같습니다. (`conda env list`로 확인)

| 환경 | Python | 주로 쓰는 실습 | 주요 라이브러리 |
| --- | --- | --- | --- |
| `py311` | 3.11 | 03 파이썬 · 04 데이터 · 05 YOLO · 08 HF · 10 OCR · 11 Streamlit | ultralytics, opencv-python, schedule, pytesseract, transformers 5.x, huggingface_hub 2.x, streamlit |
| `llm` | 3.11 | 07 Groq · 09 Transformers · 11 Streamlit | groq, python-dotenv, transformers 4.x, sentence-transformers, deep-translator, ultralytics, streamlit |
| `sahi` | 3.11 | 05 YOLO SAHI 실습 | sahi, ultralytics |
| `yolo-cls` | 3.11 | 05 YOLO 분류 모델 학습 (GPU) | ultralytics, torch (CUDA 12.6) |
| `label` | 3.9 | 라벨링 도구 | numpy, pandas |

```bash
conda activate py311
pip install pytesseract                    # 필요한 라이브러리를 그 환경에 설치
python -m pip list | findstr transformers  # 이 환경에 설치된 버전 확인 (Windows)
```

> 환경마다 라이브러리 버전이 다를 수 있다. 예) `transformers`는 `py311`에 5.x, `llm`에 4.x → 실습 페이지가 `transformers<5`를 쓰라고 하면 `llm`에서 실행

## 8. 자주 만난 문제

| 문제 | 원인 | 해결 |
| --- | --- | --- |
| `ModuleNotFoundError: No module named 'streamlit'` | 라이브러리가 없는 환경에서 실행 | `conda activate 환경이름` 후 실행, VS Code 인터프리터도 같은 환경으로 |
| `deep_translator`는 `llm`에만, `pytesseract`는 `py311`에만 있음 | 환경마다 설치한 것이 다름 | 실습에 맞는 환경을 고르거나 그 환경에 `pip install` |
| `conda activate`가 PowerShell에서 안 됨 | conda 초기화 안 됨 | `conda init powershell` 후 터미널 다시 열기 |
| 설치는 했는데 VS Code에서는 안 됨 | VS Code가 다른 파이썬을 씀 | `Ctrl + Shift + P` → Python: Select Interpreter |
