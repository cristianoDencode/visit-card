import type { ReactNode } from "react";

type Props = {
  className?: string;
  padding?: string;
  children: ReactNode;
};

export function Card({ className = "", padding = "p-4", children }: Props) {
  return (
    <div className={`rounded-2xl border border-border bg-surface shadow-card ${padding} ${className}`}>
      {children}
    </div>
  );
}
