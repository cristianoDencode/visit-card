"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { buttonClass, type ButtonVariant } from "@/components/ui/Button";

async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers / insecure contexts.
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const done = document.execCommand("copy");
    area.remove();
    return done;
  }
}

type Props = {
  text: string;
  label?: string;
  copiedLabel?: string;
  variant?: ButtonVariant | "icon";
  className?: string;
  ariaLabel?: string;
};

export function CopyButton({
  text,
  label = "Copiar",
  copiedLabel = "Copiado!",
  variant = "secondary",
  className = "",
  ariaLabel,
}: Props) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function copy() {
    if (!(await writeClipboard(text))) return;
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  }

  const status = (
    <span className="sr-only" role="status" aria-live="polite">
      {copied ? copiedLabel : ""}
    </span>
  );

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={copy}
        aria-label={ariaLabel ?? label}
        title={copied ? copiedLabel : label}
        className={`grid size-10 shrink-0 place-items-center rounded-xl transition-colors active:scale-95 ${
          copied ? "bg-success-soft text-success" : "text-muted hover:bg-surface-2 hover:text-fg"
        } ${className}`}
      >
        <Icon name={copied ? "check" : "copy"} className="size-[18px]" />
        {status}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={ariaLabel}
      className={buttonClass(variant, `${copied ? "!border-success/40 !bg-success-soft !text-success" : ""} ${className}`)}
    >
      <Icon name={copied ? "check" : "copy"} className="size-5" />
      {copied ? copiedLabel : label}
      {status}
    </button>
  );
}
