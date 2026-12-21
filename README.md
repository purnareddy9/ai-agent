# ai-agent — Cloud & AI Engineering E-Learning Platform

This repository contains:
1. **`react-elearning/`** — Interactive **React + Vite E-Learning Platform** (*Cloud & AI Engineering Academy*) for learning Python, Kubernetes, LLMs, RAG, AI Agents, LangGraph, MCP, and Interview Q&A.
2. **`devops-ai-agent/`** — Reference Python DevOps AI Agent & MCP Server code (`agent.py`, `tools.py`, `mcp_server.py`, `Dockerfile`, `k8s-rbac.yaml`) for deploying into your own Kubernetes / cloud infrastructure.
3. **`index.html` / `styles.css` / `app.js`** — Standalone static HTML version of the learning guide.

## Deploy E-Learning Website on Render

1. Go to [Render](https://render.com) → **New +** → **Blueprint** (or **Static Site**).
2. Connect `https://github.com/purnareddy9/ai-agent`.
3. Render reads `render.yaml` and deploys **`cloud-ai-academy`** (`react-elearning` static site).
