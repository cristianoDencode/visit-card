---
title: redirect e notFound
keywords: redirect notFound next/navigation 404 not-found login guard dashboard layout useRouter push refresh
---
Server:
```ts
import { redirect, notFound } from "next/navigation";
if (!user) redirect("/login");
if (!card) notFound();   // renderiza not-found.tsx mais próximo
```
Client:
```ts
import { useRouter } from "next/navigation";  // NÃO "next/router"
const router = useRouter(); router.push("/dashboard"); router.refresh();
```
`redirect()` lança exceção internamente: não coloque dentro de try/catch.
