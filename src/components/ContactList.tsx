"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ContactForm } from "@/components/ContactForm";
import { CONTACT_STYLE } from "@/components/contact-style";
import { describeContact } from "@/lib/contact-display";
import type { ContactItem } from "@/lib/types";

function moveId(ids: string[], index: number, delta: -1 | 1): string[] {
  const next = [...ids];
  const target = index + delta;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

function IconAction({
  icon,
  label,
  onClick,
  disabled,
  tone = "default",
}: {
  icon: IconName;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  tone?: "default" | "danger";
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`grid size-9 place-items-center rounded-lg text-muted transition-colors active:scale-95 disabled:pointer-events-none disabled:opacity-30 ${
        tone === "danger" ? "hover:bg-danger-soft hover:text-danger" : "hover:bg-surface-2 hover:text-fg"
      }`}
    >
      <Icon name={icon} className="size-[18px]" />
    </button>
  );
}

export function ContactList({ items, displayName }: { items: ContactItem[]; displayName: string }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ids = items.map((item) => item.id);

  async function run(request: () => Promise<Response>) {
    setBusy(true);
    setError(null);
    try {
      const res = await request();
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        setError(json.error?.message ?? "Não foi possível concluir. Tente de novo.");
        return;
      }
      router.refresh();
    } catch {
      setError("Sem conexão. Verifique sua internet e tente de novo.");
    } finally {
      setBusy(false);
    }
  }

  const reorder = (nextIds: string[]) =>
    run(() =>
      fetch("/api/contacts/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: nextIds }),
      }),
    );

  const removeItem = (id: string) => {
    setConfirmId(null);
    return run(() => fetch(`/api/contacts/${id}`, { method: "DELETE" }));
  };

  if (items.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <ul className="flex flex-col gap-2" aria-busy={busy}>
        {items.map((item, index) => {
          if (item.id === editingId) {
            return (
              <li key={item.id}>
                <Card className="animate-fade-up">
                  <ContactForm
                    initial={item}
                    defaultHolder={displayName}
                    onDone={() => setEditingId(null)}
                    onCancel={() => setEditingId(null)}
                  />
                </Card>
              </li>
            );
          }

          const style = CONTACT_STYLE[item.type];
          const { title, subtitle } = describeContact(item);

          if (item.id === confirmId) {
            return (
              <li key={item.id}>
                <Card className="flex flex-col gap-3 border-danger/40!">
                  <p className="text-sm">
                    Apagar <strong>{title}</strong> do seu cartão?
                  </p>
                  <div className="flex gap-2">
                    <Button variant="secondary" className="min-h-10" onClick={() => setConfirmId(null)}>
                      Cancelar
                    </Button>
                    <Button variant="danger" className="min-h-10" icon="trash" onClick={() => removeItem(item.id)}>
                      Apagar
                    </Button>
                  </div>
                </Card>
              </li>
            );
          }

          return (
            <li key={item.id}>
              <Card padding="p-3" className="flex items-center gap-3">
                <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${style.tile}`}>
                  <Icon name={style.icon} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{title}</p>
                  <p className="truncate text-sm text-muted">{subtitle}</p>
                </div>
                <div className="flex shrink-0 items-center">
                  <div className="flex flex-col">
                    <IconAction
                      icon="arrowUp"
                      label={`Mover ${title} para cima`}
                      disabled={busy || index === 0}
                      onClick={() => reorder(moveId(ids, index, -1))}
                    />
                    <IconAction
                      icon="arrowDown"
                      label={`Mover ${title} para baixo`}
                      disabled={busy || index === ids.length - 1}
                      onClick={() => reorder(moveId(ids, index, 1))}
                    />
                  </div>
                  <IconAction icon="edit" label={`Editar ${title}`} disabled={busy} onClick={() => setEditingId(item.id)} />
                  <IconAction
                    icon="trash"
                    label={`Apagar ${title}`}
                    tone="danger"
                    disabled={busy}
                    onClick={() => setConfirmId(item.id)}
                  />
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
