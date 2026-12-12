import { redirect } from "next/navigation";
import { requireUser } from "@/server/auth";
import { getProfileByUserId } from "@/server/repositories/profiles";
import { getCardUrl } from "@/lib/app-url";
import { SharePanel } from "@/components/SharePanel";
import { InstallButton } from "@/components/InstallButton";
import { PageHeader } from "@/components/PageHeader";

// Reads the session cookie (runtime data): blocking route by design.
export const instant = false;

export const metadata = { title: "Compartilhar" };

export default async function DashboardSharePage() {
  const user = await requireUser();
  if (!user) redirect("/login");

  const profile = await getProfileByUserId(user.id);
  if (!profile) return <p className="text-sm text-muted">Perfil não encontrado.</p>;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Compartilhar" description="Mostre o QR code ou envie o link do seu cartão." />
      <SharePanel
        slug={profile.slug}
        url={getCardUrl(profile.slug)}
        name={profile.displayName}
        headline={profile.headline}
      />
      <InstallButton />
    </div>
  );
}
