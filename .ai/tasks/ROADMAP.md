# ROADMAP

Ordem de execução = menor ID cuja dependência já está em `done/` (`node .ai/scripts/task.mjs next`).
Estimativa: S = pequena (1–2 arquivos), M = média (2–3 arquivos).

## Caminho crítico
```
T-001 → T-002 → T-003 ─┬→ T-101 → T-102 → T-103 ─┐
                       ├→ T-201 → T-202/T-203 → T-204 → T-205/T-206
                       │                         T-104 → T-105 → T-106 → T-107
                       │                                  T-301 → T-302 → T-303 → T-304 → T-305
                       │                                  T-401 → T-402 → T-403 → T-404 / T-405 → T-406 / T-407
                       └→ T-501 → T-502 → T-503 → T-504 → T-505 → T-506 ; T-507 ; T-508
                                  T-601 → T-602 → T-603 → T-604
                                  T-701, T-702 (build) → T-801 (smoke) → T-802 (review) ; T-803
```

## Marcos
- **M1 — API pronta** (T-001…T-407): dá para cadastrar e montar o cartão via `api.mjs`.
- **M2 — App usável** (T-501…T-508): fluxo completo no navegador.
- **M3 — PWA + deploy** (T-601…T-702): instalável e na Vercel.
- **M4 — Qualidade** (T-801…T-803).

## E0-setup — Setup do projeto

| ID | Tarefa | Depende de | Agente | Est. |
|---|---|---|---|---|
| T-001 | Criar o app Next.js na raiz do projeto | — | coder | S |
| T-002 | Instalar dependências e ajustar scripts, tsconfig e eslint | T-001 | coder | S |
| T-003 | Configurar Vitest, .env.example e pasta data | T-002 | coder | S |

## E1-banco — Banco de dados (libSQL/SQLite)

| ID | Tarefa | Depende de | Agente | Est. |
|---|---|---|---|---|
| T-101 | Criar migration inicial do banco | T-003 | coder | S |
| T-102 | Script de migração (npm run db:migrate) | T-101 | coder | S |
| T-103 | Cliente do banco (src/server/db.ts) | T-102 | coder | S |
| T-104 | Repositório de usuários | T-103, T-201 | coder | S |
| T-105 | Repositório de perfis | T-104, T-202 | coder | M |
| T-106 | Repositório de itens de contato | T-105 | coder | M |
| T-107 | Consulta do cartão público por slug | T-106 | coder | S |

## E2-lib — Funções puras (lib)

| ID | Tarefa | Depende de | Agente | Est. |
|---|---|---|---|---|
| T-201 | Tipos do domínio, helpers HTTP e URL do app | T-003 | coder | S |
| T-202 | Função slugify com testes | T-201 | coder | S |
| T-203 | Normalizar, validar e formatar telefone | T-201 | coder | S |
| T-204 | Catálogo de tipos de contato (labels, normalização, links) | T-203 | coder | M |
| T-205 | Schemas zod de validação da API | T-202, T-204 | coder | M |
| T-206 | Gerador de vCard com testes | T-204 | coder | M |

## E3-auth — Autenticação

| ID | Tarefa | Depende de | Agente | Est. |
|---|---|---|---|---|
| T-301 | Hash de senha e sessão JWT em cookie | T-104 | coder | S |
| T-302 | requireUser (usuário logado atual) | T-301 | coder | S |
| T-303 | POST /api/auth/register | T-302, T-105, T-205 | coder | M |
| T-304 | POST /api/auth/login | T-303 | coder | S |
| T-305 | POST /api/auth/logout e GET /api/auth/me | T-304 | coder | S |

## E4-api — API REST

| ID | Tarefa | Depende de | Agente | Est. |
|---|---|---|---|---|
| T-401 | GET e PUT /api/profile | T-305 | coder | S |
| T-402 | GET e POST /api/contacts | T-401, T-106 | coder | S |
| T-403 | PATCH e DELETE /api/contacts/[id] | T-402 | coder | S |
| T-404 | PUT /api/contacts/reorder | T-403 | coder | S |
| T-405 | GET /api/public/[slug] | T-107, T-305 | coder | S |
| T-406 | GET /api/vcard/[slug] (baixar contato) | T-405, T-206 | coder | S |
| T-407 | GET /api/qr/[slug] (imagem do QR code) | T-405 | coder | S |

