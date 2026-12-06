import json
import subprocess
import time
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class BaselineValidator:

    def __init__(self):
        self.repo = ROOT / "repositories/click"
        self.python = ROOT / ".venv-click/bin/python"

    def git(self, *args):
        return subprocess.check_output(
            ["git", *args],
            cwd=self.repo,
            text=True
        ).strip()

    def validate(self):

        commit = self.git("rev-parse", "HEAD")
        clean = not bool(self.git("status", "--porcelain"))

        start = time.monotonic()

        result = subprocess.run(
            [
                str(self.python),
                "-m",
                "pytest",
                "-q"
            ],
            cwd=self.repo,
            capture_output=True,
            text=True
        )

        duration = round(time.monotonic() - start, 2)

        report = {
            "repository": "click",
            "base_commit": commit,
            "version": self.git(
                "describe", "--tags", "--always"
            ),
            "clean_repository": clean,
            "exit_code": result.returncode,
            "duration_seconds": duration,
            "status": (
                "PASSED"
                if result.returncode == 0 and clean
                else "FAILED"
            ),
            "test_output": result.stdout,
            "errors": result.stderr
        }

        return report


if __name__ == "__main__":

    validator = BaselineValidator()
    report = validator.validate()

    output = ROOT / "reports/baseline_validation.json"

    output.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    output.write_text(
        json.dumps(report, indent=2),
        encoding="utf-8"
    )

    print("\nTASKFORGE AI - BASELINE VALIDATION")
    print("=" * 55)

    print("Repository:", report["repository"])
    print("Commit:", report["base_commit"])
    print("Version:", report["version"])
    print("Clean repository:", report["clean_repository"])
    print("Status:", report["status"])
    print("Duration:", report["duration_seconds"], "seconds")

    print("\nTEST RESULTS")
    print(report["test_output"])

    print("Report saved:", output)

    raise SystemExit(
        0 if report["status"] == "PASSED" else 1
    )