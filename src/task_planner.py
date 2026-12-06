import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class TaskPlanner:

    def __init__(self):

        self.features = json.loads(
            (ROOT / "reports/feature_candidates.json")
            .read_text(encoding="utf-8")
        )

        self.baseline = json.loads(
            (ROOT / "reports/baseline_validation.json")
            .read_text(encoding="utf-8")
        )

    def plan(self, count=5):

        if self.baseline["status"] != "PASSED":
            raise RuntimeError("Baseline validation failed")

        if (
            self.features["base_commit"]
            != self.baseline["base_commit"]
        ):
            raise RuntimeError("Repository commit mismatch")

        selected = []
        used_categories = set()

        for candidate in self.features["candidates"]:

            category = candidate["category"]

            if category in used_categories:
                continue

            task = {
                "id": f"TF-{len(selected) + 1:03d}",
                "category": category,
                "target_module": candidate["module"],
                "target_function": candidate["function"],
                "target_line": candidate["line"],
                "base_commit": self.baseline["base_commit"],
                "extension_score": candidate["extension_score"],
                "existing_description": candidate["description"],
                "status": "RESEARCH_REQUIRED",
                "novelty_verified": False,
                "implementation_verified": False
            }

            selected.append(task)
            used_categories.add(category)

            if len(selected) >= count:
                break

        return {
            "project": "TaskForge AI",
            "repository": self.features["repository"],
            "base_commit": self.baseline["base_commit"],
            "total_plans": len(selected),
            "plans": selected
        }


if __name__ == "__main__":

    planner = TaskPlanner()
    result = planner.plan()

    output = ROOT / "reports/task_plans.json"

    output.write_text(
        json.dumps(result, indent=2),
        encoding="utf-8"
    )

    print("\nTASKFORGE AI - TASK PLANNER")
    print("=" * 55)

    for task in result["plans"]:

        print(f"\nTask ID: {task['id']}")
        print("Category:", task["category"])
        print("Module:", task["target_module"])
        print("Function:", task["target_function"])
        print("Status:", task["status"])

    print("\nTotal plans:", result["total_plans"])
    print("Report saved:", output)