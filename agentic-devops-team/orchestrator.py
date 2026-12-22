"""LangGraph Orchestrator coordinating the 3-Role DevOps Agentic AI Team."""

from typing import TypedDict
from langgraph.graph import END, StateGraph

from agents.k8s_monitor import run_k8s_monitor
from agents.pipeline_creator import run_pipeline_creator
from agents.pr_reviewer import run_pr_reviewer


class DevOpsTeamState(TypedDict):
    service_name: str
    language: str
    namespace: str
    pipeline_yaml: str
    pr_review: dict
    k8s_status: dict
    final_decision: str


def node_pipeline_creator(state: DevOpsTeamState) -> dict:
    yaml_out = run_pipeline_creator(
        service_name=state["service_name"],
        language=state["language"],
        namespace=state["namespace"],
    )
    return {"pipeline_yaml": yaml_out}


def node_pr_reviewer(state: DevOpsTeamState) -> dict:
    review = run_pr_reviewer(state["pipeline_yaml"])
    return {"pr_review": review}


def node_k8s_monitor(state: DevOpsTeamState) -> dict:
    status = run_k8s_monitor(state["namespace"])
    return {"k8s_status": status}


def node_human_gate(state: DevOpsTeamState) -> dict:
    pr_ok = state["pr_review"].get("approved", False)
    k8s_ok = state["k8s_status"].get("cluster_healthy", False)

    if pr_ok and k8s_ok:
        decision = "READY FOR HUMAN MERGE: PR passed review and K8s cluster is healthy."
    elif not pr_ok:
        decision = "BLOCKED BY PR REVIEW: Fix findings before deploying."
    else:
        decision = "HOLD DEPLOYMENT: K8s Monitor detected unhealthy pods in target namespace."
    return {"final_decision": decision}


def route_after_pr(state: DevOpsTeamState) -> str:
    return "check_k8s" if state["pr_review"].get("approved", False) else "gate"


def build_devops_team_graph():
    graph = StateGraph(DevOpsTeamState)
    graph.add_node("pipeline_creator", node_pipeline_creator)
    graph.add_node("pr_reviewer", node_pr_reviewer)
    graph.add_node("k8s_monitor", node_k8s_monitor)
    graph.add_node("human_gate", node_human_gate)

    graph.set_entry_point("pipeline_creator")
    graph.add_edge("pipeline_creator", "pr_reviewer")
    graph.add_conditional_edges(
        "pr_reviewer",
        route_after_pr,
        {"check_k8s": "k8s_monitor", "gate": "human_gate"},
    )
    graph.add_edge("k8s_monitor", "human_gate")
    graph.add_edge("human_gate", END)

    return graph.compile()


if __name__ == "__main__":
    team = build_devops_team_graph()
    result = team.invoke(
        {
            "service_name": "orders-api",
            "language": "python",
            "namespace": "prod",
            "pipeline_yaml": "",
            "pr_review": {},
            "k8s_status": {},
            "final_decision": "",
        }
    )
    print("Decision:", result["final_decision"])
    print("PR Review:", result["pr_review"])
