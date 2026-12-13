"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/Alert";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { ProfileVisibility } from "@/lib/types";

const OPTIONS: Array<{ id: ProfileVisibility; icon: IconName; title: string; text: string }> = [
  { id: "public", icon: "website", title: "Público", text: "Qualquer pessoa com o link ou QR" },
  { id: "private", icon: "lock", title: "Só com link", text: "Links com validade que você gera" },
];

export function VisibilityToggle({ visibility }: { visibility: ProfileVisibility }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function choose(next: ProfileVisibility) {
    if (next === visibility || saving) return;
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/profile/visibility", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visibility: next }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error?.message ?? "Erro ao salvar");
        return;
      }
      router.refresh();
    } catch {
      setError("Sem conexão. Verifique sua internet e tente de novo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <div className="flex flex-col gap-3">
        <h2 className="font-semibold">Quem pode ver seu cartão</h2>
        <div className="grid grid-cols-2 gap-2">
          {OPTIONS.map((option) => {
            const selected = option.id === visibility;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={selected}
                disabled={saving}
                onClick={() => choose(option.id)}
                className={buttonClass(
                  selected ? "primary" : "secondary",
                  "flex-col gap-1 px-3 py-3 text-center",
                )}
              >
                <Icon name={option.icon} className="size-5" />
                <span className="text-sm font-semibold">{option.title}</span>
                <span className="text-xs font-normal opacity-80">{option.text}</span>
              </button>
            );
          })}
        </div>
        {error && <Alert tone="danger">{error}</Alert>}
      </div>
    </Card>
  );
}
