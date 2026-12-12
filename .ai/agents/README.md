# Agentes (papéis)

Cada arquivo é um "modo de trabalho" injetado no system prompt do pi
(`--append-system-prompt .ai/agents/<papel>.md`). O script `run-task` escolhe o papel
pelo campo `agent:` da tarefa.

| Papel | Quando | Arquivo |
|---|---|---|
| coder | Implementar uma tarefa do backlog (padrão) | coder.md |
| debugger | Verificação falhando / tarefa voltou de blocked | debugger.md |
| reviewer | Revisar tarefa concluída (tarefas `type: review`) | reviewer.md |
| planner | Quebrar tarefa grande em mini tasks. Use um modelo FORTE se possível | planner.md |
