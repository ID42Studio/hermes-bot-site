import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildSite } from "../scripts/build.mjs";
import { assertSite } from "../scripts/verify-site.mjs";
import { locales } from "../site/content.mjs";

const fixturePath = join(dirname(fileURLToPath(import.meta.url)), "fixtures/release.json");
const release = JSON.parse(await readFile(fixturePath, "utf8"));

test("locales share the same copy keys", () => {
  const [first, second] = locales;
  assert.deepEqual(Object.keys(first).sort(), Object.keys(second).sort());
  assert.equal(first.features.length, second.features.length);
});

test("production and preview builds stay relative, bilingual, and static", async () => {
  const parent = await mkdtemp(join(tmpdir(), "hermes-bot-site-"));
  try {
    const production = await buildSite({ mode: "production", outDir: join(parent, "dist"), release });
    assertSite(production.outDir, { mode: "production" });
    const home = await readFile(join(production.outDir, "index.html"), "utf8");
    const english = await readFile(join(production.outDir, "en/index.html"), "utf8");
    assert.match(home, /lang="pt-BR"/);
    assert.match(home, /Fale com os seus bots\./);
    assert.match(home, /No desktop e no Android, numa tela quieta\./);
    assert.match(home, /src="assets\/hero\.png"/);
    assert.match(home, /src="assets\/chat-thread\.png"/);
    assert.match(home, /id="close-title"/);
    assert.match(home, /href="en\/"/);
    assert.match(english, /lang="en"/);
    assert.match(english, /Talk with your bots\./);
    assert.match(english, /On desktop and Android, on one quiet screen\./);
    assert.match(english, /src="\.\.\/assets\/hero\.png"/);
    assert.match(english, /href="\.\.\/"/);
    assert.match(home, /prefers-reduced-motion: reduce/);
    assert.match(home, /hermes-bot-0\.7\.0-linux-amd64\.deb/);
    assert.match(home, /hermes-bot-0\.7\.0-windows-x64-setup\.exe/);
    assert.match(home, /hermes-bot-0\.7\.0-macos-arm64\.dmg/);
    assert.match(home, /hermes-bot-0\.7\.0-android-arm64\.apk/);
    assert.doesNotMatch(home, /src="\//);
    assert.doesNotMatch(english, /<script/i);

    const preview = await buildSite({ mode: "preview", prNumber: 12, outDir: join(parent, "preview"), release });
    assertSite(preview.outDir, { mode: "preview", prNumber: 12 });
    const previewHome = await readFile(join(preview.outDir, "index.html"), "utf8");
    assert.match(previewHome, /noindex, nofollow/);
    assert.match(
      previewHome,
      /https:\/\/id42studio\.github\.io\/hermes-bot-site\/pr-preview\/pr-12\//,
    );
    assert.match(previewHome, /src="assets\/working-focus\.gif"/);
    assert.doesNotMatch(previewHome, /https:\/\/id42studio\.github\.io\/hermes-bot-site\/en\//);
  } finally {
    await rm(parent, { recursive: true, force: true });
  }
});
