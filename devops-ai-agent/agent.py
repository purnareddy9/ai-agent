"""Production-ready DevOps Incident Triage AI Agent (FastAPI + ReAct Loop)."""

import json
import logging
import os
import uvicorn
from fastapi import FastAPI, HTTPException
from openai import OpenAI
from pydantic import BaseModel, Field

from tools import get_cluster_events, get_pod_logs, list_pods, search_runbooks

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("devops-ai-agent")

app = FastAPI(title="DevOps Incident Triage Agent", version="1.0.0")

TOOLS_MAP = {
    "list_pods": list_pods,
    "get_pod_logs": get_pod_logs,
    "get_cluster_events": get_cluster_events,
    "search_runbooks": search_runbooks,
}

TOOL_SCHEMAS = [
    {
        "type": "function",
        "function": {
            "name": "list_pods",
            "description": "List pods and statuses in a Kubernetes namespace.",
            "parameters": {
                "type": "object",
                "properties": {"namespace": {"type": "string", "default": "default"}},
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_pod_logs",
            "description": "Fetch recent logs from a specific Kubernetes pod.",
            "parameters": {
                "type": "object",
                "properties": {
                    "pod_name": {"type": "string"},
                    "namespace": {"type": "string", "default": "default"},
                    "tail": {"type": "integer", "default": 50},
                },
                "required": ["pod_name"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_cluster_events",
            "description": "Fetch recent Kubernetes warning/normal events in a namespace.",
            "parameters": {
                "type": "object",
                "properties": {"namespace": {"type": "string", "default": "default"}},
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "search_runbooks",
            "description": "Search internal SRE runbooks (e.g., OOMKilled, CrashLoopBackOff).",
            "parameters": {
                "type": "object",
                "properties": {"query": {"type": "string"}},
                "required": ["query"],
            },
        },
    },
]

SYSTEM_PROMPT = (
    "You are a senior Kubernetes SRE Incident Triage Agent. "
    "Use the provided read-only tools to inspect pods, logs, events, and runbooks "
    "before diagnosing an issue. Never invent pod names or log lines. "
    "Always recommend safe GitOps Pull Request changes rather than direct cluster edits."
)


class TriageRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=2000)
    namespace: str = "default"
    max_steps: int = Field(default=5, ge=1, le=8)


class AlertItem(BaseModel):
    status: str = "firing"
    labels: dict[str, str] = Field(default_factory=dict)
    annotations: dict[str, str] = Field(default_factory=dict)


class AlertmanagerWebhook(BaseModel):
    alerts: list[AlertItem]


def run_react_agent(prompt: str, max_steps: int = 5) -> dict:
    """Execute a bounded ReAct tool-calling loop."""
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="OPENAI_API_KEY environment variable is not set.",
        )

    client = OpenAI(api_key=api_key)
    model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": prompt},
    ]
    steps_taken = []

    for step in range(1, max_steps + 1):
        resp = client.chat.completions.create(
            model=model,
            messages=messages,
            tools=TOOL_SCHEMAS,
            temperature=0,
        )
        msg = resp.choices[0].message
        messages.append(msg)

        if not msg.tool_calls:
            return {
                "diagnosis": msg.content,
                "steps_executed": steps_taken,
                "requires_human_approval": True,
            }

        for call in msg.tool_calls:
            fn_name = call.function.name
            if fn_name not in TOOLS_MAP:
                tool_output = f"Error: unknown tool {fn_name}"
            else:
                try:
                    args = json.loads(call.function.arguments or "{}")
                    tool_output = TOOLS_MAP[fn_name](**args)
                except Exception as exc:
                    tool_output = f"Tool error: {exc}"

            logger.info("Step %d tool=%s", step, fn_name)
            steps_taken.append({"step": step, "tool": fn_name})
            messages.append(
                {"role": "tool", "tool_call_id": call.id, "content": tool_output}
            )

    return {
        "diagnosis": "Stopped after reaching max_steps guardrail without final answer.",
        "steps_executed": steps_taken,
        "requires_human_approval": True,
    }


@app.get("/health")
def health():
    return {"status": "ok", "service": "devops-ai-agent"}


@app.post("/triage")
def triage(req: TriageRequest):
    prompt = f"Namespace: {req.namespace}\nIssue: {req.question}"
    return run_react_agent(prompt, max_steps=req.max_steps)


@app.post("/webhook/alertmanager")
def alertmanager_webhook(payload: AlertmanagerWebhook):
    firing = [a for a in payload.alerts if a.status == "firing"]
    if not firing:
        return {"status": "ignored", "reason": "No firing alerts."}

    alert = firing[0]
    ns = alert.labels.get("namespace", "default")
    pod = alert.labels.get("pod", "unknown")
    alert_name = alert.labels.get("alertname", "K8sAlert")
    summary = alert.annotations.get("summary", "No summary provided.")

    prompt = (
        f"Real-time Prometheus Alert '{alert_name}' is FIRING.\n"
        f"Namespace: {ns}\nPod: {pod}\nSummary: {summary}\n"
        "Investigate using tools and provide root cause + recommended GitOps PR fix."
    )
    return run_react_agent(prompt, max_steps=5)


if __name__ == "__main__":
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run(app, host="0.0.0.0", port=port)
