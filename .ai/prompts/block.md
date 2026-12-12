---
description: Bloqueia a tarefa atual com um motivo
argument-hint: "<motivo>"
---
Bloqueie a tarefa em `.ai/tasks/doing/`:
1. Escreva em "Notas de entrega": o que tentou e o erro exato (máx 10 linhas).
2. Rode `node .ai/scripts/task.mjs block <ID> "${@:-motivo não informado}"`.
3. PARE.
