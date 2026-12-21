import React from "react";

export function Diagram({ id }) {
  if (!id) return null;

  const titles = {
    python: "Diagram — How JSON / Kubernetes Data Maps to Python",
    rbac: "Diagram — Safe Read-Only Kubernetes RBAC for AI Agents",
    tools: "Diagram — How LLM Tool Calling Works (LLM Never Runs Code Directly)",
    rag: "Diagram — RAG Pipeline for DevOps Runbooks",
    langgraph: "Diagram — LangGraph Stateful Workflow & Conditional Routing",
    mcp: "Diagram — MCP Architecture (USB-C for AI & DevOps Tools)",
    gitops: "Diagram — Safe Production GitOps Agentic Pipeline"
  };

  return (
    <div className="diagram-panel">
      <div className="diagram-title">{titles[id]}</div>
      {id === "python" && (
        <svg className="diagram-svg" viewBox="0 0 760 175" role="img" aria-label={titles[id]}>
          <rect x="10" y="15" width="220" height="145" rx="8" fill="#ffffff" stroke="#1d4ed8" strokeWidth="2" />
          <text x="120" y="40" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700">JSON / API Response</text>
          <text x="26" y="70" fill="#334155" fontFamily="monospace" fontSize="12">{`{"pod": "api-1",`}</text>
          <text x="26" y="95" fill="#334155" fontFamily="monospace" fontSize="12">{` "restarts": 5,`}</text>
          <text x="26" y="120" fill="#334155" fontFamily="monospace" fontSize="12">{` "ports": [80, 443]}`}</text>

          <path d="M 235 88 L 295 88" stroke="#1d4ed8" strokeWidth="2" markerEnd="url(#arr)" />
          <text x="265" y="76" textAnchor="middle" fill="#1d4ed8" fontSize="11" fontWeight="700">json.loads()</text>

          <rect x="305" y="15" width="215" height="145" rx="8" fill="#ffffff" stroke="#047857" strokeWidth="2" />
          <text x="412" y="40" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700">Python Dict &amp; List</text>
          <text x="320" y="74" fill="#334155" fontFamily="monospace" fontSize="12">data["pod"] → "api-1"</text>
          <text x="320" y="102" fill="#334155" fontFamily="monospace" fontSize="12">data["restarts"] → 5</text>
          <text x="320" y="130" fill="#334155" fontFamily="monospace" fontSize="12">data["ports"][0] → 80</text>

          <path d="M 525 88 L 575 88" stroke="#047857" strokeWidth="2" markerEnd="url(#arr)" />
          <rect x="585" y="30" width="165" height="115" rx="8" fill="#ecfdf5" stroke="#047857" strokeWidth="2" />
          <text x="667" y="62" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700">Agent Decision</text>
          <text x="667" y="92" textAnchor="middle" fill="#334155" fontFamily="monospace" fontSize="11">if restarts &gt; 3:</text>
          <text x="667" y="114" textAnchor="middle" fill="#047857" fontFamily="monospace" fontSize="11">inspect_pod()</text>
          <ArrowDef />
        </svg>
      )}

      {id === "rbac" && (
        <svg className="diagram-svg" viewBox="0 0 760 165" role="img" aria-label={titles[id]}>
          <rect x="15" y="25" width="180" height="110" rx="8" fill="#ffffff" stroke="#1d4ed8" strokeWidth="2" />
          <text x="105" y="55" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700">AI Agent / MCP Pod</text>
          <text x="105" y="80" textAnchor="middle" fill="#475569" fontFamily="monospace" fontSize="11">ServiceAccount:</text>
          <text x="105" y="100" textAnchor="middle" fill="#1d4ed8" fontFamily="monospace" fontSize="11">ai-readonly-sa</text>

          <path d="M 195 80 L 290 80" stroke="#1d4ed8" strokeWidth="2" markerEnd="url(#arr)" />
          <text x="242" y="68" textAnchor="middle" fill="#1d4ed8" fontSize="11" fontWeight="700">Token Auth</text>

          <rect x="300" y="25" width="195" height="110" rx="8" fill="#ffffff" stroke="#047857" strokeWidth="2" />
          <text x="397" y="55" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700">K8s RBAC Check</text>
          <text x="397" y="82" textAnchor="middle" fill="#047857" fontFamily="monospace" fontSize="11">ALLOW: get, list, watch</text>
          <text x="397" y="105" textAnchor="middle" fill="#b91c1c" fontFamily="monospace" fontSize="11">DENY: delete, patch, exec</text>

          <path d="M 495 80 L 570 80" stroke="#047857" strokeWidth="2" markerEnd="url(#arr)" />
          <rect x="580" y="25" width="165" height="110" rx="8" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2" />
          <text x="662" y="68" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700">K8s API Server</text>
          <text x="662" y="92" textAnchor="middle" fill="#475569" fontSize="11">Pods, Logs, Events</text>
          <ArrowDef />
        </svg>
      )}

      {id === "tools" && (
        <svg className="diagram-svg" viewBox="0 0 760 175" role="img" aria-label={titles[id]}>
          <rect x="15" y="20" width="170" height="135" rx="8" fill="#ffffff" stroke="#1d4ed8" strokeWidth="2" />
          <text x="100" y="48" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700">Your Python App</text>
          <text x="100" y="76" textAnchor="middle" fill="#475569" fontSize="11">1. Sends prompt +</text>
          <text x="100" y="94" textAnchor="middle" fill="#475569" fontSize="11">tool schemas</text>
          <text x="100" y="126" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700">3. Runs Python tool!</text>

          <path d="M 185 60 L 295 60" stroke="#1d4ed8" strokeWidth="2" markerEnd="url(#arr)" />
          <text x="240" y="49" textAnchor="middle" fill="#1d4ed8" fontSize="11">"Why is api-1 down?"</text>

          <path d="M 295 115 L 185 115" stroke="#b45309" strokeWidth="2" markerEnd="url(#arr)" />
          <text x="240" y="104" textAnchor="middle" fill="#b45309" fontSize="11">call: get_logs("api-1")</text>

          <rect x="305" y="20" width="175" height="135" rx="8" fill="#fffbeb" stroke="#b45309" strokeWidth="2" />
          <text x="392" y="48" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700">LLM (Reasoning)</text>
          <text x="392" y="80" textAnchor="middle" fill="#475569" fontSize="11">Picks which tool</text>
          <text x="392" y="98" textAnchor="middle" fill="#475569" fontSize="11">to call &amp; arguments</text>
          <text x="392" y="126" textAnchor="middle" fill="#475569" fontSize="11">4. Writes final RCA</text>

          <path d="M 480 88 L 570 88" stroke="#047857" strokeWidth="2" markerEnd="url(#arr)" />
          <rect x="580" y="20" width="165" height="135" rx="8" fill="#ecfdf5" stroke="#047857" strokeWidth="2" />
          <text x="662" y="52" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700">K8s / Cloud Tool</text>
          <text x="662" y="85" textAnchor="middle" fill="#047857" fontFamily="monospace" fontSize="11">get_logs("api-1")</text>
          <text x="662" y="112" textAnchor="middle" fill="#475569" fontSize="11">Returns real logs</text>
          <ArrowDef />
        </svg>
      )}

      {id === "rag" && (
        <svg className="diagram-svg" viewBox="0 0 760 160" role="img" aria-label={titles[id]}>
          <Box x={10} y={20} w={155} h={115} stroke="#1d4ed8" title="1. Runbooks" sub1="Markdown docs," sub2="Helm, postmortems" />
          <path d="M 165 77 L 205 77" stroke="#1d4ed8" strokeWidth="2" markerEnd="url(#arr)" />
          <Box x={215} y={20} w={165} h={115} stroke="#1d4ed8" title="2. Vector DB" sub1="Chunks stored as" sub2="Chroma / Qdrant" />
          <path d="M 380 77 L 420 77" stroke="#1d4ed8" strokeWidth="2" markerEnd="url(#arr)" />
          <Box x={430} y={20} w={150} h={115} stroke="#b45309" title="3. Top-K Match" sub1="Finds exact" sub2="OOMKilled Runbook" />
          <path d="M 580 77 L 620 77" stroke="#047857" strokeWidth="2" markerEnd="url(#arr)" />
          <Box x={630} y={20} w={120} h={115} stroke="#047857" title="4. Grounded" sub1="LLM Answer" sub2="Cites runbook!" />
          <ArrowDef />
        </svg>
      )}

      {id === "langgraph" && (
        <svg className="diagram-svg" viewBox="0 0 760 180" role="img" aria-label={titles[id]}>
          <rect x="10" y="60" width="85" height="48" rx="24" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2" />
          <text x="52" y="89" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700">START</text>
          <path d="M 95 84 L 135 84" stroke="#1d4ed8" strokeWidth="2" markerEnd="url(#arr)" />

          <Box x={145} y={50} w={130} h={68} stroke="#1d4ed8" title="Node 1:" sub1="fetch_logs()" sub2="updates State" />
          <path d="M 275 84 L 315 84" stroke="#1d4ed8" strokeWidth="2" markerEnd="url(#arr)" />

          <Box x={325} y={50} w={135} h={68} stroke="#1d4ed8" title="Node 2:" sub1="diagnose()" sub2="sets severity" />
          <path d="M 460 84 L 510 48" stroke="#b45309" strokeWidth="2" markerEnd="url(#arr)" />
          <text x="485" y="52" textAnchor="middle" fill="#b45309" fontSize="10" fontWeight="700">critical</text>
          <path d="M 460 84 L 510 132" stroke="#047857" strokeWidth="2" markerEnd="url(#arr)" />
          <text x="485" y="130" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="700">healthy</text>

          <Box x={520} y={16} w={140} h={60} stroke="#b45309" title="Node 3 (HITL):" sub1="Human Approval" sub2="pause & resume" />
          <path d="M 660 46 L 685 75" stroke="#047857" strokeWidth="2" markerEnd="url(#arr)" />
          <path d="M 520 132 L 680 100" stroke="#047857" strokeWidth="2" markerEnd="url(#arr)" />

          <rect x="680" y="72" width="70" height="44" rx="22" fill="#ecfdf5" stroke="#047857" strokeWidth="2" />
          <text x="715" y="99" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700">END</text>
          <ArrowDef />
        </svg>
      )}

      {id === "mcp" && (
        <svg className="diagram-svg" viewBox="0 0 760 180" role="img" aria-label={titles[id]}>
          <Box x={15} y={40} w={180} h={100} stroke="#1d4ed8" title="MCP Host + Client" sub1="IDE, Chat App, or" sub2="Your Python Agent" />
          <path d="M 195 65 L 315 40" stroke="#1d4ed8" strokeWidth="2" markerEnd="url(#arr)" />
          <path d="M 195 90 L 315 90" stroke="#1d4ed8" strokeWidth="2" markerEnd="url(#arr)" />
          <path d="M 195 115 L 315 140" stroke="#1d4ed8" strokeWidth="2" markerEnd="url(#arr)" />
          <text x="255" y="34" textAnchor="middle" fill="#1d4ed8" fontSize="10" fontWeight="700">stdio / HTTP</text>

          <rect x="325" y="16" width="190" height="42" rx="6" fill="#ecfdf5" stroke="#047857" strokeWidth="2" />
          <text x="420" y="42" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700">K8s MCP Server</text>
          <rect x="325" y="69" width="190" height="42" rx="6" fill="#ecfdf5" stroke="#047857" strokeWidth="2" />
          <text x="420" y="95" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700">GitHub MCP Server</text>
          <rect x="325" y="122" width="190" height="42" rx="6" fill="#ecfdf5" stroke="#047857" strokeWidth="2" />
          <text x="420" y="148" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700">Prometheus MCP Server</text>

          <path d="M 515 37 L 580 37" stroke="#047857" strokeWidth="2" markerEnd="url(#arr)" />
          <path d="M 515 90 L 580 90" stroke="#047857" strokeWidth="2" markerEnd="url(#arr)" />
          <path d="M 515 143 L 580 143" stroke="#047857" strokeWidth="2" markerEnd="url(#arr)" />

          <Box x={590} y={18} w={155} h={144} stroke="#1d4ed8" title="3 MCP Primitives" sub1="• Tools (actions)" sub2="• Resources / Prompts" />
          <ArrowDef />
        </svg>
      )}

      {id === "gitops" && (
        <svg className="diagram-svg" viewBox="0 0 760 160" role="img" aria-label={titles[id]}>
          <Box x={10} y={30} w={135} h={95} stroke="#b91c1c" title="1. Alert Fires" sub1="Prometheus /" sub2="Alertmanager" />
          <path d="M 145 77 L 185 77" stroke="#1d4ed8" strokeWidth="2" markerEnd="url(#arr)" />
          <Box x={195} y={30} w={160} h={95} stroke="#1d4ed8" title="2. Triage Agent" sub1="K8s via MCP +" sub2="Runbooks (RAG)" />
          <path d="M 355 77 L 395 77" stroke="#b45309" strokeWidth="2" markerEnd="url(#arr)" />
          <Box x={405} y={30} w={160} h={95} stroke="#b45309" title="3. GitOps PR" sub1="Agent opens PR" sub2="Human Reviews!" />
          <path d="M 565 77 L 605 77" stroke="#047857" strokeWidth="2" markerEnd="url(#arr)" />
          <Box x={615} y={30} w={135} h={95} stroke="#047857" title="4. ArgoCD Sync" sub1="Safe rollout to" sub2="Kubernetes" />
          <ArrowDef />
        </svg>
      )}
    </div>
  );
}

function Box({ x, y, w, h, stroke, title, sub1, sub2 }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="8" fill="#ffffff" stroke={stroke} strokeWidth="2" />
      <text x={x + w / 2} y={y + 30} textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700">{title}</text>
      <text x={x + w / 2} y={y + 52} textAnchor="middle" fill="#475569" fontSize="11">{sub1}</text>
      <text x={x + w / 2} y={y + 70} textAnchor="middle" fill="#475569" fontSize="11">{sub2}</text>
    </g>
  );
}

function ArrowDef() {
  return (
    <defs>
      <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#1d4ed8" />
      </marker>
    </defs>
  );
}
