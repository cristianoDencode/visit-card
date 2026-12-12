---
id: T-801
title: Smoke test da API (scripts/smoke.mjs)
epic: E8-qa
agent: coder
depends: [T-407, T-404]
skill: nextjs-route-handler
estimate: M
---

# T-801 — Teste ponta a ponta da API

## Objetivo
Um script que exercita a API inteira contra o servidor rodando e diz PASS/FAIL.

## Ler antes
- `.ai/context/api-contract.md`
- `.ai/scripts/api.mjs` (como lidar com cookie)

## Arquivos
- criar: `scripts/smoke.mjs`
- editar: `package.json` (script `"smoke": "node scripts/smoke.mjs"`)

## Estrutura
```js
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
// ... passos ...
console.log(failures ? `\nSMOKE: FAIL (${failures})` : "\nSMOKE: PASS");
process.exit(failures ? 1 : 0);
```

## Passos a checar (e-mail único: `smoke+${Date.now()}@teste.com`)
1. register → 201
2. me → 200
3. PUT profile com slug `smoke-${Date.now()}` → 200
4. POST contacts phone `(21) 99999-8888` → 201 e value `5521999998888`
5. POST contacts instagram `@smoke` → 201
6. POST contacts email `x` → 400
7. GET contacts → 2 itens
8. reorder invertido → 200 e primeiro item agora é o instagram
9. PATCH primeiro item label "Insta" → 200
10. GET /api/public/<slug> → 200 e 2 itens
11. GET /api/vcard/<slug> → status 200, type contém `text/vcard`, texto contém `BEGIN:VCARD`
12. GET /api/qr/<slug> → type `image/svg+xml`
13. DELETE um item → 200; DELETE de novo → 404
14. logout → 200; me → 401

## Verificação
```bash
npm run db:migrate
node .ai/scripts/dev-server.mjs start
npm run smoke
node .ai/scripts/dev-server.mjs stop
```

## Critérios de aceite
- [x] `npm run smoke` imprime `SMOKE: PASS`
- [x] Os 14 passos está cobertos

## Notas de entrega
- Created scripts/smoke.mjs: the call() helper keeps the session cookie across requests (a Set-Cookie pair ending in "=" = logged out) and returns {status, type, data}.
- Script covers steps 1-14 exactly: register/me/PUT profile slug smoke-<ts>/phone (21) 99999-8888 -> 5521999998888/instagram @smoke/email x -> 400/GET contacts = 2/reorder reversed (first = instagram)/PATCH label Insta/public card = 2 items/vcard text/vcard + BEGIN:VCARD/qr image/svg+xml/DELETE 200 then 404/logout 200 + me 401.
- Steps 10-12 run with the cookie cleared on purpose (public routes must work without login); cookie restored before step 13.
- Unique email smoke+<Date.now()>@teste.com so reruns never hit 409 on register.
- package.json: added "smoke": "node scripts/smoke.mjs".
- Commands: npm run db:migrate, node .ai/scripts/dev-server.mjs start, npm run smoke (SMOKE: PASS, 14 PASS lines), node .ai/scripts/dev-server.mjs stop, node .ai/scripts/verify.mjs (PASS).
- Note: dev-server.mjs start returns before Next answers; wait ~5s before calling the API.
