---
title: create-next-app em pasta que já tem arquivos
keywords: create-next-app init bootstrap pasta não vazia conflicts directory contains files mover temp setup projeto
---
`create-next-app` recusa pasta com arquivos (ex: `.ai`, `AGENTS.md`). Solução: criar em pasta temporária e mover.
```bash
npx create-next-app@latest _tmp_app --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes
node .ai/scripts/move-tmp-app.mjs _tmp_app
```
O script move tudo de `_tmp_app` para a raiz SEM sobrescrever `.gitignore`, `AGENTS.md`, `.ai`, `.pi`
(o `.gitignore` do Next é mesclado) e apaga `_tmp_app`. Depois: `npm install`.
