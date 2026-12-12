---
id: T-504
title: Tela de perfil (nome, título, link)
epic: E5-ui
agent: coder
depends: [T-503, T-401]
skill: nextjs-page
estimate: M
---

# T-504 — dashboard/page.tsx + ProfileForm

## Ler antes
- `.ai/templates/code/client-form.tsx.txt`
- `src/app/dashboard/layout.tsx`

## Arquivos
- editar: `src/app/dashboard/page.tsx`
- criar: `src/components/ProfileForm.tsx`

## Passos
1. `page.tsx` (Server, async): `requireUser()` (redirect se null), `getProfileByUserId(user.id)`;
   se null → `<p>Perfil não encontrado</p>`; senão `<ProfileForm profile={profile} appUrl={getAppUrl()} />`.
   `export const metadata = { title: "Perfil" };`
2. `ProfileForm.tsx` ("use client"), props `{ profile: Profile; appUrl: string }`:
   - Campos: "Nome" (displayName), "Título / profissão" (headline), "Seu link" (slug).
   - Abaixo do slug, prévia: `{appUrl}/c/{slug}` em texto cinza.
   - Enquanto digita o slug, aplique `value.toLowerCase().replace(/[^a-z0-9-]/g, "")`.
   - Submit: `PUT /api/profile` com os 3 campos; sucesso → mensagem "Salvo!" por 2s + `router.refresh()`; erro → mostra mensagem.
   - Use `Input`, `Button`, `Card` de `src/components/ui`.

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] Formulário carrega com dados atuais
- [x] Salvar atualiza e mostra "Salvo!"; slug repetido mostra "Este link já está em uso"
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Edited src/app/dashboard/page.tsx: async Server Component; await requireUser() + redirect("/login"); await getProfileByUserId(user.id); null -> <p> fallback; else <ProfileForm profile appUrl={getAppUrl()} />; export const metadata = { title: "Perfil" }. No extra instant flag: the dashboard layout already exports instant = false for the segment.
- Created src/components/ProfileForm.tsx ("use client", props { profile, appUrl }): Card + 3 Input (Nome, Título / profession, Seu link); sanitizeSlug = value.toLowerCase().replace(/[^a-z0-9-]/g, "") applied on every slug onChange and again at submit; gray preview line {appUrl}/c/{slug} under the slug input.
- Submit: PUT /api/profile with displayName/headline/slug; on success setSaved(true) + setTimeout 2000ms + router.refresh(); on failure shows json.error.message (duplicate slug -> "Este link já está in use").
- Verificação: node .ai/scripts/verify.mjs -> PASS (typecheck/lint/test).
- Functional check: .ai/scripts/api.mjs fails in Git Bash (MSYS rewrites /api paths), used curl -c jar instead: POST /api/auth/register, GET /dashboard -> 200 with current data (T504 Tester, t504-tester, localhost:3000/c/ preview), PUT with an existing slug -> 409 CONFLICT.
- Side effect in the DEV db: test users t504@t.com and t504b@t.com created for the check; no API deletes users, so left them.
