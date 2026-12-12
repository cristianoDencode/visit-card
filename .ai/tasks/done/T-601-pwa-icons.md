---
id: T-601
title: Ícones do app (SVG + PNGs gerados)
epic: E6-pwa
agent: coder
depends: [T-501]
skill: pwa
estimate: S
---

# T-601 — Ícones

## Ler antes
- `.ai/rag/chunks/pwa-manifest-icons.md`

## Arquivos
- criar: `public/icons/icon.svg`, `scripts/gen-icons.mjs`
- gerar: `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/apple-touch-icon.png`
- editar: `package.json` (script `icons`)

## Passos
1. `public/icons/icon.svg` (fundo preto, QR estilizado branco — pode usar exatamente isto):
   ```svg
   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
     <rect width="512" height="512" rx="96" fill="#000"/>
     <g fill="#fff">
       <rect x="112" y="112" width="112" height="112" rx="16"/>
       <rect x="288" y="112" width="112" height="112" rx="16"/>
       <rect x="112" y="288" width="112" height="112" rx="16"/>
       <rect x="288" y="288" width="48" height="48" rx="8"/>
       <rect x="352" y="352" width="48" height="48" rx="8"/>
       <rect x="288" y="352" width="48" height="48" rx="8" opacity=".6"/>
     </g>
   </svg>
   ```
2. `npm i -D sharp` (se já existir, ok).
3. `scripts/gen-icons.mjs`:
   ```js
   import sharp from "sharp";
   const src = "public/icons/icon.svg";
   const out = [["icon-192.png", 192], ["icon-512.png", 512], ["apple-touch-icon.png", 180]];
   for (const [name, size] of out) {
     await sharp(src).resize(size, size).png().toFile(`public/icons/${name}`);
     console.log("gerado", name);
   }
   ```
4. Script no package.json: `"icons": "node scripts/gen-icons.mjs"`; rode `npm run icons`.

## Verificação
```bash
npm run icons
node -e "for (const f of ['icon-192.png','icon-512.png','apple-touch-icon.png']) require('fs').statSync('public/icons/'+f); console.log('ok')"
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] 3 PNGs gerados em `public/icons/`
- [x] `npm run icons` funciona
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- Created `public/icons/icon.svg` (black background + stylized white QR) exactly as in the task.
- Installed `sharp` as devDependency (`npm i -D sharp`) — it wasn't present.
- Created `scripts/gen-icons.mjs` (sharp resizes the svg into pngs 192/512/180).
- Added the script `"icons": "node scripts/gen-icons.mjs"` in `package.json`.
- Generated: `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` in `public/icons/`.
- Ran: `npm run icons` (gerado x3 + ok) and `node .ai/scripts/verify.mjs` → PASS.
- No problems encountered.
