# Visit Card

Cartão de visita digital with a QR code. cada user creates a card with a profile (name, headline, slug) plus contact links (phone, email, social networks).

The page `/p/<slug>` shows the card with a QR code, and the "Share" button exports the data as a `.vcf` file.

## Rodar local

1. `npm install` (install dependencies)
2. Copiar `.env.example` para `.env.local`
3. Generate a secret for `AUTH_SECRET` with this command, and paste the result in `.env.local`:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. `npm run db:migrate`
5. `npm run dev` → open http://localhost:3000 in the browser

Vars of `.env.local` (template `.env.example`; file out of git):

```
DATABASE_URL=file:./data/local.db
DATABASE_AUTH_TOKEN=
AUTH_SECRET=<hex from the command above>
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Testes

```bash
npm test           # vitest
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
```

Rodar all at once: `node .ai/scripts/verify.mjs` (add `--build` to also run `next build`).

## Deploy na Vercel

Functions in Vercel have no persistent disk, so the file `.db` does not work in production. Use Turso (managed SQLite, protocol libSQL): same SQL, same client `@libsql/client`.

**1. Create the database in Turso** (human, one time):

```bash
npm i -g @tursodatabase/cli   # or follow docs.turso.tech
turso auth login
turso db create visit-card
turso db show visit-card --url      # gives libsql://<name>-<org>.turso.io
turso db tokens create visit-card   # gives the auth token
```

**2. Rodar migrations in Turso.**

bash:

```bash
DATABASE_URL=libsql://<name>-<org>.turso.io DATABASE_AUTH_TOKEN=<token> npm run db:migrate
```

PowerShell:

```powershell
$env:DATABASE_URL="libsql://<name>-<org>.turso.io"; $env:DATABASE_AUTH_TOKEN="<token>"; npm run db:migrate
```

**3. Import the repository in Vercel** and define the environment variables (Project → Settings → Environment Variables):

| Variable | Value |
|---|---|
| `DATABASE_URL` | `libsql://<name>-<org>.turso.io` |
| `DATABASE_AUTH_TOKEN` | the token created in Turso |
| `AUTH_SECRET` | hex string from the command above |
| `NEXT_PUBLIC_APP_URL` | final URL with `https` (embedded in the build, redeploy after a change) |

**4. Deploy.** Testar on a phone: cadastrar, add contatos, open "Share", escanear the QR with another phone.

Note: the Turso integration from the Vercel marketplace creates the two database variables by itself.

## Trabalhando com IA

See `.ai/README.md`: rules, skills, scripts `task.mjs` and `verify.mjs`.

## API

Contract and route list: [`.ai/context/api-contract.md`](.ai/context/api-contract.md).
