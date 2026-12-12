---
title: Vitest setup e uso
keywords: vitest test teste describe it expect config alias @ vitest.config.ts npm test run
---
Instalar: `npm i -D vitest`. Script: `"test": "vitest run"`.
`vitest.config.ts`:
```ts
import { defineConfig } from "vitest/config";
import path from "node:path";
export default defineConfig({
  test: { environment: "node", include: ["src/**/*.test.ts"] },
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
});
```
Sem testes ainda → `vitest run` falha com "No test files found". Use `vitest run --passWithNoTests` no script.
