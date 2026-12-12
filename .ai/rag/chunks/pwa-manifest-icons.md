---
title: Manifest PWA e ícones
keywords: pwa manifest manifest.ts webmanifest icons 192 512 maskable apple-touch-icon instalar standalone theme_color sharp
---
- `src/app/manifest.ts` exporta função que retorna `MetadataRoute.Manifest` (ver skill `pwa`).
- Ícones PNG em `public/icons/`: 192, 512 e `apple-touch-icon.png` (180).
- Gerar PNG a partir de SVG com sharp:
```js
import sharp from "sharp";
await sharp("public/icons/icon.svg").resize(192, 192).png().toFile("public/icons/icon-192.png");
```
- `npm i -D sharp` se não estiver instalado.
