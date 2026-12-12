---
id: T-101
title: Criar migration inicial do banco
epic: E1-banco
agent: coder
depends: [T-003]
skill: sqlite-repository
estimate: S
---

# T-101 — Migration inicial (001_init.sql)

## Objetivo
Arquivo SQL com as tabelas `users`, `profiles`, `contact_items`.

## Ler antes
- `.ai/context/data-model.md`

## Arquivos
- criar: `db/migrations/001_init.sql`

## Passos
1. Crie `db/migrations/001_init.sql` com o SQL de `users`, `profiles`, `contact_items` e o índice
   `idx_contact_items_profile`, copiados de `data-model.md`.
2. NÃO inclua a tabela `_migrations` aqui (o script de migrate cria).
3. Use `CREATE TABLE IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS`.

## Verificação
```bash
node -e "const s=require('fs').readFileSync('db/migrations/001_init.sql','utf8');for(const t of ['users','profiles','contact_items','idx_contact_items_profile'])if(!s.includes(t))throw new Error('falta '+t);console.log('ok')"
```

## Critérios de aceite
- [x] `db/migrations/001_init.sql` cria as 3 tabelas e the index
- [x] Não contains `_migrations`
- [x] Verification command prints `ok`

## Notas de entrega
Created `db/migrations/001_init.sql` (folder `db/migrations/` was new), copying verbatim the SQL from
`.ai/context/data-model.md`: tables `users`, `profiles`, `contact_items` plus the index
`idx_contact_items_profile`, all with `IF NOT EXISTS`. Deliberately omitted `_migrations` (step 2:
the migrate script creates it). No other files touched.

Commands run: task verification one-liner -> `ok`; `grep -c "_migrations" db/migrations/001_init.sql`
-> 0; `node .ai/scripts/verify.mjs` -> PASS (typecheck / lint / test). No problems encountered.
