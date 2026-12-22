"""FastAPI entrypoint for the 3-Role Agentic AI DevOps Team."""

import os
import uvicorn
from fastapi import FastAPI
from pydantic import BaseModel

from orchestrator import build_devops_team_graph

app = FastAPI(title="Agentic AI DevOps Team (3 Roles)", version="1.0.0")
team_graph = build_devops_team_graph()


class TeamRunRequest(BaseModel):
    service_name: str = "orders-api"
    language: str = "python"
    namespace: str = "prod"


@app.get("/health")
def health():
    return {"status": "ok", "roles": ["pipeline_creator", "pr_reviewer", "k8s_monitor"]}


@app.post("/run-devops-team")
def run_team(req: TeamRunRequest):
    return team_graph.invoke(
        {
            "service_name": req.service_name,
            "language": req.language,
            "namespace": req.namespace,
            "pipeline_yaml": "",
            "pr_review": {},
            "k8s_status": {},
            "final_decision": "",
        }
    )


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "8002")))
