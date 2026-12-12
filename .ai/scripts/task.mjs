#!/usr/bin/env node
// Gerencia o ciclo de vida das tarefas em .ai/tasks/{backlog,doing,done,blocked}
// Uso: node .ai/scripts/task.mjs <list|status|next|start|start-next|done|block|pause|unblock|progress> [ID] [motivo] [--json]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AI_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TASKS = path.join(AI_DIR, "tasks");
const STATES = ["backlog", "doing", "done", "blocked"];
const args = process.argv.slice(2).filter((a) => a !== "--json");
const asJson = process.argv.includes("--json");
const [cmd = "status", idArg, ...rest] = args;

function die(msg, code = 1) {
  if (asJson) console.log(JSON.stringify({ ok: false, error: msg }));
  else console.error(`ERRO: ${msg}`);
  process.exit(code);
}

function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const meta = {};
  if (!m) return meta;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([\w-]+):\s*(.*)$/);
    if (!kv) continue;
    let value = kv[2].trim();
    if (value.startsWith("[") && value.endsWith("]")) {
      value = value.slice(1, -1).split(",").map((s) => s.trim()).filter(Boolean);
    }
    meta[kv[1]] = value;
  }
  return meta;
}

function loadAll() {
  const all = [];
  for (const state of STATES) {
    const dir = path.join(TASKS, state);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    for (const file of fs.readdirSync(dir).filter((f) => /^T-\d+.*\.md$/.test(f)).sort()) {
      const full = path.join(dir, file);
      const text = fs.readFileSync(full, "utf8");
      const meta = parseFrontmatter(text);
      const id = meta.id || file.match(/^(T-\d+)/)[1];
      all.push({
        id, state, file, path: full,
        rel: path.relative(path.resolve(AI_DIR, ".."), full).replace(/\\/g, "/"),
        title: meta.title || file, epic: meta.epic || "", agent: meta.agent || "coder",
        depends: Array.isArray(meta.depends) ? meta.depends : meta.depends ? [meta.depends] : [],
        text,
      });
    }
  }
  return all.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
}

function find(all, id) {
  if (!id) die("informe o ID da tarefa (ex: T-001)");
  const norm = id.toUpperCase();
  const t = all.find((x) => x.id.toUpperCase() === norm);
  if (!t) die(`tarefa ${id} não encontrada`);
  return t;
}

function move(task, toState) {
  const dest = path.join(TASKS, toState, task.file);
  fs.renameSync(task.path, dest);
  task.path = dest;
  task.state = toState;
}

function nextAvailable(all) {
  const done = new Set(all.filter((t) => t.state === "done").map((t) => t.id));
  return all.find((t) => t.state === "backlog" && t.depends.every((d) => done.has(d)));
}

function section(text, title) {
  const re = new RegExp(`##\\s+${title}[^\\n]*\\n([\\s\\S]*?)(?=\\n##\\s|$)`, "i");
  const m = text.match(re);
  return m ? m[1] : "";
}

function today() {
  return new Date().toISOString().slice(0, 16).replace("T", " ");
}

function appendLog(line) {
  const log = path.join(AI_DIR, "memory", "progress-log.md");
  if (!fs.existsSync(log)) fs.writeFileSync(log, "# Log de progresso\n\n");
  fs.appendFileSync(log, `- ${today()} ${line}\n`);
}

function writeProgress(all) {
  const by = Object.fromEntries(STATES.map((s) => [s, all.filter((t) => t.state === s)]));
  const total = all.length || 1;
  const pct = Math.round((by.done.length / total) * 100);
  const lines = [
    "# Progresso (gerado por task.mjs — não edite)",
    "",
    `Concluído: ${by.done.length}/${all.length} (${pct}%) | doing: ${by.doing.length} | blocked: ${by.blocked.length} | backlog: ${by.backlog.length}`,
    "",
  ];
  for (const s of ["doing", "blocked", "backlog", "done"]) {
    lines.push(`## ${s}`);
    for (const t of by[s]) lines.push(`- ${t.id} ${t.title}${t.depends.length ? `  (depende: ${t.depends.join(", ")})` : ""}`);
    lines.push("");
  }
  fs.writeFileSync(path.join(AI_DIR, "memory", "progress.md"), lines.join("\n"));
}

function out(obj, human) {
  if (asJson) console.log(JSON.stringify({ ok: true, ...obj }));
  else console.log(human);
}

const all = loadAll();
const doing = all.filter((t) => t.state === "doing");

