/** Check a built tree before it is published. Reads files only; does not execute them. */

import { existsSync, lstatSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { previewNumber } from "./preview-plan.mjs";
import { siteBase } from "./render-page.mjs";

const ORIGIN = "https://id42studio.github.io";
const MAX_BYTES = 20 * 1024 * 1024;
const BANNED = [/\.ts\.net/i];

export function assertSite(root, { mode, prNumber } = {}) {
  const resolvedMode = mode ?? (process.env.SITE_MODE === "preview" ? "preview" : "production");
  const number = resolvedMode === "preview" ? previewNumber(prNumber ?? process.env.PR_NUMBER) : null;
  const base = siteBase(resolvedMode, number);
  const originBase = `${ORIGIN}${base}`;
  const issues = [];

  if (!existsSync(root) || !statSync(root).isDirectory()) {
    throw new Error(`Site directory missing: ${root}`);
  }

  const files = [];
  walk(root, root, files, issues);
  const total = files.reduce((sum, file) => sum + statSync(file).size, 0);
  if (total > MAX_BYTES) issues.push(`site is ${(total / 1024 / 1024).toFixed(1)} MB`);

  for (const name of ["index.html", "en/index.html", "404.html", "robots.txt", ".nojekyll", "assets/site.css"]) {
    if (!existsSync(join(root, name))) issues.push(`missing ${name}`);
  }
  for (const name of [
    "assets/hero.png",
    "assets/chat-thread.png",
    "assets/working-focus.gif",
    "assets/working-focus.png",
    "assets/mobile-light.png",
    "assets/mobile-drawer.png",
    "assets/icon.png",
    "assets/fonts/inter-400.woff2",
  ]) {
    if (!existsSync(join(root, name))) issues.push(`missing ${name}`);
  }

  const robots = existsSync(join(root, "robots.txt")) ? readFileSync(join(root, "robots.txt"), "utf8") : "";
  if (resolvedMode === "preview" && !/Disallow:\s*\//.test(robots)) issues.push("preview robots.txt must disallow");
  if (resolvedMode === "production" && /Disallow:\s*\//.test(robots)) issues.push("production robots.txt must allow");

  for (const file of files) {
    const rel = relative(root, file).split(sep).join("/");
    const text = readFileSync(file);
    const asLatin1 = text.toString("latin1");
    for (const pattern of BANNED) {
      if (pattern.test(asLatin1)) issues.push(`${rel} contains ${pattern}`);
    }
    if (rel.endsWith(".html") || rel.endsWith(".css") || rel.endsWith(".txt")) {
      issues.push(...documentIssues(text.toString("utf8"), rel, { mode: resolvedMode, originBase, root }));
    }
  }

  if (issues.length > 0) throw new Error(`Site is not publishable:\n- ${issues.join("\n- ")}`);
  return { mode: resolvedMode, base };
}

function documentIssues(text, rel, { mode, originBase, root }) {
  const issues = [];
  if (/<script\b/i.test(text) || /\son[a-z]+\s*=/i.test(text) || /javascript:/i.test(text)) {
    issues.push(`${rel} must stay static`);
  }
  if (rel.endsWith(".css")) {
    for (const url of cssUrls(text)) {
      if (!url.startsWith("fonts/") || url.includes("..")) issues.push(`${rel} font URL ${url}`);
      else if (!existsSync(join(root, "assets", url))) issues.push(`${rel} missing ${url}`);
    }
    return issues;
  }
  if (!rel.endsWith(".html")) return issues;

  const robots = meta(text, "name", "robots") ?? "";
  if (mode === "preview" && !/noindex/i.test(robots)) issues.push(`${rel} missing noindex`);
  if (mode === "preview" && !/nofollow/i.test(robots)) issues.push(`${rel} missing nofollow`);
  if (mode === "production" && rel !== "404.html" && /noindex/i.test(robots)) issues.push(`${rel} is noindex`);
  if (!text.includes('media="(prefers-reduced-motion: reduce)"') && rel !== "404.html") {
    issues.push(`${rel} missing reduced-motion still`);
  }
  if (rel !== "404.html") {
    if (!text.includes("assets/working-focus.gif") && !text.includes("../assets/working-focus.gif")) {
      issues.push(`${rel} missing working animation`);
    }
    if (!text.includes("Fale com os seus bots.") && !text.includes("Talk with your bots.")) {
      issues.push(`${rel} missing tagline`);
    }
  }
  for (const lang of ["pt-BR", "en", "x-default"]) {
    if (!text.includes(`hreflang="${lang}"`)) issues.push(`${rel} missing hreflang ${lang}`);
  }

  const canonical = links(text, "canonical")[0];
  if (!canonical?.startsWith(originBase)) issues.push(`${rel} canonical ${canonical ?? "missing"}`);
  if (mode === "preview" && canonical && !canonical.includes(originBase.slice(ORIGIN.length))) {
    issues.push(`${rel} canonical leaves the preview`);
  }

  for (const url of absoluteUrls(text)) {
    if (url.startsWith("https://github.com/ID42Studio/hermes-bot")) continue;
    if (url === "https://github.com/NousResearch/hermes-agent") continue;
    if (url.startsWith(originBase)) continue;
    issues.push(`${rel} unexpected URL ${url}`);
  }
  if (mode === "preview") {
    for (const url of absoluteUrls(text)) {
      if (url.startsWith(ORIGIN) && !url.startsWith(originBase)) issues.push(`${rel} production URL ${url}`);
    }
  }
  if (mode === "production" && text.includes("/pr-preview/")) issues.push(`${rel} contains a preview path`);

  const nested = rel.startsWith("en/");
  for (const ref of localRefs(text)) {
    if (ref.startsWith("/")) issues.push(`${rel} root-absolute ${ref}`);
    if (ref.includes("..")) {
      if (!nested || !ref.startsWith("../") || ref.slice(3).includes("..")) issues.push(`${rel} escapes ${ref}`);
    }
    const file = resolveRef(root, rel, ref);
    if (file && !existsSync(file)) issues.push(`${rel} missing ${ref}`);
  }
  return issues;
}

function walk(dir, root, files, issues) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const rel = relative(root, full);
    const parts = rel.split(sep);
    if (rel.startsWith("..") || parts.includes(".git") || parts.includes("..")) {
      issues.push(`unsafe path ${rel}`);
      continue;
    }
    const stat = lstatSync(full);
    if (stat.isSymbolicLink()) {
      issues.push(`symlink ${rel}`);
      continue;
    }
    if (stat.isDirectory()) walk(full, root, files, issues);
    else files.push(full);
  }
}

function resolveRef(root, from, ref) {
  const clean = ref.split("#")[0].split("?")[0];
  if (!clean || clean === "./" || clean.endsWith("/")) {
    const directory = clean.endsWith("/") ? clean : "";
    const base = dirname(from);
    return join(root, base, directory, "index.html");
  }
  if (!clean.includes(".")) return null;
  return join(root, dirname(from), clean);
}

function localRefs(html) {
  const found = new Set();
  for (const tag of html.matchAll(/<(?:a|link|img|source)\b[^>]*>/gi)) {
    for (const name of ["href", "src", "srcset"]) {
      const value = attr(tag[0], name);
      if (!value || value.startsWith("#") || value.startsWith("http:") || value.startsWith("https:")) continue;
      found.add(value.split("#")[0]);
    }
  }
  return [...found];
}

function cssUrls(css) {
  return [...css.matchAll(/url\((['"]?)([^"')]+)\1\)/g)].map((match) => match[2]);
}

function absoluteUrls(html) {
  return [...html.matchAll(/https:\/\/[^"'\\\s<>)]+/g)].map((match) => match[0]);
}

function links(html, rel) {
  return [...html.matchAll(/<link\b[^>]*>/gi)]
    .filter((match) => attr(match[0], "rel") === rel)
    .map((match) => attr(match[0], "href"))
    .filter(Boolean);
}

function meta(html, attribute, value) {
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    if (attr(match[0], attribute) === value) return attr(match[0], "content");
  }
  return null;
}

function attr(tag, name) {
  const match = new RegExp(`\\s${name}\\s*=\\s*"([^"]*)"`, "i").exec(tag);
  return match?.[1] ?? null;
}

function isMain() {
  const entry = process.argv[1];
  return Boolean(entry) && import.meta.url === pathToFileURL(entry).href;
}

if (isMain()) {
  const root = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
  const plan = assertSite(root);
  console.log(`Site at ${root} is valid (${plan.base}).`);
}
