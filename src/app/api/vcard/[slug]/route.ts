import { fail } from "@/lib/http";
import { getCardUrl, getShareUrl } from "@/lib/app-url";
import { buildVCard } from "@/lib/vcard";
import { getCardAccess } from "@/server/card-access";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(request: Request, { params }: Ctx) {
  const { slug } = await params;
  const search = new URL(request.url).searchParams;
  const token = search.get("t");

  const access = await getCardAccess(slug, token);
  if (access.status !== "ok") return fail(404, "NOT_FOUND", "Cartão não encontrado");
  const card = access.card;

  const itemId = search.get("item");
  let items = card.items;
  if (itemId) {
    items = card.items.filter((item) => item.id === itemId);
    if (items.length === 0) return fail(404, "NOT_FOUND", "Contato não encontrado");
  }

  const cardUrl =
    access.via === "token" && token ? getShareUrl(card.slug, token) : getCardUrl(card.slug);

  const vcf = buildVCard({
    displayName: card.displayName,
    headline: card.headline,
    items,
    cardUrl: itemId ? undefined : cardUrl,
  });

  return new Response(vcf, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${card.slug}.vcf"`,
      "Cache-Control": "no-store",
    },
  });
}