switch (cmd) {
  case "list": {
    for (const s of STATES) {
      const items = all.filter((t) => t.state === s);
      console.log(`\n[${s}] (${items.length})`);
      for (const t of items) console.log(`  ${t.id}  ${t.title}${t.depends.length ? `  <- ${t.depends.join(",")}` : ""}`);
    }
    break;
  }
  case "status": {
    const n = nextAvailable(all);
    const done = all.filter((t) => t.state === "done").length;
    const cur = doing[0];
    out(
      { doing: cur ? { id: cur.id, title: cur.title, path: cur.rel, agent: cur.agent } : null, next: n ? n.id : null, done, total: all.length },
      [
        `Progresso: ${done}/${all.length} concluídas`,
        cur ? `EM ANDAMENTO: ${cur.id} — ${cur.title}\n  arquivo: ${cur.rel}` : "Nenhuma tarefa em andamento.",
        n ? `Próxima disponível: ${n.id} — ${n.title}` : "Nenhuma tarefa disponível no backlog (verifique dependências/blocked).",
      ].join("\n"),
    );
    break;
  }
  case "next": {
    const n = nextAvailable(all);
    if (!n) die("nenhuma tarefa disponível (backlog vazio ou dependências pendentes)", 2);
    out({ id: n.id, title: n.title, path: n.rel, agent: n.agent }, `${n.id} — ${n.title}\n${n.rel}`);
    break;
  }
  case "start":
  case "start-next": {
    let t;
    if (cmd === "start-next") {
      if (doing.length) {
        t = doing[0]; // retoma a que estava em andamento
      } else {
        t = nextAvailable(all);
        if (!t) die("nenhuma tarefa disponível (backlog vazio ou dependências pendentes)", 2);
      }
    } else {
      t = find(all, idArg);
    }
    if (t.state !== "doing") {
      if (doing.length && doing[0].id !== t.id) die(`já existe tarefa em andamento: ${doing[0].id}. Finalize, bloqueie ou pause antes.`);
      if (t.state !== "backlog") die(`${t.id} está em ${t.state}, não em backlog`);
      const done = new Set(all.filter((x) => x.state === "done").map((x) => x.id));
      const missing = t.depends.filter((d) => !done.has(d));
      if (missing.length) die(`${t.id} depende de tarefas não concluídas: ${missing.join(", ")}`);
      move(t, "doing");
      appendLog(`START ${t.id} ${t.title}`);
    }
    writeProgress(all);
    const relNow = path.relative(path.resolve(AI_DIR, ".."), t.path).replace(/\\/g, "/");
    out({ id: t.id, title: t.title, path: relNow, agent: t.agent }, `Iniciada: ${t.id} — ${t.title}\n${relNow}`);
    break;
  }
  case "done": {
    const t = find(all, idArg);
    if (t.state !== "doing") die(`${t.id} não está em doing (está em ${t.state})`);
    const criteria = section(t.text, "Crit[eé]rios de aceite");
    const open = criteria.split(/\r?\n/).filter((l) => /^\s*-\s*\[\s\]/.test(l));
    if (open.length) die(`critérios ainda abertos em ${t.id}:\n${open.join("\n")}\nMarque [x] só depois de verificar.`);
    const notes = section(t.text, "Notas de entrega").replace(/<!--[\s\S]*?-->/g, "").trim();
    if (!notes) die(`preencha a seção "Notas de entrega" de ${t.id} antes de finalizar.`);
    move(t, "done");
    appendLog(`DONE ${t.id} ${t.title}`);
    writeProgress(all);
    const n = nextAvailable(all);
    out({ id: t.id, next: n ? n.id : null }, `Concluída: ${t.id}. ${n ? `Próxima: ${n.id}.` : ""}\nTarefa finalizada. PARE agora. O humano inicia nova sessão com /task.`);
    break;
  }
  case "block": {
    const t = find(all, idArg);
    const reason = rest.join(" ").trim();
    if (!reason) die('informe o motivo: task.mjs block T-001 "motivo"');
    if (t.state !== "doing" && t.state !== "backlog") die(`${t.id} está em ${t.state}`);
    fs.appendFileSync(t.path, `\n## Bloqueio (${today()})\n- ${reason}\n`);
    move(t, "blocked");
    appendLog(`BLOCK ${t.id} ${reason}`);
    writeProgress(all);
    out({ id: t.id }, `Bloqueada: ${t.id}. PARE agora e avise o humano.`);
    break;
  }
  case "pause": {
    const t = find(all, idArg);
    if (t.state !== "doing") die(`${t.id} não está em doing`);
    move(t, "backlog");
    appendLog(`PAUSE ${t.id}`);
    writeProgress(all);
    out({ id: t.id }, `Pausada: ${t.id} (voltou ao backlog com as notas). PARE agora; /task continua em nova sessão.`);
    break;
  }
  case "unblock": {
    const t = find(all, idArg);
    if (t.state !== "blocked") die(`${t.id} não está em blocked`);
    move(t, "backlog");
    appendLog(`UNBLOCK ${t.id}`);
    writeProgress(all);
    out({ id: t.id }, `Desbloqueada: ${t.id} (voltou ao backlog).`);
    break;
  }
  case "progress": {
    writeProgress(all);
    out({}, "progress.md atualizado.");
    break;
  }
  default:
    die(`comando desconhecido: ${cmd}. Use list|status|next|start|start-next|done|block|pause|unblock|progress`);
}
