---
title: Compartilhar e copiar link (Web Share API, Clipboard)
keywords: navigator.share web share api compartilhar clipboard copiar link writeText fallback mobile
---
```ts
async function share(url: string, title: string) {
  if (navigator.share) {
    try { await navigator.share({ title, url }); } catch { /* usuário cancelou */ }
    return;
  }
  await navigator.clipboard.writeText(url);
}
```
- Só em Client Component e disparado por clique.
- Precisa HTTPS (ou localhost).
- Mostre "Link copiado!" por 2s após copiar (useState + setTimeout).
