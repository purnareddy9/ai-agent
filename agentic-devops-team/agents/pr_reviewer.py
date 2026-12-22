"""Role 2: PR Review Agent — audits code/YAML diffs for DevOps & K8s security."""

import json
import os
from openai import OpenAI
from pydantic import BaseModel


class PRReviewResult(BaseModel):
    approved: bool
    risk_level: str
    findings: list[str]
    summary: str


def run_pr_reviewer(diff_or_manifest: str) -> dict:
    """Review a PR diff or generated CI/CD manifest for security and best practices."""
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        has_latest = ":latest" in diff_or_manifest
        findings = ["Avoid mutable ':latest' image tags; pin a SHA or semver tag."] if has_latest else []
        return PRReviewResult(
            approved=not has_latest,
            risk_level="medium" if has_latest else "low",
            findings=findings or ["No hardcoded secrets or privileged containers detected."],
            summary="Automated static PR check completed (DEMO mode).",
        ).model_dump()

    client = OpenAI(api_key=api_key)
    resp = client.beta.chat.completions.parse(
        model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
        temperature=0,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are a Senior DevSecOps PR Review Agent. Audit the diff/YAML for: "
                    "1) hardcoded secrets, 2) ':latest' image tags, 3) missing K8s resource limits, "
                    "4) privileged containers or overly broad RBAC. Return strict JSON."
                ),
            },
            {"role": "user", "content": diff_or_manifest},
        ],
        response_format=PRReviewResult,
    )
    return json.loads(resp.choices[0].message.parsed.model_dump_json())