## E5-ui — Interface

| ID | Tarefa | Depende de | Agente | Est. |
|---|---|---|---|---|
| T-501 | Layout base, componentes UI e landing page | T-003 | coder | M |
| T-502 | Páginas de login e cadastro | T-501, T-305 | coder | M |
| T-503 | Layout protegido do dashboard com navegação e sair | T-502 | coder | S |
| T-504 | Tela de perfil (nome, título, link) | T-503, T-401 | coder | M |
| T-505 | Tela de contatos - listar e adicionar | T-504, T-402 | coder | M |
| T-506 | Contatos - editar, apagar e mudar ordem | T-505, T-403, T-404 | coder | M |
| T-507 | Tela Compartilhar (QR code, copiar, compartilhar, baixar) | T-503, T-407 | coder | M |
| T-508 | Página pública do cartão /c/[slug] | T-501, T-406 | coder | M |

## E6-pwa — PWA

| ID | Tarefa | Depende de | Agente | Est. |
|---|---|---|---|---|
| T-601 | Ícones do app (SVG + PNGs gerados) | T-501 | coder | S |
| T-602 | Manifest PWA e metadados de app | T-601 | coder | S |
| T-603 | Service worker, página offline e registro | T-602 | coder | M |
| T-604 | Botão "Instalar app" e dica para iPhone | T-603, T-507 | coder | S |

## E7-deploy — Deploy

| ID | Tarefa | Depende de | Agente | Est. |
|---|---|---|---|---|
| T-701 | README do projeto (rodar local e deploy) | T-508 | coder | S |
| T-702 | Build de produção limpo | T-604, T-506 | debugger | M |

## E8-qa — Qualidade

| ID | Tarefa | Depende de | Agente | Est. |
|---|---|---|---|---|
| T-801 | Smoke test da API (scripts/smoke.mjs) | T-407, T-404 | coder | M |
| T-802 | Revisão de segurança e qualidade | T-801, T-702 | reviewer | M |
| T-803 | Checklist de teste manual no celular | T-702 | coder | S |

## E10-private-share — Cartão privado com links temporários

Desenho: `.ai/context/architecture.md` (seção E10), `.ai/context/data-model.md`, `.ai/context/api-contract.md`.

```
T-1001 → T-1002 → T-1003 → T-1004 → T-1005 → T-1006 → T-1007
       → T-1008 → T-1009 → T-1010 → T-1011 → T-1012 → T-1013   (linear: uma por sessão)
```

| ID | Tarefa | Depende de | Agente | Est. |
|---|---|---|---|---|
| T-1001 | Migration 003 + tipos + visibility no repositório de perfis | — | coder | S |
| T-1002 | lib share-link (token, validade, withToken) + getShareUrl | T-1001 | coder | S |
| T-1003 | Schemas zod shareLinkSchema e visibilitySchema | T-1002 | coder | S |
| T-1004 | Repositório share-links | T-1003 | coder | M |
| T-1005 | getCardAccess + /api/public com token | T-1004 | coder | M |
| T-1006 | /api/vcard e /api/qr com token | T-1005 | coder | M |
| T-1007 | API /api/share-links (GET, POST, DELETE) | T-1006 | coder | M |
| T-1008 | API QR do link + PUT /api/profile/visibility | T-1007 | coder | S |
| T-1009 | Página pública com token, tela "privado" e SW | T-1008 | coder | M |
| T-1010 | SharePanel genérico + seletor Público/Privado | T-1009 | coder | M |
| T-1011 | ShareLinksPanel: gerar link e mostrar QR | T-1010 | coder | M |
| T-1012 | ShareLinksPanel: lista, acessos e revogar | T-1011 | coder | M |
| T-1013 | Smoke test do fluxo privado + README | T-1012 | coder | S |
| T-1014 | Validade "Sem prazo" (link fixo com hash) | T-1013 | coder | S |
