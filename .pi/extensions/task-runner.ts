/**
 * task-runner — harness do projeto visit-card para o pi.
 *
 * Comandos:
 *   /task [ID]      Pega a próxima tarefa do backlog (ou a ID dada), move para doing
 *                   e abre uma SESSÃO NOVA com a tarefa já carregada (regra: 1 tarefa = 1 sessão).
 *   /task-status    Mostra a tarefa atual e o progresso.
 *
 * Proteções automáticas:
 *   - Context guard: ao passar de CONTEXT_WARN_PERCENT do contexto, manda o modelo salvar
 *     o progresso nas "Notas de entrega", pausar a tarefa e parar.
 *   - Bloqueia write/edit em arquivos do harness (.ai/RULES.md, .ai/context, .ai/agents, .ai/skills, .ai/scripts) e .env
 *   - Bloqueia `git push` e `rm -rf` via bash.
 *   - Ao final de uma execução sem tarefa em doing, sugere /task (já deixa no editor).
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const CONTEXT_WARN_PERCENT = 70;
const PROTECTED = [".ai/RULES.md", ".ai/context/", ".ai/agents/", ".ai/skills/", ".ai/scripts/", ".env"];

type TaskJson = {
  ok: boolean;
  error?: string;
  id?: string;
  title?: string;
  path?: string;
  agent?: string;
  doing?: { id: string; title: string; path: string; agent: string } | null;
  next?: string | null;
  done?: number;
  total?: number;
};

function runTaskScript(cwd: string, args: string[]): TaskJson {
  let out = "";
  try {
    out = execFileSync("node", [join(cwd, ".ai", "scripts", "task.mjs"), ...args, "--json"], {
      cwd,
      encoding: "utf8",
    });
  } catch (error) {
    const e = error as { stdout?: string; message?: string };
    out = e.stdout || JSON.stringify({ ok: false, error: e.message ?? "falha ao rodar task.mjs" });
  }
  const last = out.trim().split(/\r?\n/).pop() || "{}";
  try {
    return JSON.parse(last) as TaskJson;
  } catch {
    return { ok: false, error: out.trim() };
  }
}

function readIfExists(file: string): string {
  return existsSync(file) ? readFileSync(file, "utf8") : "";
}

function buildKickoff(cwd: string, task: TaskJson): string {
  const role = readIfExists(join(cwd, ".ai", "agents", `${task.agent || "coder"}.md`));
  const rules = readIfExists(join(cwd, ".ai", "RULES.md"));
  const body = readIfExists(join(cwd, task.path || ""));
  return [
    `# Sessão da tarefa ${task.id}`,
    "",
    "Você está numa SESSÃO NOVA dedicada a UMA tarefa. Não leia outras tarefas.",
    "",
    role,
    "",
    rules,
    "",
    `# Tarefa (arquivo: ${task.path})`,
    "",
    body,
    "",
    "---",
    `Comece agora pelo passo 4 do algoritmo do seu papel (as regras e a tarefa já estão acima, não precisa relê-las).`,
    `Ao terminar: marque os critérios [x], preencha "Notas de entrega", rode \`node .ai/scripts/task.mjs done ${task.id}\` e PARE.`,
  ].join("\n");
}

function normalizePath(p: string): string {
  return p.replace(/\\/g, "/").replace(/^\.\//, "");
}

export default function (pi: ExtensionAPI) {
  let contextWarned = false;
  let idleHintShown = false;

  pi.on("session_start", async () => {
    contextWarned = false;
    idleHintShown = false;
  });

  pi.registerCommand("task", {
    description: "Inicia a próxima tarefa (ou a ID informada) numa sessão nova",
    handler: async (args, ctx) => {
      await ctx.waitForIdle();
      const id = args.trim();
      const task = id ? runTaskScript(ctx.cwd, ["start", id]) : runTaskScript(ctx.cwd, ["start-next"]);
      if (!task.ok) {
        ctx.ui.notify(`task: ${task.error}`, "error");
        return;
      }
      const kickoff = buildKickoff(ctx.cwd, task);
      const result = await ctx.newSession({
        withSession: async (newCtx) => {
          newCtx.ui.notify(`Nova sessão para ${task.id} — ${task.title}`, "info");
          await newCtx.sendUserMessage(kickoff);
        },
      });
      if (result.cancelled) ctx.ui.notify("Nova sessão cancelada", "warning");
    },
  });

  pi.registerCommand("task-status", {
    description: "Mostra a tarefa atual e o progresso",
    handler: async (_args, ctx) => {
      const s = runTaskScript(ctx.cwd, ["status"]);
      if (!s.ok) {
        ctx.ui.notify(`task: ${s.error}`, "error");
        return;
      }
      const cur = s.doing ? `Em andamento: ${s.doing.id} — ${s.doing.title}` : "Nenhuma tarefa em andamento";
      ctx.ui.notify(`${cur} | ${s.done}/${s.total} concluídas | próxima: ${s.next ?? "—"}`, "info");
    },
  });

  // Context guard: evita estourar o contexto do modelo local.
  pi.on("turn_end", async (_event, ctx) => {
    if (contextWarned) return;
    const usage = ctx.getContextUsage();
    if (usage?.percent == null || usage.percent < CONTEXT_WARN_PERCENT) return;
    contextWarned = true;
    const s = runTaskScript(ctx.cwd, ["status"]);
    const id = s.doing?.id ?? "<ID>";
    ctx.ui.notify(`Contexto em ${Math.round(usage.percent)}% — pedindo para pausar a tarefa`, "warning");
    pi.sendUserMessage(
      [
        `CONTEXTO QUASE CHEIO (${Math.round(usage.percent)}%). Pare a implementação agora:`,
        `1. Escreva em "Notas de entrega" da tarefa ${id}: o que já foi feito, o que falta, próximo passo exato.`,
        `2. Rode: node .ai/scripts/task.mjs pause ${id}`,
        `3. PARE. O humano vai continuar em nova sessão com /task.`,
      ].join("\n"),
      { deliverAs: "steer" },
    );
  });

  // Sugere /task quando não há tarefa em andamento ao final de uma execução.
  pi.on("agent_settled", async (_event, ctx) => {
    if (idleHintShown) return;
    const s = runTaskScript(ctx.cwd, ["status"]);
    if (!s.ok || s.doing) return;
    idleHintShown = true;
    ctx.ui.notify(
      s.next ? `Sem tarefa em andamento. Próxima: ${s.next}. Pressione Enter para /task (nova sessão).` : "Sem tarefas disponíveis.",
      "info",
    );
    if (s.next) ctx.ui.setEditorText("/task");
  });

  // Proteções de arquivos e comandos perigosos.
  pi.on("tool_call", async (event, ctx) => {
    if (event.toolName === "write" || event.toolName === "edit") {
      const input = event.input as { path?: string };
      const p = normalizePath(String(input.path ?? ""));
      const hit = PROTECTED.find((prot) => p.endsWith(prot) || p.includes(`${prot}`));
      if (hit && !p.endsWith(".env.example")) {
        if (ctx.hasUI) ctx.ui.notify(`Bloqueado: ${p} é protegido`, "warning");
        return { block: true, reason: `"${p}" é protegido pelo harness (RULES R7). Não altere.` };
      }
    }
    if (event.toolName === "bash" || event.toolName === "powershell") {
      const input = event.input as { command?: string };
      const cmd = String(input.command ?? "");
      if (/git\s+push/.test(cmd)) return { block: true, reason: "git push é proibido (RULES R7)." };
      if (/rm\s+-rf\s+(\/|~|\.|\*)(\s|$)/.test(cmd)) return { block: true, reason: "rm -rf amplo é proibido." };
      if (/(mv|move|Move-Item)\s+.*\.ai[\\/]tasks/.test(cmd)) {
        return { block: true, reason: "Não mova tarefas na mão. Use node .ai/scripts/task.mjs done|block|pause <ID>." };
      }
    }
    return undefined;
  });
}
