"""Read-only Kubernetes and DevOps diagnostic tools with strict input validation."""

import os
import re
import subprocess

# Strict Kubernetes RFC-1123 name pattern to prevent shell/arg injection
K8S_NAME_RE = re.compile(r"^[a-z0-9]([-a-z0-9]*[a-z0-9])?$")

RUNBOOKS = {
    "oomkilled": (
        "Runbook RB-101 (OOMKilled / Exit Code 137): Check container memory limits "
        "in Deployment YAML. Increase resources.limits.memory via GitOps PR and "
        "inspect heap/memory leaks in application metrics."
    ),
    "crashloopbackoff": (
        "Runbook RB-102 (CrashLoopBackOff): Inspect previous container logs "
        "(`kubectl logs --previous`) and recent pod events for failed readiness probes, "
        "missing Secrets/ConfigMaps, or bad entrypoint commands."
    ),
    "imagepullbackoff": (
        "Runbook RB-103 (ImagePullBackOff): Verify image tag exists in registry and "
        "check imagePullSecrets in the target namespace."
    ),
}


def _validate_k8s_name(value: str, label: str) -> None:
    if not K8S_NAME_RE.match(value) or len(value) > 253:
        raise ValueError(f"Invalid Kubernetes {label}: {value!r}")


def _run_kubectl(args: list[str]) -> str:
    """Execute a read-only kubectl command with a strict timeout."""
    if os.getenv("DEMO_MODE", "false").lower() == "true":
        return _demo_response(args)

    try:
        proc = subprocess.run(
            ["kubectl", *args],
            capture_output=True,
            text=True,
            timeout=10,
            check=False,
        )
        output = proc.stdout.strip() or proc.stderr.strip()
        return output or "No output returned from kubectl."
    except FileNotFoundError:
        # Graceful fallback when kubectl binary is not installed (e.g., Render demo)
        return _demo_response(args)
    except subprocess.TimeoutExpired:
        return "Error: kubectl command timed out after 10s."


def _demo_response(args: list[str]) -> str:
    cmd = " ".join(args)
    if "logs" in cmd:
        return (
            "[DEMO_MODE] 2026-12-21T16:10:02Z FATAL MemoryError: "
            "Container exceeded 256Mi limit (OOMKilled, Exit Code 137)"
        )
    if "events" in cmd:
        return (
            "[DEMO_MODE] Warning  OOMKilling  pod/payment-api-7d9f  "
            "Memory cgroup out of memory: Killed process 1 (python)"
        )
    return (
        "[DEMO_MODE] NAME                 READY   STATUS             RESTARTS   AGE\n"
        "payment-api-7d9f     0/1     CrashLoopBackOff   6          14m\n"
        "auth-service-4b2c    1/1     Running            0          2d"
    )


def list_pods(namespace: str = "default") -> str:
    """List pods and statuses in a Kubernetes namespace (read-only)."""
    _validate_k8s_name(namespace, "namespace")
    return _run_kubectl(["get", "pods", "-n", namespace, "-o", "wide"])


def get_pod_logs(pod_name: str, namespace: str = "default", tail: int = 50) -> str:
    """Fetch the last N lines of logs from a Kubernetes pod (read-only)."""
    _validate_k8s_name(pod_name, "pod_name")
    _validate_k8s_name(namespace, "namespace")
    safe_tail = max(1, min(int(tail), 200))
    return _run_kubectl(["logs", pod_name, "-n", namespace, f"--tail={safe_tail}"])


def get_cluster_events(namespace: str = "default") -> str:
    """Fetch recent Kubernetes events sorted by timestamp (read-only)."""
    _validate_k8s_name(namespace, "namespace")
    return _run_kubectl(["get", "events", "-n", namespace, "--sort-by=.lastTimestamp"])


def search_runbooks(query: str) -> str:
    """Search internal SRE runbooks by keyword."""
    q = query.lower()
    matches = [text for key, text in RUNBOOKS.items() if key in q]
    return "\n".join(matches) if matches else "No matching runbook found."
