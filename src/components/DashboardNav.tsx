"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/Icon";

const LINKS: Array<{ href: string; label: string; icon: IconName }> = [
  { href: "/dashboard", label: "Perfil", icon: "user" },
  { href: "/dashboard/contacts", label: "Contatos", icon: "list" },
  { href: "/dashboard/share", label: "Compartilhar", icon: "qr" },
];

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Menu principal"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg"
    >
      <ul className="mx-auto grid max-w-md grid-cols-3">
        {LINKS.map((link) => {
          const active = pathname === link.href;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors ${
                  active ? "text-primary" : "text-muted hover:text-fg"
                }`}
              >
                <span
                  className={`grid h-7 w-12 place-items-center rounded-full transition-colors ${
                    active ? "bg-primary-soft" : ""
                  }`}
                >
                  <Icon name={link.icon} className="size-5" />
                </span>
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
