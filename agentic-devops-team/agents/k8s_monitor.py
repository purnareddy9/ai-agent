"""Role 3: K8s Monitor Agent — checks cluster health before/after deployments."""

import os
import re
import subprocess
from openai import OpenAI

K8S_NAME_RE = re.compile(r"^[a-z0-9]([-a-z0-9]*[a-z0-9])?$")


def _fetch_cluster_snapshot(namespace: str) -> str:
    if not K8S_NAME_RE.match(namespace):
        raise ValueError(f"Invalid namespace: {namespace!r}")

    if os.getenv("DEMO_MODE", "true").lower() == "true":
        return (
            f"[DEMO] Namespace={namespace}\n"
            "Pods: orders-api (Running, 0 restarts), checkout-api (CrashLoopBackOff, 5 restarts)\n"
            "Events: Warning OOMKilling pod/checkout-api"
        )
    try:
        pods = subprocess.run(
            ["kubectl", "get", "pods", "-n", namespace, "-o", "wide"],
            capture_output=True, text=True, timeout=10, check=False,
        )
        events = subprocess.run(
            ["kubectl", "get", "events", "-n", namespace, "--field-selector=type=Warning"],
            capture_output=True, text=True, timeout=10, check=False,
        )
        return f"PODS:\n{pods.stdout or pods.stderr}\nEVENTS:\n{events.stdout or events.stderr}"
    except FileNotFoundError:
        return f"[DEMO Fallback] Namespace={namespace}: kubectl not found locally."


def run_k8s_monitor(namespace: str) -> dict:
    """Analyze cluster health and report whether the namespace is healthy."""
    snapshot = _fetch_cluster_snapshot(namespace)
    api_key = os.getenv("OPENAI_API_KEY")

    if not api_key:
        healthy = "CrashLoopBackOff" not in snapshot and "OOMKilling" not in snapshot
        return {
            "cluster_healthy": healthy,
            "snapshot": snapshot,
            "analysis": (
                "Cluster healthy."
                if healthy
                else "Warning: checkout-api is CrashLoopBackOff (OOMKilling). Fix before deploying."
            ),
        }

    client = OpenAI(api_key=api_key)
    resp = client.chat.completions.create(
        model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
        temperature=0,
        messages=[
            {
                "role": "system",
                "content": "You are a Kubernetes Monitor Agent. Summarize pod health and flag any warnings.",
            },
            {"role": "user", "content": snapshot},
        ],
    )
    analysis = resp.choices[0].message.content
    healthy = "CrashLoopBackOff" not in snapshot and "OOMKilling" not in snapshot
    return {"cluster_healthy": healthy, "snapshot": snapshot, "analysis": analysis}
