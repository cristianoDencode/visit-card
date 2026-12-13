import { fail, ok } from "@/lib/http";
import { getCardAccess } from "@/server/card-access";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(request: Request, { params }: Ctx) {
  const { slug } = await params;
  const token = new URL(request.url).searchParams.get("t");

  const access = await getCardAccess(slug, token);
  if (access.status !== "ok") return fail(404, "NOT_FOUND", "Cartão não encontrado");

  return ok(access.card);
}
