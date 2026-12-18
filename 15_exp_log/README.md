# 📊 Claude Code Hook: exp-log

> YOLO 학습이 끝나면 **best epoch와 정확도를 README 비교표에 자동으로 기록**하는 Hook

**Hook(훅)** 은 Claude Code가 정해진 시점에 자동으로 실행하는 명령이다.

## 1. 설치

Claude Code에서 아래 두 줄을 **한 줄씩** 입력하고, Claude Code를 새로 연다.

```
/plugin marketplace add SilverStarGo/woori_Study
/plugin install exp-log@woori-marketplace
```

## 2. 켜기

기록하고 싶은 프로젝트의 `README.md`에 아래 두 줄을 넣는다. 이 표식이 없는 프로젝트는 건드리지 않는다.

```
<!-- exp-log:start -->
<!-- exp-log:end -->
```

## 3. 동작

- 실행 시점: Claude Code를 시작할 때, Claude의 응답이 끝날 때
- 대상: `runs/` 아래에서 학습이 끝난 YOLO **분류**·**탐지** 실험
- 터미널에서 직접 학습한 결과도 위 시점에 기록된다

## 4. 표의 열

| 열 | 내용 |
|---|---|
| 바꾼 것 | 이름이 같은 묶음의 첫 번호(예: `exp1`)와 달라진 설정 |
| best epoch | 분류는 top1 정확도, 탐지는 mAP50-95가 가장 높은 epoch |
| val top1 / val mAP50-95 | best epoch의 검증 지표. 표에서 가장 높은 값은 굵게 표시 |
| 경고 | 마지막 val loss가 최저값의 1.2배 이상이면 `⚠️ 과적합` |
| test, 메모 | **직접 적는 칸.** 갱신해도 지워지지 않는다 |

표식 안의 다른 칸과 문장은 갱신할 때 다시 만들어진다. 따로 적을 글은 표식 밖에 쓴다.

## 5. 한계

- `plots=False`로 학습하면 `results.png`가 없어 기록되지 않는다.
- `python` 명령이 실행되는 환경이 필요하다. 추가 라이브러리는 필요 없다.
- Claude Code를 실행한 폴더의 `README.md`와 `runs/`만 본다.

## 6. 시험

```
python -m unittest discover -s tests
```
