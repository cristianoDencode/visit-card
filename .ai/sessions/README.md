# Sessões

Regra: **1 tarefa = 1 sessão do pi**. Isso evita estourar o contexto do modelo local.

Como é garantido:
1. `/task` (extensão `.pi/extensions/task-runner.ts`) chama `ctx.newSession()` e injeta só: papel + regras + a tarefa.
2. `.ai/scripts/run-task.ps1` abre um processo `pi` novo por tarefa (`-Auto -Max N` para várias em sequência).
3. Context guard: ao passar de 70% do contexto, o modelo é mandado salvar progresso e `pause` a tarefa.
   A próxima sessão continua pelas "Notas de entrega".
4. A extensão sugere `/task` (já no editor) quando não há tarefa em andamento.

Esta pasta guarda arquivos temporários de sessão (ex.: `cookies.txt` de testes com curl). Ignorada no git.
As sessões do pi ficam em `~/.pi/agent/sessions/` (use `/resume` para revisitar).
