---
name: pwa
description: Transformar o app Next.js em PWA instalável - manifest.ts, ícones, service worker em public/sw.js e registro no client. Use em tarefas T-6xx.
---

# PWA

## Manifest (`src/app/manifest.ts`)
```ts
import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Visit Card", short_name: "VisitCard",
    description: "Seu cartão de visita digital com QR code",
    start_url: "/dashboard/share", display: "standalone",
    background_color: "#ffffff", theme_color: "#000000",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
```
No `layout.tsx`: `export const viewport = { themeColor: "#000000" };` e em metadata
`appleWebApp: { capable: true, title: "VisitCard" }`, `icons: { apple: "/icons/apple-touch-icon.png" }`.

## Service worker (`public/sw.js`) — JS puro, sem import
- `install`: `self.skipWaiting()`; pré-cache de `["/offline.html", "/icons/icon-192.png"]`.
- `activate`: apaga caches de versões antigas; `self.clients.claim()`.
- `fetch`:
  - método != GET → ignora (deixa passar).
  - `/api/auth/` ou `/api/contacts` ou `/api/profile` → ignora (sempre rede).
  - `/_next/static/` e `/icons/` → cache-first.
  - navegação (`request.mode === "navigate"`) → network-first, salva no cache, se offline usa cache, senão `/offline.html`.
  - `/api/qr/` → network-first com cache (para mostrar QR offline).
- Versão no nome do cache: `const CACHE = "vc-v1";` (troque para invalidar).

## Registro (`src/components/RegisterSW.tsx`)
```tsx
"use client";
import { useEffect } from "react";
export function RegisterSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
```
Coloque `<RegisterSW />` dentro do `<body>` no `layout.tsx`.

## Testar
`npm run build && npm start` → Chrome DevTools → Application → Manifest / Service Workers.
Lighthouse → PWA. No celular: precisa HTTPS (use o deploy da Vercel).
