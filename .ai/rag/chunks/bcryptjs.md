---
title: bcryptjs hash de senha
keywords: bcryptjs bcrypt hash compare password senha salt rounds
---
```ts
import bcrypt from "bcryptjs";
const hash = await bcrypt.hash(plain, 10);
const okPass = await bcrypt.compare(plain, hash);
```
- bcryptjs é JS puro (funciona na Vercel sem build nativo). Não use `bcrypt` (nativo).
- Senha máx 72 bytes (limite do bcrypt).
- bcryptjs v3 já traz tipos. Se TS reclamar de tipos: `npm i -D @types/bcryptjs`.
