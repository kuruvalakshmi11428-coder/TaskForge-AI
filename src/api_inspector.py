import click
import inspect
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def inspect_api():

    components = []

    for name in sorted(dir(click)):

        if name.startswith("_"):
            continue

        obj = getattr(click, name)

        if not (inspect.isfunction(obj) or inspect.isclass(obj)):
            continue

        try:
            signature = str(inspect.signature(obj))
        except (TypeError, ValueError):
            signature = None

        components.append({
            "name": name,
            "module": getattr(obj, "__module__", None),
            "type": "class" if inspect.isclass(obj) else "function",
            "signature": signature,
            "documentation": inspect.getdoc(obj)
        })

    return {
        "repository": "click",
        "source": click.__file__,
        "total_components": len(components),
        "components": components
    }


if __name__ == "__main__":

    report = inspect_api()

    output = ROOT / "reports/api_inventory.json"

    output.write_text(
        json.dumps(report, indent=2),
        encoding="utf-8"
    )

    print("\nTASKFORGE AI - API AWARENESS ENGINE")
    print("=" * 55)
    print("Repository:", report["repository"])
    print("Public APIs:", report["total_components"])
    print("Source:", report["source"])
    print("Report saved:", output)