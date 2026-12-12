import { redirect } from "next/navigation";
import { getAppUrl } from "@/lib/app-url";
import { requireUser } from "@/server/auth";
import { getProfileByUserId } from "@/server/repositories/profiles";
import { ProfileForm } from "@/components/ProfileForm";
import { PageHeader } from "@/components/PageHeader";

// Reads the session cookie (runtime data): blocking route by design.
export const instant = false;

export const metadata = { title: "Perfil" };

export default async function DashboardPage() {
  const user = await requireUser();
  if (!user) redirect("/login");

  const profile = await getProfileByUserId(user.id);
  if (!profile) return <p className="text-sm text-muted">Perfil não encontrado.</p>;

  return (
    <>
      <PageHeader title="Seu perfil" description="É assim que as pessoas veem seu cartão." />
      <ProfileForm profile={profile} appUrl={getAppUrl()} />
    </>
  );
}
