"""Single-purpose AI Agent for Kubernetes Monitoring (FastAPI + ReAct Loop)."""

import json
import os
import uvicorn
from fastapi import FastAPI, HTTPException
from openai import OpenAI
from pydantic import BaseModel, Field

from k8s_tools import get_node_metrics, get_pod_logs, get_pods_health, get_warning_events

app = FastAPI(title="Kubernetes Monitoring AI Agent", version="1.0.0")

TOOLS = {
    "get_pods_health": get_pods_health,
    "get_node_metrics": get_node_metrics,
    "get_warning_events": get_warning_events,
    "get_pod_logs": get_pod_logs,
}

TOOL_SCHEMAS = [
    {
        "type": "function",
        "function": {
            "name": "get_pods_health",
            "description": "List pod statuses and restart counts in a namespace.",
            "parameters": {
                "type": "object",
                "properties": {"namespace": {"type": "string", "default": "default"}},
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_node_metrics",
            "description": "Check CPU and memory usage across Kubernetes nodes.",
            "parameters": {"type": "object", "properties": {}},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_warning_events",
            "description": "Fetch Kubernetes Warning events in a namespace.",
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
            "description": "Fetch recent logs from a failing pod.",
            "parameters": {
                "type": "object",
                "properties": {
                    "pod_name": {"type": "string"},
                    "namespace": {"type": "string", "default": "default"},
                    "tail": {"type": "integer", "default": 40},
                },
                "required": ["pod_name"],
            },
        },
    },
]


class MonitorRequest(BaseModel):
    namespace: str = "default"
    focus: str = Field(default="Check overall cluster, node, and pod health.")
    max_steps: int = Field(default=5, ge=1, le=8)


@app.get("/health")
def health():
    return {"status": "ok", "agent": "k8s-monitor-agent"}


@app.post("/monitor")
def monitor_cluster(req: MonitorRequest):
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="OPENAI_API_KEY is not set.")

    client = OpenAI(api_key=api_key)
    messages = [
        {
            "role": "system",
            "content": (
                "You are a Kubernetes Monitoring AI Agent. Always inspect pods, nodes, "
                "and warning events using your tools before reporting cluster health. "
                "Highlight any OOMKilled, CrashLoopBackOff, or >85% node resource usage."
            ),
        },
        {"role": "user", "content": f"Namespace: {req.namespace}. Task: {req.focus}"},
    ]
    trace = []

    for step in range(1, req.max_steps + 1):
        resp = client.chat.completions.create(
            model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
            messages=messages,
            tools=TOOL_SCHEMAS,
            temperature=0,
        )
        msg = resp.choices[0].message
        messages.append(msg)

        if not msg.tool_calls:
            return {"report": msg.content, "steps": trace}

        for call in msg.tool_calls:
            args = json.loads(call.function.arguments or "{}")
            output = TOOLS[call.function.name](**args)
            trace.append({"step": step, "tool": call.function.name, "args": args})
            messages.append({"role": "tool", "tool_call_id": call.id, "content": output})

    return {"report": "Stopped at max_steps guardrail.", "steps": trace}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "8001")))
