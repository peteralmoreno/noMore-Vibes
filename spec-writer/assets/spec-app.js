export const STORAGE_KEY = "no-more-vibes.spec-writer.v1";

const clone = (value) => JSON.parse(JSON.stringify(value));
const now = () => new Date().toISOString();

export function createSession(framework, title = "Untitled specification") {
  const caseDrafts = Object.fromEntries(
    framework.interviewStages.map((stage) => [
      stage.id,
      stage.starters.map((starter) => ({ ...clone(starter), enabled: true })),
    ]),
  );

  return {
    version: framework.version,
    title,
    stageIndex: 0,
    questionIndex: 0,
    answers: {},
    caseDrafts,
    confirmedCases: {},
    confirmedStages: [],
    approved: false,
    updatedAt: now(),
  };
}

export function recordAnswer(session, stageId, questionIndex, answer) {
  const next = clone(session);
  next.answers[stageId] ??= [];
  next.answers[stageId][questionIndex] = answer.trim();
  next.approved = false;
  next.updatedAt = now();
  return next;
}

export function updateCase(session, stageId, caseIndex, patch) {
  const next = clone(session);
  next.caseDrafts[stageId][caseIndex] = {
    ...next.caseDrafts[stageId][caseIndex],
    ...patch,
  };
  next.approved = false;
  next.updatedAt = now();
  return next;
}

export function confirmStage(session, stageId, cases) {
  const next = clone(session);
  next.confirmedCases[stageId] = cases
    .filter((item) => item.enabled !== false && item.text.trim())
    .map(({ kind, label, text }) => ({ kind, label, text: text.trim() }));
  if (!next.confirmedStages.includes(stageId)) next.confirmedStages.push(stageId);
  next.stageIndex += 1;
  next.questionIndex = 0;
  next.approved = false;
  next.updatedAt = now();
  return next;
}

function answerLines(session, stageId) {
  return (session.answers[stageId] || []).filter(Boolean);
}

function section(title, lines, empty = "None confirmed.") {
  const body = lines.length ? lines.map((line) => `- ${line}`).join("\n") : empty;
  return `## ${title}\n\n${body}`;
}

export function generateMarkdown(framework, session) {
  const behavior = answerLines(session, "behavior");
  const requirements = behavior.map((line, index) => `R${index + 1} — ${line}`);
  const scenarios = Object.values(session.confirmedCases || {})
    .flat()
    .map((item) => `**${item.label} (${item.kind})** — ${item.text}`);
  const decisionLines = answerLines(session, "decisions");
  const constraintLines = answerLines(session, "constraints");
  const proofLines = answerLines(session, "proof");
  const intentLines = answerLines(session, "intent");
  const boundaryLines = answerLines(session, "boundaries");

  return [
    `# ${session.title.trim() || "Untitled specification"}`,
    "",
    `Status: ${session.approved ? "Approved" : "Draft"}`,
    "",
    section("Intent and desired outcome", intentLines),
    section("Users and current behavior", intentLines.slice(1)),
    section("Scope and non-goals", boundaryLines),
    section("Behavioral requirements", requirements),
    section("Positive and negative scenarios", scenarios),
    section("Interfaces and data contracts", behavior.slice(1)),
    section("Constraints and operations", constraintLines),
    section("Decisions, preferences, and assumptions", decisionLines),
    section("Acceptance criteria and proof", proofLines),
    section("Rollout and rollback", proofLines.slice(2)),
    section(
      "Open questions",
      decisionLines.filter((line) => /open|unknown|assum/i.test(line)),
    ),
  ].join("\n\n");
}

export function reviewSpec(framework, markdown) {
  const normalized = markdown.toLowerCase();
  const dimensions = framework.reviewDimensions.map((dimension) => {
    const hits = dimension.signals.filter((signal) => normalized.includes(signal.toLowerCase()));
    return {
      ...dimension,
      score: Math.min(dimension.maxScore, hits.length),
      hits,
      missing: dimension.signals.filter((signal) => !hits.includes(signal)),
    };
  });
  const total = dimensions.reduce((sum, dimension) => sum + dimension.score, 0);
  const maximum = dimensions.reduce((sum, dimension) => sum + dimension.maxScore, 0);
  const readiness = total >= 14
    ? "Strong contract"
    : total >= 11
      ? "Implementation-ready"
      : total >= 7
        ? "Usable draft"
        : "Request notes";

  return { dimensions, total, maximum, readiness, ready: total >= 11 };
}

