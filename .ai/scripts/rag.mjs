#!/usr/bin/env node
// RAG local leve (sem embeddings): busca por palavras-chave em chunks, skills, contexto e lições.
// Uso: node .ai/scripts/rag.mjs "params promise slug"       -> mostra o melhor resultado inteiro + outros 4 caminhos
//      node .ai/scripts/rag.mjs "termo" --list              -> só lista caminhos e pontuação
//      node .ai/scripts/rag.mjs --index                     -> regenera .ai/rag/index.md
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(AI, "..");
const SOURCES = [
  { dir: "rag/chunks", weight: 1.0 },
  { dir: "skills", weight: 0.9, nested: "SKILL.md" },
  { dir: "context", weight: 0.8 },
  { dir: "memory", weight: 0.7, only: ["lessons.md", "decisions.md"] },
];
const STOP = new Set("a o e de da do das dos em no na um uma para com como que por os as se é ao the to of in and or is for on with".split(" "));

const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const tokens = (s) => norm(s).split(/[^a-z0-9@._/-]+/).filter((t) => t.length > 1 && !STOP.has(t));

function files() {
  const out = [];
  for (const src of SOURCES) {
    const base = path.join(AI, src.dir);
    if (!fs.existsSync(base)) continue;
    for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
      let full = null;
      if (src.nested && entry.isDirectory()) full = path.join(base, entry.name, src.nested);
      else if (!src.nested && entry.isFile() && entry.name.endsWith(".md")) full = path.join(base, entry.name);
      if (!full || !fs.existsSync(full)) continue;
      if (src.only && !src.only.includes(path.basename(full))) continue;
      out.push({ full, weight: src.weight });
    }
  }
  return out;
}

function meta(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const get = (k) => (m ? (m[1].match(new RegExp(`^${k}:\\s*(.*)$`, "m")) || [])[1] || "" : "");
  const title = get("title") || get("name") || (text.match(/^#\s+(.+)$/m) || [])[1] || "";
  return { title, keywords: `${get("keywords")} ${get("description")}` };
}

function score(q, doc) {
  const kw = new Set(tokens(doc.keywords));
  const title = tokens(doc.title);
  const body = norm(doc.text);
  let s = 0;
  for (const t of q) {
    if (kw.has(t)) s += 5;
    else if ([...kw].some((k) => k.includes(t) || t.includes(k))) s += 2;
    if (title.includes(t)) s += 3;
    const hits = body.split(t).length - 1;
    s += Math.min(hits, 5) * 0.5;
  }
  return s * doc.weight;
}

const args = process.argv.slice(2);
const docs = files().map((f) => {
  const text = fs.readFileSync(f.full, "utf8");
  return { ...meta(text), text, weight: f.weight, rel: path.relative(ROOT, f.full).replace(/\\/g, "/") };
});

if (args.includes("--index")) {
  const lines = ["# Índice RAG (gerado por `node .ai/scripts/rag.mjs --index`)", "", "| Arquivo | Título | Palavras-chave |", "|---|---|---|"];
  for (const d of docs) lines.push(`| ${d.rel} | ${d.title} | ${d.keywords.trim().slice(0, 120)} |`);
  fs.writeFileSync(path.join(AI, "rag", "index.md"), lines.join("\n") + "\n");
  console.log(`index.md gerado com ${docs.length} documentos.`);
  process.exit(0);
}

const query = args.filter((a) => !a.startsWith("--")).join(" ");
if (!query) {
  console.log('Uso: node .ai/scripts/rag.mjs "palavras-chave" [--list]');
  process.exit(1);
}
const q = tokens(query);
const ranked = docs.map((d) => ({ d, s: score(q, d) })).filter((r) => r.s > 0).sort((a, b) => b.s - a.s).slice(0, 5);
if (!ranked.length) {
  console.log("Nada encontrado. Tente outras palavras (em inglês ou português) ou veja .ai/rag/index.md");
  process.exit(0);
}
if (args.includes("--list")) {
  for (const r of ranked) console.log(`${r.s.toFixed(1).padStart(5)}  ${r.d.rel}  — ${r.d.title}`);
  process.exit(0);
}
const best = ranked[0].d;
const lines = best.text.split(/\r?\n/);
console.log(`=== ${best.rel} (melhor resultado) ===`);
console.log(lines.slice(0, 80).join("\n"));
if (lines.length > 80) console.log(`... (${lines.length - 80} linhas a mais: leia o arquivo se precisar)`);
if (ranked.length > 1) {
  console.log("\n=== Outros resultados (leia só se o primeiro não resolver) ===");
  for (const r of ranked.slice(1)) console.log(`- ${r.d.rel} — ${r.d.title}`);
}
