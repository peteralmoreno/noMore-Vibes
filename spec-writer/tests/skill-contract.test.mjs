import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const skillUrl = new URL("../SKILL.md", import.meta.url);
const metadataUrl = new URL("../agents/openai.yaml", import.meta.url);

test("skill has valid trigger metadata and no scaffold placeholders", async () => {
  const source = await readFile(skillUrl, "utf8");
  const frontmatter = source.match(/^---\s*\n([\s\S]*?)\n---/);

  assert.ok(frontmatter, "SKILL.md must start with YAML frontmatter");
  assert.match(frontmatter[1], /^name:\s*spec-writer$/m);
  assert.match(frontmatter[1], /^description:\s*Use when /m);
  assert.doesNotMatch(source, /\b(?:TODO|TBD|FIXME)\b/);
  assert.ok(source.split(/\s+/).length < 900, "skill should remain concise");
});

test("skill metadata exposes an invokable default prompt", async () => {
  const metadata = await readFile(metadataUrl, "utf8");

  assert.match(metadata, /display_name:\s*"Spec Writer"/);
  assert.match(metadata, /short_description:\s*"[^"]{25,64}"/);
  assert.match(metadata, /default_prompt:\s*"Use \$spec-writer /);
});
