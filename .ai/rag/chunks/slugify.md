---
title: slugify (texto para slug de URL)
keywords: slug slugify url acentos normalize NFD kebab unique sufixo
---
```ts
export function slugify(input: string): string {
  return input
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
}
```
Se o resultado tiver < 3 chars, use `"card"`. Para unicidade: tente `base`, `base-2`, `base-3`... consultando o banco.
