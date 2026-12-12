#!/usr/bin/env node
// Move o app gerado pelo create-next-app de uma pasta temporária para a raiz, sem sobrescrever arquivos do harness.
// Uso: node .ai/scripts/move-tmp-app.mjs _tmp_app
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const tmpName = process.argv[2] || "_tmp_app";
const TMP = path.join(ROOT, tmpName);
if (!fs.existsSync(TMP)) {
  console.error(`ERRO: pasta ${tmpName} não existe. Rode o create-next-app antes.`);
  process.exit(1);
}

const PROTECTED = new Set([".ai", ".pi", ".git", "AGENTS.md"]);
const moved = [];
const skipped = [];

for (const name of fs.readdirSync(TMP)) {
  const src = path.join(TMP, name);
  const dest = path.join(ROOT, name);
  if (PROTECTED.has(name)) {
    skipped.push(name);
    continue;
  }
  if (name === ".gitignore" && fs.existsSync(dest)) {
    const current = fs.readFileSync(dest, "utf8");
    const extra = fs.readFileSync(src, "utf8").split(/\r?\n/).filter((l) => l.trim() && !current.includes(l.trim()));
    if (extra.length) fs.appendFileSync(dest, `\n# from create-next-app\n${extra.join("\n")}\n`);
    moved.push(".gitignore (mesclado)");
    continue;
  }
  if (fs.existsSync(dest)) {
    skipped.push(`${name} (já existe na raiz)`);
    continue;
  }
  fs.renameSync(src, dest);
  moved.push(name);
}

fs.rmSync(TMP, { recursive: true, force: true });
console.log(`Movidos: ${moved.join(", ")}`);
if (skipped.length) console.log(`Ignorados: ${skipped.join(", ")}`);
console.log("Agora rode: npm install");
