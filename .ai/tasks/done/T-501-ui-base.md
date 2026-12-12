---
id: T-501
title: Layout base, componentes UI e landing page
epic: E5-ui
agent: coder
depends: [T-003]
skill: nextjs-page
estimate: M
---

# T-501 — Base visual

## Objetivo
Layout em pt-BR, componentes reutilizáveis (Button, Input, Card) e uma landing simples em `/`.

## Ler antes
- `.ai/skills/nextjs-page/SKILL.md`
- `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`

## Arquivos
- editar: `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`
- criar: `src/components/ui/Button.tsx`, `src/components/ui/Input.tsx`, `src/components/ui/Card.tsx`

## Passos
1. `layout.tsx`: `<html lang="pt-BR">`; `metadata = { title: { default: "Visit Card", template: "%s · Visit Card" }, description: "Seu cartão de visita digital com QR code" }`.
   Mantenha as fontes que o create-next-app colocou. `<body className="min-h-dvh bg-gray-50 text-gray-900 antialiased ...">`.
2. `globals.css`: mantenha a linha do Tailwind (`@import "tailwindcss";` ou `@tailwind ...`).
   Remova estilos de dark mode do template (variáveis `prefers-color-scheme: dark`), para o fundo ficar claro.
3. `Button.tsx` (sem "use client"; é só um wrapper):
   ```tsx
   import type { ButtonHTMLAttributes } from "react";
   type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger" };
   const styles = {
     primary: "bg-black text-white",
     secondary: "bg-white text-gray-900 border border-gray-300",
     danger: "bg-red-600 text-white",
   };
   export function Button({ variant = "primary", className = "", ...props }: Props) {
     return (
       <button
         {...props}
         className={`w-full min-h-12 rounded-xl px-4 font-medium active:scale-[.98] disabled:opacity-50 ${styles[variant]} ${className}`}
       />
     );
   }
   ```
4. `Input.tsx`: wrapper de `<input>` com `label` opcional (prop `label?: string`, usa `<label className="flex flex-col gap-1 text-sm">`),
   classes `w-full min-h-12 rounded-xl border border-gray-300 px-4 text-base`.
5. `Card.tsx`: `<div className="rounded-2xl bg-white p-4 shadow-sm">{children}</div>` (aceita `className`).
6. `page.tsx` (landing): título "Seu cartão de visita digital", subtítulo "Mostre o QR code e a pessoa salva seus contatos com um toque.",
   links (`next/link`) estilizados como botão: "Criar meu cartão" → `/register` e "Entrar" → `/login`.
   Container `mx-auto w-full max-w-md px-4 py-10 flex flex-col gap-4`.

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] `lang="pt-BR"` e metadata configurados
- [x] 3 componentes em `src/components/ui/` exportados por nome
- [x] Landing com links para /register e /login
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- layout.tsx: lang="pt-BR", metadata title.default/template + description; fonts Geist maintained; body min-h-dvh bg-gray-50 text-gray-900 antialiased flex flex-col.
- globals.css: removed the prefers-color-scheme: dark block only; Tailwind import untouched.
- created src/components/ui/Button.tsx (variants primary/secondary/danger, no "use client"), Input.tsx (optional label wrapped in <label className="flex flex-col gap-1 text-sm">), Card.tsx (rounded-2xl bg-white p-4 shadow-sm, accepts className).
- page.tsx: landing with title/subtitle and next/link styled as buttons → /register and /login; container mx-auto w-full max-w-md px-4 py-10 flex flex-col gap-4.
- commands: node .ai/scripts/verify.mjs → PASS (typecheck/lint/test). No issues.
