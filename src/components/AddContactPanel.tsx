"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { ContactForm } from "@/components/ContactForm";

// Collapsed "add" button when the card already has items; open form when empty.
export function AddContactPanel({ empty, limitReached, displayName }: { empty: boolean; limitReached: boolean; displayName: string }) {
  const [open, setOpen] = useState(empty);

  if (limitReached) {
    return <p className="text-center text-sm text-muted">Você chegou ao limite de 30 itens.</p>;
  }

  if (!open) {
    return (
      <Button variant="secondary" icon="plus" onClick={() => setOpen(true)} className="border-dashed">
        Adicionar contato, rede ou Pix
      </Button>
    );
  }

  return (
    <Card className="animate-fade-up">
      {empty && (
        <div className="mb-4 flex items-start gap-3 rounded-xl bg-primary-soft p-3 text-sm">
          <Icon name="info" className="mt-0.5 size-5 text-primary" />
          <p>
            Seu cartão ainda está vazio. Comece pelo <strong>WhatsApp</strong> — é o que as pessoas mais usam.
          </p>
        </div>
      )}
      <ContactForm
        defaultHolder={displayName}
        onCancel={empty ? undefined : () => setOpen(false)}
        onDone={() => {
          if (!empty) setOpen(false);
        }}
      />
    </Card>
  );
}
