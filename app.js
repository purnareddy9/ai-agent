(() => {
  // 1. Theme toggle (System -> Light/Dark override, persisted in localStorage)
  const meta = document.querySelector('meta[name="color-scheme"]');
  const themeBtn = document.getElementById("theme-toggle");

  function getRenderedScheme() {
    const stored = localStorage.getItem("color-scheme");
    if (stored === "light" || stored === "dark") return stored;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function updateThemeButton() {
    const current = getRenderedScheme();
    themeBtn.textContent = current === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
  }

  themeBtn?.addEventListener("click", () => {
    const current = getRenderedScheme();
    const target = current === "dark" ? "light" : "dark";
    const system = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

    if (target === system) {
      localStorage.removeItem("color-scheme");
      meta.content = "light dark";
    } else {
      localStorage.setItem("color-scheme", target);
      meta.content = target;
    }
    updateThemeButton();
  });

  window.addEventListener("storage", (e) => {
    if (e.key === "color-scheme") {
      meta.content = e.newValue ?? "light dark";
      updateThemeButton();
    }
  });
  updateThemeButton();

  // 2. Mobile sidebar toggle
  const sidebar = document.getElementById("sidebar");
  const menuBtn = document.getElementById("menu-toggle");
  menuBtn?.addEventListener("click", () => {
    const isOpen = sidebar.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  });

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      sidebar.classList.remove("open");
      menuBtn?.setAttribute("aria-expanded", "false");
    });
  });

  // 3. Learning progress tracker
  const checkboxes = Array.from(document.querySelectorAll(".module-done"));
  const progressText = document.getElementById("progress-text");
  const progressFill = document.getElementById("progress-fill");
  const savedProgress = JSON.parse(localStorage.getItem("ai-devops-progress") || "{}");

  function refreshProgress() {
    const doneCount = checkboxes.filter((cb) => cb.checked).length;
    const total = checkboxes.length;
    const pct = total ? Math.round((doneCount / total) * 100) : 0;
    if (progressText) progressText.textContent = `${doneCount}/${total} Modules`;
    if (progressFill) progressFill.style.width = `${pct}%`;
  }

  checkboxes.forEach((cb) => {
    cb.checked = Boolean(savedProgress[cb.dataset.module]);
    cb.addEventListener("change", () => {
      savedProgress[cb.dataset.module] = cb.checked;
      localStorage.setItem("ai-devops-progress", JSON.stringify(savedProgress));
      refreshProgress();
    });
  });
  refreshProgress();

  // 4. Copy code buttons
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const code = btn.closest(".code-wrap")?.querySelector("pre")?.innerText || "";
      try {
        await navigator.clipboard.writeText(code);
        const orig = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => (btn.textContent = orig), 1400);
      } catch {
        btn.textContent = "Copy failed";
      }
    });
  });

  // 5. Interactive Agent Loop Simulator
  const simSteps = [
    {
      node: 0,
      log: "[1. OBSERVE] Alert received from Kubernetes:\nPod 'payment-api-7d9f' in namespace 'prod' is in CrashLoopBackOff (Restarts: 6)."
    },
    {
      node: 1,
      log: "[2. THINK (LLM)] I need to see why 'payment-api-7d9f' is crashing.\nDecision: Call read-only MCP tool `get_pod_logs(namespace='prod', pod='payment-api-7d9f')`."
    },
    {
      node: 2,
      log: "[3. ACT (Python/MCP)] Running `kubectl logs payment-api-7d9f -n prod --tail=20`...\nResult: 'FATAL: MemoryError - Out of memory allocating 512MB buffer (OOMKilled)'."
    },
    {
      node: 3,
      log: "[4. OBSERVE + THINK] Logs show MemoryError. Let's verify K8s exit code.\nDecision: Call `describe_pod(namespace='prod', pod='payment-api-7d9f')` -> Exit Code 137 (OOMKilled), memory limit is 256Mi."
    },
    {
      node: 4,
      log: "[5. HUMAN-IN-THE-LOOP] Proposed Fix:\nIncrease memory limit in `deploy/payment-api.yaml` from 256Mi -> 512Mi via GitHub PR.\nWaiting for engineer approval before creating PR... [Approve? y/N]"
    },
    {
      node: 5,
      log: "[6. FINAL ANSWER] Engineer approved! PR #412 opened in GitOps repo.\nArgoCD will sync once merged. Agent loop finished cleanly in 2 tool calls."
    }
  ];

  let currentSim = -1;
  const simNodes = Array.from(document.querySelectorAll(".sim-node"));
  const simLog = document.getElementById("sim-log");
  const simNextBtn = document.getElementById("sim-next");
  const simResetBtn = document.getElementById("sim-reset");

  function renderSim() {
    simNodes.forEach((el, idx) => {
      el.classList.toggle("active", idx === currentSim);
      el.classList.toggle("done", idx < currentSim);
    });
    if (currentSim < 0) {
      simLog.textContent = "Click 'Next Step' to watch how an AI Agent investigates a crashing Kubernetes pod step-by-step.";
      if (simNextBtn) simNextBtn.textContent = "Next Step →";
    } else {
      simLog.textContent = simSteps[currentSim].log;
      if (simNextBtn) {
        simNextBtn.textContent = currentSim === simSteps.length - 1 ? "Finished (Click to Restart)" : "Next Step →";
      }
    }
  }

  simNextBtn?.addEventListener("click", () => {
    currentSim = currentSim >= simSteps.length - 1 ? 0 : currentSim + 1;
    renderSim();
  });

  simResetBtn?.addEventListener("click", () => {
    currentSim = -1;
    renderSim();
  });

  // 6. Knowledge Check Quiz
  document.querySelectorAll(".quiz-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".quiz-item");
      const feedback = item.querySelector(".quiz-feedback");
      const isCorrect = btn.dataset.correct === "true";
      feedback.textContent = isCorrect
        ? "✅ Correct! " + (btn.dataset.explain || "")
        : "❌ Not quite — " + (btn.dataset.explain || "try another option.");
      feedback.style.color = isCorrect ? "var(--success)" : "var(--danger)";
    });
  });

  // 7. Highlight active sidebar link on scroll
  const sections = Array.from(document.querySelectorAll("section.module"));
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${id}`));
        }
      }
    },
    { rootMargin: "-20% 0px -65% 0px" }
  );
  sections.forEach((sec) => observer.observe(sec));
})();
