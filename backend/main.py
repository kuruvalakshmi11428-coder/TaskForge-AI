import json
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / "reports"

app = FastAPI(
    title="TaskForge AI",
    description="AI-powered repository intelligence platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_methods=["GET"],
    allow_headers=["*"]
)


def load_report(filename):

    path = REPORTS / filename

    if not path.exists():
        raise HTTPException(
            status_code=404,
            detail=f"Report not found: {filename}"
        )

    return json.loads(
        path.read_text(encoding="utf-8")
    )


@app.get("/")
def home():
    return {
        "project": "TaskForge AI",
        "version": "1.0.0",
        "status": "running"
    }


@app.get("/api/health")
def health():
    return {"status": "healthy"}


@app.get("/api/repository")
def repository():
    return load_report("repository_analysis.json")


@app.get("/api/features")
def features():
    return load_report("feature_candidates.json")


@app.get("/api/baseline")
def baseline():
    return load_report("baseline_validation.json")


@app.get("/api/tasks")
def tasks():
    return load_report("task_plans.json")


@app.get("/api/contexts")
def contexts():
    return load_report("source_contexts.json")


@app.get("/api/public-apis")
def public_apis():
    return load_report("api_inventory.json")


@app.get("/api/proposals")
def proposals():

    results = []

    for path in sorted(REPORTS.glob("ai_proposals*.json")):

        data = load_report(path.name)

        for proposal in data.get("proposals", []):

            if not any(
                item["task_id"] == proposal["task_id"]
                for item in results
            ):
                results.append(proposal)

    return {
        "total": len(results),
        "proposals": results
    }


@app.get("/api/overview")
def overview():

    repo = load_report("repository_analysis.json")
    features = load_report("feature_candidates.json")
    baseline = load_report("baseline_validation.json")
    tasks = load_report("task_plans.json")
    inventory = load_report("api_inventory.json")

    return {
        "repository": repo["repository"],
        "base_commit": repo["base_commit"],
        "python_files": repo["total_files"],
        "functions": repo["total_functions"],
        "classes": repo["total_classes"],
        "lines_of_code": repo["total_lines"],
        "feature_candidates": features["total_candidates"],
        "planned_tasks": tasks["total_plans"],
        "public_apis": inventory["total_components"],
        "ai_proposals": proposals()["total"],
        "baseline_status": baseline["status"],
        "validation_duration": baseline["duration_seconds"],
        "model": "qwen2.5-coder:7b"
    }