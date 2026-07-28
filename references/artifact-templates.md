# Artifact Templates

Use only the template for the active stage. Keep artifacts concise and self-contained. Artifacts from Questions through Worktree must finish with `User checkpoint`, `User response`, `Open questions`, and `Output for next stage`; write `None` when a section has no content. Implementation Notes is exempt from `Output for next stage` and must use its delivery-specific `Output for user` ending below.

For a checkpoint relaunch, create one resume-input artifact containing the prior exclusive input, current partial output, and recorded user response. That replacement artifact is the relaunched stage's only task context.

## questions.md

- Feature intent
- User/customer goal
- Success criteria
- Constraints and non-goals
- Risky assumptions
- Research targets
- User checkpoint / User response
- Open questions
- Output for next stage: complete research brief

## research.md

- Input used: `questions.md`
- Relevant files and symbols
- Current behavior and data flow
- Existing patterns and reuse opportunities
- Dependencies and constraints
- Risks and evidence gaps
- Facts versus inferences
- User checkpoint / User response
- Open questions
- Output for next stage: evidence and constraints Design must preserve

## design.md

- Input used: `research.md`
- Current state and desired end state
- Options considered
- Tradeoffs and risks
- Recommended direction and rationale
- User decision
- User checkpoint / User response
- Open questions
- Output for next stage: approved design constraints

## structure.md

- Input used: `design.md`
- Components and responsibilities
- Boundaries and interfaces
- Data/control flow
- Ordered phases and dependency direction
- Test locations and validation shape
- User checkpoint / User response
- Open questions
- Output for next stage: complete execution shape

## plan.md

- Input used: `structure.md`
- Ordered implementation slices
- Exact files per slice
- Dependencies and acceptance checks
- Targeted and final validation
- Rollback or migration concerns
- Plan approval
- User checkpoint / User response
- Open questions
- Output for next stage: complete approved plan and environment needs

## worktree.md

- Input used: `plan.md`
- Current branch and workspace status
- Pre-existing user changes
- Recommended execution context and risk
- User-approved Git/worktree policy
- Setup results and secret-handling status
- Baseline validation state
- Complete implementation slices copied from the approved plan handoff
- User checkpoint / User response
- Open questions
- Output for next stage: self-contained implementation brief and exact environment

## implementation-notes.md

- Input used: `worktree.md`
- Status: complete, partial, blocked, or unverified
- Changed files
- Validation commands and passed/failed/not-run results
- Deviations from the plan
- Blockers and remaining risks
- Follow-ups
- Output for user: concise delivery summary
