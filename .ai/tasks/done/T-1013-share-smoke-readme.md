---
id: T-1013
title: Smoke test do fluxo privado + README
epic: E10-private-share
agent: coder
depends: [T-1012]
skill: testing-vitest
estimate: S
---

# T-1013 — Smoke test e documentação do modo privado

## Objetivo
`npm run smoke` cobre o modo privado de ponta a ponta. O README explica o recurso e lembra de rodar a migration no deploy.

## Ler antes (máx 4)
- `scripts/smoke.mjs`
- `README.md` (só a parte de funcionalidades e deploy: use grep)
- `.ai/context/api-contract.md` (seção "Compartilhamento privado")

## Arquivos
- editar: `scripts/smoke.mjs`
- editar: `README.md`

## Passos
1. Em `smoke.mjs`, ANTES do bloco "// 14. logout" (ainda logado, `cookie` válido), adicione os passos 23–28.
   Use `const owner = cookie;` para guardar o login e `cookie = "";` para simular visitante, e `cookie = owner;` para voltar.
   ```js
   // 23. privado: sem token -> 404
   const priv = await call("PUT", "/api/profile/visibility", { visibility: "private" });
   cookie = ""; const privPub = await call("GET", `/api/public/${slug}`); cookie = owner;
   check("23. privado sem token -> 404", priv.status === 200 && privPub.status === 404);

   // 24. criar link 1h -> 201 com ?t=
   const link = await call("POST", "/api/share-links", { duration: "1h", label: "smoke" });
   const token = link.data?.data?.token ?? "";
   check("24. POST share-link -> 201 + url com ?t=", link.status === 201 && (link.data?.data?.url ?? "").includes(`?t=${token}`));

   // 25. visitante com token: public 200, vcard 200
   cookie = "";
   const withTok = await call("GET", `/api/public/${slug}?t=${token}`);
   const vcardTok = await call("GET", `/api/vcard/${slug}?t=${token}`);
   cookie = owner;
   check("25. com token -> public 200 + vcard 200", withTok.status === 200 && vcardTok.status === 200);

   // 26. duração inválida -> 400
   const badLink = await call("POST", "/api/share-links", { duration: "2h" });
   check("26. duration inválida -> 400", badLink.status === 400);

   // 27. revogar -> token deixa de funcionar
   const revoke = await call("DELETE", `/api/share-links/${link.data?.data?.id}`);
   cookie = ""; const afterRevoke = await call("GET", `/api/public/${slug}?t=${token}`); cookie = owner;
   check("27. revogado -> 404", revoke.status === 200 && afterRevoke.status === 404);

   // 28. volta para público
   const pubAgain = await call("PUT", "/api/profile/visibility", { visibility: "public" });
   cookie = ""; const openAgain = await call("GET", `/api/public/${slug}`); cookie = owner;
   check("28. público de novo -> 200", pubAgain.status === 200 && openAgain.status === 200);
   ```
   Atenção: a função `call` sobrescreve `cookie` quando a resposta tem `Set-Cookie`; as rotas acima não mandam, então ok.
2. Rode: `node .ai/scripts/dev-server.mjs start` → `npm run smoke` → tudo PASS → `node .ai/scripts/dev-server.mjs stop`.
3. `README.md`: adicione uma seção curta "Cartão privado (links temporários)" com: o que faz (Público vs Só com link;
   validades 1h/24h/7d/30d; revogar; contador de acessos), o limite (quem abriu pode salvar o contato/print) e
   no deploy: **rodar `npm run db:migrate` (migration 003) antes de publicar**.

## Verificação
```bash
node .ai/scripts/verify.mjs
npm run smoke
```

## Critérios de aceite
- [x] passos 23–28 no smoke e `npm run smoke` → `SMOKE: PASS`
- [x] README com a seção nova e o aviso da migration
- [x] `node .ai/scripts/verify.mjs` passa

## Notas de entrega
- `scripts/smoke.mjs`: steps 23-28 (private 404, create link, token -> public/vcard/qr 200, bad duration 400, revoke -> 404, back to public 200). `npm run smoke` -> SMOKE: PASS (28 checks).
- `README.md`: section 'Cartão privado (links temporários)' + deploy step 2 now says to re-run db:migrate for new migrations (003).
- `node .ai/scripts/verify.mjs --build` -> PASS (typecheck, lint, test, build).
