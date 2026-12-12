---
description: Fecha a tarefa atual (verifica, marca critérios, notas, done)
---
Finalize a tarefa em `.ai/tasks/doing/`:
1. Rode `node .ai/scripts/verify.mjs`. Se falhar, NÃO finalize: conserte ou bloqueie (RULES R5).
2. Confira cada "Critério de aceite" e marque `[x]` só os verificados.
3. Preencha "Notas de entrega" (o que fez, arquivos, comandos; máx 10 linhas).
4. Rode `node .ai/scripts/task.mjs done <ID>`.
5. PARE e diga "Tarefa finalizada. Inicie nova sessão com /task".
