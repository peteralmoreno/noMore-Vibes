# Spec Writer Companion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an independently installable Spec Writer skill and a standalone Proof Traceboard HTML guide, builder, reviewer, exporter, and optional QRSPI handoff.

**Architecture:** `spec-writer/references/spec-framework.json` is the canonical content model. A PowerShell build script validates that model and embeds it into a dependency-free HTML template. The companion skill reads the same framework and remains behaviorally separate from the root noMore-Vibes workflow.

**Tech Stack:** Markdown skill instructions, JSON, standalone HTML/CSS/JavaScript, PowerShell 7/Windows PowerShell-compatible build script, Node.js built-in test runner.

## Global Constraints

- Preserve the existing root noMore-Vibes QRSPI workflow.
- Spec Writer must never start QRSPI automatically.
- Each major interview topic offers two positive starter cases and one negative starter case by default.
- General guide content and project-specific session data remain separate.
- Generated HTML requires no framework, package manager, web server, account, or external service.
- Screen preview and print output share the same page geometry and layout tokens.
- The first release targets software and product engineering specifications.

---

### Task 1: Canonical framework and validation

**Files:**
- Create: `spec-writer/references/spec-framework.json`
- Create: `spec-writer/scripts/build-spec-guide.ps1`
- Create: `spec-writer/tests/framework.test.mjs`
- Modify: `.gitignore`

**Interfaces:**
- Consumes: none
- Produces: JSON keys `version`, `guideSections`, `interviewStages`, `reviewDimensions`, `outputSections`; generated constant `SPEC_FRAMEWORK`

- [ ] **Step 1: Write the failing schema test**

```js
test("framework contains the required interview and review contract", () => {
  assert.deepEqual(framework.interviewStages.map(stage => stage.id),
    ["intent", "boundaries", "behavior", "constraints", "decisions", "proof"]);
  for (const stage of framework.interviewStages) {
    assert.equal(stage.starters.filter(item => item.kind === "positive").length, 2);
    assert.equal(stage.starters.filter(item => item.kind === "negative").length, 1);
  }
  assert.ok(framework.reviewDimensions.every(item => item.maxScore === 3));
});
```

- [ ] **Step 2: Run the test and verify RED**

Run: `node --test spec-writer/tests/framework.test.mjs`

Expected: FAIL because `spec-framework.json` does not exist.

- [ ] **Step 3: Add the canonical framework**

Define the six interview stages with question text, rationale, two positive starters, one negative starter, guide sections derived from the original `specstuff.html`, the five 0–3 review dimensions, and the ordered Markdown output sections.

- [ ] **Step 4: Add the validating build script**

The script must reject a missing version, duplicate stage IDs, missing starter counts, missing review dimensions, or a missing `<!-- SPEC_FRAMEWORK -->` template marker. It serializes the JSON as:

```html
<script id="spec-framework" type="application/json">…</script>
```

and writes `spec-writer/assets/spec-guide.html` as UTF-8 without a BOM.

- [ ] **Step 5: Run the framework test and build**

Run:

```powershell
node --test spec-writer/tests/framework.test.mjs
powershell -ExecutionPolicy Bypass -File spec-writer/scripts/build-spec-guide.ps1
```

Expected: tests PASS and the generated HTML exists.

- [ ] **Step 6: Commit**

```powershell
git add .gitignore spec-writer/references/spec-framework.json spec-writer/scripts/build-spec-guide.ps1 spec-writer/tests/framework.test.mjs
git commit -m "feat: add canonical spec writing framework"
```

### Task 2: Independent Spec Writer skill

**Files:**
- Create: `spec-writer/SKILL.md`
- Create: `spec-writer/agents/openai.yaml`
- Create: `spec-writer/tests/skill-contract.test.mjs`

**Interfaces:**
- Consumes: `spec-writer/references/spec-framework.json`
- Produces: an adaptive interview ending in an approved Markdown spec; optional handoff only after confirmation

- [ ] **Step 1: Record baseline behavior on three realistic prompts**

Use fresh-context agent runs without the new skill for: a vague feature request, an over-prescribed implementation request, and a request with no failure cases. Record whether each run asks one question at a time, offers two positive and one negative case, distinguishes fixed decisions from preferences, and avoids starting implementation.

- [ ] **Step 2: Write the failing skill-contract test**

Assert that `SKILL.md` contains the required independent-workflow contract, six stage names, exact starter cardinality, approval-before-export, optional QRSPI handoff, and the prohibition on automatic QRSPI execution.

- [ ] **Step 3: Run the contract test and verify RED**

Run: `node --test spec-writer/tests/skill-contract.test.mjs`

Expected: FAIL because `SKILL.md` does not exist.

- [ ] **Step 4: Write the minimal skill and UI metadata**

The skill reads the framework, asks one question at a time, offers editable starters, confirms every section, writes to `specs/<slug>.md`, reviews the draft, and optionally emits a QRSPI kickoff after the user opts in. `agents/openai.yaml` names the skill “Spec Writer” and provides a prompt to draft or review a software specification.

- [ ] **Step 5: Run skill scenarios with the new skill**

Verify all three prompts now meet the contract. Tighten instructions only for observed failures.

- [ ] **Step 6: Run the contract test and commit**

