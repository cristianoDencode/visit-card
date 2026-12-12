<#
.SYNOPSIS
  Executa tarefas do backlog com o pi, SEMPRE em sessão nova (um processo pi por tarefa).

.EXAMPLE
  .\.ai\scripts\run-task.ps1                 # próxima tarefa, modo interativo
  .\.ai\scripts\run-task.ps1 -Id T-101       # tarefa específica
  .\.ai\scripts\run-task.ps1 -Auto -Max 5    # até 5 tarefas seguidas, sem interação (pi -p)
#>
param(
  [string]$Id = "",
  [string]$Model = "strata-local/qwen3.8-flash-next-coder-iq1_m",
  [switch]$Auto,
  [int]$Max = 1
)

$root = Resolve-Path (Join-Path $PSScriptRoot "..\..")
Set-Location $root

for ($i = 0; $i -lt $Max; $i++) {
  if ($Id -and $i -eq 0) {
    $raw = node .ai/scripts/task.mjs start $Id --json
  } else {
    $raw = node .ai/scripts/task.mjs start-next --json
  }
  $task = ($raw | Select-Object -Last 1) | ConvertFrom-Json
  if (-not $task.ok) { Write-Host "Parando: $($task.error)" -ForegroundColor Yellow; break }

  $agentFile = ".ai/agents/$($task.agent).md"
  if (-not (Test-Path $agentFile)) { $agentFile = ".ai/agents/coder.md" }

  Write-Host "`n=== [$($i + 1)/$Max] $($task.id) - $($task.title) (agente: $($task.agent)) ===" -ForegroundColor Cyan

  $kickoff = "Execute a tarefa $($task.id) descrita no arquivo anexado ($($task.path)). " +
             "Siga .ai/RULES.md. Ao terminar rode: node .ai/scripts/task.mjs done $($task.id) e PARE."

  $piArgs = @(
    "--approve",
    "--model", $Model,
    "--name", "$($task.id) $($task.title)",
    "--append-system-prompt", $agentFile,
    "--append-system-prompt", ".ai/RULES.md",
    "@$($task.path)",
    $kickoff
  )
  if ($Auto) { $piArgs = @("-p") + $piArgs }

  & pi @piArgs

  $status = ((node .ai/scripts/task.mjs status --json) | Select-Object -Last 1) | ConvertFrom-Json
  if ($status.doing) {
    Write-Host "A tarefa $($status.doing.id) continua em 'doing' (não finalizada). Parando o loop." -ForegroundColor Yellow
    break
  }
  if (-not $Auto) { break }
}

node .ai/scripts/task.mjs status
