#!/usr/bin/env bash
# Executa tarefas com o pi, SEMPRE em sessão nova (um processo pi por tarefa).
# Uso: .ai/scripts/run-task.sh [--id T-101] [--auto] [--max 5] [--model provider/id]
set -u
cd "$(dirname "$0")/../.."
MODEL="strata-local/qwen3.8-flash-next-coder-iq1_m"; AUTO=0; MAX=1; ID=""
while [ $# -gt 0 ]; do
  case "$1" in
    --id) ID="$2"; shift 2;; --auto) AUTO=1; shift;; --max) MAX="$2"; shift 2;; --model) MODEL="$2"; shift 2;;
    *) echo "arg desconhecido: $1"; exit 1;;
  esac
done
json_get() { node -e "const j=JSON.parse(process.argv[1]);const v=process.argv[2].split('.').reduce((o,k)=>o&&o[k],j);process.stdout.write(v==null?'':String(v))" "$1" "$2"; }
for ((i=0; i<MAX; i++)); do
  if [ -n "$ID" ] && [ $i -eq 0 ]; then RAW=$(node .ai/scripts/task.mjs start "$ID" --json | tail -1)
  else RAW=$(node .ai/scripts/task.mjs start-next --json | tail -1); fi
  if [ "$(json_get "$RAW" ok)" != "true" ]; then echo "Parando: $(json_get "$RAW" error)"; break; fi
  TID=$(json_get "$RAW" id); TPATH=$(json_get "$RAW" path); TITLE=$(json_get "$RAW" title); AGENT=$(json_get "$RAW" agent)
  AGENT_FILE=".ai/agents/${AGENT:-coder}.md"; [ -f "$AGENT_FILE" ] || AGENT_FILE=".ai/agents/coder.md"
  echo "=== [$((i+1))/$MAX] $TID - $TITLE ==="
  KICK="Execute a tarefa $TID descrita no arquivo anexado ($TPATH). Siga .ai/RULES.md. Ao terminar rode: node .ai/scripts/task.mjs done $TID e PARE."
  ARGS=(--approve --model "$MODEL" --name "$TID $TITLE" --append-system-prompt "$AGENT_FILE" --append-system-prompt .ai/RULES.md "@$TPATH" "$KICK")
  if [ $AUTO -eq 1 ]; then pi -p "${ARGS[@]}"; else pi "${ARGS[@]}"; fi
  ST=$(node .ai/scripts/task.mjs status --json | tail -1)
  DOING=$(json_get "$ST" doing.id)
  if [ -n "$DOING" ]; then echo "Tarefa $DOING ainda em doing. Parando."; break; fi
  [ $AUTO -eq 1 ] || break
done
node .ai/scripts/task.mjs status
