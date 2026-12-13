import { redirect } from "next/navigation";
import { requireUser } from "@/server/auth";
import { getProfileByUserId } from "@/server/repositories/profiles";
import { getCardUrl, getShareUrl } from "@/lib/app-url";
import { listActiveShareLinks } from "@/server/repositories/share-links";
import { SharePanel } from "@/components/SharePanel";
import { InstallButton } from "@/components/InstallButton";
import { PageHeader } from "@/components/PageHeader";
import { VisibilityToggle } from "@/components/VisibilityToggle";
import { ShareLinksPanel } from "@/components/ShareLinksPanel";
import { Alert } from "@/components/ui/Alert";

// Reads the session cookie (runtime data): blocking route by design.
export const instant = false;

export const metadata = { title: "Compartilhar" };

export default async function DashboardSharePage() {
  const user = await requireUser();
  if (!user) redirect("/login");

  const profile = await getProfileByUserId(user.id);
  if (!profile) return <p className="text-sm text-muted">Perfil não encontrado.</p>;

  const links =
    profile.visibility === "private"
      ? (await listActiveShareLinks(profile.id, new Date().toISOString())).map((link) => ({
          ...link,
          url: getShareUrl(profile.slug, link.token),
        }))
      : [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Compartilhar" description="Mostre o QR code ou envie o link do seu cartão." />
      <VisibilityToggle visibility={profile.visibility} />
      {profile.visibility === "public" ? (
        <SharePanel
          url={getCardUrl(profile.slug)}
          qrSrc={`/api/qr/${profile.slug}`}
          downloadHref={`/api/qr/${profile.slug}?format=png`}
          downloadName={`qr-${profile.slug}.png`}
          name={profile.displayName}
          headline={profile.headline}
        />
      ) : (
        <>
          <Alert tone="info">
            Seu cartão está privado: o link /c/{profile.slug} sem token não abre para ninguém além de você. Gere um
            link temporário abaixo.
          </Alert>
          <ShareLinksPanel name={profile.displayName} headline={profile.headline} initialLinks={links} />
        </>
      )}
      <InstallButton />
    </div>
  );
}
