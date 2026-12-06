import json
from pathlib import Path


class FeatureDiscovery:

    def __init__(self, report_path):
        self.report = json.loads(
            Path(report_path).read_text(encoding="utf-8")
        )

    def classify_module(self, filename):

        categories = {
            "core.py": "Command Management",
            "types.py": "Type Validation",
            "parser.py": "Argument Parsing",
            "formatting.py": "Output Formatting",
            "termui.py": "Terminal Interaction",
            "testing.py": "Testing Utilities",
            "decorators.py": "Command Configuration",
            "shell_completion.py": "Shell Completion",
            "utils.py": "Utility Functions"
        }

        return categories.get(
            Path(filename).name,
            "General Functionality"
        )

    def discover(self):

        candidates = []

        for file in self.report["files"]:

            category = self.classify_module(file["file"])

            for function in file["functions"]:

                name = function["name"]

                if name.startswith("_"):
                    continue

                parameters = function["parameters"]

                score = min(
                    100,
                    len(parameters) * 10
                    + (20 if function["docstring"] else 0)
                    + (10 if category != "General Functionality" else 0)
                )

                candidates.append({
                    "module": file["file"],
                    "function": name,
                    "line": function["line"],
                    "category": category,
                    "parameters": parameters,
                    "description": function["docstring"],
                    "extension_score": score
                })

        candidates.sort(
            key=lambda item: item["extension_score"],
            reverse=True
        )

        return {
            "repository": self.report["repository"],
            "base_commit": self.report["base_commit"],
            "total_candidates": len(candidates),
            "categories": sorted({
                item["category"] for item in candidates
            }),
            "candidates": candidates
        }


if __name__ == "__main__":

    engine = FeatureDiscovery(
        "reports/repository_analysis.json"
    )

    result = engine.discover()

    output = Path("reports/feature_candidates.json")

    output.write_text(
        json.dumps(result, indent=2),
        encoding="utf-8"
    )

    print("\nTASKFORGE AI - FEATURE DISCOVERY")
    print("=" * 55)

    print("Repository:", result["repository"])
    print("Candidates:", result["total_candidates"])
    print("Categories:", len(result["categories"]))

    print("\nTOP 10 EXTENSION CANDIDATES")

    for index, candidate in enumerate(
        result["candidates"][:10], 1
    ):

        print(
            f"{index}. {candidate['function']} | "
            f"{candidate['category']} | "
            f"Score: {candidate['extension_score']}"
        )

    print("=" * 55)
    print("Report saved:", output)