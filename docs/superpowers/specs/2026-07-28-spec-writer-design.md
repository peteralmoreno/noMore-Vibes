# Spec Writer Companion Design

## Purpose

Add an independent Spec Writer companion to `noMore-Vibes`. It helps a user learn what makes a strong software/product specification, interactively draft one, review an existing one, and optionally prepare a clean handoff to the separate QRSPI workflow.

The existing noMore-Vibes workflow remains unchanged. Spec writing never starts QRSPI automatically.

## User outcomes

- Read a durable, general guide without creating a project-specific spec.
- Build a spec through an adaptive, one-question-at-a-time interview.
- Review an existing Markdown spec against the same framework.
- Export an approved Markdown spec and standalone printable HTML preview.
- Optionally create a concise QRSPI kickoff after explicit confirmation.
- Print the active view without changing its visible layout.

## Packaging

The repository keeps the existing root `SKILL.md` and adds an independently installable companion under `spec-writer/`:

```text
spec-writer/
├── SKILL.md
├── references/
│   └── spec-framework.json
├── assets/
│   ├── spec-guide.template.html
│   └── spec-guide.html
└── scripts/
    └── build-spec-guide.ps1
```

`references/spec-framework.json` is the canonical source for guide sections, interview stages, starter-case rules, review dimensions, and output sections. The build script validates it and embeds it into the standalone HTML asset. The skill reads the same file when conducting a conversation.

## HTML experience

The standalone HTML has three top-level modes in a persistent rail:

1. **Guide** — improved general reference content, kept separate from user data.
2. **Build** — adaptive interview with a live spec outline.
3. **Review** — import or paste Markdown, then receive a scored gap analysis.

The selected visual direction is **Proof Traceboard**: a bright, print-friendly workbench with a compact intent → outcome → behavior → evidence trace. Blue communicates structure, green confirmed success, and red failure or missing proof. Color always carries meaning.

On mobile, the rail collapses and the live outline becomes a drawer. Keyboard focus is visible and reduced-motion preferences are respected.

## Interview behavior

The interview progresses through:

1. Intent
2. Boundaries
3. Behavior
4. Constraints
5. Decisions
6. Proof
7. Review
8. Export
9. Optional QRSPI handoff

It asks one question at a time, skips irrelevant topics, explains non-obvious questions, summarizes each section for confirmation, preserves unknowns, and allows earlier answers to be revised.

Each major topic begins with three editable starters:

- Positive A: common successful path
- Positive B: meaningful alternate successful path
- Negative: failure, rejection, recovery, or boundary condition

Starters are suggestions, never inferred requirements. Only user-confirmed content enters the spec.

## Outputs

The Markdown spec contains:

- Intent and desired outcome
- Users and current behavior
- Scope and non-goals
- Behavioral requirements with stable IDs
- Confirmed positive and negative scenarios
- Interfaces and data contracts
- Constraints and operational expectations
- Fixed decisions, preferences, assumptions, and open questions
- Acceptance criteria linked to requirements
- Rollout and rollback expectations when relevant

The browser downloads Markdown and standalone HTML. The Codex skill writes approved specs to the current project's `specs/` directory unless the user chooses another location.

## QRSPI separation and optional handoff

Spec Writer ends after approval/export. It must not create QRSPI research, structure, plan, worktree, or implementation artifacts.

After export it may ask whether the user wants a handoff. On confirmation it produces only:

- Final spec path
- One-sentence objective
- Confirmed scope and non-goals
- Fixed constraints
- Acceptance and proof requirements
- Open questions and risks
- Recommended QRSPI route
- Ready-to-use kickoff prompt referencing the approved spec

Starting QRSPI remains a separate explicit action.

## State and privacy

- No server, account, or external service is required.
- Browser progress is stored in versioned `localStorage` data.
- A reset action requires confirmation.
- Existing Markdown can be pasted or imported locally.
- General guide data and project-specific session data remain separate.

## Printing

Screen preview and print output use the same page component and layout tokens. `@media print` hides navigation and controls but does not redefine page typography, padding, or grids.

- Print only the active Guide, generated spec, or review report.
- Use Letter dimensions consistently in the preview and `@page`.
- Preserve page breaks and meaningful colors where supported.
- Warn when printer margins or disabled backgrounds may alter output.
- Do not reconstruct content in a second print-only DOM.

## Validation

- Validate the framework schema and required stages.
- Verify the two-positive/one-negative starter rule.
- Verify Markdown and HTML exports.
- Verify session save, resume, versioning, and reset.
- Verify guide content never contains project session data.
- Verify QRSPI handoff is optional and does not start the workflow.
- Verify only the active view prints.
- Compare screen and print page geometry.
- Exercise keyboard, responsive, and reduced-motion behavior.

## Non-goals

- Running QRSPI automatically
- Implementing generated specifications
- Cloud storage or collaboration
- Supporting non-software specification domains in the first release
- Requiring a framework, package manager, or local web server to use the generated HTML
