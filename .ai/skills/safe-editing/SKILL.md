---
name: safe-editing
description: Técnica para editar arquivos com segurança e sem quebrar código. Use sempre que for alterar um arquivo existente ou quando uma edição falhar.
---

# Edição segura

1. **Leia antes.** Sempre `read` o arquivo antes de `edit`. O texto de busca precisa ser IDÊNTICO (espaços, aspas).
2. **Trecho único.** No `edit`, use um trecho que aparece UMA vez. Inclua 1–2 linhas vizinhas.
3. **Pequeno.** Prefira várias edições pequenas a uma enorme.
4. **Arquivo novo ou < 60 linhas?** Reescreva inteiro com `write` (mais seguro que vários edits).
5. **Depois de editar:** rode `npx tsc --noEmit` (ou o teste do arquivo).
6. **Edit falhou ("not found")?** Releia o arquivo. O conteúdo mudou ou você errou a indentação.
7. **Imports:** ao usar algo novo, adicione o import no topo. Ao remover uso, remova o import.
8. **JSON** (package.json, tsconfig): depois de editar, valide com
   `node -e "JSON.parse(require('fs').readFileSync('package.json','utf8'))"`.
9. **Nunca** apague arquivo inteiro para "começar de novo" sem ler o que havia.
