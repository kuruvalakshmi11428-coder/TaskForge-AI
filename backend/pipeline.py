import subprocess
import threading
import time
import sys
from pathlib import Path
from uuid import uuid4

ROOT = Path(__file__).resolve().parents[1]

ENGINES = {
    "analysis": "repository_analyzer.py",
    "features": "feature_discovery.py",
    "baseline": "baseline_validator.py",
    "planning": "task_planner.py",
    "context": "context_engine.py",
    "api_inventory": "api_inspector.py",
    "generation": "ai_generator.py",
    "review": "proposal_reviewer.py",
    "validation": "proposal_validator.py",
}

jobs = {}
lock = threading.Lock()


def execute_job(job_id, stages):

    started = time.time()

    try:
        for stage in stages:

            with lock:
                jobs[job_id]["current_stage"] = stage

            interpreter = (
                str(ROOT / ".venv-click/bin/python")
                if stage == "api_inventory"
                else sys.executable
            )

            process = subprocess.run(
                [
                    interpreter,
                    str(ROOT / "src" / ENGINES[stage])
                ],
                cwd=ROOT,
                capture_output=True,
                text=True,
                timeout=600
            )

            with lock:
                jobs[job_id]["logs"].append({
                    "stage": stage,
                    "exit_code": process.returncode,
                    "output": process.stdout,
                    "errors": process.stderr
                })

            if process.returncode != 0:
                raise RuntimeError(f"{stage} failed")

        with lock:
            jobs[job_id]["status"] = "COMPLETED"

    except Exception as error:
        with lock:
            jobs[job_id]["status"] = "FAILED"
            jobs[job_id]["error"] = str(error)

    finally:
        with lock:
            jobs[job_id]["duration_seconds"] = round(
                time.time() - started, 2
            )
            jobs[job_id]["current_stage"] = None


def start_job(engine):

    if engine == "full":
        stages = list(ENGINES.keys())

    elif engine in ENGINES:
        stages = [engine]

    else:
        raise ValueError("Unknown engine")

    with lock:

        if any(
            job["status"] == "RUNNING"
            for job in jobs.values()
        ):
            raise RuntimeError("Another job is running")

        job_id = str(uuid4())

        jobs[job_id] = {
            "id": job_id,
            "engine": engine,
            "status": "RUNNING",
            "current_stage": None,
            "duration_seconds": 0,
            "logs": [],
            "error": None
        }

    thread = threading.Thread(
        target=execute_job,
        args=(job_id, stages),
        daemon=True
    )

    thread.start()

    return {"job_id": job_id, "status": "RUNNING"}