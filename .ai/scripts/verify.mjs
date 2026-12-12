#!/usr/bin/env node
// Verificação única: typecheck + lint + test (+ build com --build). Saída curta para economizar contexto.
// Uso: node .ai/scripts/verify.mjs [--build] [--only=typecheck,test]
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const pkgPath = path.join(ROOT, "package.json");
if (!fs.existsSync(pkgPath)) {
  console.log("VERIFY: SKIP — package.json ainda não existe (normal antes da T-001).");
  process.exit(0);
}
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
const scripts = pkg.scripts || {};
const only = (process.argv.find((a) => a.startsWith("--only=")) || "").replace("--only=", "").split(",").filter(Boolean);
let steps = ["typecheck", "lint", "test"];
if (process.argv.includes("--build")) steps.push("build");
if (only.length) steps = steps.filter((s) => only.includes(s));

const results = [];
for (const step of steps) {
  if (!scripts[step]) {
    results.push({ step, status: "skip" });
    continue;
  }
  const r = spawnSync("npm", ["run", "-s", step], { cwd: ROOT, encoding: "utf8", shell: true, env: { ...process.env, CI: "1", FORCE_COLOR: "0" } });
  const output = `${r.stdout || ""}${r.stderr || ""}`.trim();
  if (r.status === 0) {
    results.push({ step, status: "pass" });
  } else {
    results.push({ step, status: "fail" });
    const lines = output.split(/\r?\n/).filter((l) => l.trim());
    console.log(`\n--- ${step} FALHOU (primeiras 40 linhas relevantes) ---`);
    console.log(lines.slice(0, 40).join("\n"));
    if (lines.length > 40) console.log(`... (+${lines.length - 40} linhas). Corrija o PRIMEIRO erro e rode de novo.`);
    break; // para no primeiro passo que falha: um erro por vez
  }
}

const summary = results.map((r) => `${r.step}:${r.status}`).join(" | ");
const failed = results.some((r) => r.status === "fail");
console.log(`\nVERIFY: ${failed ? "FAIL" : "PASS"} — ${summary}`);
process.exit(failed ? 1 : 0);
