---
title: Botão "Instalar app" (beforeinstallprompt)
keywords: instalar app install prompt beforeinstallprompt pwa add to home screen ios safari compartilhar adicionar tela inicio
---
```tsx
"use client";
import { useEffect, useState } from "react";
type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
export function InstallButton() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  useEffect(() => {
    const h = (e: Event) => { e.preventDefault(); setEvt(e as BIPEvent); };
    window.addEventListener("beforeinstallprompt", h);
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);
  if (!evt) return null;
  return <button onClick={async () => { await evt.prompt(); setEvt(null); }}>Instalar app</button>;
}
```
iOS não tem esse evento: mostre dica "Toque em Compartilhar → Adicionar à Tela de Início".
