import React, { useEffect, useState } from "react";
import { LESSONS } from "./data/curriculum.js";
import { Diagram } from "./components/Diagrams.jsx";
import { AgentSimulator } from "./components/AgentSimulator.jsx";

export default function App() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState("");
  const [completed, setCompleted] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cloud_ai_academy_progress") || "{}");
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem("cloud_ai_academy_progress", JSON.stringify(completed));
  }, [completed]);

  const lesson = LESSONS[activeIndex];
  const doneCount = LESSONS.filter((l) => completed[l.id]).length;
  const pct = Math.round((doneCount / LESSONS.length) * 100);

  function toggleComplete(id) {
    setCompleted((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  async function copyCode(key, text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(""), 1400);
    } catch {
      setCopiedKey("");
    }
  }

  return (
    <div>
      <header className="header">
        <div className="brand">
          <button
            type="button"
            className="btn mobile-nav-btn"
            onClick={() => setSidebarOpen((o) => !o)}
          >
            ☰ Modules
          </button>
          <span className="brand-mark">CA</span>
          <span>Cloud &amp; AI Engineering Academy</span>
        </div>

        <div className="header-right">
          <div className="progress-box">
            <span>
              {doneCount}/{LESSONS.length} Completed
            </span>
            <div className="progress-bar" aria-hidden="true">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      </header>

      <div className="shell">
        <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
          <p className="sidebar-heading">Course Curriculum</p>
          <ul className="lesson-list">
            {LESSONS.map((item, idx) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`lesson-btn ${idx === activeIndex ? "active" : ""}`}
                  onClick={() => {
                    setActiveIndex(idx);
                    setSidebarOpen(false);
                  }}
                >
                  <span className="lesson-left">
                    <span className="badge">{item.tag}</span>
                    <span>{item.title}</span>
                  </span>
                  {completed[item.id] && <span className="check-dot">✓</span>}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <main className="content">
          <article className="lesson-card">
            <div className="lesson-top">
              <div>
                <div className="kicker">{lesson.kicker}</div>
                <h1>{lesson.title}</h1>
                <p className="subtitle">{lesson.subtitle}</p>
              </div>
              <button
                type="button"
                className={`btn ${completed[lesson.id] ? "btn-done" : ""}`}
                onClick={() => toggleComplete(lesson.id)}
              >
                {completed[lesson.id] ? "✓ Completed" : "Mark as Complete"}
              </button>
            </div>

            {lesson.concepts && (
              <div className="grid">
                {lesson.concepts.map((c) => (
                  <div key={c.title} className="concept-box">
                    <h3>{c.title}</h3>
                    <p>{c.body}</p>
                  </div>
                ))}
              </div>
            )}

            {lesson.diagramId && <Diagram id={lesson.diagramId} />}
            {lesson.hasSimulator && <AgentSimulator />}

            {lesson.codeBlocks?.map((block, i) => {
              const key = `${lesson.id}-${i}`;
              return (
                <div key={key} className="code-block">
                  <div className="code-header">
                    <span>{block.filename}</span>
                    <button
                      type="button"
                      className="copy-btn"
                      onClick={() => copyCode(key, block.code)}
                    >
                      {copiedKey === key ? "Copied!" : "Copy"}
                    </button>
                  </div>
                  <pre>
                    <code>{block.code}</code>
                  </pre>
                </div>
              );
            })}

            {lesson.note && (
              <div className={`note ${lesson.note.type === "success" ? "success" : lesson.note.type === "warn" ? "warn" : ""}`}>
                {lesson.note.text}
              </div>
            )}

            <div className="lesson-footer">
              <button
                type="button"
                className="btn"
                disabled={activeIndex === 0}
                onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              >
                ← Previous Lesson
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={activeIndex === LESSONS.length - 1}
                onClick={() => setActiveIndex((i) => Math.min(LESSONS.length - 1, i + 1))}
              >
                Next Lesson →
              </button>
            </div>
          </article>
        </main>
      </div>
    </div>
  );
}
