import { redirect } from "next/navigation";
import { requireUser } from "@/server/auth";
import { getProfileByUserId } from "@/server/repositories/profiles";
import { listContactItems } from "@/server/repositories/contact-items";
import { AddContactPanel } from "@/components/AddContactPanel";
import { ContactList } from "@/components/ContactList";
import { PageHeader } from "@/components/PageHeader";

// Reads the session cookie (runtime data): blocking route by design.
export const instant = false;

export const metadata = { title: "Contatos" };

const MAX_ITEMS = 30;

export default async function DashboardContactsPage() {
  const user = await requireUser();
  if (!user) redirect("/login");

  const profile = await getProfileByUserId(user.id);
  if (!profile) return <p className="text-sm text-muted">Perfil não encontrado.</p>;

  const items = await listContactItems(profile.id);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Contatos"
        description={
          items.length === 0
            ? "Adicione telefones, redes sociais, Pix e dados bancários."
            : `${items.length} ${items.length === 1 ? "item" : "itens"} no cartão · use as setas para ordenar.`
        }
      />
      <ContactList items={items} displayName={profile.displayName} />
      <AddContactPanel
        key={items.length === 0 ? "empty" : "filled"}
        empty={items.length === 0}
        limitReached={items.length >= MAX_ITEMS}
        displayName={profile.displayName}
      />
    </div>
  );
}
