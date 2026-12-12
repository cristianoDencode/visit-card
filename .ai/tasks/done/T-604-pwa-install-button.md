---
id: T-604
title: Botão "Instalar app" e dica para iPhone
epic: E6-pwa
agent: coder
depends: [T-603, T-507]
skill: pwa
estimate: S
---

# T-604 — InstallButton

## Ler antes
- `.ai/rag/chunks/install-prompt.md`
- `src/app/dashboard/share/page.tsx`

## Arquivos
- criar: `src/components/InstallButton.tsx`
- editar: `src/app/dashboard/share/page.tsx`

## Passos
1. Crie `InstallButton.tsx` a partir do chunk, usando `Button` (variant secondary), texto "📲 Instalar app".
2. Dica para iOS: detecte em `useEffect` `/iphone|ipad|ipod/i.test(navigator.userAgent)` e que NÃO está em modo app
   (`!window.matchMedia("(display-mode: standalone)").matches`); se for o caso, mostre o texto
   "No iPhone: toque em Compartilhar ⬆️ e depois em “Adicionar à Tela de Início”."
3. Coloque `<InstallButton />` no fim da página de compartilhar.

## Verificação
```bash
node .ai/scripts/verify.mjs
```

## Critérios de aceite
- [x] Botão só aparece quando o navegador permite instalar
- [x] Dica aparece só no iPhone fora do modo app
- [x] Sem erro de hydration (detecção dentro de useEffect)
- [x] `node .ai/scripts/verify.mjs` → PASS

## Notas de entrega
- InstallButton.tsx (new, "use client"): follows the chunk install-prompt.md; listens to beforeinstallprompt (preventDefault + keep event), renders Button variant secondary with the text "Instalar app" (with the phone emoji). onClick awaits evt.prompt() and clears the event.
- iOS hint: in useEffect, reads navigator.userAgent (/iphone|ipad|ipod/i) plus window.matchMedia("(display-mode: standalone)"); shows the hint text only for iPhone browsers outside standalone mode. Also subscribed to the media query change event, removed in the cleanup.
- No hydration error: detection happens after mount in useEffect; initial state is false/null on the server render.
- share/page.tsx: import InstallButton + <InstallButton /> as the last child of the page.
- Lint gotcha: react-hooks/set-state-in-effect rejects a setter called inline in the effect body; the hint update lives in a named handler wired to matchMedia change.
- Commands: node .ai/scripts/verify.mjs -> PASS (typecheck:pass | lint:pass | test:pass).
