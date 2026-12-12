---
title: zod para validar entrada
keywords: zod schema safeParse validation z.object z.string email min max regex enum infer issues
---
```ts
import { z } from "zod";
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("E-mail inválido").max(254),
  password: z.string().min(8, "Mínimo 8 caracteres").max(72),
});
export type LoginInput = z.infer<typeof loginSchema>;

const parsed = loginSchema.safeParse(body);
if (!parsed.success) parsed.error.issues[0]?.message;
else parsed.data.email;
```
- `.partial()` deixa todos os campos opcionais (bom para PATCH).
- `z.enum(["phone","email"])`. `z.array(z.string()).min(1)`.
- Ordem importa: `z.string().trim().toLowerCase().email()` (transforma antes de validar).
- Em zod v4 `z.string().email()` ainda funciona (também existe `z.email()`).
