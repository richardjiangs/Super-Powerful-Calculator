import { gzipSync } from "node:zlib";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = path.join(root, "src");
const mathJsPath = path.join(root, "node_modules", "mathjs", "lib", "browser", "math.js");

const [shell, css, app, worker, mathJs] = await Promise.all([
  readFile(path.join(sourceDir, "calculator-shell.html"), "utf8"),
  readFile(path.join(sourceDir, "calculator.css"), "utf8"),
  readFile(path.join(sourceDir, "calculator-app.js"), "utf8"),
  readFile(path.join(sourceDir, "math-worker.js"), "utf8"),
  readFile(mathJsPath, "utf8")
]);

const workerSource = `${mathJs}\n${worker}`.replace(/<\/script/gi, "<\\/script");
const calculator = shell
  .replace("/*__CALCULATOR_CSS__*/", css)
  .replace("/*__MATHJS_WORKER__*/", workerSource)
  .replace("/*__CALCULATOR_APP__*/", app);

if (/\/\*__(CALCULATOR|MATHJS)/.test(calculator)) {
  throw new Error("A calculator build placeholder was not replaced.");
}

await writeFile(path.join(root, "Calculator.html"), calculator);

const payload = gzipSync(Buffer.from(calculator), { level: 9 }).toString("base64");
const command = `#!/bin/bash
set -euo pipefail

calc_app_dir="\${HOME}/Library/Application Support/Super Powerful Calculator"
calc_html="\${calc_app_dir}/Calculator.html"
mkdir -p "\${calc_app_dir}"

payload='${payload}'
printf '%s' "\${payload}" | base64 -D | gunzip > "\${calc_html}"
unset payload

open "\${calc_html}"
printf '\\nSuper Powerful Calculator opened in your default browser.\\n'
printf 'Its local data stays in that browser profile on this Mac.\\n\\n'
`;

await writeFile(path.join(root, "Calculator.command"), command, { mode: 0o755 });

const androidAssets = path.join(root, "android", "app", "src", "main", "assets");
await mkdir(androidAssets, { recursive: true });
await writeFile(path.join(androidAssets, "Calculator.html"), calculator);

const sitePublic = path.join(root, "site", "public");
await mkdir(sitePublic, { recursive: true });
await Promise.all([
  writeFile(path.join(sitePublic, "Calculator.html"), calculator),
  writeFile(path.join(sitePublic, "Calculator.command"), command, { mode: 0o755 })
]);

console.log(`Built Calculator.html (${(Buffer.byteLength(calculator) / 1024 / 1024).toFixed(2)} MiB)`);
console.log(`Built Calculator.command (${(Buffer.byteLength(command) / 1024 / 1024).toFixed(2)} MiB)`);
