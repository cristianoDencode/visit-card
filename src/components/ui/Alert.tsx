import type { ReactNode } from "react";
import { Icon } from "./Icon";

const tones = {
  danger: { box: "border-danger/30 bg-danger-soft text-danger", icon: "info" as const, role: "alert" },
  success: { box: "border-success/30 bg-success-soft text-success", icon: "check" as const, role: "status" },
  info: { box: "border-border bg-surface-2 text-muted", icon: "info" as const, role: "note" },
};

export function Alert({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  const t = tones[tone];
  return (
    <div role={t.role} className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-sm ${t.box}`}>
      <Icon name={t.icon} className="mt-px size-[18px]" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
