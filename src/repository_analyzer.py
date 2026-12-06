import ast
import json
import subprocess
from pathlib import Path


class RepositoryAnalyzer:

    def __init__(self, repo_path):
        self.repo_path = Path(repo_path).resolve()

    def get_commit(self):
        return subprocess.check_output(
            ["git", "rev-parse", "HEAD"],
            cwd=self.repo_path,
            text=True
        ).strip()

    def analyze_file(self, file_path):
        source = file_path.read_text(encoding="utf-8")
        tree = ast.parse(source)

        functions = []
        classes = []

        for node in ast.walk(tree):

            if isinstance(
                node, (ast.FunctionDef, ast.AsyncFunctionDef)
            ):
                functions.append({
                    "name": node.name,
                    "line": node.lineno,
                    "docstring": ast.get_docstring(node),
                    "parameters": [
                        arg.arg for arg in node.args.args
                    ]
                })

            elif isinstance(node, ast.ClassDef):
                classes.append({
                    "name": node.name,
                    "line": node.lineno,
                    "docstring": ast.get_docstring(node)
                })

        return {
            "file": str(
                file_path.relative_to(self.repo_path)
            ),
            "lines": len(source.splitlines()),
            "functions": functions,
            "classes": classes
        }

    def analyze(self):
        files = []
        errors = []

        source_path = self.repo_path / "src"

        if not source_path.exists():
            raise FileNotFoundError(source_path)

        for file_path in sorted(source_path.rglob("*.py")):
            try:
                files.append(self.analyze_file(file_path))

            except (SyntaxError, UnicodeError, OSError) as error:
                errors.append({
                    "file": str(file_path),
                    "error": str(error)
                })

        return {
            "repository": self.repo_path.name,
            "base_commit": self.get_commit(),
            "total_files": len(files),
            "total_functions": sum(
                len(file["functions"]) for file in files
            ),
            "total_classes": sum(
                len(file["classes"]) for file in files
            ),
            "total_lines": sum(
                file["lines"] for file in files
            ),
            "files": files,
            "errors": errors
        }


if __name__ == "__main__":

    analyzer = RepositoryAnalyzer("repositories/click")
    report = analyzer.analyze()

    output = Path("reports/repository_analysis.json")
    output.parent.mkdir(parents=True, exist_ok=True)

    output.write_text(
        json.dumps(report, indent=2),
        encoding="utf-8"
    )

    print("\nTASKFORGE AI")
    print("=" * 45)
    print("Repository:", report["repository"])
    print("Commit:", report["base_commit"])
    print("Python Files:", report["total_files"])
    print("Functions:", report["total_functions"])
    print("Classes:", report["total_classes"])
    print("Lines of Code:", report["total_lines"])
    print("Analysis Errors:", len(report["errors"]))
    print("=" * 45)
    print("Report saved:", output)