export function buildQrspiHandoff({
  specPath,
  objective,
  scope,
  constraints,
  acceptance,
  openQuestions,
  route = "Standard Route",
}) {
  return `# QRSPI handoff

Approved spec: \`${specPath}\`

## Objective

${objective || "See approved specification."}

## Scope and non-goals

${scope || "See approved specification."}

## Fixed constraints

${constraints || "See approved specification."}

## Acceptance and proof

${acceptance || "See approved specification."}

## Open questions and risks

${openQuestions || "None confirmed."}

## Recommended route

${route}

## Kickoff prompt

Start the noMore-Vibes QRSPI workflow using \`${specPath}\` as the approved source specification. Preserve its scope, constraints, non-goals, and acceptance criteria. Treat its open questions as research targets.`;
}

export function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function downloadText(filename, text, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "feature-spec";
}

function specPreviewHtml(markdown, title) {
  const rendered = markdown
    .split("\n")
    .map((line) => {
      if (line.startsWith("# ")) return `<h1>${escapeHtml(line.slice(2))}</h1>`;
      if (line.startsWith("## ")) return `<h2>${escapeHtml(line.slice(3))}</h2>`;
      if (line.startsWith("- ")) return `<li>${escapeHtml(line.slice(2))}</li>`;
      if (!line.trim()) return "";
      return `<p>${escapeHtml(line)}</p>`;
    })
    .join("\n");
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(title)}</title><style>@page{size:Letter;margin:0}body{margin:0;background:#e9eef2;color:#142033;font:11pt/1.45 Aptos,Segoe UI,Arial,sans-serif}.page{width:8.5in;min-height:11in;margin:0 auto;padding:.55in;box-sizing:border-box;background:#fff}h1{font-size:28pt}h2{margin-top:22pt;border-bottom:2px solid #142033;padding-bottom:4pt;font-size:15pt}li{margin:5pt 0}@media print{body{background:#fff}.page{margin:0;print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style><main class="page">${rendered}</main></html>`;
}

