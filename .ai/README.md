# .ai — harness para codar com modelo local fraco (pi + qwen3.8-flash-next-coder-iq1_m)

O modelo local é pequeno (quantização IQ1_M). Então o harness compensa com:
**tarefas minúsculas e explícitas**, **contexto mínimo por sessão**, **receitas prontas** (skills/templates),
**busca local** (RAG por palavras-chave) e **verificação automática** (verify.mjs).

## Como usar (dia a dia)

```powershell
# 1. Suba o servidor do modelo local (llama.cpp / strata em http://127.0.0.1:8080)
# 2. Na raiz do projeto:
pi --model strata-local/qwen3.8-flash-next-coder-iq1_m
# 3. Dentro do pi:
/task            # pega a próxima tarefa e ABRE SESSÃO NOVA com ela carregada
/task-status     # progresso
```
Quando o modelo terminar (done/blocked), a extensão deixa `/task` pronto no editor: aperte Enter → nova sessão.

Sem abrir o pi antes (um processo por tarefa):
```powershell
.\.ai\scripts\run-task.ps1                 # próxima tarefa, interativo
.\.ai\scripts\run-task.ps1 -Id T-204       # uma específica
.\.ai\scripts\run-task.ps1 -Auto -Max 5    # 5 tarefas seguidas sem interação (para se uma não terminar)
```

## Regra "1 tarefa = 1 sessão" (anti-estouro de tokens)
| Mecanismo | Onde |
|---|---|
| `/task` cria sessão nova (`ctx.newSession`) só com papel + regras + tarefa | `.pi/extensions/task-runner.ts` |
| `run-task.ps1/.sh` abre um processo `pi` novo por tarefa | `.ai/scripts/` |
| Context guard: em 70% do contexto o modelo salva progresso e faz `pause` | `task-runner.ts` (`CONTEXT_WARN_PERCENT`) |
| Regras R1 e R6 dizem para PARAR ao finalizar | `.ai/RULES.md` |
| `task.mjs` só permite UMA tarefa em `doing/` | `.ai/scripts/task.mjs` |

## Estrutura
```
AGENTS.md                 (raiz) carregado automaticamente pelo pi: aponta para cá
.pi/settings.json         registra .ai/skills e .ai/prompts no pi
.pi/extensions/task-runner.ts   /task, /task-status, context guard, proteção de arquivos
.ai/
  RULES.md                regras obrigatórias (curtas)
  context/                projeto, arquitetura, stack, convenções, modelo de dados, contrato da API
  agents/                 papéis: coder, debugger, reviewer, planner
  skills/<nome>/SKILL.md  receitas (Agent Skills) carregadas sob demanda pelo pi
  prompts/                comandos /finish /block /pause /next /rag /review
  rag/chunks/             base de conhecimento em pedaços pequenos (+ index.md)
  templates/              task.md + modelos de código (.txt)
  tasks/                  backlog/ doing/ done/ blocked/ + ROADMAP.md
  memory/                 decisions.md, lessons.md (erros já vistos), progress.md, progress-log.md
  sessions/               temporários de sessão (cookies, log do dev server) — ignorados no git
  scripts/                task.mjs, verify.mjs, rag.mjs, api.mjs, dev-server.mjs, move-tmp-app.mjs, run-task.*
```

## Scripts
| Comando | Para quê |
|---|---|
| `node .ai/scripts/task.mjs status\|list\|next\|start\|done\|block\|pause\|unblock` | ciclo de vida das tarefas |
| `node .ai/scripts/verify.mjs [--build]` | typecheck + lint + test (+ build), saída curta |
| `node .ai/scripts/rag.mjs "termos" [--list]` | busca na base local; `--index` regenera o índice |
| `node .ai/scripts/dev-server.mjs start\|stop\|logs` | Next em background sem travar a sessão |
| `node .ai/scripts/api.mjs POST /api/x campo=valor` | testa a API com cookie persistido |

## Quando o modelo travar
1. A tarefa vai para `blocked/` com o motivo no fim do arquivo.
2. Resolva com um modelo forte: `pi --model <forte> --append-system-prompt .ai/agents/debugger.md "@.ai/tasks/blocked/T-XXX.md"`
   ou quebre em tarefas menores com `.ai/agents/planner.md`.
3. `node .ai/scripts/task.mjs unblock T-XXX`.

## Manutenção do harness (humano / modelo forte)
- Nova tarefa: copie `.ai/templates/task.md`; mantenha 1–3 arquivos por tarefa e critérios verificáveis.
- Novo conhecimento: crie `.ai/rag/chunks/<tema>.md` com `title` e `keywords` e rode `node .ai/scripts/rag.mjs --index`.
- A extensão bloqueia o modelo de editar `.ai/RULES.md`, `.ai/context`, `.ai/agents`, `.ai/skills`, `.ai/scripts` e `.env*`.
  Para editar você mesmo, use o editor (ou rode o pi com `--no-extensions`).
