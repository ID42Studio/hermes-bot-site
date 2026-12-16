import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const workflowDir = join(root, ".github/workflows");

function workflow(name) {
  return readFileSync(join(workflowDir, name), "utf8");
}

function uses(text) {
  return [...text.matchAll(/^\s*uses:\s*(\S+)/gm)].map((match) => match[1]);
}

test("every action is pinned to a commit SHA and nothing force-pushes", () => {
  const names = ["checks.yml", "pages.yml", "pages-preview.yml"];
  const combined = names.map(workflow).join("\n");
  assert.equal(existsSync(join(workflowDir, "pages-deploy.yml")), false);
  assert.doesNotMatch(combined, /git push -f/);
  assert.doesNotMatch(combined, /actions\/deploy-pages/);
  assert.doesNotMatch(combined, /force:\s*true/);
  for (const name of names) {
    const pins = uses(workflow(name));
    assert.ok(pins.length > 0, name);
    for (const pin of pins) assert.match(pin, /@[0-9a-f]{40}$/, `${name} ${pin}`);
  }
});

test("the pull request workflow cannot write contents and uploads one preview artifact", () => {
  const checks = workflow("checks.yml");
  assert.match(checks, /contents:\s*read/);
  assert.doesNotMatch(checks, /contents:\s*write/);
  assert.doesNotMatch(checks, /pull_request_target/);
  assert.match(checks, /node --test/);
  assert.match(checks, /node scripts\/build-preview\.mjs/);
  assert.match(checks, /preview-pr-\$\{\{\s*github\.event\.pull_request\.number\s*\}\}/);
  assert.match(checks, /actions:\s*write/);
});

test("the publisher checks out main, validates the artifact and comments with both languages", () => {
  const preview = workflow("pages-preview.yml");
  assert.match(preview, /ref:\s*main/);
  assert.match(preview, /persist-credentials:\s*false/);
  assert.match(preview, /node scripts\/verify-preview\.mjs/);
  assert.match(preview, /rossjrw\/pr-preview-action@873417d2df72380da1f3978378fb58560bcde976/);
  assert.match(preview, /marocchino\/sticky-pull-request-comment@773744901bac0e8cbb5a0dc842800d45e9b2b405/);
  assert.match(preview, /umbrella-dir:\s*pr-preview/);
  assert.match(preview, /https:\/\/id42studio\.github\.io\/hermes-bot-site\/pr-preview\/pr-\$\{\{ steps\.plan\.outputs\.number \}\}\//);
  assert.match(preview, /https:\/\/id42studio\.github\.io\/hermes-bot-site\/pr-preview\/pr-\$\{\{ steps\.plan\.outputs\.number \}\}\/en\//);
  assert.match(preview, /pt-BR:/);
  assert.match(preview, /English:/);
  assert.doesNotMatch(preview, /pull_request\.head/);
  assert.doesNotMatch(preview, /workflow_run\.head_sha/);
  assert.doesNotMatch(preview, /\bnpm\b/);
  assert.match(preview, /workflows:\s*\[Pull request checks\]/);
  assert.match(preview, /pull_request_target:\s*\n\s*types:\s*\[closed\]/);
});

test("production publish keeps pr-preview, reruns on a schedule, and only runs from main", () => {
  const pages = workflow("pages.yml");
  assert.match(pages, /branches:\s*\[main\]/);
  assert.match(pages, /schedule:/);
  assert.match(pages, /cron:\s*"17 \* \* \* \*"/);
  assert.match(pages, /github\.ref == 'refs\/heads\/main'/);
  assert.match(pages, /clean-exclude:\s*pr-preview\//);
  assert.match(pages, /clean:\s*true/);
  assert.match(pages, /force:\s*false/);
  assert.match(pages, /group:\s*gh-pages/);
  assert.match(pages, /node scripts\/build\.mjs/);
});
