import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const frameworkUrl = new URL("../references/spec-framework.json", import.meta.url);
const buildScript = fileURLToPath(new URL("../scripts/build-spec-guide.ps1", import.meta.url));

async function loadFramework() {
  return JSON.parse(await readFile(frameworkUrl, "utf8"));
}

test("framework defines the complete software-spec interview", async () => {
  const framework = await loadFramework();

  assert.equal(framework.version, 1);
  assert.deepEqual(
    framework.interviewStages.map((stage) => stage.id),
    ["intent", "boundaries", "behavior", "constraints", "decisions", "proof"],
  );
  assert.deepEqual(
    framework.outputSections.map((section) => section.id),
    [
      "intent",
      "users-current-behavior",
      "scope",
      "requirements",
      "scenarios",
      "interfaces",
      "constraints",
      "decisions-assumptions",
      "acceptance",
      "rollout",
      "open-questions",
    ],
  );
});

test("every interview stage starts with two positive cases and one negative case", async () => {
  const framework = await loadFramework();

  for (const stage of framework.interviewStages) {
    assert.equal(
      stage.starters.filter((starter) => starter.kind === "positive").length,
      2,
      `${stage.id} must have two positive starters`,
    );
    assert.equal(
      stage.starters.filter((starter) => starter.kind === "negative").length,
      1,
      `${stage.id} must have one negative starter`,
    );
  }
});

test("review rubric measures five dimensions on a zero-to-three scale", async () => {
  const framework = await loadFramework();

  assert.deepEqual(
    framework.reviewDimensions.map((dimension) => dimension.id),
    ["intent", "boundaries", "behavior", "risk", "verification"],
  );
  assert.ok(framework.reviewDimensions.every((dimension) => dimension.maxScore === 3));
});

test("build script embeds a validated framework into a standalone template", async () => {
  const fixtureRoot = await mkdtemp(join(tmpdir(), "spec-writer-build-"));
  const frameworkPath = join(fixtureRoot, "framework.json");
  const templatePath = join(fixtureRoot, "template.html");
  const appScriptPath = join(fixtureRoot, "spec-app.js");
  const outputPath = join(fixtureRoot, "output.html");

  try {
    await writeFile(frameworkPath, await readFile(frameworkUrl, "utf8"), "utf8");
    await writeFile(templatePath, "<!doctype html><!-- SPEC_FRAMEWORK --><script type=\"module\"><!-- SPEC_APP --></script>", "utf8");
    await writeFile(appScriptPath, "export const fixture = true;", "utf8");

    const result = spawnSync(
      "powershell",
      [
        "-ExecutionPolicy", "Bypass",
        "-File", buildScript,
        "-FrameworkPath", frameworkPath,
        "-TemplatePath", templatePath,
        "-AppScriptPath", appScriptPath,
        "-OutputPath", outputPath,
      ],
      { encoding: "utf8" },
    );

    assert.equal(result.status, 0, result.stderr || result.stdout);
    const output = await readFile(outputPath, "utf8");
    assert.match(output, /<script id="spec-framework" type="application\/json">/);
    assert.match(output, /"interviewStages"/);
    assert.match(output, /export const fixture = true;/);
    assert.doesNotMatch(output, /SPEC_FRAMEWORK -->/);
    assert.doesNotMatch(output, /SPEC_APP -->/);
  } finally {
    await rm(fixtureRoot, { recursive: true, force: true });
  }
});

test("build script rejects a framework without the required starter balance", async () => {
  const fixtureRoot = await mkdtemp(join(tmpdir(), "spec-writer-invalid-"));
  const frameworkPath = join(fixtureRoot, "framework.json");
  const templatePath = join(fixtureRoot, "template.html");
  const outputPath = join(fixtureRoot, "output.html");

  try {
    const framework = await loadFramework();
    framework.interviewStages[0].starters.pop();
    await writeFile(frameworkPath, JSON.stringify(framework), "utf8");
    await writeFile(templatePath, "<!doctype html><!-- SPEC_FRAMEWORK -->", "utf8");

    const result = spawnSync(
      "powershell",
      [
        "-ExecutionPolicy", "Bypass",
        "-File", buildScript,
        "-FrameworkPath", frameworkPath,
        "-TemplatePath", templatePath,
        "-OutputPath", outputPath,
      ],
      { encoding: "utf8" },
    );

    assert.notEqual(result.status, 0);
    assert.match(`${result.stdout}\n${result.stderr}`, /two positive starters and one negative starter/i);
  } finally {
    await rm(fixtureRoot, { recursive: true, force: true });
  }
});
