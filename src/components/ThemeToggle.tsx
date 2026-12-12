"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "@/components/ui/Icon";

// Must stay in sync with THEME_SCRIPT in src/app/layout.tsx.
const STORAGE_KEY = "vc-theme";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

const getSnapshot = () => document.documentElement.classList.contains("dark");
const getServerSnapshot = () => null;

export function ThemeToggle({ className = "" }: { className?: string }) {
  const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    } catch {
      /* private mode: theme just won't persist */
    }
  }

  const label = isDark ? "Usar tema claro" : "Usar tema escuro";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`grid size-10 place-items-center rounded-xl border border-border bg-surface text-fg transition-colors hover:bg-surface-2 active:scale-95 ${className}`}
    >
      {isDark === null ? (
        <span className="size-5" />
      ) : (
        <Icon name={isDark ? "sun" : "moon"} className="size-5" />
      )}
    </button>
  );
}
