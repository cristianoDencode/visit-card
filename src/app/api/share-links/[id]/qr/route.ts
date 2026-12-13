import QRCode from "qrcode";
import { fail } from "@/lib/http";
import { getShareUrl } from "@/lib/app-url";
import { isShareLinkActive } from "@/lib/share-link";
import { requireUser } from "@/server/auth";
import { getProfileByUserId } from "@/server/repositories/profiles";
import { findShareLink } from "@/server/repositories/share-links";

type Ctx = { params: Promise<{ id: string }> };

// GET /api/share-links/:id/qr            -> QR of the temporary link (SVG), owner only
// GET /api/share-links/:id/qr?format=png -> same, PNG download
export async function GET(request: Request, { params }: Ctx) {
  const user = await requireUser();
  if (!user) return fail(401, "UNAUTHORIZED", "Faça login");

  const profile = await getProfileByUserId(user.id);
  if (!profile) return fail(404, "NOT_FOUND", "Perfil não encontrado");

  const { id } = await params;
  const link = await findShareLink(id, profile.id);
  if (!link || !isShareLinkActive(link.expiresAt)) return fail(404, "NOT_FOUND", "Link não encontrado");

  const text = getShareUrl(profile.slug, link.token);

  if (new URL(request.url).searchParams.get("format") === "png") {
    const png = await QRCode.toBuffer(text, {
      type: "png",
      margin: 2,
      width: 1024,
      errorCorrectionLevel: "M",
    });
    return new Response(new Uint8Array(png), {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="qr-${profile.slug}-link.png"`,
        "Cache-Control": "private, no-store",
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
      "Cache-Control": "private, no-store",
    },
  });
}
