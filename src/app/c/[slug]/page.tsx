import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getCardAccess } from "@/server/card-access";
import { PublicContactButton } from "@/components/PublicContactButton";
import { BankCard, PixCard } from "@/components/PaymentCards";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Avatar } from "@/components/Avatar";
import { ShareViewBeacon } from "@/components/ShareViewBeacon";
import { buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { getContactTypeInfo } from "@/lib/contact-types";
import { parseBankValue, parsePixValue } from "@/lib/payment";
import { buildPixPayload } from "@/lib/pix";
import { withToken } from "@/lib/share-link";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ t?: string | string[] }>;
};

export const instant = false;

async function readToken(searchParams: Props["searchParams"]): Promise<string | null> {
  const { t } = await searchParams;
  return typeof t === "string" ? t : null;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const access = await getCardAccess(slug, await readToken(searchParams));
  if (access.status === "not_found") return { title: "Cartão não encontrado" };
  // Private card without access: never reveal the owner's name.
  if (access.status === "denied") return { title: "Cartão privado", robots: { index: false, follow: false } };
  const card = access.card;
  return {
    title: `${card.displayName} — Cartão`,
    description: card.headline || `Contatos de ${card.displayName}`,
    // Cards may hold Pix/bank data: shared by QR/link, not indexed by search engines.
    robots: { index: false, follow: false },
  };
}

function PrivateCardNotice() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-4 py-16 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-surface-2 text-muted">
        <Icon name="lock" />
      </span>
      <h1 className="text-xl font-bold">Cartão privado</h1>
      <p className="text-muted text-pretty">
        Este link expirou, foi revogado ou não é válido. Peça um novo link para quem te enviou o cartão.
      </p>
    </main>
  );
}

export default async function PublicCardPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const token = await readToken(searchParams);
  const access = await getCardAccess(slug, token);
  if (access.status === "not_found") notFound();
  if (access.status === "denied") return <PrivateCardNotice />;
  const card = access.card;

  const contacts = card.items.filter((item) => getContactTypeInfo(item.type).group !== "payment");
  const payments = card.items.filter((item) => getContactTypeInfo(item.type).group === "payment");

  return (
    <div className="relative flex flex-1 flex-col">
      {access.via === "token" && token && <ShareViewBeacon token={token} />}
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
          <a href={withToken(`/api/vcard/${card.slug}`, token)} className={buttonClass("primary", "mt-4 w-full")}>
            <Icon name="userPlus" /> Salvar contato
          </a>
        </section>

        {contacts.length > 0 && (
          <section aria-label="Contatos" className="flex animate-fade-up flex-col gap-2 [animation-delay:60ms]">
            {contacts.map((item) => (
              <PublicContactButton key={item.id} slug={card.slug} item={item} token={token} />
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
                return (
                  <PixCard
                    key={item.id}
                    slug={card.slug}
                    itemId={item.id}
                    title={title}
                    pix={pix}
                    payload={payload}
                    token={token}
                  />
                );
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
