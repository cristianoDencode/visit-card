---
title: Formato vCard 3.0
keywords: vcard vcf contato adicionar contato celular BEGIN:VCARD FN N TEL EMAIL URL escape CRLF text/vcard iphone android
---
- Versão 3.0, linhas com `\r\n`, começa `BEGIN:VCARD`, `VERSION:3.0`, termina `END:VCARD`.
- Obrigatórios: `N:` e `FN:`. Use `N:;<nome completo>;;;` e `FN:<nome completo>`.
- `TEL;TYPE=CELL:+5521999998888`, `EMAIL;TYPE=INTERNET:x@y.com`, `URL:https://...`, `TITLE:...`, `NOTE:...`.
- Escape (só em campos de TEXTO: N, FN, TITLE, NOTE): `\` vira `\\`, `,` vira `\,`, `;` vira `\;`, quebra de linha vira `\n`. TEL, EMAIL e URL vão sem escape.
- Em código JS: `s.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\r?\n/g, "\\n")`
- Content-Type: `text/vcard; charset=utf-8`. iOS Safari abre "Adicionar contato"; Android baixa e abre no app Contatos.
- Arquivo completo exemplo na skill `vcard-contacts`.
