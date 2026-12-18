"""YOLO 학습 결과(runs/**/results.csv)를 README.md 의 표식 구역에 표로 기록한다."""
import csv
import json
import math
import os
import re
from pathlib import Path

START = "<!-- exp-log:start -->"
END = "<!-- exp-log:end -->"
COMPARE_KEYS = ["model", "data", "epochs", "batch", "imgsz", "patience", "freeze", "optimizer", "lr0", "seed"]

# 종류: (표 제목, 지표 열 이름, results.csv 지표 열, val loss 열)
TASKS = {
    "classify": ("분류", "val top1", "metrics/accuracy_top1", ["val/loss"]),
    "detect": ("탐지", "val mAP50-95", "metrics/mAP50-95(B)", ["val/box_loss", "val/cls_loss", "val/dfl_loss"]),
}


def header(task):
    return ["실험", "바꾼 것", "모델", "epochs", "batch", "best epoch", TASKS[task][1], "학습 시간", "경고", "test", "메모"]


def read_args(path):
    """args.yaml 은 한 줄에 '키: 값' 하나인 평평한 구조라 직접 읽는다."""
    args = {}
    if path.is_file():
        for line in path.read_text(encoding="utf-8").splitlines():
            key, sep, value = line.partition(":")
            if sep and not line.startswith((" ", "#")):
                args[key] = value.strip().strip("'\"")
    return args


def read_run(run_dir):
    """끝난 학습 하나를 읽는다. 지원하지 않는 형식이면 None."""
    with open(run_dir / "results.csv", encoding="utf-8", newline="") as f:
        rows = [{k.strip(): v.strip() for k, v in row.items()} for row in csv.DictReader(f)]
    if not rows:
        return None
    for task, (_, _, metric, loss_columns) in TASKS.items():
        if metric in rows[0]:
            break
    else:
        return None

    scored = [r for r in rows if math.isfinite(float(r[metric]))]
    if not scored:
        return None
    best = max(scored, key=lambda r: float(r[metric]))  # 동점이면 먼저 나온 epoch

    overfit = False
    if all(c in rows[0] for c in loss_columns):
        losses = [sum(float(r[c]) for c in loss_columns) for r in rows]
        finite = [x for x in losses if math.isfinite(x)]
        overfit = bool(finite) and min(finite) > 0 and losses[-1] >= 1.2 * min(finite)

    return {
        "task": task,
        "args": read_args(run_dir / "args.yaml"),
        "best_epoch": int(float(best["epoch"])),
        "score": float(best[metric]),
        "seconds": float(rows[-1]["time"]) if rows[-1].get("time") else None,
        "overfit": overfit,
    }


def find_runs(project):
    runs = {}
    root = project / "runs"
    for csv_path in sorted(root.glob("**/results.csv")):
        run_dir = csv_path.parent
        if not (run_dir / "results.png").is_file():  # 학습이 끝나야 생기는 파일
            continue
        try:
            run = read_run(run_dir)
        except (OSError, ValueError, KeyError, TypeError, AttributeError):
            continue  # 깨진 실험 하나 때문에 나머지를 포기하지 않는다
        if run is None:
            continue
        parts = run_dir.relative_to(root).parts
        if len(parts) > 1 and parts[0] in TASKS:
            parts = parts[1:]
        runs[(run["task"], "/".join(parts))] = run
    return runs


def split_name(name):
    """'face_exp2' -> ('face_exp', 2). 번호가 없으면 1번으로 본다."""
    match = re.match(r"^(.*?)(\d*)$", name)
    return match.group(1), int(match.group(2) or 1)


def changes(task, name, runs):
    group = split_name(name)[0]
    base = min(
        (n for t, n in runs if t == task and split_name(n)[0] == group),
        key=lambda n: split_name(n)[1],
    )
    if base == name:
        return "기준"
    old, new = runs[(task, base)]["args"], runs[(task, name)]["args"]

    def short(key, value):
        return Path(value).name if key in ("model", "data") else value

    diff = [
        f"{key} {short(key, old.get(key, '?'))}→{short(key, new.get(key, '?'))}"
        for key in COMPARE_KEYS
        if old.get(key) != new.get(key)
    ]
    return ", ".join(diff) or "없음"


