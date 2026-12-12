# AGENTS.md — visit-card

Você é um agente de código trabalhando no projeto **visit-card** (cartão de visita digital com QR code).
Responda em pt-BR. Código, nomes, commits e comandos em inglês.

## Leia SEMPRE antes de agir
1. `.ai/RULES.md` — regras obrigatórias (curtas). Siga todas.
2. A tarefa atual em `.ai/tasks/doing/` (só existe UMA).

## Leia SÓ quando a tarefa pedir
- Contexto: `.ai/context/` (project, architecture, stack, conventions, data-model, api-contract)
- Receitas de código: skills em `.ai/skills/<nome>/SKILL.md`
- Dúvida técnica: `node .ai/scripts/rag.mjs "<palavras>"` (busca na base `.ai/rag/chunks`)
- Modelos de código: `.ai/templates/code/`

## Comandos principais
- `node .ai/scripts/task.mjs status` — mostra a tarefa atual e o progresso
- `node .ai/scripts/task.mjs done <ID>` — finaliza a tarefa (move para done)
- `node .ai/scripts/task.mjs block <ID> "motivo"` — bloqueia a tarefa
- `node .ai/scripts/verify.mjs` — roda typecheck + lint + testes
- `node .ai/scripts/dev-server.mjs start|stop|status|logs` — servidor Next em background
- `node .ai/scripts/api.mjs POST /api/rota campo=valor` — chama a API (cookie de login fica salvo)

## Regra de sessão
UMA tarefa por sessão. Ao terminar (done ou blocked), PARE e diga: "Tarefa finalizada. Inicie nova sessão com /task".

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
