import { ok } from "@/lib/http";
import { SHARE_TOKEN_REGEX } from "@/lib/share-link";
import { recordShareLinkView } from "@/server/repositories/share-links";

// POST /api/share-links/view { token } — sent by the browser when a temporary link is opened.
// Counted here (not while rendering the page) so link-preview bots and repeated renders don't count.
// Always answers ok: it reveals nothing about the token.
export async function POST(request: Request) {
  let token = "";
  try {
    const body: unknown = await request.json();
    if (body && typeof body === "object" && "token" in body && typeof body.token === "string") {
      token = body.token;
    }
  } catch {
    /* invalid JSON: nothing to count */
  }
  if (SHARE_TOKEN_REGEX.test(token)) await recordShareLinkView(token, new Date().toISOString());
  return ok({ ok: true });
}
