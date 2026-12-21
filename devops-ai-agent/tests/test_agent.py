import os
import pytest
from tools import get_pod_logs, list_pods, search_runbooks


def test_rejects_shell_injection_in_pod_name():
    with pytest.raises(ValueError):
        get_pod_logs("payment-api; rm -rf /")


def test_rejects_invalid_namespace():
    with pytest.raises(ValueError):
        list_pods("PROD_INVALID")


def test_demo_mode_returns_pod_status(monkeypatch):
    monkeypatch.setenv("DEMO_MODE", "true")
    out = list_pods("default")
    assert "CrashLoopBackOff" in out


def test_runbook_search_matches_oomkilled():
    out = search_runbooks("Pod hit OOMKilled in prod")
    assert "RB-101" in out