export function bootstrap() {
  const frameworkNode = document.getElementById("spec-framework");
  if (!frameworkNode) return;
  const framework = JSON.parse(frameworkNode.textContent);
  let activeMode = "guide";
  let session;
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    session = saved?.version === framework.version ? saved : createSession(framework);
  } catch {
    session = createSession(framework);
  }

  const modeButtons = [...document.querySelectorAll("[data-mode]")];
  const views = [...document.querySelectorAll("[data-view]")];
  const buildRoot = document.getElementById("build-root");
  const guideRoot = document.getElementById("guide-root");
  const reviewRoot = document.getElementById("review-root");
  const traceSteps = [...document.querySelectorAll("[data-trace]")];

  const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(session));

  function setMode(mode) {
    activeMode = mode;
    modeButtons.forEach((button) => button.classList.toggle("active", button.dataset.mode === mode));
    views.forEach((view) => view.classList.toggle("active", view.dataset.view === mode));
    document.body.dataset.activeMode = mode;
  }

  function renderTrace() {
    const map = { intent: 0, boundaries: 1, behavior: 2, constraints: 2, decisions: 2, proof: 3 };
    const stage = framework.interviewStages[Math.min(session.stageIndex, framework.interviewStages.length - 1)];
    const active = session.stageIndex >= framework.interviewStages.length ? 3 : map[stage.id];
    traceSteps.forEach((step, index) => {
      step.classList.toggle("complete", index < active || session.approved);
      step.classList.toggle("active", index === active && !session.approved);
    });
  }

  function renderGuide() {
    guideRoot.innerHTML = `
      <article class="guide-hero print-page">
        <p class="eyebrow">General reference · independent of your draft</p>
        <h1>A specification is a promise you can prove.</h1>
        <p class="lede">${escapeHtml(framework.principle)}</p>
        <div class="contract-formula">problem + outcome + boundaries + observable behavior + proof</div>
        <div class="guide-grid">
          ${framework.guideSections.map((section) => `
            <section class="guide-card">
              <p class="section-code">${escapeHtml(section.id)}</p>
              <h2>${escapeHtml(section.title)}</h2>
              <p>${escapeHtml(section.summary)}</p>
              ${section.formula ? `<div class="requirement-formula">${escapeHtml(section.formula)}</div>` : ""}
              <ul>${section.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
            </section>`).join("")}
        </div>
        <aside class="final-test"><strong>Final test</strong><span>Can another engineer build the intended behavior, challenge the assumptions, and objectively prove the result without asking the author to reinterpret the goal?</span></aside>
      </article>`;
  }

  function renderBuild() {
    renderTrace();
    if (session.stageIndex >= framework.interviewStages.length) {
      const markdown = generateMarkdown(framework, session);
      buildRoot.innerHTML = `
        <div class="completion-grid">
          <section class="question-panel">
            <p class="eyebrow">Draft complete</p>
            <h1>${escapeHtml(session.title)}</h1>
            <p class="lede">Review the contract before approving it. Approval enables export and the optional QRSPI handoff.</p>
            <textarea class="draft-preview" readonly>${escapeHtml(markdown)}</textarea>
            <div class="actions">
              <button id="approve-spec" class="primary">${session.approved ? "Approved" : "Approve specification"}</button>
              <button id="restart-build" class="quiet">Return to interview</button>
            </div>
          </section>
          <aside class="live-outline">
            <p class="eyebrow">Output</p>
            <div class="coverage-number">${session.confirmedStages.length}/6</div>
            <p>interview stages confirmed</p>
            <button id="export-md" ${session.approved ? "" : "disabled"}>Download Markdown</button>
            <button id="export-html" ${session.approved ? "" : "disabled"}>Download HTML</button>
            <button id="export-handoff" ${session.approved ? "" : "disabled"}>Create QRSPI handoff</button>
          </aside>
        </div>`;
      document.getElementById("approve-spec").addEventListener("click", () => {
        session.approved = true;
        session.updatedAt = now();
        save();
        renderBuild();
      });
      document.getElementById("restart-build").addEventListener("click", () => {
        session.stageIndex = Math.max(0, framework.interviewStages.length - 1);
        session.questionIndex = 0;
        session.approved = false;
        save();
        renderBuild();
      });
      document.getElementById("export-md").addEventListener("click", () => {
        downloadText(`${slugify(session.title)}.md`, markdown, "text/markdown;charset=utf-8");
      });
      document.getElementById("export-html").addEventListener("click", () => {
        downloadText(`${slugify(session.title)}.html`, specPreviewHtml(markdown, session.title), "text/html;charset=utf-8");
      });
      document.getElementById("export-handoff").addEventListener("click", () => {
        const handoff = buildQrspiHandoff({
          specPath: `specs/${slugify(session.title)}.md`,
          objective: answerLines(session, "intent")[0],
          scope: answerLines(session, "boundaries").join(" "),
          constraints: answerLines(session, "constraints").join(" "),
          acceptance: answerLines(session, "proof").join(" "),
          openQuestions: answerLines(session, "decisions").filter((line) => /open|unknown|assum/i.test(line)).join(" "),
        });
        downloadText(`${slugify(session.title)}-qrspi-handoff.md`, handoff, "text/markdown;charset=utf-8");
      });
      return;
    }

    const stage = framework.interviewStages[session.stageIndex];
    const question = stage.questions[session.questionIndex];
    const answer = session.answers[stage.id]?.[session.questionIndex] || "";
    const atLastQuestion = session.questionIndex === stage.questions.length - 1;
    buildRoot.innerHTML = `
      <div class="workbench-grid">
        <section class="question-panel">
          <div class="question-meta"><span>${escapeHtml(stage.title)}</span><span>Question ${session.questionIndex + 1} of ${stage.questions.length}</span></div>
          <label class="title-field">Working title<input id="spec-title" value="${escapeHtml(session.title)}"></label>
          <h1>${escapeHtml(question)}</h1>
          <p class="rationale">${escapeHtml(stage.rationale)}</p>
          <label class="answer-field">Your answer<textarea id="answer" placeholder="Write what you know. Unknowns can stay open.">${escapeHtml(answer)}</textarea></label>
          <div class="starter-heading"><div><p class="eyebrow">Starter cases</p><h2>Confirm what applies</h2></div><p>Two successes and one failure to get the contract moving.</p></div>
          <div class="starter-cases">
            ${session.caseDrafts[stage.id].map((item, index) => `
              <label class="case-card ${item.kind}">
                <input type="checkbox" data-case-enabled="${index}" ${item.enabled ? "checked" : ""}>
                <span class="case-label">${escapeHtml(item.label)}</span>
                <textarea data-case-text="${index}">${escapeHtml(item.text)}</textarea>
              </label>`).join("")}
          </div>
          <div class="actions">
            <button id="back-question" class="quiet" ${session.stageIndex === 0 && session.questionIndex === 0 ? "disabled" : ""}>Back</button>
            <button id="next-question" class="primary">${atLastQuestion ? `Confirm ${escapeHtml(stage.title)}` : "Save and continue"}</button>
          </div>
        </section>
        <aside class="live-outline">
          <p class="eyebrow">Live spec spine</p>
          ${framework.interviewStages.map((item, index) => `
            <div class="outline-item ${index === session.stageIndex ? "active" : ""} ${session.confirmedStages.includes(item.id) ? "complete" : ""}">
              <span>${session.confirmedStages.includes(item.id) ? "✓" : index + 1}</span>${escapeHtml(item.title)}
            </div>`).join("")}
          <div class="save-state"><span class="status-dot"></span>Saved locally</div>
        </aside>
      </div>`;

    const persistInputs = () => {
      session = recordAnswer(session, stage.id, session.questionIndex, document.getElementById("answer").value);
      session.title = document.getElementById("spec-title").value.trim() || "Untitled specification";
      session.caseDrafts[stage.id].forEach((_, index) => {
        session = updateCase(session, stage.id, index, {
          enabled: document.querySelector(`[data-case-enabled="${index}"]`).checked,
          text: document.querySelector(`[data-case-text="${index}"]`).value,
        });
      });
      save();
    };

    document.getElementById("next-question").addEventListener("click", () => {
      persistInputs();
      if (atLastQuestion) session = confirmStage(session, stage.id, session.caseDrafts[stage.id]);
      else session.questionIndex += 1;
      save();
      renderBuild();
    });
    document.getElementById("back-question").addEventListener("click", () => {
      persistInputs();
      if (session.questionIndex > 0) session.questionIndex -= 1;
      else if (session.stageIndex > 0) {
        session.stageIndex -= 1;
        const previous = framework.interviewStages[session.stageIndex];
        session.questionIndex = previous.questions.length - 1;
        session.confirmedStages = session.confirmedStages.filter((id) => id !== previous.id);
      }
      session.approved = false;
      save();
      renderBuild();
    });
  }

  function renderReview() {
    reviewRoot.innerHTML = `
      <div class="review-grid">
        <section class="question-panel">
          <p class="eyebrow">Review a specification</p>
          <h1>Find the missing contract.</h1>
          <p class="lede">Paste Markdown or import a local file. Nothing leaves this browser.</p>
          <label class="file-button">Import Markdown<input id="review-file" type="file" accept=".md,.markdown,text/markdown,text/plain"></label>
          <textarea id="review-input" class="review-input" placeholder="# Feature title\n\nPaste the specification here…"></textarea>
          <button id="score-spec" class="primary">Score this specification</button>
        </section>
        <aside id="review-report" class="review-report empty"><p class="eyebrow">Review report</p><h2>Evidence appears here.</h2><p>Score all five dimensions, then decide what must change before approval.</p></aside>
      </div>`;
    document.getElementById("review-file").addEventListener("change", async (event) => {
      const [file] = event.target.files;
      if (file) document.getElementById("review-input").value = await file.text();
    });
    document.getElementById("score-spec").addEventListener("click", () => {
      const report = reviewSpec(framework, document.getElementById("review-input").value);
      document.getElementById("review-report").classList.remove("empty");
      document.getElementById("review-report").innerHTML = `
        <p class="eyebrow">${escapeHtml(report.readiness)}</p>
        <div class="score-total">${report.total}<span>/${report.maximum}</span></div>
        ${report.dimensions.map((dimension) => `
          <div class="score-row"><div><strong>${escapeHtml(dimension.title)}</strong><small>${dimension.missing.length ? `Missing signals: ${escapeHtml(dimension.missing.join(", "))}` : "Strong evidence present"}</small></div><b>${dimension.score}/3</b></div>`).join("")}
        <p class="review-verdict">${report.ready ? "Ready for detailed human review." : "Approval blocked until the named gaps are resolved."}</p>`;
    });
  }

  modeButtons.forEach((button) => button.addEventListener("click", () => setMode(button.dataset.mode)));
  document.getElementById("print-current").addEventListener("click", () => window.print());
  document.getElementById("reset-session").addEventListener("click", () => {
    if (!window.confirm("Clear the current Spec Writer session? This cannot be undone.")) return;
    session = createSession(framework);
    save();
    renderBuild();
  });

  renderGuide();
  renderBuild();
  renderReview();
  setMode(activeMode);
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootstrap);
  else bootstrap();
}
