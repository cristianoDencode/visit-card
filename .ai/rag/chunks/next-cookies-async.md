---
title: cookies() e headers() são async
keywords: cookies headers async await next/headers cookie set delete get session
---
```ts
import { cookies } from "next/headers";
const store = await cookies();
store.get("vc_session")?.value;
store.set("vc_session", token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 2592000, secure: process.env.NODE_ENV === "production" });
store.delete("vc_session");
```
- `set`/`delete` só funcionam em Route Handler ou Server Action (não em Server Component de página).
- Para ler em página/layout: pode usar `get` normalmente.
