---
id: T-502
title: Páginas de login e cadastro
epic: E5-ui
agent: coder
depends: [T-501, T-305]
skill: nextjs-page
estimate: M
---

# T-502 — /login e /register

## Ler antes
- `.ai/templates/code/client-form.tsx.txt`
- `src/components/ui/Button.tsx`, `src/components/ui/Input.tsx`

## Arquivos
- criar: `src/components/AuthForm.tsx`, `src/app/login/page.tsx`, `src/app/register/page.tsx`

## Contrato
```tsx
"use client";
export function AuthForm({ mode }: { mode: "login" | "register" }): JSX.Element;
```
- `mode="register"` mostra campo extra "Seu nome" (displayName) e envia para `/api/auth/register`.
- `mode="login"` envia para `/api/auth/login`.
- Sucesso: `router.push("/dashboard"); router.refresh();`
- Erro: mostra `json.error.message` em `<p role="alert" className="text-sm text-red-600">`.
- Botão: "Entrar" / "Criar conta"; carregando: "Aguarde...".
- Link abaixo: login → "Não tem conta? Criar conta" (/register); register → "Já tem conta? Entrar" (/login).

## Páginas (Server Components)
```tsx
import { AuthForm } from "@/components/AuthForm";
export const metadata = { title: "Entrar" };
export default function LoginPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold">Entrar</h1>
      <AuthForm mode="login" />
    </main>
  );
}
```
Register igual com título "Criar conta" e `mode="register"`.

## Teste manual
`node .ai/scripts/dev-server.mjs start` → abrir http://localhost:3000/register, cadastrar, deve ir para /dashboard
(404 é esperado até a T-503). `node .ai/scripts/dev-server.mjs stop`.

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] `AuthForm` com os dois modos
- [x] Páginas /login e /register renderizam
- [x] Mensagem de erro da API aparece na tela
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Created `src/components/AuthForm.tsx` (client component, reusing `ui/Input` and `ui/Button`): modes login/register, POST to `/api/auth/login|register`, on success `router.push("/dashboard"); router.refresh();`, on error shows `json.error.message` in `<p role="alert" className="text-sm text-red-600">`, button "Entrar"/"Criar conta" with "Aguarde..." while loading, cross-link below (/register /login).
- Created `src/app/login/page.tsx` (title "Entrar") and `src/app/register/page.tsx` (title "Criar conta") as Server Components.
- Checks: `npx tsc --noEmit` clean; dev-server + curl `/login` and `/register` -> HTTP 200 (field "Seu nome" present); `node .ai/scripts/verify.mjs` -> PASS.
- Note: with @types/react 19 use `import type { JSX } from "react"` (global JSX namespace no longer exists).
