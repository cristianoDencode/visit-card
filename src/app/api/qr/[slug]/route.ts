import QRCode from "qrcode";
import { fail } from "@/lib/http";
import { getCardUrl } from "@/lib/app-url";
import { parsePixValue } from "@/lib/payment";
import { buildPixPayload } from "@/lib/pix";
import { getCardAccess } from "@/server/card-access";

type Ctx = { params: Promise<{ slug: string }> };

// GET /api/qr/:slug            -> QR of the public card URL (SVG)
// GET /api/qr/:slug?format=png -> same, PNG download
// GET /api/qr/:slug?pix=<id>   -> QR of the Pix "copia e cola" of that item (SVG)
// Private cards need ?t=<token> (or the owner's session), like every public route.
export async function GET(request: Request, { params }: Ctx) {
  const { slug } = await params;
  const search = new URL(request.url).searchParams;

  const access = await getCardAccess(slug, search.get("t"));
  if (access.status !== "ok") return fail(404, "NOT_FOUND", "Cartão não encontrado");
  const card = access.card;

  const pixId = search.get("pix");

  let text = getCardUrl(card.slug);
  // Only a public card may be cached by shared caches.
  let cacheControl = access.via === "public" ? "public, max-age=3600" : "private, no-store";

  if (pixId) {
    const item = card.items.find((entry) => entry.id === pixId && entry.type === "pix");
    const pix = item ? parsePixValue(item.value) : null;
    if (!pix) return fail(404, "NOT_FOUND", "Pix não encontrado");
    text = buildPixPayload({ key: pix.key, name: card.displayName, city: pix.city });
    // The owner may change the key at any time: never serve a stale Pix QR.
    cacheControl = "no-store";
  }

  if (!pixId && search.get("format") === "png") {
    const png = await QRCode.toBuffer(text, {
      type: "png",
      margin: 2,
      width: 1024,
      errorCorrectionLevel: "M",
    });
    return new Response(new Uint8Array(png), {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="qr-${card.slug}.png"`,
        "Cache-Control": cacheControl,
      },
    });
  }

  const svg = await QRCode.toString(text, {
    type: "svg",
    margin: 2,
    width: 512,
    errorCorrectionLevel: "M",
  });
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": cacheControl,
    },
  });
}
