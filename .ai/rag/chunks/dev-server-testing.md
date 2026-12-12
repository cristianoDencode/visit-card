---
title: Testar a API com o servidor dev
keywords: npm run dev servidor localhost 3000 curl testar api smoke cookie background porta dev-server api.mjs login logado
---
NÃO rode `npm run dev` direto (trava a sessão). Use:
```bash
node .ai/scripts/dev-server.mjs start     # sobe em background e espera ficar no ar
node .ai/scripts/api.mjs --reset          # limpa cookies
node .ai/scripts/api.mjs POST /api/auth/register email=t@t.com password=12345678 displayName="Teste"
node .ai/scripts/api.mjs GET /api/auth/me
node .ai/scripts/api.mjs POST /api/contacts type=phone label=Celular value="(21) 99999-8888"
node .ai/scripts/dev-server.mjs logs      # erro 500? veja o log
node .ai/scripts/dev-server.mjs stop      # pare ao terminar
```
- `campo=valor` vira string JSON. `campo:=JSON` envia valor cru (array, número, booleano).
- Base diferente: `API_BASE=http://localhost:3001 node .ai/scripts/api.mjs ...`
- Teste completo: `node scripts/smoke.mjs` (criado na T-801).
