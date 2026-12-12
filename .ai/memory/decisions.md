---
title: Decisões de arquitetura (ADR curto)
keywords: decisão decisões arquitetura por que escolha adr turso libsql jose bcryptjs middleware orm
---
# Decisões

| # | Decisão | Motivo |
|---|---|---|
| D1 | SQLite via `@libsql/client`; Turso em produção | Vercel não tem disco persistente; libSQL mantém SQL/cliente iguais em dev e prod |
| D2 | SQL puro, sem ORM | Menos abstração = menos erros para modelo pequeno; schema pequeno |
| D3 | Auth própria (bcryptjs + jose em cookie) | Auth.js é grande e muda entre versões; aqui são ~80 linhas previsíveis |
| D4 | Sem middleware/proxy; guarda no `dashboard/layout.tsx` e `requireUser()` nas APIs | `middleware.ts` virou `proxy.ts` no Next 16; evitar divergência de versão |
| D5 | vCard 3.0 servido por rota `/api/vcard/[slug]` | Compatível com iOS e Android; "clicou → adicionar contato" |
| D6 | 1 usuário = 1 perfil no MVP | Simplicidade. Multi-cartão fica para depois |
| D7 | Service worker escrito à mão (`public/sw.js`), sem next-pwa | Dependências de PWA para Next costumam quebrar entre versões |
| D8 | Tarefas minúsculas + 1 sessão por tarefa | Modelo local IQ1_M tem pouca capacidade e contexto: foco e contexto limpo |
