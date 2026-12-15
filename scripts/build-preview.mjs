import { buildSite } from "./build.mjs";
import { previewNumber } from "./preview-plan.mjs";

const prNumber = previewNumber(process.env.PR_NUMBER);
await buildSite({
  mode: "preview",
  prNumber,
  outDir: process.env.OUT_DIR ?? "dist-preview",
});
