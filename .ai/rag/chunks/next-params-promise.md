---
title: Next.js 15+ params e searchParams são Promise
keywords: params promise await slug id dynamic route page route handler searchParams next15 next16 Property does not exist on type Promise
---
Em Next 15+, `params` e `searchParams` são Promises.
Página:
```tsx
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ q?: string }> };
export default async function Page({ params, searchParams }: Props) {
  const { slug } = await params;
  const { q } = await searchParams;
}
```
Route handler:
```ts
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
}
```
Erro típico: `Property 'slug' does not exist on type 'Promise<...>'` → faltou `await`.
