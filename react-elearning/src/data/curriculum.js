export const LESSONS = [
  {
    id: "python",
    tag: "P0",
    kicker: "Module 1 • Foundation",
    title: "Python Basics for AI & DevOps",
    subtitle: "Learn only the 20% of Python used in 95% of AI Agents, Kubernetes scripts, and MCP servers.",
    diagramId: "python",
    concepts: [
      { title: "Variables & Types", body: "Store text (str), numbers (int), and flags (bool) for pod names, retry limits, and environment flags." },
      { title: "Dicts & Lists (= JSON)", body: "Kubernetes API responses and LLM JSON payloads map directly to Python dict and list." },
      { title: "Loops (for / while)", body: "for loops inspect every pod; while loops power AI Agents until a task finishes." },
      { title: "Functions & try/except", body: "Functions become Agent Tools. try/except prevents crashes when clusters or APIs fail." }
    ],
    codeBlocks: [
      {
        filename: "01_python_basics.py",
        code: `import json

cluster_name = "prod-eks-01"
max_restarts = 3

pods = [
    {"name": "auth-api", "status": "Running", "restarts": 0},
    {"name": "payment-api", "status": "CrashLoopBackOff", "restarts": 6},
]

def find_unhealthy_pods(pod_list: list[dict], threshold: int) -> list[str]:
    unhealthy = []
    for pod in pod_list:
        if pod["restarts"] > threshold or pod["status"] != "Running":
            unhealthy.append(pod["name"])
    return unhealthy

try:
    bad_pods = find_unhealthy_pods(pods, max_restarts)
    print("Failing pods:", json.dumps(bad_pods))
except KeyError as err:
    print(f"Missing field: {err}")`
      }
    ],
    note: {
      type: "info",
      text: "Next Python step: learn virtual environments (python -m venv .venv), pip install httpx pydantic, and os.getenv('OPENAI_API_KEY')."
    }
  },
  {
    id: "k8s-render",
    tag: "P1",
    kicker: "Module 2 • Cloud & Deployment",
    title: "Docker, Kubernetes RBAC & Deploy on Render",
    subtitle: "Package your Python AI Agent into Docker, scope it with read-only Kubernetes RBAC, or deploy it live on Render.",
    diagramId: "rbac",
    concepts: [
      { title: "Docker Container", body: "Packages Python + dependencies into one portable image that runs identically everywhere." },
      { title: "Kubernetes RBAC", body: "Bind your Agent's ServiceAccount to a read-only ClusterRole (get, list, watch — never delete)." },
      { title: "Render Web Service", body: "Render injects a PORT env var; bind FastAPI/Uvicorn to 0.0.0.0:$PORT and set /health." },
      { title: "ConfigMap & Secret", body: "Store prompts in ConfigMap and API keys in Secret (or Render Environment Variables)." }
    ],
    codeBlocks: [
      {
        filename: "agent.py (Render-ready FastAPI AI Agent)",
        code: `import os, json, uvicorn
from fastapi import FastAPI
from pydantic import BaseModel
from openai import OpenAI

app = FastAPI(title="DevOps AI Agent")
client = OpenAI()

def check_cluster_health(namespace: str = "default") -> str:
    return f"Namespace '{namespace}': 3/3 pods Running, 0 restarts."

TOOLS_MAP = {"check_cluster_health": check_cluster_health}
TOOL_SCHEMAS = [{
    "type": "function",
    "function": {
        "name": "check_cluster_health",
        "description": "Check pod health in a Kubernetes namespace",
        "parameters": {
            "type": "object",
            "properties": {"namespace": {"type": "string"}},
            "required": ["namespace"]
        }
    }
}]

class AskRequest(BaseModel):
    question: str

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/ask")
def ask_agent(req: AskRequest):
    messages = [
        {"role": "system", "content": "You are a helpful DevOps SRE agent."},
        {"role": "user", "content": req.question}
    ]
    for _ in range(4):
        resp = client.chat.completions.create(
            model="gpt-4o-mini", messages=messages, tools=TOOL_SCHEMAS, temperature=0
        )
        msg = resp.choices[0].message
        messages.append(msg)
        if not msg.tool_calls:
            return {"answer": msg.content}
        for call in msg.tool_calls:
            args = json.loads(call.function.arguments)
            result = TOOLS_MAP[call.function.name](**args)
            messages.append({"role": "tool", "tool_call_id": call.id, "content": result})
    return {"answer": "Reached max steps."}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "8000")))`
      },
      {
        filename: "Dockerfile & requirements.txt",
        code: `# requirements.txt: fastapi==0.115.0  uvicorn==0.30.6  openai==1.51.0
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["python", "agent.py"]`
      }
    ],
    note: {
      type: "success",
      text: "Deploy on Render: Push agent.py, requirements.txt, and Dockerfile to GitHub -> New Web Service -> Runtime: Docker -> Add OPENAI_API_KEY -> Health Check: /health -> Deploy."
    }
  },
  {
    id: "llm-tools",
    tag: "P2",
    kicker: "Module 3 • Core AI Engineering",
    title: "LLM APIs, Structured Outputs & Tool Calling",
    subtitle: "Make LLMs return strict JSON and decide which Python function to call.",
    diagramId: "tools",
    concepts: [
      { title: "Temperature = 0", body: "Always set temperature=0 for DevOps and infrastructure tasks so outputs stay predictable." },
      { title: "Structured Outputs", body: "Use Pydantic schemas so scripts and CI/CD pipelines can safely parse the LLM response." },
      { title: "Tool Calling", body: "The LLM never executes code directly—it returns a JSON request telling your Python code which tool to run." }
    ],
    codeBlocks: [
      {
        filename: "02_structured_output.py",
        code: `from pydantic import BaseModel
from openai import OpenAI

client = OpenAI()

class IncidentReport(BaseModel):
    pod_name: str
    root_cause: str
    severity: str
    suggested_fix: str

response = client.beta.chat.completions.parse(
    model="gpt-4o-mini",
    temperature=0,
    messages=[
        {"role": "system", "content": "You are a Kubernetes SRE. Analyze the log."},
        {"role": "user", "content": "Error: OOMKilled - Container exceeded 256Mi"}
    ],
    response_format=IncidentReport
)
print(response.choices[0].message.parsed.model_dump_json(indent=2))`
      }
    ]
  },
  {
    id: "rag",
    tag: "P3",
    kicker: "Module 4 • Grounding AI",
    title: "RAG for Infrastructure & Runbooks",
    subtitle: "Stop hallucinations by retrieving your team's real runbooks and Helm docs before answering.",
    diagramId: "rag",
    concepts: [
      { title: "Embeddings", body: "Convert runbook text into numeric vectors so you can search by meaning, not just exact keywords." },
      { title: "Vector Database", body: "Store runbook chunks locally in Chroma or Qdrant for fast similarity search." },
      { title: "Grounding", body: "Instruct the LLM to answer strictly from the retrieved runbook chunks." }
    ],
    codeBlocks: [
      {
        filename: "03_rag_runbook.py",
        code: `import chromadb

chroma = chromadb.Client()
collection = chroma.create_collection(name="sre_runbooks")

collection.add(
    documents=[
        "Runbook RB-101: If payment-api hits OOMKilled, bump memory limit to 512Mi in values.yaml.",
        "Runbook RB-204: If CoreDNS times out, inspect kube-system coredns pods."
    ],
    ids=["rb-101", "rb-204"]
)

results = collection.query(query_texts=["payment service ran out of RAM"], n_results=1)
print("Matched Runbook:", results["documents"][0][0])`
      }
    ]
  },
  {
    id: "agents",
    tag: "P4",
    kicker: "Module 5 • Agentic AI",
    title: "Step-by-Step Guide to Building AI Agents",
    subtitle: "An AI Agent is an LLM inside a bounded while loop with tools, memory, and Human-in-the-Loop guardrails.",
    hasSimulator: true,
    concepts: [
      { title: "Step 1: Narrow Goal", body: "Start with one job (e.g., 'Investigate CrashLoopBackOff pods') and 2-3 read-only tools." },
      { title: "Step 2: ReAct Loop", body: "Observe -> Think -> Call Tool -> Observe Result -> Repeat until solved." },
      { title: "Step 3: Max Steps", body: "Always cap iterations (max_steps=5) to prevent infinite loops and runaway API bills." },
      { title: "Step 4: HITL Gate", body: "Pause and ask for human approval before any mutating command or Pull Request." }
    ],
    codeBlocks: [
      {
        filename: "04_pure_python_agent.py",
        code: `import json
from openai import OpenAI

client = OpenAI()

def get_pod_logs(pod_name: str) -> str:
    return f"Logs for {pod_name}: FATAL MemoryError - OOMKilled at 256Mi"

TOOLS_MAP = {"get_pod_logs": get_pod_logs}
TOOL_SCHEMAS = [{
    "type": "function",
    "function": {
        "name": "get_pod_logs",
        "description": "Fetch recent logs for a Kubernetes pod",
        "parameters": {
            "type": "object",
            "properties": {"pod_name": {"type": "string"}},
            "required": ["pod_name"]
        }
    }
}]

def run_agent(goal: str, max_steps: int = 5):
    messages = [
        {"role": "system", "content": "You are a K8s SRE. Use tools before answering."},
        {"role": "user", "content": goal}
    ]
    for _ in range(max_steps):
        resp = client.chat.completions.create(
            model="gpt-4o-mini", messages=messages, tools=TOOL_SCHEMAS, temperature=0
        )
        msg = resp.choices[0].message
        messages.append(msg)
        if not msg.tool_calls:
            return msg.content
        for call in msg.tool_calls:
            args = json.loads(call.function.arguments)
            result = TOOLS_MAP[call.function.name](**args)
            messages.append({"role": "tool", "tool_call_id": call.id, "content": result})
    return "Stopped: reached max_steps limit."

print(run_agent("Why is pod payment-api-7d9f crashing?"))`
      }
    ]
  },
  {
    id: "langgraph",
    tag: "P4+",
    kicker: "Module 6 • Agent Framework",
    title: "What is LangGraph? (Stateful Workflows)",
    subtitle: "Model your AI Agent as a clean flowchart (Graph) with shared state, conditional routing, and pause/resume.",
    diagramId: "langgraph",
    concepts: [
      { title: "State (TypedDict)", body: "Shared dictionary passed between every step (holds pod_name, logs, severity, summary)." },
      { title: "Nodes", body: "Plain Python functions (fetch_logs, diagnose, human_approval) that update the State." },
      { title: "Conditional Edges", body: "Acts like if/else routing—e.g., route critical failures to Human Approval, healthy ones to END." },
      { title: "Checkpointer", body: "Saves graph state so an agent can pause for human approval and resume later." }
    ],
    codeBlocks: [
      {
        filename: "05_langgraph_agent.py",
        code: `from typing import TypedDict
from langgraph.graph import StateGraph, END

class AgentState(TypedDict):
    pod_name: str
    logs: str
    severity: str
    summary: str

def fetch_logs(state: AgentState) -> dict:
    return {"logs": f"{state['pod_name']}: OOMKilled exit code 137"}

def diagnose(state: AgentState) -> dict:
    is_oom = "OOMKilled" in state["logs"]
    return {
        "severity": "critical" if is_oom else "low",
        "summary": "Pod ran out of memory. Suggest increasing limit." if is_oom else "Healthy"
    }

def human_approval(state: AgentState) -> dict:
    return {"summary": state["summary"] + " (Approved for GitOps PR)"}

def route_by_severity(state: AgentState) -> str:
    return "needs_approval" if state["severity"] == "critical" else "done"

graph = StateGraph(AgentState)
graph.add_node("fetch_logs", fetch_logs)
graph.add_node("diagnose", diagnose)
graph.add_node("human_approval", human_approval)

graph.set_entry_point("fetch_logs")
graph.add_edge("fetch_logs", "diagnose")
graph.add_conditional_edges("diagnose", route_by_severity, {
    "needs_approval": "human_approval",
    "done": END
})
graph.add_edge("human_approval", END)

app = graph.compile()
print(app.invoke({"pod_name": "payment-api-7d9f", "logs": "", "severity": "", "summary": ""})["summary"])`
      }
    ]
  },
  {
    id: "mcp",
    tag: "P5",
    kicker: "Module 7 • Standardizing Tools",
    title: "MCP (Model Context Protocol) Deep Dive",
    subtitle: "The USB-C standard for AI: write Kubernetes, GitHub, and Prometheus tools once and plug them into any agent.",
    diagramId: "mcp",
    concepts: [
      { title: "Host & Client", body: "Your IDE, chat app, or Python agent that connects to one or more MCP servers." },
      { title: "Tools", body: "Executable functions the AI can invoke (list_pods, get_pod_logs)." },
      { title: "Resources & Prompts", body: "Read-only data streams (cluster events) and reusable ops prompt templates." },
      { title: "stdio vs HTTP", body: "Use stdio for local CLI tools and Streamable HTTP for remote Pods in Kubernetes." }
    ],
    codeBlocks: [
      {
        filename: "06_k8s_mcp_server.py",
        code: `import subprocess
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("kubernetes-readonly")

@mcp.tool()
def list_pods(namespace: str = "default") -> str:
    """List all pods and their status in a Kubernetes namespace."""
    res = subprocess.run(
        ["kubectl", "get", "pods", "-n", namespace, "-o", "wide"],
        capture_output=True, text=True, check=False
    )
    return res.stdout or res.stderr

@mcp.tool()
def get_pod_logs(pod_name: str, namespace: str = "default", tail: int = 30) -> str:
    """Fetch recent logs from a pod (read-only)."""
    res = subprocess.run(
        ["kubectl", "logs", pod_name, "-n", namespace, f"--tail={tail}"],
        capture_output=True, text=True, check=False
    )
    return res.stdout or res.stderr

if __name__ == "__main__":
    mcp.run()`
      }
    ]
  },
  {
    id: "gitops",
    tag: "P6",
    kicker: "Module 8 • Production Architecture",
    title: "Production Agentic AI & GitOps on Kubernetes",
    subtitle: "Never let an AI agent run kubectl edit in production. Open a GitOps Pull Request and let ArgoCD/Flux sync after human approval.",
    diagramId: "gitops",
    concepts: [
      { title: "GitOps PRs", body: "Agents propose YAML/Terraform fixes via Pull Requests so humans review the diff first." },
      { title: "LLM Gateway", body: "Use LiteLLM or Envoy AI Gateway for rate limits, fallbacks, and cost tracking." },
      { title: "Observability", body: "Trace every agent step and tool call with OpenTelemetry or Langfuse." }
    ],
    codeBlocks: [
      {
        filename: "k8s-readonly-rbac.yaml",
        code: `apiVersion: v1
kind: ServiceAccount
metadata:
  name: mcp-k8s-readonly
  namespace: ai-ops
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: mcp-k8s-readonly-role
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/log", "events", "services"]
    verbs: ["get", "list", "watch"]`
      }
    ]
  },
  {
    id: "realtime-deploy",
    tag: "P7",
    kicker: "Module 9 • Real-Time Deployment Guide",
    title: "Step-by-Step: Deploy AI Agents for Real-Time DevOps",
    subtitle: "How to deploy the reference DevOps AI Agent (devops-ai-agent/) into your real Kubernetes + Prometheus Alertmanager infrastructure.",
    diagramId: "gitops",
    concepts: [
      { title: "Step 1: Docker Build", body: "Build and push devops-ai-agent/Dockerfile to ECR/GCR/Docker Hub and test locally with DEMO_MODE=true." },
      { title: "Step 2: Read-Only RBAC", body: "Create namespace ai-ops and apply k8s-rbac.yaml so the agent only has get, list, watch permissions." },
      { title: "Step 3: Secrets & Probes", body: "Store OPENAI_API_KEY in a K8s Secret, set DEMO_MODE=false, and configure /health readiness/liveness probes." },
      { title: "Step 4: Real-Time Alerts", body: "Point Prometheus Alertmanager webhook_configs to http://devops-ai-agent.ai-ops.svc.cluster.local:8000/webhook/alertmanager." }
    ],
    codeBlocks: [
      {
        filename: "k8s-deployment.yaml (Deploy DevOps AI Agent in K8s)",
        code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: devops-ai-agent
  namespace: ai-ops
spec:
  replicas: 2
  selector:
    matchLabels:
      app: devops-ai-agent
  template:
    metadata:
      labels:
        app: devops-ai-agent
    spec:
      serviceAccountName: devops-ai-agent-ro
      containers:
        - name: agent
          image: <your-registry>/devops-ai-agent:v1.0.0
          ports:
            - containerPort: 8000
          env:
            - name: DEMO_MODE
              value: "false"
            - name: OPENAI_API_KEY
              valueFrom:
                secretKeyRef:
                  name: ai-agent-secrets
                  key: OPENAI_API_KEY
          livenessProbe:
            httpGet: { path: /health, port: 8000 }
          readinessProbe:
            httpGet: { path: /health, port: 8000 }`
      },
      {
        filename: "alertmanager-webhook.yaml (Real-Time Trigger)",
        code: `receivers:
  - name: ai-triage-agent
    webhook_configs:
      - url: "http://devops-ai-agent.ai-ops.svc.cluster.local:8000/webhook/alertmanager"
        send_resolved: false`
      }
    ],
    note: {
      type: "success",
      text: "Production Hardening: Route LLM calls through an LLM Gateway (LiteLLM), keep max_steps <= 5, trace tool calls with OpenTelemetry/Langfuse, and require Human-in-the-Loop approval on GitOps PRs."
    }
  },
  {
    id: "interview",
    tag: "Q&A",
    kicker: "Module 10 • Career & Interview Prep",
    title: "Interview Q&A: 'Did You Build an AI Agent? What Agent?'",
    subtitle: "Use standard industry names and clear 30-second scripts so HR and technical interviewers immediately understand your work.",
    concepts: [
      { title: "Generic Pattern Names", body: "Tool-Calling Agent, ReAct Agent, RAG Agent, Human-in-the-Loop (HITL) Agent, MCP-Enabled Agent, Multi-Agent System." },
      { title: "DevOps Role Names", body: "Incident Triage Agent, Kubernetes Diagnostics Agent, Log & RCA Agent, GitOps Remediation Agent." },
      { title: "HR 15-Second Script", body: "\"I built a Kubernetes Incident Triage Agent in Python that pulls failing pod logs, matches runbooks, and posts an RCA summary for approval.\"" },
      { title: "Technical 3-Part Formula", body: "State (1) Pattern (ReAct/LangGraph) + (2) Tools (MCP/K8s/RAG) + (3) Guardrail (read-only RBAC + HITL)." }
    ],
    note: {
      type: "warn",
      text: "If you only USED an AI coding tool (Copilot/Cursor/Antigravity), say so honestly—then highlight the custom Tool-Calling / MCP Agents you built in Python."
    }
  }
];
