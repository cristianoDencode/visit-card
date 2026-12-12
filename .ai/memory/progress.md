# Progresso (gerado por task.mjs — não edite)

Concluído: 47/47 (100%) | doing: 0 | blocked: 0 | backlog: 0

## doing

## blocked

## backlog

## done
- T-001 Criar o app Next.js na raiz do projeto
- T-002 Instalar dependências e ajustar scripts, tsconfig e eslint  (depende: T-001)
- T-003 Configurar Vitest, .env.example e pasta data  (depende: T-002)
- T-101 Criar migration inicial do banco  (depende: T-003)
- T-102 Script de migração (npm run db:migrate)  (depende: T-101)
- T-103 Cliente do banco (src/server/db.ts)  (depende: T-102)
- T-104 Repositório de usuários  (depende: T-103, T-201)
- T-105 Repositório de perfis  (depende: T-104, T-202)
- T-106 Repositório de itens de contato  (depende: T-105)
- T-107 Consulta do cartão público por slug  (depende: T-106)
- T-201 Tipos do domínio, helpers HTTP e URL do app  (depende: T-003)
- T-202 Função slugify com testes  (depende: T-201)
- T-203 Normalizar, validar e formatar telefone  (depende: T-201)
- T-204 Catálogo de tipos de contato (labels, normalização, links)  (depende: T-203)
- T-205 Schemas zod de validação da API  (depende: T-202, T-204)
- T-206 Gerador de vCard com testes  (depende: T-204)
- T-301 Hash de senha e sessão JWT em cookie  (depende: T-104)
- T-302 requireUser (usuário logado atual)  (depende: T-301)
- T-303 POST /api/auth/register  (depende: T-302, T-105, T-205)
- T-304 POST /api/auth/login  (depende: T-303)
- T-305 POST /api/auth/logout e GET /api/auth/me  (depende: T-304)
- T-401 GET e PUT /api/profile  (depende: T-305)
- T-402 GET e POST /api/contacts  (depende: T-401, T-106)
- T-403 PATCH e DELETE /api/contacts/[id]  (depende: T-402)
- T-404 PUT /api/contacts/reorder  (depende: T-403)
- T-405 GET /api/public/[slug]  (depende: T-107, T-305)
- T-406 GET /api/vcard/[slug] (baixar contato)  (depende: T-405, T-206)
- T-407 GET /api/qr/[slug] (imagem do QR code)  (depende: T-405)
- T-501 Layout base, componentes UI e landing page  (depende: T-003)
- T-502 Páginas de login e cadastro  (depende: T-501, T-305)
- T-503 Layout protegido do dashboard com navegação e sair  (depende: T-502)
- T-504 Tela de perfil (nome, título, link)  (depende: T-503, T-401)
- T-505 Tela de contatos - listar e adicionar  (depende: T-504, T-402)
- T-506 Contatos - editar, apagar e mudar ordem  (depende: T-505, T-403, T-404)
- T-507 Tela Compartilhar (QR code, copiar, compartilhar, baixar)  (depende: T-503, T-407)
- T-508 Página pública do cartão /c/[slug]  (depende: T-501, T-406)
- T-601 Ícones do app (SVG + PNGs gerados)  (depende: T-501)
- T-602 Manifest PWA e metadados de app  (depende: T-601)
- T-603 Service worker, página offline e registro  (depende: T-602)
- T-604 Botão "Instalar app" e dica para iPhone  (depende: T-603, T-507)
- T-701 README do projeto (rodar local e deploy)  (depende: T-508)
- T-702 Build de produção limpo  (depende: T-604, T-506)
- T-801 Smoke test da API (scripts/smoke.mjs)  (depende: T-407, T-404)
- T-802 Revisão de segurança e qualidade  (depende: T-801, T-702)
- T-803 Checklist de teste manual no celular  (depende: T-702)
- T-901 Logout deve revogar JWT sessions (denylist in DB)  (depende: T-802)
- T-902 Rate limit login/register (brute force)  (depende: T-802)
