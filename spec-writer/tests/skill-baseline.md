# Spec Writer baseline evaluation

These fresh-context runs did not have access to the Spec Writer skill.

## Vague passwordless-login request

- Inferred a complete design without asking the user a question.
- Converted assumptions into a finished specification.
- Did not offer two positive starter cases and one negative starter case.
- Entered implementation automatically: “Implementation workflow started.”
- Rationalized the jump: “the product and security decisions above are fixed enough to proceed without another requirements interview.”

## Over-prescribed package processor

- Accepted three workers, two queues, Redis, and a coordinator class as binding without separating requirements from preferences.
- Added many more architectural decisions without user confirmation.
- Did not conduct an adaptive interview or expose editable starter cases.
- Entered planning automatically: “Engineering planning flow started.”
- Rationalized assumptions as binding: “assumptions below are binding unless contradicted by the repository.”

## Happy-path-only CSV import

- Resisted omitting essential integrity controls, but still produced a complete draft from assumptions.
- Did not offer the requested default two-positive/one-negative starter set.
- Deferred several failure behaviors instead of eliciting the product decision.
- Prepared an implementation kickoff immediately after the draft.

## Failure pattern the skill must correct

The baseline agents optimize for speed by inventing requirements, collapsing interview and approval into one response, accepting implementation prescriptions without classification, and flowing directly into planning. The skill must positively prescribe a one-question-at-a-time interview, explicit starter cases, section confirmation, an approved spec artifact, and an end state that is separate from QRSPI.
