import React, { useState } from "react";

const SIM_STEPS = [
  { label: "1. Observe", log: "[1. OBSERVE] Alert: Pod 'payment-api-7d9f' in 'prod' is in CrashLoopBackOff (Restarts: 6)." },
  { label: "2. Think", log: "[2. THINK (LLM)] Decision: Call read-only MCP tool get_pod_logs(pod='payment-api-7d9f')." },
  { label: "3. Act (Tool)", log: "[3. ACT (Python/MCP)] Output: FATAL MemoryError - Out of memory allocating 512MB (OOMKilled)." },
  { label: "4. Verify", log: "[4. VERIFY] describe_pod() confirms Exit Code 137, memory limit = 256Mi." },
  { label: "5. HITL Gate", log: "[5. HUMAN APPROVAL] Proposed PR: bump memory 256Mi -> 512Mi. Waiting for engineer [Approve? y/N]" },
  { label: "6. GitOps PR", log: "[6. FINAL] Approved! PR #412 opened in GitOps repo. ArgoCD will sync after merge." }
];

export function AgentSimulator() {
  const [step, setStep] = useState(-1);

  return (
    <div className="sim-panel">
      <div className="sim-top">
        <strong>Interactive Visualizer: Step-by-Step ReAct Agent Loop</strong>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setStep((s) => (s >= SIM_STEPS.length - 1 ? 0 : s + 1))}
          >
            {step === SIM_STEPS.length - 1 ? "Restart Simulation" : "Next Step →"}
          </button>
          <button type="button" className="btn" onClick={() => setStep(-1)}>
            Reset
          </button>
        </div>
      </div>

      <div className="sim-track">
        {SIM_STEPS.map((item, idx) => {
          const cls = idx === step ? "sim-step active" : idx < step ? "sim-step done" : "sim-step";
          return (
            <div key={item.label} className={cls}>
              {item.label}
            </div>
          );
        })}
      </div>

      <div className="sim-console">
        {step < 0
          ? "Click 'Next Step →' to watch how an AI Agent investigates a crashing Kubernetes pod step-by-step."
          : SIM_STEPS[step].log}
      </div>
    </div>
  );
}
