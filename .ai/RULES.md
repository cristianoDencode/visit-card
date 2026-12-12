# REGRAS OBRIGATÓRIAS (leia inteiro, é curto)

## R1 — Uma tarefa, uma sessão
- Trabalhe SOMENTE na tarefa que está em `.ai/tasks/doing/`.
- Nunca comece outra tarefa na mesma sessão. Ao terminar, PARE.
- Para nova tarefa o humano usa `/task` (abre sessão nova) ou `.ai/scripts/run-task.ps1`.

## R2 — Passos pequenos
- Leia o arquivo ANTES de editar. Nunca edite "de memória".
- Uma mudança por vez. Depois de cada arquivo alterado, rode a verificação da tarefa.
- Não crie arquivos fora da lista "Arquivos" da tarefa, a não ser que a tarefa permita.
- Não refatore código que a tarefa não pediu.

## R3 — Verificar antes de finalizar
- Rode `node .ai/scripts/verify.mjs` (ou o comando da seção "Verificação" da tarefa).
- Só finalize se TODOS os critérios de aceite estiverem `[x]`.
- Se a verificação falhar 3 vezes seguidas pelo mesmo erro: use a skill `debugging`.
  Se ainda falhar: bloqueie (R5).

## R4 — Finalizar
1. Marque os critérios `[x]` no arquivo da tarefa.
2. Preencha a seção "Notas de entrega" (o que fez, arquivos, comandos).
3. `node .ai/scripts/task.mjs done <ID>`
4. Se aprendeu algo que evita erro futuro, adicione 1 linha em `.ai/memory/lessons.md`.
5. Diga "Tarefa finalizada. Inicie nova sessão com /task" e PARE.

## R5 — Bloquear
- Bloqueie quando: falta informação, dependência quebrada, erro que você não resolve, ou a tarefa é grande demais.
- `node .ai/scripts/task.mjs block <ID> "motivo curto e concreto"`
- Escreva em "Notas de entrega" o que tentou e o erro exato. Depois PARE.

## R6 — Economia de contexto
- Não leia arquivos inteiros grandes sem necessidade: use `grep`/busca primeiro.
- Não leia `node_modules`, `.next`, `package-lock.json`.
- Não cole saídas enormes: use `| head -50`.
- Se a conversa ficar longa (muitas idas e vindas), escreva o progresso em "Notas de entrega",
  rode `node .ai/scripts/task.mjs pause <ID>` e PARE. A próxima sessão continua dali.

## R7 — Proibido
- Não instale pacotes que a tarefa não citou.
- Não altere `.ai/RULES.md`, `.ai/context/*` ou outras tarefas (só a sua).
- Não apague arquivos sem a tarefa mandar.
- Não coloque segredos no código. Use `process.env`.
- Não use `any` no TypeScript. Não desligue regras de lint.
- Não faça `git push`. Commit só se a tarefa pedir.

## R8 — Na dúvida
1. Procure: `node .ai/scripts/rag.mjs "termo"`
2. Leia a skill relacionada.
3. Ainda na dúvida? Escolha a solução MAIS SIMPLES que cumpre o critério de aceite.
