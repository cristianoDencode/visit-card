---
title: Lições aprendidas (erros que já aconteceram)
keywords: lessons lições erro erros já vistos solução correção recorrente
---
# Lições aprendidas

Formato: `- [erro curto] → [causa] → [correção]`. O agente ADICIONA linhas aqui (nunca apaga).

- [Property does not exist on type Promise] → params/cookies sem await (Next 15+) → `await params`, `await cookies()`
- [Could not create a project called "_tmp_app"] → create-next-app rejects folder names starting with underscore (npm naming restrictions) → use `tmp_app` (no leading underscore) and pass the same name to move-tmp-app.mjs
- [npm ERESOLVE: vitest@5 needs @types/node ^22 or >=24] → package.json pins @types/node ^20 → install `vitest@^4` (peer accepts ^20) instead of bumping @types/node or using --force
- [Vite warning "ESM syntax in a file loaded as CommonJS" on vitest.config.ts] → vitest 4 loads .ts config without "type": "module" → harmless warning; keep config per skill, do not rename or add type: module
- Migrations in `db/migrations/NNN_name.sql`: do not include the `_migrations` table; the migrate script creates it.
- If `edit` tool fails to match a line that `od`/`grep` confirm exists, apply the replacement with a `node <<'EOF'` heredoc (fs.replace) instead of retrying.
- [edit oldText not found on lines with accents in .ai/tasks] → those .md files have non-standard bytes (read displays differs from od) → use node fs.replace with accent-free regex fragments
- [slug uniqueness] `findAvailableSlug` trims base to 33 chars BEFORE suffixing, so `base-50` stays within the 40-char limit; always check the DB with `?` placeholders, never string-concatenate the slug.
- [public card] repository getters return full typed rows (Profile.userId, ContactItem.profileId); to hide private data use an explicit map to the allowed keys, never spread the row (`...item`).
- [phone] normalizePhone must read the leading `+` BEFORE stripping non-digits; after stripping you cannot tell if the DDI was already given and the `55` prefix would double.
- [contact-types] keep kind-specific guards: for website (kind url) validate ONLY new URL + http/https; if you OR the handle pattern in, values like `ana.dev` wrongly pass as valid websites.
- [zod v4 tests] safeParse returns a discriminated union: narrow first (`if (parsed.success) throw new Error('expected failure');`) before touching `parsed.error`; `parsed.error?.issues` without narrowing fails with TS18048.
- [ReferenceError: describe is not defined] → vitest.config.ts does not enable globals → import { describe, it, expect } from "vitest" at the top of every *.test.ts
- [bcryptjs types] bcryptjs 3.0.3 ships its own .d.ts (exports map types), so `npx tsc --noEmit` is clean WITHOUT `@types/bcryptjs`; do not install it (task step 3 is only for older versions).
- [edit tool no match] when an exact match fails in .ai/tasks md, dump the real bytes with `od -c` (e.g. the template says `problemas`, not `problems`) or patch with `node -e` + String.replace instead of guessing the wording.
- [next cacheComponents] never write `export const dynamic = "force-dynamic";` in a route.ts here: Next 16 throws a 500 build error ("Route segment config dynamic is not compatible with nextConfig.cacheComponents"); routes using cookies/DB are dynamic already.
- [api.mjs in Git Bash] export MSYS_NO_PATHCONV=1 and MSYS2_ARG_CONV_EXCL="*" before `node .ai/scripts/api.mjs POST /api/...`; MSYS rewrites `/api/...` into `C:/Program Files/Git/api/...` and the script wrongly reports "not connected".
- [edit tool no match, repeated] if oldText still fails after checking the FILE with od -c, suspect MY OWN TYPO in the string: compare `[...str].map(c=>c.charCodeAt(0))` of my literal vs the file slice (e.g. typo "problemzs" vs file "problems").
- [file "criar" already exists] before `write` on a file the task marks as "cria", read/ls it first: a previous session may have left a partial broken version (T-406 route with two missing parens) that only needs `edit`.
- [edit newText UTF-8] keep newText ASCII-only (\u2192 arrows/accents got corrupted in notes); write the "Notas de entrega" section via python with \uXXXX escapes and rewrite from the section heading to EOF to clean leftovers.
- [@types/react 19] The global JSX and React namespaces are gone: in client components use import type { JSX } from "react" (JSX.Element) and import type { FormEvent } from "react" instead of React.FormEvent.
- [Next 16 cacheComponents:true] a layout/page that reads cookies() (requireUser) at top level FAILS next build (prerender error); add export const instant = false; in that segment (the error message itself suggests it) and the route becomes dynamic (f icon in build output).
- [cacheComponents inheritance] a page.tsx in a segment whose layout.tsx already exports `instant = false` may call requireUser()/cookies() without re-declaring the flag; verify with next dev (curl the page) before adding duplicate exports.
- [section rewrite via node] patching task md by s.slice(0,j)+crit DROPS every section after j (lost Notas de entrega); keep the tail: slice(0,j)+modified middle+slice(i).
- [hooks order] never early-return before useState/useRouter in client components (e.g. the items.length===0 guard in ContactList); call hooks first, then return, so hook count stays constant across router.refresh().
- [api.mjs ERRO not connected / Invalid URL in Git Bash] -> MSYS rewrote the /route argv (fetch never ran; catch masks it) -> export MSYS_NO_PATHCONV=1 and MSYS2_ARG_CONV_EXCL="*", or pass the arg with a query so it is not rewritten ("/api/x?x=1")
- [Next 16.5 links] Link from next/link passes <a> attrs (className/target/rel) through; for action/external hrefs (tel:, mailto:, wa.me, /api/vcard) plain <a> in a SERVER page is fine, no use client needed for pure link components (T-508 PublicContactButton).
- [PWA icons] PNGs in public/icons are GENERATED artifacts: keep icon.svg as the only source and regenerate with `npm run icons` (sharp, devDep); never hand-edit the pngs.
- [prerender error 'uncached or runtime data' on dynamic route /c/[slug]] async page awaits params + DB query at top level (cacheComponents true) -> same fix as cookies case: export const instant = false; in that page.tsx.
- [PWA sw.js] files in public/ are NOT linted by eslint-config-next flat config: npx eslint public/sw.js exits 0, so no globalIgnores entry for public/sw.js is needed.
- [eslint react-hooks/set-state-in-effect] calling setX(...) inline in a useEffect body FAILS lint -> put the client-only detection in a named handler wired to an external event (matchMedia "change") and call that handler from the effect body (T-604 InstallButton).
- [prose in pt-BR unstable] this small model can inject stray tokens (word 'ou' spread through sentences) or drift to English when writing prose: after every write of docs/README run grep -n ' ou ' <file> and fix with targeted edits or node string replace (T-701).
- [cookie in plain fetch scripts] logout sends Set-Cookie with an empty value (vc_session=; Max-Age=0): treat a Set-Cookie pair ending in "=" as cleared, otherwise the old session leaks into the public-route checks (T-801 smoke.mjs). Also dev-server.mjs start returns before Next answers, so wait ~5s before the first API call.
- [task .md corrupted chars] the docs can contain look-alike tokens (arrow became U+23D0, not '->'): when an edit oldText fails, dump the line with cat -A / od -c, or replace the section via node indexOf + writeFileSync instead of guessing (T-802).
- [docs prose in pt-BR] when writing a .md file with this model, the sentences can come out with English function words (the/open/check/must): after write, run grep -nE '(the|open|check|press|must|which)' <file> and flag it for human proofread in the notes (T-803).
- [TS write drops 'function'] this model can emit 'export async createSession(...)' (keyword 'function' missing) and typecheck then shows a wall of TS1005 errors: after writing a .ts file, run grep -n 'export async [a-zA-Z]' <file> and fix with edits (T-901).
- [sqlite ad-hoc cleanup + rate_limits] to run a one-off script against data/local.db use 'node --input-type=module -e "import(\"@libsql/client\")..."' from the repo root (a file in TEMP cannot resolve node_modules); remember contact_items links to profiles(id) via profile_id, never user_id (T-902).
- (2026-12-12) Python no Windows grava CRLF por padrão: use open(..., newline="") ao editar arquivos do repo (LF).
