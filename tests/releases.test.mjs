import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { releaseLinks } from "../scripts/releases.mjs";

const fixture = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), "fixtures/release.json"), "utf8"),
);

test("release links point at the published Hermes Bot assets", () => {
  const links = releaseLinks(fixture);
  assert.equal(links.version, "v0.7.0");
  assert.match(links.linuxDeb.url, /hermes-bot-0\.7\.0-linux-amd64\.deb$/);
  assert.match(links.linuxAppImage.url, /\.AppImage$/);
  assert.match(links.linuxRpm.url, /\.rpm$/);
  assert.match(links.windowsExe.url, /-windows-x64-setup\.exe$/);
  assert.match(links.windowsMsi.url, /\.msi$/);
  assert.match(links.macosDmg.url, /-macos-arm64\.dmg$/);
  assert.match(links.androidApk.url, /-android-arm64\.apk$/);
});

test("a download URL outside the Hermes Bot release is refused", () => {
  const tampered = structuredClone(fixture);
  tampered.assets[0].browser_download_url = "https://example.com/hermes-bot.apk";
  assert.throws(() => releaseLinks(tampered), /Refusing download URL/);
});
