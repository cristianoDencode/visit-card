#!/usr/bin/env node
// Smoke test end-to-end da API contra servidor rodante (default http://localhost:3000).
// Uso: npm run smoke   (override base: API_BASE=https://staging.example.com npm run smoke)
const BASE = process.env.API_BASE || "http://localhost:3000";
let cookie = "";
let failures = 0;

async function call(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    redirect: "manual",
  });
  const set = res.headers.getSetCookie?.() ?? [];
  for (const c of set) {
    const pair = c.split(";")[0];
    cookie = pair.endsWith("=") ? "" : pair;
  }
  const type = res.headers.get("content-type") || "";
  const data = type.includes("json") ? await res.json() : await res.text();
  return { status: res.status, type, data };
}

function check(name, cond) {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}`);
  if (!cond) failures++;
}

const stamp = Date.now();
const email = `smoke+${stamp}@teste.com`;
const slug = `smoke-${stamp}`;

// 1. register -> 201
const reg = await call("POST", "/api/auth/register", { email, password: "smokepw123", displayName: "Smoke" });
check("1. register -> 201", reg.status === 201 && !!reg.data?.data?.user && cookie !== "");

// 2. me -> 200
const me = await call("GET", "/api/auth/me");
check("2. me -> 200", me.status === 200 && !!me.data?.data?.profile);

// 3. PUT profile with slug -> 200
const prof = await call("PUT", "/api/profile", {
  displayName: me.data?.data?.profile?.displayName ?? "Smoke",
  headline: "QA smoke",
  slug,
});
check(`3. PUT profile slug=${slug} -> 200`, prof.status === 200 && prof.data?.data?.slug === slug);

// 4. POST contacts phone -> 201, value 5521999998888
const phone = await call("POST", "/api/contacts", { type: "phone", value: "(21) 99999-8888" });
check("4. POST phone -> 201 + value 5521999998888", phone.status === 201 && phone.data?.data?.value === "5521999998888");

// 5. POST contacts instagram -> 201
const insta = await call("POST", "/api/contacts", { type: "instagram", value: "@smoke" });
check("5. POST instagram -> 201", insta.status === 201 && !!insta.data?.data?.id);

// 6. POST contacts email "x" -> 400
const badEmail = await call("POST", "/api/contacts", { type: "email", value: "x" });
check("6. POST email 'x' -> 400", badEmail.status === 400 && !!badEmail.data?.error);

// 7. GET contacts -> 2 items
const list = await call("GET", "/api/contacts");
check("7. GET contacts -> 2 items", list.status === 200 && list.data?.data?.length === 2);

// 8. reorder invertido -> 200, primeiro item = instagram
const ids = (list.data?.data ?? []).map((item) => item.id);
const reordered = await call("PUT", "/api/contacts/reorder", { ids: [...ids].reverse() });
const first = reordered.data?.data?.[0];
check("8. reorder reversed -> 200 + first is instagram", reordered.status === 200 && first?.type === "instagram");

// 9. PATCH first item label "Insta" -> 200
const patched = await call("PATCH", `/api/contacts/${first?.id}`, { type: first?.type, label: "Insta", value: first?.value });
check('9. PATCH first label "Insta" -> 200', patched.status === 200 && patched.data?.data?.label === "Insta");

// 10. GET /api/public/<slug> -> 200 + 2 items (no login needed)
const keepCookie = cookie;
cookie = "";
const pub = await call("GET", `/api/public/${slug}`);
check("10. GET public card -> 200 + 2 items", pub.status === 200 && pub.data?.data?.items?.length === 2);

// 11. GET /api/vcard/<slug> -> 200, text/vcard, BEGIN:VCARD
const vcard = await call("GET", `/api/vcard/${slug}`);
check("11. GET vcard -> 200 text/vcard BEGIN:VCARD", vcard.status === 200 && vcard.type.includes("text/vcard") && vcard.data.includes("BEGIN:VCARD"));

// 12. GET /api/qr/<slug> -> image/svg+xml
const qr = await call("GET", `/api/qr/${slug}`);
check("12. GET qr -> image/svg+xml", qr.status === 200 && qr.type.includes("image/svg+xml"));

// 13. DELETE item -> 200; DELETE again -> 404
cookie = keepCookie;
const del = await call("DELETE", `/api/contacts/${first?.id}`);
const delAgain = await call("DELETE", `/api/contacts/${first?.id}`);
check("13. DELETE -> 200, DELETE again -> 404", del.status === 200 && delAgain.status === 404);

// 15. Pix (CPF formatado) -> 201, valor normalizado
const pixRes = await call("POST", "/api/contacts", {
  type: "pix",
  value: JSON.stringify({ keyType: "cpf", key: "529.982.247-25", city: "Rio de Janeiro" }),
});
check(
  "15. POST pix -> 201 + chave normalizada",
  pixRes.status === 201 && JSON.parse(pixRes.data?.data?.value ?? "{}").key === "52998224725",
);

// 16. Pix com CPF inválido -> 400 com mensagem clara
const badPix = await call("POST", "/api/contacts", { type: "pix", value: JSON.stringify({ keyType: "cpf", key: "123" }) });
check("16. POST pix CPF inválido -> 400 'CPF inválido'", badPix.status === 400 && badPix.data?.error?.message === "CPF inválido");

// 17. Dados bancários -> 201
const bankRes = await call("POST", "/api/contacts", {
  type: "bank",
  value: JSON.stringify({ bank: "Nubank (260)", agency: "0001", account: "12345-6", accountType: "checking", holder: "Smoke" }),
});
check("17. POST bank -> 201", bankRes.status === 201);

// 18. QR Pix -> SVG; QR Pix de item inexistente -> 404
const pixQr = await call("GET", `/api/qr/${slug}?pix=${pixRes.data?.data?.id}`);
const pixQrMissing = await call("GET", `/api/qr/${slug}?pix=${bankRes.data?.data?.id}`);
check("18. QR pix -> svg; item não-pix -> 404", pixQr.type.includes("image/svg+xml") && pixQrMissing.status === 404);

// 19. vCard não exporta Pix nem banco
const vcard2 = await call("GET", `/api/vcard/${slug}`);
check("19. vCard sem Pix/banco", typeof vcard2.data === "string" && !vcard2.data.includes("52998224725") && !vcard2.data.includes("Nubank"));

// 20. Injeção de linha no vCard -> 400
const inject = await call("POST", "/api/contacts", { type: "website", value: "https://a.com/\r\nEMAIL:x@evil.com" });
check("20. valor com quebra de linha -> 400", inject.status === 400);

// 21. CSRF: POST vindo de outra origem -> 403
const csrf = await fetch(BASE + "/api/contacts", {
  method: "POST",
  headers: { "Content-Type": "text/plain", Origin: "https://evil.example", Cookie: cookie },
  body: JSON.stringify({ type: "email", value: "csrf@evil.com" }),
});
check("21. CSRF de outra origem -> 403", csrf.status === 403);

// 22. Headers de segurança na página pública
const page = await fetch(BASE + `/c/${slug}`);
check(
  "22. CSP + nosniff + frame-ancestors",
  (page.headers.get("content-security-policy") ?? "").includes("frame-ancestors 'none'") &&
    page.headers.get("x-content-type-options") === "nosniff",
);

// 23-28. Cartão privado com links temporários
const owner = cookie;

// 23. privado: sem token -> 404
const priv = await call("PUT", "/api/profile/visibility", { visibility: "private" });
cookie = "";
const privPub = await call("GET", `/api/public/${slug}`);
cookie = owner;
check("23. privado sem token -> 404", priv.status === 200 && privPub.status === 404);

// 24. criar link 1h -> 201 com ?t=
const link = await call("POST", "/api/share-links", { duration: "1h", label: "smoke" });
const token = link.data?.data?.token ?? "";
check("24. POST share-link -> 201 + url com ?t=", link.status === 201 && (link.data?.data?.url ?? "").includes(`?t=${token}`));

// 25. visitante com token: public 200, vcard 200, qr 200
cookie = "";
const withTok = await call("GET", `/api/public/${slug}?t=${token}`);
const vcardTok = await call("GET", `/api/vcard/${slug}?t=${token}`);
const qrTok = await call("GET", `/api/qr/${slug}?t=${token}`);
cookie = owner;
check(
  "25. com token -> public 200 + vcard 200 + qr 200",
  withTok.status === 200 && vcardTok.status === 200 && qrTok.status === 200,
);

// 26. duração inválida -> 400
const badLink = await call("POST", "/api/share-links", { duration: "2h" });
check("26. duration inválida -> 400", badLink.status === 400);

// 27. revogar -> token deixa de funcionar
const revoke = await call("DELETE", `/api/share-links/${link.data?.data?.id}`);
cookie = "";
const afterRevoke = await call("GET", `/api/public/${slug}?t=${token}`);
cookie = owner;
check("27. revogado -> 404", revoke.status === 200 && afterRevoke.status === 404);

// 28. volta para público
const pubAgain = await call("PUT", "/api/profile/visibility", { visibility: "public" });
cookie = "";
const openAgain = await call("GET", `/api/public/${slug}`);
cookie = owner;
check("28. público de novo -> 200", pubAgain.status === 200 && openAgain.status === 200);

// 14. logout -> 200; me -> 401
const out = await call("POST", "/api/auth/logout");
const meAfter = await call("GET", "/api/auth/me");
check("14. logout -> 200, me -> 401", out.status === 200 && meAfter.status === 401);

console.log(failures ? `\nSMOKE: FAIL (${failures})` : "\nSMOKE: PASS");
process.exit(failures ? 1 : 0);
