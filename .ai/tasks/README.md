# Tarefas

```
backlog/  -> a fazer (ordem por ID; só começa se as dependências estiverem em done/)
doing/    -> em andamento (no máximo UMA)
done/     -> concluídas
blocked/  -> impedidas (motivo no fim do arquivo, seção "Bloqueio")
```

## Regras
- Mova SEMPRE pelo script: `node .ai/scripts/task.mjs start|done|block|pause|unblock <ID>`.
- `done` recusa se houver critério `[ ]` aberto ou "Notas de entrega" vazia.
- Formato: `.ai/templates/task.md`. Campos do frontmatter: `id, title, epic, agent, depends, skill, estimate`.
- `agent:` escolhe o papel (`coder`, `debugger`, `reviewer`, `planner`) — arquivo em `.ai/agents/`.
- Tarefa grande demais? Bloqueie com "grande demais" e rode o planner (modelo forte) para quebrar.

## Desbloquear
1. Leia a seção "Bloqueio" da tarefa em `blocked/`.
2. Resolva (você ou um modelo forte). Ajuste a tarefa se preciso.
3. `node .ai/scripts/task.mjs unblock <ID>` → volta ao backlog.

Ordem e dependências: `ROADMAP.md`.
