import { readFileSync, writeFileSync } from "node:fs";
import { cp, mkdir, rm } from "node:fs/promises";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { locales } from "../site/content.mjs";
import { fetchLatestRelease, releaseLinks } from "./releases.mjs";
import { previewNumber } from "./preview-plan.mjs";
import { renderNotFound, renderPage } from "./render-page.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export async function buildSite(options = {}) {
  const mode = options.mode ?? process.env.SITE_MODE ?? "production";
  const prNumber = mode === "preview" ? previewNumber(options.prNumber ?? process.env.PR_NUMBER) : null;
  const outDir = options.outDir ?? process.env.OUT_DIR ?? (mode === "preview" ? "dist-preview" : "dist");
  const destination = isAbsolute(outDir) ? outDir : join(root, outDir);

  const release = options.release ?? (process.env.RELEASE_JSON
    ? JSON.parse(readFileSync(process.env.RELEASE_JSON, "utf8"))
    : await fetchLatestRelease());
  const links = releaseLinks(release);

  await rm(destination, { recursive: true, force: true });
  await mkdir(join(destination, "assets"), { recursive: true });
  await cp(join(root, "site/assets"), join(destination, "assets"), { recursive: true });
  await cp(join(root, "site/styles.css"), join(destination, "assets/site.css"));

  const context = { mode, prNumber };
  for (const locale of locales) {
    const directory = locale.dir ? join(destination, locale.dir) : destination;
    await mkdir(directory, { recursive: true });
    writeFileSync(join(directory, "index.html"), renderPage(locale, links, context));
  }
  const portuguese = locales.find((locale) => locale.id === "pt-BR");
  writeFileSync(join(destination, "404.html"), renderNotFound(portuguese, context));
  writeFileSync(join(destination, ".nojekyll"), "");
  writeFileSync(
    join(destination, "robots.txt"),
    mode === "preview" ? "User-agent: *\nDisallow: /\n" : "User-agent: *\nAllow: /\n",
  );

  console.log(`Built ${mode} site at ${outDir}${prNumber ? ` for PR ${prNumber}` : ""} (${links.version}).`);
  return { outDir: destination, links, mode, prNumber };
}

function isMain() {
  const entry = process.argv[1];
  return Boolean(entry) && import.meta.url === pathToFileURL(entry).href;
}

if (isMain()) {
  await buildSite();
}
