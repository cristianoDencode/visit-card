---
title: Comandos no Windows (PowerShell/Git Bash)
keywords: windows powershell bash curl.exe rm cp mkdir env variável comando não encontrado path barra
---
- Prefira `node -e`, `npm`, `npx`: funcionam em qualquer shell.
- PowerShell: `curl` é alias de outra coisa → use `curl.exe`.
- Variável só para um comando: PowerShell `$env:X="1"; npm run y` | bash `X=1 npm run y`.
- Criar pasta: `node -e "require('fs').mkdirSync('data',{recursive:true})"`.
- Apagar pasta: `node -e "require('fs').rmSync('_tmp',{recursive:true,force:true})"`.
- Matar servidor dev travado na porta 3000: `npx kill-port 3000`.
