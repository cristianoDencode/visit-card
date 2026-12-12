# Stack e comandos

| Item | Escolha |
|---|---|
| Runtime | Node 20+ (local: Node 24) |
| Framework | Next.js (versão estável atual), App Router, TypeScript, `src/` dir, alias `@/*` |
| Estilo | Tailwind CSS (vem do create-next-app) |
| Banco | SQLite via `@libsql/client` (Turso em produção) |
| Validação | `zod` |
| Senha | `bcryptjs` |
| Sessão | `jose` (JWT em cookie) |
| QR code | `qrcode` (+ `@types/qrcode`) |
| Testes | `vitest` |
| Server-only guard | `server-only` |
| Deploy | Vercel |

## Scripts do package.json (alvo)
```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint || eslint .",
  "typecheck": "tsc --noEmit",
  "test": "vitest run",
  "db:migrate": "node scripts/migrate.mjs",
  "icons": "node scripts/gen-icons.mjs"
}
```
Obs.: se `next lint` não existir na versão instalada, use `"lint": "eslint ."`.

## Variáveis de ambiente (`.env.local`, modelo em `.env.example`)
```
DATABASE_URL=file:./data/local.db
DATABASE_AUTH_TOKEN=
AUTH_SECRET=troque-por-uma-string-aleatoria-de-32-caracteres-ou-mais
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Verificação única
`node .ai/scripts/verify.mjs` → roda typecheck, lint e test (pula o que ainda não existe).
`node .ai/scripts/verify.mjs --build` → também roda `next build`.

## Windows
O dev usa Windows (PowerShell). Prefira comandos `node`/`npm`/`npx` (funcionam em qualquer shell).
Evite `rm -rf`, `cp -r`, `export`: use scripts Node quando precisar mexer em arquivos.
