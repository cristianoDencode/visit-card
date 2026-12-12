---
name: nextjs-page
description: Criar páginas e componentes React no Next.js App Router com Tailwind, escolhendo entre Server e Client Component. Use em tarefas de UI (src/app/**/page.tsx, src/components).
---

# Páginas e componentes

## Server ou Client?
| Precisa de... | Tipo |
|---|---|
| ler banco/sessão direto, SEO, nada interativo | **Server Component** (padrão, sem diretiva) |
| `useState`, `useEffect`, `onClick`, `onSubmit`, `navigator`, `window` | **Client Component**: 1ª linha `"use client";` |

Padrão do projeto: a página (`page.tsx`) é Server Component, busca dados e passa props
para um Client Component interativo em `src/components/`.

## Página server com params (Next 15+)
```tsx
type Props = { params: Promise<{ slug: string }> };
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const card = await getPublicCardBySlug(slug);
  if (!card) notFound();           // import { notFound } from "next/navigation";
  return <main className="mx-auto max-w-md p-4">...</main>;
}
```

## Client Component com formulário (fetch na API)
Template: `.ai/templates/code/client-form.tsx.txt`.
- `const router = useRouter();` de `next/navigation` (não `next/router`).
- Depois de salvar: `router.refresh()` para recarregar dados do server, ou `router.push("/dashboard")`.
- Mostre erro: `const json = await res.json(); if (!res.ok) setError(json.error?.message ?? "Erro");`
- Desabilite o botão enquanto envia (`loading`).

## Metadados
```tsx
export const metadata = { title: "Meu cartão" };            // estático
export async function generateMetadata({ params }: Props) { ... }   // dinâmico
```

## Estilo (Tailwind, mobile-first)
- Container: `mx-auto w-full max-w-md px-4 py-6`
- Botão primário: `w-full min-h-12 rounded-xl bg-black text-white font-medium active:scale-[.98] disabled:opacity-50`
- Input: `w-full min-h-12 rounded-xl border border-gray-300 px-4 text-base`
- Use os componentes de `src/components/ui/` quando existirem.

## Links
- Interno: `import Link from "next/link";`
- Externo: `<a href={url} target="_blank" rel="noopener noreferrer">`
