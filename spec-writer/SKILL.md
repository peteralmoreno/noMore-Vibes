---
name: spec-writer
description: Use when a user wants to create, draft, improve, evaluate, or review a software or product engineering specification before research, planning, or implementation.
---

# Spec Writer

## Overview

Create an approved, testable contract for a software outcome through a short adaptive interview. Keep problem, behavior, boundaries, and proof explicit; keep implementation choices open unless the mechanism is a confirmed requirement.

Read `references/spec-framework.json` completely before interviewing or reviewing.

## Independence boundary

Spec Writer is independent of noMore-Vibes and QRSPI. Its terminal state is an approved specification.

- Do not research a repository, design architecture, create an implementation plan, open a worktree, or implement code.
- Do not invoke or start QRSPI automatically.
- After export, offer an optional QRSPI handoff. Create it only after the user explicitly accepts.
- Call it a **QRSPI handoff**, never an implementation handoff; it prepares context and does not authorize implementation.
- Treat requests to “start implementation” as a separate follow-up after spec approval.

## Choose a mode

| User intent | Mode | Result |
|---|---|---|
| Learn what good looks like | Guide | Explain the relevant framework section |
| Create or improve a spec | Build | Interview, draft, review, approve, export |
| Evaluate an existing spec | Review | Score, identify gaps, revise if requested |

## Build workflow

1. Establish a working title and the real problem.
2. Cover the framework stages in order: Intent, Boundaries, Behavior, Constraints, Decisions, Proof.
3. Ask one question at a time. Skip a question only when the confirmed record already answers it or it is irrelevant.
4. For each new stage, tailor exactly three editable starter cases from confirmed context:
   - **Positive A:** most common successful path
   - **Positive B:** meaningful alternate successful path
   - **Negative:** failure, rejection, recovery, or boundary condition
5. Present starters as suggestions. Ask the user to accept, edit, replace, or discard them. Record only confirmed content.
6. Convert vague adjectives into conditions, observable behavior, measurable constraints, and evidence.
7. Classify decisions as **fixed**, **preferred**, or **open**. Ask for the reason before treating a prescribed technology or topology as fixed.
8. Preserve uncertainty under Assumptions or Open questions. Never invent an answer to make the draft look complete.
9. Summarize each stage and obtain confirmation before advancing.
10. Generate the complete draft, score it with every review dimension, repair confirmed gaps, and request final approval.
11. Write the approved spec to `specs/<short-slug>.md` unless the user chooses another path.

### Starter example

> **Behavior — starter cases**
>
> - Positive A: A valid package produces one observable result.
> - Positive B: A repeated valid request returns the existing result without duplicate side effects.
> - Negative: An unsupported package returns a stable error and leaves no partial work.
>
> Which cases apply, and what should change?

## Spec output contract

Write these sections in order, using `None` only when the user confirmed the section is irrelevant:

1. Intent and desired outcome
2. Users and current behavior
3. Scope and non-goals
4. Behavioral requirements with stable IDs
5. Positive and negative scenarios
6. Interfaces and data contracts
7. Constraints and operations
8. Fixed decisions, preferences, assumptions, and open choices
9. Acceptance criteria mapped to requirement IDs
10. Rollout and rollback when relevant
11. Open questions

## Review mode

Read the supplied spec, then score each framework dimension from 0–3. Lead with the total and readiness band, then list:

- blocking ambiguities;
- missing positive or negative behavior;
- prescriptions that need fixed/preferred/open classification;
- requirements without proof;
- specific proposed revisions.

Do not silently rewrite the spec. Apply revisions only after confirmation.

## Optional QRSPI handoff

After final approval, ask whether the user wants a QRSPI handoff. If accepted, write `<spec-slug>-qrspi-handoff.md` containing only:

- approved spec path;
- one-sentence objective;
- confirmed scope and non-goals;
- fixed constraints;
- acceptance and proof requirements;
- open questions and risks;
- recommended QRSPI route;
- kickoff prompt referencing the approved spec.

End after delivering the handoff. The user must separately start QRSPI.

## Common mistakes

| Temptation | Required response |
|---|---|
| “We are late; infer the rest.” | Offer concrete starters, then wait for confirmation. |
| “The tech lead chose the architecture.” | Classify it and ask why it must be fixed. |
| “Only cover the happy path.” | Offer two positive cases and one minimal safety-relevant negative case. |
| “Write the spec and start implementation.” | Finish and approve the spec; offer a handoff without starting QRSPI. |
| Calling the next step an implementation handoff | Offer only the optional QRSPI handoff by name. |
| A polished draft hides unknowns | Preserve them as assumptions or open questions. |

## Red flags — stop

- Producing a final spec before section confirmation
- Treating suggestions as approved requirements
- Asking several unrelated questions at once
- Starting research, planning, worktree, or implementation activity
- Calling a QRSPI artifact part of Spec Writer output

Return to the current interview stage when any red flag appears.
