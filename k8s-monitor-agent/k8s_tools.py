"""Read-only Kubernetes monitoring tools with strict input validation."""

import os
import re
import subprocess

K8S_NAME_RE = re.compile(r"^[a-z0-9]([-a-z0-9]*[a-z0-9])?$")


def _validate_name(value: str, label: str) -> None:
    if not K8S_NAME_RE.match(value) or len(value) > 253:
        raise ValueError(f"Invalid Kubernetes {label}: {value!r}")


def _run_kubectl(args: list[str]) -> str:
    if os.getenv("DEMO_MODE", "true").lower() == "true":
        return _demo_output(args)
    try:
        res = subprocess.run(
            ["kubectl", *args],
            capture_output=True,
            text=True,
            timeout=10,
            check=False,
        )
        return (res.stdout or res.stderr).strip() or "No output."
    except FileNotFoundError:
        return _demo_output(args)
    except subprocess.TimeoutExpired:
        return "Error: kubectl timed out after 10s."


def _demo_output(args: list[str]) -> str:
    cmd = " ".join(args)
    if "top nodes" in cmd:
        return (
            "[DEMO] NAME           CPU(cores)   CPU%   MEMORY(bytes)   MEMORY%\n"
            "node-pool-1    420m         21%    1850Mi          46%\n"
            "node-pool-2    1780m        89%    3700Mi          92%"
        )
    if "events" in cmd:
        return (
            "[DEMO] Warning  OOMKilling   pod/checkout-api-6f8b   Memory cgroup out of memory\n"
            "[DEMO] Warning  BackOff      pod/checkout-api-6f8b   Back-off restarting failed container"
        )
    if "logs" in cmd:
        return "[DEMO] 2026-12-22T14:02:11Z FATAL MemoryError: Heap limit 256Mi exceeded (Exit 137)"
    return (
        "[DEMO] NAME                 READY   STATUS             RESTARTS   AGE\n"
        "checkout-api-6f8b    0/1     CrashLoopBackOff   7          18m\n"
        "orders-api-2a1d      1/1     Running            0          3d"
    )


def get_pods_health(namespace: str = "default") -> str:
    """List pod statuses and restart counts in a namespace."""
    _validate_name(namespace, "namespace")
    return _run_kubectl(["get", "pods", "-n", namespace, "-o", "wide"])


def get_node_metrics() -> str:
    """Fetch CPU and memory utilization across cluster nodes."""
    return _run_kubectl(["top", "nodes"])


def get_warning_events(namespace: str = "default") -> str:
    """Fetch recent Kubernetes warning events."""
    _validate_name(namespace, "namespace")
    return _run_kubectl(["get", "events", "-n", namespace, "--field-selector=type=Warning"])


def get_pod_logs(pod_name: str, namespace: str = "default", tail: int = 40) -> str:
    """Fetch recent logs for a specific pod."""
    _validate_name(pod_name, "pod_name")
    _validate_name(namespace, "namespace")
    safe_tail = max(1, min(int(tail), 200))
    return _run_kubectl(["logs", pod_name, "-n", namespace, f"--tail={safe_tail}"])
