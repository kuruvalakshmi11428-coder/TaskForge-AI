import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / "reports"
REPOSITORY = ROOT / "repositories" / "click"


def review_proposal(record):

    proposal = record["proposal"]
    checks = []

    def add_check(name, passed, details, weight):
        checks.append({
            "name": name,
            "passed": passed,
            "details": details,
            "weight": weight
        })

    requirements = proposal.get("requirements", [])
    criteria = proposal.get("acceptance_criteria", [])
    edge_cases = proposal.get("edge_cases", [])

    add_check(
        "Problem Definition",
        len(proposal.get("problem", "").strip()) >= 30,
        "Checks whether a problem description is provided.",
        15
    )

    add_check(
        "Feature Specification",
        len(proposal.get("proposed_feature", "").strip()) >= 30,
        "Checks whether a feature description is provided.",
        15
    )

    add_check(
        "Requirements",
        len(requirements) >= 3,
        f"{len(requirements)} requirements provided.",
        15
    )

    add_check(
        "Acceptance Criteria",
        len(criteria) >= 3,
        f"{len(criteria)} acceptance criteria provided.",
        15
    )

    add_check(
        "Edge Cases",
        len(edge_cases) >= 2,
        f"{len(edge_cases)} edge cases provided.",
        10
    )

    add_check(
        "Backward Compatibility",
        bool(proposal.get("backward_compatibility", "").strip()),
        "Checks whether compatibility is discussed.",
        10
    )

    add_check(
        "Implementation Approach",
        bool(proposal.get("implementation_approach", "").strip()),
        "Checks whether an implementation approach is provided.",
        10
    )

    target = REPOSITORY / record["target_module"]

    add_check(
        "Target Module",
        target.is_file(),
        f"Target module: {record['target_module']}",
        10
    )

    # Preliminary source overlap inspection

    identifiers = set(re.findall(
        r"`([A-Za-z_][A-Za-z0-9_]*)`",
        proposal.get("proposed_feature", "")
    ))

    existing_identifiers = []
    unmatched_identifiers = []

    if target.is_file():
        source = target.read_text(encoding="utf-8")

        for identifier in sorted(identifiers):
            if re.search(
                rf"\b{re.escape(identifier)}\b",
                source
            ):
                existing_identifiers.append(identifier)
            else:
                unmatched_identifiers.append(identifier)

    score = sum(
        check["weight"]
        for check in checks
        if check["passed"]
    )

    if score >= 85 and target.is_file():
        status = "ACCEPTED_FOR_REVIEW"
    elif score >= 60:
        status = "REVISION_REQUIRED"
    else:
        status = "REJECTED"

    return {
        "task_id": record["task_id"],
        "title": proposal.get("title"),
        "base_commit": record["base_commit"],
        "target_module": record["target_module"],
        "quality_score": score,
        "status": status,
        "checks": checks,
        "source_overlap": {
            "existing_identifiers": existing_identifiers,
            "unmatched_identifiers": unmatched_identifiers
        },
        "novelty_verified": False,
        "implementation_verified": False,
        "manual_review_required": True
    }


def main():

    source = REPORTS / "ai_proposals.json"
    data = json.loads(source.read_text())

    reviews = [
        review_proposal(record)
        for record in data["proposals"]
    ]

    report = {
        "project": "TaskForge AI",
        "total_reviewed": len(reviews),
        "accepted_for_review": sum(
            review["status"] == "ACCEPTED_FOR_REVIEW"
            for review in reviews
        ),
        "revision_required": sum(
            review["status"] == "REVISION_REQUIRED"
            for review in reviews
        ),
        "rejected": sum(
            review["status"] == "REJECTED"
            for review in reviews
        ),
        "reviews": reviews
    }

    destination = REPORTS / "proposal_reviews.json"

    destination.write_text(
        json.dumps(report, indent=4),
        encoding="utf-8"
    )

    print("\nTASKFORGE AI — PROPOSAL REVIEW")
    print("=" * 50)

    for review in reviews:
        print(f"Task: {review['task_id']}")
        print(f"Title: {review['title']}")
        print(f"Quality Score: {review['quality_score']}/100")
        print(f"Status: {review['status']}")
        print("Novelty: Unverified")
        print("-" * 50)

    print(f"Report saved: {destination}")


if __name__ == "__main__":
    main()