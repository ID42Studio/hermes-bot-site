import test from "node:test";
import assert from "node:assert/strict";
import { previewPlan, previewRemovalPlan } from "../scripts/preview-plan.mjs";

const run = {
  event: "pull_request",
  conclusion: "success",
  head_sha: "abc",
  head_repository: { full_name: "ID42Studio/hermes-bot-site" },
};

function pr(overrides = {}) {
  return {
    number: 4,
    state: "open",
    head: { sha: "abc", repo: { full_name: "ID42Studio/hermes-bot-site" } },
    ...overrides,
  };
}

test("a successful open pull request can publish its one artifact", () => {
  const plan = previewPlan(run, [{ name: "preview-pr-4", expired: false, id: 9 }], pr());
  assert.deepEqual(plan, { number: 4, artifactId: 9 });
});

test("a stale head or a closed pull request is skipped", () => {
  const artifacts = [{ name: "preview-pr-4", expired: false, id: 9 }];
  assert.equal(previewPlan(run, artifacts, pr({ head: { sha: "old", repo: { full_name: run.head_repository.full_name } } })), null);
  assert.equal(previewPlan(run, artifacts, pr({ state: "closed" })), null);
});

test("zero or two preview artifacts are refused", () => {
  assert.throws(() => previewPlan(run, [], pr()), /exactly one/);
  assert.throws(
    () =>
      previewPlan(
        run,
        [
          { name: "preview-pr-4", expired: false, id: 9 },
          { name: "preview-pr-5", expired: false, id: 10 },
        ],
        pr(),
      ),
    /exactly one/,
  );
});

test("a closed pull request removes a published preview and ignores a missing one", async () => {
  const closed = pr({ state: "closed" });
  assert.deepEqual(await previewRemovalPlan(closed, async () => [{ name: "index.html" }]), { number: 4 });
  const missing = Object.assign(new Error("missing"), { status: 404 });
  assert.equal(await previewRemovalPlan(closed, async () => { throw missing; }), null);
  assert.equal(await previewRemovalPlan(pr(), async () => [{ name: "index.html" }]), null);
});
