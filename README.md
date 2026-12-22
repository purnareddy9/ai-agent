# ai-agent — Cloud & AI Engineering E-Learning & DevOps Agents

This repository contains:
1. **`react-elearning/`** — Interactive **React + Vite E-Learning Platform** (*Cloud & AI Engineering Academy*) deployed on Render.
2. **`k8s-monitor-agent/`** — **Single-Purpose AI Agent** for Kubernetes monitoring (`monitor_agent.py`, `k8s_tools.py`, `Dockerfile`).
3. **`agentic-devops-team/`** — **3-Role Agentic AI DevOps Team** orchestrated with LangGraph (`orchestrator.py`, `api.py`):
   - **Role 1 (`pipeline_creator.py`)**: Generates CI/CD & Kubernetes manifests.
   - **Role 2 (`pr_reviewer.py`)**: Audits diffs/YAML for security & best practices.
   - **Role 3 (`k8s_monitor.py`)**: Checks cluster pod & event health before deployment.
4. **`devops-ai-agent/`** — Alertmanager webhook & `FastMCP` Kubernetes server reference.
5. **`index.html` / `styles.css` / `app.js`** — Standalone static HTML learning guide.

## Deploy E-Learning Website on Render

1. Go to [Render](https://render.com) → **New +** → **Blueprint** (or **Static Site**).
2. Connect `https://github.com/purnareddy9/ai-agent`.
3. Render reads `render.yaml` and deploys **`cloud-ai-academy`** (`react-elearning` static site).
