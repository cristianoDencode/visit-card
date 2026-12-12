import { fail } from "@/lib/http";
import { getCardUrl } from "@/lib/app-url";
import { buildVCard } from "@/lib/vcard";
import { getPublicCardBySlug } from "@/server/repositories/profiles";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(request: Request, { params }: Ctx) {
  const { slug } = await params;

  const card = await getPublicCardBySlug(slug);
  if (!card) return fail(404, "NOT_FOUND", "Cartão não encontrado");

  const itemId = new URL(request.url).searchParams.get("item");
  let items = card.items;
  if (itemId) {
    items = card.items.filter((item) => item.id === itemId);
    if (items.length === 0) return fail(404, "NOT_FOUND", "Contato não encontrado");
  }

  const vcf = buildVCard({
    displayName: card.displayName,
    headline: card.headline,
    items,
    cardUrl: itemId ? undefined : getCardUrl(card.slug),
  });

  return new Response(vcf, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${card.slug}.vcf"`,
      "Cache-Control": "no-store",
    },
  });
}
