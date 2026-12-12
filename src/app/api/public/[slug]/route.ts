import { fail, ok } from "@/lib/http";
import { getPublicCardBySlug } from "@/server/repositories/profiles";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: Ctx) {
  const { slug } = await params;

  const card = await getPublicCardBySlug(slug);
  if (!card) return fail(404, "NOT_FOUND", "Cartão não encontrado");

  return ok(card);
}
