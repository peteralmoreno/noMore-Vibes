---
name: no-more-vibes
description: Use when designing or implementing nontrivial code features, bug fixes, or refactors that need isolated research, explicit design, an approved plan, a safe Git context, and verified implementation.
---

# noMore-Vibes

## Core rule

The output of one stage is the only task context for the next stage. Run Standard Route stages sequentially in fresh sub-agents. Do not pass the original request, full conversation, older artifacts, sibling-agent results, or coordinator recollection to Research or later stages.

Each stage receives only:

1. its immediately preceding artifact;
2. its stage instructions;
3. the repository access explicitly allowed below.

Every intermediate artifact from Questions through Worktree ends with `Output for next stage`. `implementation-notes.md` instead ends with `Output for user`. If a required handoff is incomplete, rerun or repair the producing stage. Never fill gaps from hidden context.

## Choose a route

Use the **Standard Route** when any condition applies: requirements are ambiguous; work spans several files; architecture, interfaces, persistence, security, privacy, migrations, or deployment may change; the checkout is dirty; or the user requests the full workflow.

Use the **Fast Route** only when all conditions apply: behavior is explicit, risk is low, scope is small, architecture and data contracts stay unchanged, and the checkout is clean. When uncertain, use Standard.

## Task artifacts

Use the repository's existing planning convention. Otherwise create a task-scoped scratch directory. Use the runtime's native planning or task tracking when available to track stages and checkpoints, while keeping stage artifacts authoritative. Before writing stage artifacts, read `references/artifact-templates.md`.

## Standard Route

| Stage | Exclusive input | Additional access | Output |
|---|---|---|---|
| Questions | Original request and linked specification | None | `questions.md` |
| Research | `questions.md` | Read-only repository and relevant external docs | `research.md` |
| Design | `research.md` | None by default | `design.md` |
| Structure | `design.md` | None by default | `structure.md` |
| Plan | `structure.md` | None by default | `plan.md` |
| Worktree | `plan.md` | Read-only repository and Git state; mutations after approval | `worktree.md` |
| Implement | `worktree.md` | Approved repository read/write and validation | `implementation-notes.md` |

For each stage:

1. Launch a fresh sub-agent with the exclusive input path, output path, stage goal, allowed access, and forbidden context.
2. Have the sub-agent write the output artifact and return only a short status.
3. Check that an intermediate artifact is self-contained and has `Output for next stage`; check that `implementation-notes.md` has `Output for user`.
4. If user input is required, the sub-agent writes `User checkpoint` and returns. The coordinator asks the user, then creates one self-contained resume-input artifact containing the stage's prior exclusive input, its current partial output, and the recorded user response. Relaunch that stage fresh with the resume-input artifact as its only task context; do not also pass the predecessor, partial artifact, conversation, or coordinator recollection. The completed stage output replaces the partial output.
5. Start the next stage only after the current artifact and gate are complete.

If sub-agents are unavailable, pause and obtain permission before using a serial fallback with explicit context minimization.

## Stage boundaries

- **Questions:** define intent, success criteria, constraints, non-goals, risky assumptions, and research targets. Do not design.
- **Research:** report relevant files, current behavior, patterns, constraints, and risks with evidence. Do not choose a solution.
- **Design:** compare meaningful approaches, tradeoffs, and a recommendation. Record the user's decision when alternatives matter. Do not create implementation tasks.
- **Structure:** define responsibilities, boundaries, interfaces, data flow, phases, and validation shape. Do not write edit-level instructions.
- **Plan:** create small ordered slices with exact files, dependencies, acceptance checks, and validation. Do not modify source.
- **Worktree:** inspect Git and workspace state, protect unrelated changes, and propose an execution context. Do not mutate Git or copy secrets before approval.
- **Implement:** execute only the approved handoff, keep diffs focused, validate each slice, and stop for new scope, risk, or failed assumptions.

## Fast Route

Launch a fresh Planning sub-agent with the original request and read-only repository access. It writes one `plan.md` that compactly covers Questions, Research, Design, Structure, and Plan and records why merging is safe. After coordinator review, launch a fresh Worktree sub-agent with only `plan.md`, then a fresh Implement sub-agent with only `worktree.md`.

## Gates

The coordinator owns all user interaction. Require a user decision for unclear behavior, meaningful design alternatives, nontrivial plan approval, branch/worktree/push/merge/destructive Git actions, and implementation discoveries that change scope or risk.

When a response or discovery changes an upstream decision, update or rebuild the affected artifact and rerun every affected downstream stage in fresh sub-agents. Never reuse downstream artifacts produced from superseded input.

Read-only Git inspection needs no approval. Branch or worktree changes, stash, add, commit, tag, remote changes, push, merge, reset, clean, deletion, and any other state-changing Git operation require explicit user approval unless the approved handoff already specifically authorizes that exact operation and scope. Preserve unrelated changes.

## Safety and validation

Preserve unrelated user changes. Never expose, copy, or commit secrets. Apply the Git approval rules above before any repository-state mutation.

Run the repository's targeted checks for each slice and the highest practical final validation. Report every command as passed, failed, or not run with a reason. If required behavioral validation is skipped, mark the result partial or unverified; urgency does not turn missing validation into success.

## Completion

`implementation-notes.md` records changed files, validation, deviations, blockers, remaining risks, follow-ups, and a final `Output for user` delivery summary. Summarize the result to the user without replaying every prior artifact.

## Independent Spec Writer companion

This repository also contains [`spec-writer/SKILL.md`](spec-writer/SKILL.md) for drafting and reviewing software specifications. Install or invoke that companion separately. It ends with an approved spec and may offer a QRSPI handoff, but it never starts this workflow automatically.
