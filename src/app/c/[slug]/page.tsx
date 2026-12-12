import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getPublicCardBySlug } from "@/server/repositories/profiles";
import { PublicContactButton } from "@/components/PublicContactButton";
import { BankCard, PixCard } from "@/components/PaymentCards";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Avatar } from "@/components/Avatar";
import { buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { getContactTypeInfo } from "@/lib/contact-types";
import { parseBankValue, parsePixValue } from "@/lib/payment";
import { buildPixPayload } from "@/lib/pix";

type Props = { params: Promise<{ slug: string }> };

export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const card = await getPublicCardBySlug(slug);
  if (!card) return { title: "Cartão não encontrado" };
  return {
    title: `${card.displayName} — Cartão`,
    description: card.headline || `Contatos de ${card.displayName}`,
    // Cards may hold Pix/bank data: shared by QR/link, not indexed by search engines.
    robots: { index: false, follow: false },
  };
}

export default async function PublicCardPage({ params }: Props) {
  const { slug } = await params;
  const card = await getPublicCardBySlug(slug);
  if (!card) notFound();

  const contacts = card.items.filter((item) => getContactTypeInfo(item.type).group !== "payment");
  const payments = card.items.filter((item) => getContactTypeInfo(item.type).group === "payment");

  return (
    <div className="relative flex flex-1 flex-col">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-44 bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 sm:h-52"
      />
      <div className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 z-10">
        <ThemeToggle className="border-white/30 bg-white/15 text-white backdrop-blur hover:bg-white/25" />
      </div>

      <main className="relative mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pt-24 pb-10 sm:pt-28">
        <section className="flex animate-fade-up flex-col items-center gap-1 rounded-3xl border border-border bg-surface px-5 pb-5 text-center shadow-card">
          <Avatar name={card.displayName} size="lg" className="-mt-12 ring-4 ring-surface" />
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-balance">{card.displayName}</h1>
          {card.headline && <p className="text-muted text-pretty">{card.headline}</p>}
          <a href={`/api/vcard/${card.slug}`} className={buttonClass("primary", "mt-4 w-full")}>
            <Icon name="userPlus" /> Salvar contato
          </a>
        </section>

        {contacts.length > 0 && (
          <section aria-label="Contatos" className="flex animate-fade-up flex-col gap-2 [animation-delay:60ms]">
            {contacts.map((item) => (
              <PublicContactButton key={item.id} slug={card.slug} item={item} />
            ))}
          </section>
        )}

        {payments.length > 0 && (
          <section aria-labelledby="pay-title" className="flex animate-fade-up flex-col gap-2 [animation-delay:120ms]">
            <h2 id="pay-title" className="px-1 text-xs font-semibold tracking-wide text-muted uppercase">
              Pagamento
            </h2>
            {payments.map((item) => {
              const title = item.label || getContactTypeInfo(item.type).label;
              if (item.type === "pix") {
                const pix = parsePixValue(item.value);
                if (!pix) return null;
                const payload = buildPixPayload({ key: pix.key, name: card.displayName, city: pix.city });
                return <PixCard key={item.id} slug={card.slug} itemId={item.id} title={title} pix={pix} payload={payload} />;
              }
              const bank = parseBankValue(item.value);
              return bank ? <BankCard key={item.id} title={title} bank={bank} /> : null;
            })}
          </section>
        )}

        {card.items.length === 0 && (
          <p className="text-center text-sm text-muted">Este cartão ainda não tem contatos.</p>
        )}

        <footer className="mt-auto pt-4 text-center">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
            <Icon name="qr" className="size-4" /> Crie seu cartão grátis
          </Link>
        </footer>
      </main>
    </div>
  );
}