def make_row(task, name, run, runs):
    args = run["args"]
    score = f"{run['score'] * 100:.1f}%" if task == "classify" else f"{run['score']:.3f}"
    cells = [
        name,
        changes(task, name, runs),
        Path(args.get("model", "-")).name,
        args.get("epochs", "-"),
        args.get("batch", "-"),
        str(run["best_epoch"]),
        score,
        "-" if run["seconds"] is None else f"{run['seconds']:.0f}초",
        "⚠️ 과적합" if run["overfit"] else "",
    ]
    return [c.replace("|", "/") for c in cells] + ["", ""]  # test, 메모


def old_rows(block):
    """지금 README 에 있는 줄. 직접 적은 칸과 지워진 실험을 보존하는 데 쓴다."""
    rows = {}
    task = None
    for line in block.splitlines():
        line = line.strip()
        for key, (title, *_) in TASKS.items():
            if line == f"### {title}":
                task = key
        if task is None or not line.startswith("|"):
            continue
        cells = [c.strip() for c in re.split(r"(?<!\\)\|", line.strip("|"))]
        if len(cells) != len(header(task)) or cells[0] == "실험" or set(cells[0]) <= set("-:"):
            continue
        cells[0] = cells[0].strip("*")
        cells[6] = cells[6].strip("*")
        rows[(task, cells[0])] = cells
    return rows


def score_of(cells):
    try:
        return float(cells[6].rstrip("%"))
    except ValueError:
        return float("-inf")


def build_block(rows):
    lines = []
    for task, (title, *_) in TASKS.items():
        table = [cells for (t, _), cells in rows.items() if t == task]
        if not table:
            continue
        table.sort(key=lambda c: split_name(c[0]))
        top = max(score_of(c) for c in table)
        lines += [f"### {title}", "", "| " + " | ".join(header(task)) + " |", "|" + "---|" * len(header(task))]
        for cells in table:
            cells = list(cells)
            if score_of(cells) == top:
                cells[0], cells[6] = f"**{cells[0]}**", f"**{cells[6]}**"
            lines.append("| " + " | ".join(cells) + " |")
        lines.append("")
    return lines


def find_markers(lines):
    """코드 블록(```) 안의 예시 표식은 무시하고 (시작 줄, 끝 줄) 번호를 찾는다."""
    fenced = False
    start = None
    for i, line in enumerate(lines):
        text = line.strip().lstrip("\ufeff")
        if text.startswith("```"):
            fenced = not fenced
        elif not fenced and text == START:
            start = i
        elif not fenced and text == END and start is not None:
            return start, i
    return None


def update(project):
    """README 를 갱신하고, 바뀌었으면 알림 문구를 돌려준다."""
    readme = Path(project) / "README.md"
    if not readme.is_file():
        return None
    data = readme.read_bytes()
    if START.encode() not in data:
        return None
    text = data.decode("utf-8")
    newline = "\r\n" if "\r\n" in text else "\n"
    lines = text.split(newline)
    markers = find_markers(lines)
    if markers is None:
        return None
    start, end = markers

    runs = find_runs(Path(project))
    if not runs:
        return None
    rows = old_rows("\n".join(lines[start + 1 : end]))
    added = 0
    for (task, name), run in runs.items():
        row = make_row(task, name, run, runs)
        previous = rows.get((task, name))
        if previous:
            row[-2:] = previous[-2:]
        else:
            added += 1
        rows[(task, name)] = row

    lines[start + 1 : end] = [""] + build_block(rows)
    new_data = newline.join(lines).encode("utf-8")
    if new_data == data:
        return None
    temp = readme.with_name("README.md.exp-log.tmp")
    temp.write_bytes(new_data)
    os.replace(temp, readme)
    return f"exp-log: README 실험 표를 갱신했습니다 (새 실험 {added}개)"


def main():
    try:
        message = update(os.environ.get("CLAUDE_PROJECT_DIR") or os.getcwd())
    except Exception as error:  # Hook 이 Claude 작업을 막으면 안 된다
        message = f"exp-log: 기록하지 못했습니다 ({error})"
    if message:
        print(json.dumps({"systemMessage": message}))


if __name__ == "__main__":
    main()
