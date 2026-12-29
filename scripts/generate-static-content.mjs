import { readFile, writeFile } from "node:fs/promises";

const template = await readFile(new URL("../public/template.html", import.meta.url), "utf8");
const defaults = await readFile(new URL("../public/defaults.json", import.meta.url), "utf8");
const output = [
  "// Generated at build time by scripts/generate-static-content.mjs. Do not edit.",
  `export const templateHtml = ${JSON.stringify(template)};`,
  `export const defaultsJson = ${JSON.stringify(defaults)};`,
  "",
].join("\n");

await writeFile(new URL("../lib/generated-static-content.ts", import.meta.url), output, "utf8");
