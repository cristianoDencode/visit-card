import { redirect } from "next/navigation";
import Link from "next/link";
import { requireUser } from "@/server/auth";
import { LogoutButton } from "@/components/LogoutButton";
import { DashboardNav } from "@/components/DashboardNav";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Icon } from "@/components/ui/Icon";

// cacheComponents: true -> session read (cookies) is runtime data; this segment may block.
export const instant = false;

export default async function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  const user = await requireUser();
  if (!user) redirect("/login");

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-border bg-bg/80 pt-[env(safe-area-inset-top)] backdrop-blur-lg">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3 px-4 py-3">
          <Link href="/dashboard" className="flex min-w-0 items-center gap-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-fg">
              <Icon name="qr" className="size-[18px]" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm leading-tight font-semibold">Visit Card</span>
              <span className="block truncate text-xs leading-tight text-muted">{user.email}</span>
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-md px-4 pt-5 pb-[calc(6rem+env(safe-area-inset-bottom))]">
        {children}
      </main>
      <DashboardNav />
    </>
  );
}
