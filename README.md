TaskForge AI

An AI-powered repository intelligence and software engineering automation platform.

Overview

TaskForge AI analyzes Python repositories, discovers potential feature extensions, generates structured engineering proposals using local language models, and supports implementation validation through isolated Git workspaces.

Key Features

* AST-based repository analysis
* Automated feature candidate discovery
* Baseline regression testing
* Structured engineering task planning
* Source-code context extraction
* Public API inspection
* Local AI-powered feature generation
* Automated proposal completeness scoring
* Interactive pipeline execution
* Execution history and error monitoring
* Searchable reports and JSON export
* Isolated reference implementation validation

Technology Stack

* Python 3.12
* FastAPI
* React
* TypeScript
* Tailwind CSS
* Vite
* Ollama
* Qwen2.5-Coder 7B
* Pydantic
* Pytest
* Git Worktrees
* Recharts
* Lucide React

Demonstrated Results

The prototype was evaluated using the open-source Click Python repository.

Metric	Result
Python files analyzed	17
Functions identified	586
Classes identified	85
Lines of code	12,823
Feature candidates	379
Public APIs	58
Planned engineering tasks	5
Regression tests passed	2,627
Regression failures	0
Skipped tests	25
Deselected tests	31,000
Expected failures	1

Architecture

The React dashboard communicates with a FastAPI backend that manages eight repository intelligence and analysis engines. Each engine generates structured JSON reports that can be inspected through the dashboard.

Ollama provides local AI inference without requiring a paid external model API.

Reference Implementation

An experimental command execution timing feature was implemented in an isolated Click Git worktree.

The reference implementation passed a feature smoke test and the selected repository regression suite.

Current Limitations

* Automated AI patch generation remains experimental.
* The validated reference implementation was manually authored.
* Proposal scores measure structural completeness rather than verified originality.
* Automated test generation is incomplete.
* Independent Harbor benchmark validation is pending.
* Execution history is stored in memory.
* Docker packaging is pending.

Future Roadmap

* Reliable automated patch generation
* Semantic feature duplication detection
* Automated feature test generation
* Independent benchmark validation
* Persistent execution history
* Containerized deployment
* Support for additional repositories

Project Status

Working research and engineering portfolio prototype under active development.
## System Architecture

```mermaid
flowchart TD
    A[React Dashboard] --> B[FastAPI Backend]
    B --> C[Pipeline Controller]
    C --> D[Repository Analyzer]
    D --> E[Feature Discovery]
    E --> F[Baseline Validator]
    F --> G[Task Planner]
    G --> H[Context Engine]
    H --> I[API Inspector]
    I --> J[AI Proposal Generator]
    J <--> K[Ollama Qwen2.5 Coder]
    J --> L[Proposal Reviewer]
    L --> M[JSON Reports]
    M --> B
    L -. Experimental .-> N[AI Patch Generator]
    O[Manual Reference Implementation] --> P[Git Worktree]
    P --> Q[Feature and Regression Tests]
    Q --> M
```

