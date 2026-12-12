"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};

export function InstallButton() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [iosHint, setIosHint] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvt(e as BIPEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);

    const standalone = window.matchMedia("(display-mode: standalone)");
    const updateHint = () => {
      const isIosBrowser = /iphone|ipad|ipod/i.test(navigator.userAgent);
      setIosHint(isIosBrowser && !standalone.matches);
    };
    standalone.addEventListener("change", updateHint);
    updateHint();

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      standalone.removeEventListener("change", updateHint);
    };
  }, []);

  if (evt) {
    const installPrompt = evt;
    return (
      <Button
        variant="ghost"
        icon="smartphone"
        type="button"
        onClick={async () => {
          await installPrompt.prompt();
          setEvt(null);
        }}
      >
        Instalar app na tela inicial
      </Button>
    );
  }

  if (iosHint) {
    return (
      <p className="flex items-start gap-2 rounded-xl bg-surface-2 p-3 text-sm text-muted">
        <Icon name="smartphone" className="mt-0.5 size-5" />
        <span>
          Para abrir o QR mais rápido: toque em Compartilhar e depois em “Adicionar à Tela de Início”.
        </span>
      </p>
    );
  }

  return null;
}
