---
title: jose JWT (assinar e verificar)
keywords: jose jwt SignJWT jwtVerify HS256 token session secret expiration sub payload
---
```ts
import { SignJWT, jwtVerify } from "jose";
const key = new TextEncoder().encode(process.env.AUTH_SECRET);
const token = await new SignJWT({ sub: userId }).setProtectedHeader({ alg: "HS256" })
  .setIssuedAt().setExpirationTime("30d").sign(key);
const { payload } = await jwtVerify(token, key);   // lança erro se inválido/expirado
payload.sub
```
Sempre envolva `jwtVerify` em try/catch e retorne null em erro.
