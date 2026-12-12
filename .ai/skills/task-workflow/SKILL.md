---
name: task-workflow
description: Ciclo de vida das tarefas em .ai/tasks (ver status, finalizar, bloquear, pausar). Use ao iniciar e ao terminar qualquer tarefa.
---

# Workflow de tarefas

Pastas: `.ai/tasks/backlog` → `doing` → `done` | `blocked`. Só UMA tarefa em `doing`.

## Comandos (rode na raiz do projeto)
```bash
node .ai/scripts/task.mjs status            # tarefa atual + progresso
node .ai/scripts/task.mjs list              # todas as tarefas por estado
node .ai/scripts/task.mjs next              # mostra a próxima tarefa disponível (não move)
node .ai/scripts/task.mjs start <ID>        # move backlog -> doing (o /task já faz isso)
node .ai/scripts/task.mjs done <ID>         # doing -> done (confere critérios [x])
node .ai/scripts/task.mjs block <ID> "motivo"   # doing -> blocked
node .ai/scripts/task.mjs pause <ID>        # doing -> backlog (continua depois, mantém notas)
node .ai/scripts/task.mjs unblock <ID>      # blocked -> backlog
```

## Ao finalizar
1. Todos os "Critérios de aceite" com `[x]` (o `done` recusa se houver `[ ]`).
2. "Notas de entrega" preenchida.
3. `done` → diga "Tarefa finalizada. Inicie nova sessão com /task" e PARE.

## Nunca
- Mover arquivos de tarefa na mão. Use o script.
- Começar a próxima tarefa na mesma sessão.
