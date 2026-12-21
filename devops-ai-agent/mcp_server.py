"""Read-only Kubernetes MCP Server using FastMCP."""

from mcp.server.fastmcp import FastMCP
from tools import get_cluster_events, get_pod_logs, list_pods, search_runbooks

mcp = FastMCP("kubernetes-sre-readonly")


@mcp.tool()
def k8s_list_pods(namespace: str = "default") -> str:
    """List pods and statuses in a Kubernetes namespace (read-only)."""
    return list_pods(namespace=namespace)


@mcp.tool()
def k8s_get_pod_logs(pod_name: str, namespace: str = "default", tail: int = 50) -> str:
    """Fetch recent logs from a pod (read-only)."""
    return get_pod_logs(pod_name=pod_name, namespace=namespace, tail=tail)


@mcp.tool()
def k8s_get_events(namespace: str = "default") -> str:
    """Fetch recent Kubernetes events in a namespace (read-only)."""
    return get_cluster_events(namespace=namespace)


@mcp.tool()
def sre_search_runbooks(query: str) -> str:
    """Search internal SRE runbooks for remediation guidance."""
    return search_runbooks(query=query)


if __name__ == "__main__":
    mcp.run()
