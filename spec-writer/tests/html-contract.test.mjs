import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const framework = JSON.parse(
  await readFile(new URL("../references/spec-framework.json", import.meta.url), "utf8"),
);
const app = await import(new URL("../assets/spec-app.js", import.meta.url));

test("a build session advances only after the active stage is confirmed", () => {
  let session = app.createSession(framework, "Package status");
  assert.equal(session.stageIndex, 0);
  assert.equal(session.approved, false);

  session = app.recordAnswer(session, "intent", 0, "Operators cannot see package state.");
  session = app.confirmStage(session, "intent", framework.interviewStages[0].starters);

  assert.equal(session.stageIndex, 1);
  assert.deepEqual(session.confirmedStages, ["intent"]);
  assert.equal(session.answers.intent[0], "Operators cannot see package state.");
});

test("markdown export includes confirmed requirements, cases, proof, and unknowns", () => {
  const session = {
    ...app.createSession(framework, "Package status"),
    approved: true,
    answers: {
      intent: ["Operators need observable package state."],
      boundaries: ["Package authoring is out of scope."],
      behavior: ["When accepted, a package exposes one terminal status."],
      constraints: ["Status must update within 30 seconds."],
      decisions: ["Storage mechanism is open.", "Assumption: package IDs are stable."],
      proof: ["R1 passes when an automated test observes one terminal status."],
    },
    confirmedCases: {
      behavior: framework.interviewStages[2].starters,
    },
  };

  const markdown = app.generateMarkdown(framework, session);

  assert.match(markdown, /^# Package status/m);
  assert.match(markdown, /R1 — When accepted, a package exposes one terminal status\./);
  assert.match(markdown, /## Positive and negative scenarios/);
  assert.match(markdown, /## Acceptance criteria and proof/);
  assert.match(markdown, /Assumption: package IDs are stable\./);
});

test("review scores measurable evidence higher than vague prose", () => {
  const vague = "Build a fast, secure service. It should scale and handle errors.";
  const concrete = `
# Intent
The operator needs an observable outcome.
## Scope and non-goals
Package authoring is a non-goal; compatibility is preserved.
## Requirements
R1 — When a valid request arrives, the system must return one result within 30 seconds.
Failures return a stable error without partial work.
## Risk
Security, privacy, latency, rollback, and operational risk are defined.
## Acceptance
An automated test and production metric provide passing evidence.
`;

  const vagueReview = app.reviewSpec(framework, vague);
  const concreteReview = app.reviewSpec(framework, concrete);

  assert.ok(concreteReview.total > vagueReview.total);
  assert.equal(concreteReview.maximum, 15);
  assert.equal(vagueReview.ready, false);
});

test("QRSPI handoff references the approved spec without starting implementation", () => {
  const handoff = app.buildQrspiHandoff({
    specPath: "specs/package-status.md",
    objective: "Make package state observable.",
    scope: "Status retrieval only.",
    constraints: "Updates within 30 seconds.",
    acceptance: "R1 has an automated passing test.",
    openQuestions: "Retention period.",
  });

  assert.match(handoff, /Approved spec: `specs\/package-status\.md`/);
  assert.match(handoff, /Start the noMore-Vibes QRSPI workflow using `specs\/package-status\.md`/);
  assert.doesNotMatch(handoff, /implementation started/i);
});

test("generated HTML is standalone and exposes Guide, Build, and Review modes", async () => {
  const html = await readFile(new URL("../assets/spec-guide.html", import.meta.url), "utf8");

  assert.match(html, /data-mode="guide"/);
  assert.match(html, /data-mode="build"/);
  assert.match(html, /data-mode="review"/);
  assert.match(html, /id="spec-framework" type="application\/json"/);
  assert.match(html, /intent → outcome → behavior → evidence/i);
  assert.doesNotMatch(html, /<script[^>]+src=/i);
  assert.doesNotMatch(html, /<link[^>]+rel=["']stylesheet/i);
});
