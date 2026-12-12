---
title: Respostas em Route Handlers
keywords: Response json status headers route handler api ok fail content-type vcard svg png download content-disposition
---
```ts
return Response.json({ data }, { status: 201 });
return new Response(svgText, { headers: { "Content-Type": "image/svg+xml" } });
return new Response(new Uint8Array(pngBuffer), { headers: { "Content-Type": "image/png" } });
```
Neste projeto use `ok()`/`fail()` de `@/lib/http` para JSON.
Download: header `Content-Disposition: attachment; filename="arquivo.vcf"`.
Sem cache: `Cache-Control: no-store`.