```powershell
node --test spec-writer/tests/skill-contract.test.mjs
git add spec-writer/SKILL.md spec-writer/agents/openai.yaml spec-writer/tests/skill-contract.test.mjs
git commit -m "feat: add independent spec writer skill"
```

### Task 3: Proof Traceboard HTML guide and builder

**Files:**
- Create: `spec-writer/assets/spec-guide.template.html`
- Create: `spec-writer/tests/html-contract.test.mjs`
- Generate: `spec-writer/assets/spec-guide.html`

**Interfaces:**
- Consumes: embedded `SPEC_FRAMEWORK`
- Produces: Guide, Build, and Review modes; local session key `no-more-vibes.spec-writer.v1`; Markdown and HTML downloads

- [ ] **Step 1: Write the failing HTML contract test**

Assert that the generated document has three mode buttons, one active view, the intent-to-evidence trace, a question surface, two positive starter controls, one negative starter control, local save/reset functions, Markdown export, HTML export, review input, and no external script/style URLs.

- [ ] **Step 2: Run the test and verify RED**

Run: `node --test spec-writer/tests/html-contract.test.mjs`

Expected: FAIL because the template does not exist.

- [ ] **Step 3: Build the Guide mode**

Render the improved one-page reference and full guide from `guideSections`. Preserve the original guide’s problem/outcome/boundaries/behavior/proof model, scaffold-not-waterfall distinction, behavioral requirement formula, review questions, quality score, and AI-agent guidance.

- [ ] **Step 4: Build the Build mode**

Implement the persistent rail, one-question-at-a-time controls, editable starter cases, answer field, section confirmation, back/next navigation, live outline, trace coverage, versioned local save/resume, and confirmed-answer-only spec generation.

- [ ] **Step 5: Build Review and export**

Accept pasted or locally imported Markdown, score the five rubric dimensions, list missing evidence, and create downloadable Markdown/HTML. Provide the optional QRSPI handoff only after an explicit checkbox or button action.

- [ ] **Step 6: Build and run tests**

```powershell
powershell -ExecutionPolicy Bypass -File spec-writer/scripts/build-spec-guide.ps1
node --test spec-writer/tests/html-contract.test.mjs
```

Expected: PASS and no external runtime dependencies.

- [ ] **Step 7: Commit**

```powershell
git add spec-writer/assets/spec-guide.template.html spec-writer/assets/spec-guide.html spec-writer/tests/html-contract.test.mjs
git commit -m "feat: add standalone proof traceboard"
```

### Task 4: Print fidelity and browser validation

**Files:**
- Modify: `spec-writer/assets/spec-guide.template.html`
- Modify: `spec-writer/tests/html-contract.test.mjs`
- Regenerate: `spec-writer/assets/spec-guide.html`

**Interfaces:**
- Consumes: active mode and shared `.print-page` layout tokens
- Produces: active-view-only Letter output without print-time typography, grid, or padding changes

- [ ] **Step 1: Add a failing print regression test**

Assert that `@page` is Letter with zero margin, `.print-page` defines the same size/padding outside media queries, `@media print` contains only visibility/chrome/page-break/color-adjust rules, and print preparation marks exactly one active print root.

- [ ] **Step 2: Run the test and verify RED**

Run: `node --test spec-writer/tests/html-contract.test.mjs`

Expected: FAIL until the shared print layout is implemented.

- [ ] **Step 3: Implement the shared print geometry**

Use CSS variables for page width, height, and padding. `beforeprint` records the active mode and applies `.print-target`; `afterprint` removes transient state. Do not clone or reconstruct content for printing.

- [ ] **Step 4: Verify in a browser**

Open the generated file, exercise Guide/Build/Review, save and resume a session, export both formats, and inspect print preview for each active view at desktop and mobile widths.

- [ ] **Step 5: Run all tests and commit**

```powershell
node --test spec-writer/tests/*.test.mjs
git diff --check
git add spec-writer/assets/spec-guide.template.html spec-writer/assets/spec-guide.html spec-writer/tests/html-contract.test.mjs
git commit -m "fix: preserve proof traceboard print layout"
```

### Task 5: Final verification and GitHub test branch

**Files:**
- Modify: `SKILL.md`
- Modify: `docs/superpowers/specs/2026-07-28-spec-writer-design.md` only if implementation evidence requires a correction

**Interfaces:**
- Consumes: completed companion skill and HTML asset
- Produces: discoverable companion link from root skill and pushed test branch

- [ ] **Step 1: Add a companion pointer to the root skill**

State that spec authoring is independent and link to `spec-writer/SKILL.md`; do not alter QRSPI routing or stage contracts.

- [ ] **Step 2: Run final validation**

```powershell
powershell -ExecutionPolicy Bypass -File spec-writer/scripts/build-spec-guide.ps1
node --test spec-writer/tests/*.test.mjs
git diff --check
git status --short
```

Expected: build succeeds, every test passes, only intentional untracked local source/mockup files remain, and generated HTML matches the template plus framework.

- [ ] **Step 3: Commit and push**

```powershell
git add SKILL.md
git commit -m "docs: link the spec writer companion"
git push -u origin codex/spec-writer
```

- [ ] **Step 4: Deliver test instructions**

Provide the GitHub branch URL, the nested-skill installation path, and the direct standalone HTML path. Report validation commands and results.
