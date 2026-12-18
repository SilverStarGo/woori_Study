import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import exp_log  # noqa: E402

MARKED = f"# 제목\n\n{exp_log.START}\n{exp_log.END}\n\n끝 문장\n"


class ExpLogTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.project = Path(temp.name)
        self.readme = self.project / "README.md"
        self.readme.write_text(MARKED, encoding="utf-8")

    def make_run(self, name, scores, losses, task="classify", batch=32, done=True):
        run = self.project / "runs" / task / name
        run.mkdir(parents=True)
        metric = exp_log.TASKS[task][2]
        loss = "val/loss" if task == "classify" else "val/box_loss,val/cls_loss,val/dfl_loss"
        lines = [f"epoch,time,{metric},{loss}"]
        for i, (score, value) in enumerate(zip(scores, losses), 1):
            values = [value] if task == "classify" else [value, value, value]
            lines.append(",".join(map(str, [i, i * 10, score, *values])))
        (run / "results.csv").write_text("\n".join(lines), encoding="utf-8")
        (run / "args.yaml").write_text(f"model: yolo11n.pt\nepochs: {len(scores)}\nbatch: {batch}\n", encoding="utf-8")
        if done:
            (run / "results.png").write_bytes(b"")

    def text(self):
        return self.readme.read_text(encoding="utf-8")

    def test_without_marker_nothing_changes(self):
        self.readme.write_text("# 표식 없음\n", encoding="utf-8")
        self.make_run("exp1", [0.5], [1.0])
        self.assertIsNone(exp_log.update(self.project))
        self.assertEqual(self.text(), "# 표식 없음\n")

    def test_marker_inside_code_block_is_ignored(self):
        example = f"```\n{exp_log.START}\n{exp_log.END}\n```\n"
        self.readme.write_text(example, encoding="utf-8")
        self.make_run("exp1", [0.5], [1.0])
        self.assertIsNone(exp_log.update(self.project))
        self.assertEqual(self.text(), example)

    def test_best_epoch_and_changes(self):
        self.make_run("exp1", [0.5, 0.8, 0.7], [1.0, 0.9, 0.95])
        self.make_run("exp2", [0.6, 0.6, 0.9], [1.0, 0.9, 0.8], batch=16)
        exp_log.update(self.project)
        self.assertIn("| exp1 | 기준 | yolo11n.pt | 3 | 32 | 2 | 80.0% | 30초 |  |", self.text())
        self.assertIn("| **exp2** | batch 32→16 | yolo11n.pt | 3 | 16 | 3 | **90.0%** |", self.text())
        self.assertTrue(self.text().endswith("끝 문장\n"))

    def test_detect_table(self):
        self.make_run("train", [0.3, 0.45], [1.0, 0.9], task="detect")
        exp_log.update(self.project)
        self.assertIn("### 탐지", self.text())
        self.assertIn("**0.450**", self.text())

    def test_unfinished_run_is_skipped(self):
        self.make_run("exp1", [0.5], [1.0], done=False)
        self.assertIsNone(exp_log.update(self.project))
        self.assertEqual(self.text(), MARKED)

    def test_second_run_changes_nothing(self):
        self.make_run("exp1", [0.5], [1.0])
        self.assertIsNotNone(exp_log.update(self.project))
        first = self.text()
        self.assertIsNone(exp_log.update(self.project))
        self.assertEqual(self.text(), first)

    def test_hand_written_cells_and_deleted_runs_are_kept(self):
        self.make_run("exp1", [0.5], [1.0])
        exp_log.update(self.project)
        self.readme.write_text(self.text().replace("|  |  |  |\n", "|  | 75% | 메모 \\| 하나 |\n"), encoding="utf-8")
        (self.project / "runs" / "classify" / "exp1" / "results.png").unlink()
        self.make_run("exp2", [0.9], [1.0])
        exp_log.update(self.project)
        self.assertIn("| 75% | 메모 \\| 하나 |", self.text())
        self.assertIn("| exp1 |", self.text())
        self.assertIn("**exp2**", self.text())

    def test_overfit_warning(self):
        self.make_run("exp1", [0.5, 0.6], [1.0, 1.3])
        exp_log.update(self.project)
        self.assertIn("⚠️ 과적합", self.text())

    def test_crlf_is_kept(self):
        self.readme.write_bytes(MARKED.replace("\n", "\r\n").encode("utf-8"))
        self.make_run("exp1", [0.5], [1.0])
        exp_log.update(self.project)
        data = self.readme.read_bytes()
        self.assertEqual(data.count(b"\n"), data.count(b"\r\n"))


if __name__ == "__main__":
    unittest.main()
