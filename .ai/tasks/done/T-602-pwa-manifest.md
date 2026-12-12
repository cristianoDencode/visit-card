---
id: T-602
title: Manifest PWA e metadados de app
epic: E6-pwa
agent: coder
depends: [T-601]
skill: pwa
estimate: S
---

# T-602 — manifest.ts + layout

## Ler antes
- `.ai/skills/pwa/SKILL.md` (seção Manifest)
- `src/app/layout.tsx`

## Arquivos
- criar: `src/app/manifest.ts`
- editar: `src/app/layout.tsx`

## Passos
1. `src/app/manifest.ts`: copie da skill.
2. `layout.tsx`:
   - `export const viewport = { themeColor: "#000000" };` (importe tipo `Viewport` de "next" se quiser tipar)
   - no `metadata`: `appleWebApp: { capable: true, title: "VisitCard", statusBarStyle: "default" }`,
     `icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" }`.

## Verificação
```bash
node .ai/scripts/verify.mjs
node .ai/scripts/dev-server.mjs start
node .ai/scripts/api.mjs GET /manifest.webmanifest     # JSON com name, icons, start_url
node .ai/scripts/dev-server.mjs stop
```

## Critérios de aceite
- [x] `/manifest.webmanifest` responde com name "Visit Card", display "standalone", 3 ícones
- [x] `theme-color` e apple-touch-icon no `<head>`
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega

- Criar `src/app/manifest.ts` copying exactly the recipe of the skill `pwa`: name "Visit Card", short_name "VisitCard", start_url "/dashboard/share", display "standalone", theme_color "#000000", 3 ícones (192, 512 e 512 with `purpose: "maskable"`).
- Edit `src/app/layout.tsx`: imported the type `Viewport` from "next", added `export const viewport: Viewport = { themeColor: "#000000" };`, and in `metadata` added `appleWebApp { capable: true, title: "VisitCard", statusBarStyle: "default" }` plus `icons { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" }`.
- Verificação: `verify.mjs` → PASS; dev-server + `api.mjs GET /manifest.webmanifest` → HTTP 200 `application/manifest+json` (name, display, start_url, 3 ícones); `curl /` showed `<meta name="theme-color" content="#000000">`, `<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">`, `<link rel="manifest">` and the apple web-app metas.
- Gotcha (git-bash): `node .ai/scripts/api.mjs GET /route` fails with "não conectou" because MSYS rewrites the argument `/route` into `C:/Program Files/Git/route`. Workaround: `MSYS_NO_PATHCONV=1 node .ai/scripts/api.mjs GET /route`.
