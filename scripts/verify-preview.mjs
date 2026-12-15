import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { previewNumber } from "./preview-plan.mjs";
import { assertSite } from "./verify-site.mjs";

function isMain() {
  const entry = process.argv[1];
  return Boolean(entry) && import.meta.url === pathToFileURL(entry).href;
}

if (isMain()) {
  const root = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "dist-preview");
  const prNumber = previewNumber(process.argv[3] ?? process.env.PR_NUMBER);
  const plan = assertSite(root, { mode: "preview", prNumber });
  console.log(`Preview ${prNumber} at ${root} is valid (${plan.base}).`);
}
