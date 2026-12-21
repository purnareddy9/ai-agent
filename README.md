# ai-agent — Agentic AI, MCP & DevOps Platform

This repository contains:
1. **`react-elearning/`** — A clean, interactive **React + Vite E-Learning Platform** (*Cloud & AI Engineering Academy*) with visual architecture diagrams, step-by-step Agentic AI simulator, LangGraph guide, and Interview Q&A.
2. **`devops-ai-agent/`** — A **production-ready Python DevOps Incident Triage AI Agent** (FastAPI, ReAct tool-calling loop, Prometheus Alertmanager webhook, read-only Kubernetes RBAC, `FastMCP` server, and Docker).
3. **`index.html` / `styles.css` / `app.js`** — Standalone static HTML version of the learning guide.

## Deploy on Render

### Option A: Render Blueprint (Deploys both apps automatically)
1. Go to [Render](https://render.com) → **New +** → **Blueprint**.
2. Connect `https://github.com/purnareddy9/ai-agent`.
3. Render reads `render.yaml` and deploys:
   - `cloud-ai-academy` (React E-Learning Static Site)
   - `devops-ai-agent` (Python FastAPI Docker Web Service — add `OPENAI_API_KEY` when prompted)

### Option B: Test the DevOps AI Agent API
```bash
curl -X POST https://<your-agent-url>.onrender.com/triage \
  -H "Content-Type: application/json" \
  -d '{"question": "Why is payment-api crashing?", "namespace": "default"}'
```
