---
title: Normalizar telefone (Brasil)
keywords: telefone phone normalizar dígitos DDI 55 DDD whatsapp formato e164 máscara formatar exibir
---
Guardar: só dígitos com DDI. Ex: `(21) 99999-8888` → `5521999998888`.
```ts
export function normalizePhone(input: string): string {
  const hasPlus = input.trim().startsWith("+");
  const digits = input.replace(/\D/g, "");
  if (!hasPlus && (digits.length === 10 || digits.length === 11)) return `55${digits}`;
  return digits;
}
```
Se o usuário digitou `+`, ele já informou o DDI: não prefixe 55.
Válido: 10 a 15 dígitos após normalizar.
Exibir (BR, 13 dígitos): `+55 (21) 99999-8888`. Para outros, `+<dígitos>`.
Links: `tel:+5521999998888`, `https://wa.me/5521999998888` (wa.me sem +, sem espaços).
