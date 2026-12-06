import ast
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class ContextEngine:

    def __init__(self):
        self.repo = ROOT / "repositories/click"

        self.plans = json.loads(
            (ROOT / "reports/task_plans.json")
            .read_text(encoding="utf-8")
        )

    def extract_context(self, task):

        path = self.repo / task["target_module"]
        source = path.read_text(encoding="utf-8")
        tree = ast.parse(source)

        target = None

        for node in ast.walk(tree):

            if isinstance(
                node, (ast.FunctionDef, ast.AsyncFunctionDef)
            ):
                if (
                    node.name == task["target_function"]
                    and node.lineno == task["target_line"]
                ):
                    target = node
                    break

        if target is None:
            raise ValueError(
                f"Function not found: {task['id']}"
            )

        related_tests = []

        for test_file in sorted(
            (self.repo / "tests").rglob("test_*.py")
        ):
            content = test_file.read_text(encoding="utf-8")

            if task["target_function"] in content:
                related_tests.append(
                    str(test_file.relative_to(self.repo))
                )

        return {
            **task,
            "source_code": ast.get_source_segment(
                source, target
            ),
            "docstring": ast.get_docstring(target),
            "related_test_files": related_tests,
            "source_context_verified": True,
            "status": "CONTEXT_EXTRACTED"
        }

    def run(self):

        contexts = [
            self.extract_context(task)
            for task in self.plans["plans"]
        ]

        return {
            "repository": self.plans["repository"],
            "base_commit": self.plans["base_commit"],
            "total_contexts": len(contexts),
            "contexts": contexts
        }


if __name__ == "__main__":

    engine = ContextEngine()
    result = engine.run()

    output = ROOT / "reports/source_contexts.json"

    output.write_text(
        json.dumps(result, indent=2),
        encoding="utf-8"
    )

    print("\nTASKFORGE AI - SOURCE CONTEXT ENGINE")
    print("=" * 55)

    for context in result["contexts"]:

        print(f"\nTask: {context['id']}")
        print("Function:", context["target_function"])
        print("Module:", context["target_module"])
        print(
            "Related test files:",
            len(context["related_test_files"])
        )
        print("Status:", context["status"])

    print("\nTotal contexts:", result["total_contexts"])
    print("Report saved:", output)