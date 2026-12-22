"""Role 1: Pipeline Creator Agent — generates CI/CD and Kubernetes manifests."""

import os
from openai import OpenAI


def run_pipeline_creator(service_name: str, language: str, namespace: str) -> str:
    """Generate a GitHub Actions CI/CD pipeline and K8s Deployment YAML."""
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        # Offline/demo fallback so the workflow can be tested without an API key
        return (
            f"# Generated CI/CD for {service_name} ({language})\n"
            f"name: deploy-{service_name}\n"
            "on: [push]\n"
            "jobs:\n"
            "  build-and-deploy:\n"
            "    runs-on: ubuntu-latest\n"
            "    steps:\n"
            "      - uses: actions/checkout@v4\n"
            f"      - run: docker build -t ghcr.io/org/{service_name}:latest .\n"
            f"      - run: kubectl apply -f k8s/deployment.yaml -n {namespace}\n"
        )

    client = OpenAI(api_key=api_key)
    resp = client.chat.completions.create(
        model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
        temperature=0,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are a DevOps Pipeline Creator Agent. Generate a concise, "
                    "secure GitHub Actions CI/CD YAML and Kubernetes Deployment YAML "
                    "with non-root securityContext and CPU/memory resource limits."
                ),
            },
            {
                "role": "user",
                "content": (
                    f"Create a CI/CD pipeline for service '{service_name}' "
                    f"written in {language} targeting Kubernetes namespace '{namespace}'."
                ),
            },
        ],
    )
    return resp.choices[0].message.content
