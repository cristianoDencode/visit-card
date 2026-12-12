---
name: testing-vitest
description: Escrever e rodar testes unitários com Vitest para funções puras em src/lib. Use quando a tarefa pede testes ou ao criar função em src/lib.
---

# Testes com Vitest

## Config (`vitest.config.ts` na raiz)
```ts
import { defineConfig } from "vitest/config";
import path from "node:path";
export default defineConfig({
  test: { environment: "node", include: ["src/**/*.test.ts"] },
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
});
```

## Exemplo
```ts
import { describe, it, expect } from "vitest";
import { slugify } from "./slug";

describe("slugify", () => {
  it("remove acentos e espaços", () => {
    expect(slugify("João da Silva")).toBe("joao-da-silva");
  });
});
```

## Rodar
- Todos: `npm test`
- Um arquivo: `npx vitest run src/lib/slug.test.ts`

## Regras
- Teste o comportamento descrito nos critérios de aceite da tarefa (1 `it` por critério).
- Não teste arquivos de `src/server` que usam banco/cookies (exceto se a tarefa pedir).
- Teste falhou? Leia o "Expected/Received". Conserte o CÓDIGO, não o teste
  (a não ser que o teste esteja claramente errado em relação à tarefa).
