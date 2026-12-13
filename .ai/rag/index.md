# Índice RAG (gerado por `node .ai/scripts/rag.mjs --index`)

| Arquivo | Título | Palavras-chave |
|---|---|---|
| .ai/rag/chunks/bcryptjs.md | bcryptjs hash de senha | bcryptjs bcrypt hash compare password senha salt rounds |
| .ai/rag/chunks/create-next-app-nonempty.md | create-next-app em pasta que já tem arquivos | create-next-app init bootstrap pasta não vazia conflicts directory contains files mover temp setup projeto |
| .ai/rag/chunks/dev-server-testing.md | Testar a API com o servidor dev | npm run dev servidor localhost 3000 curl testar api smoke cookie background porta dev-server api.mjs login logado |
| .ai/rag/chunks/install-prompt.md | Botão "Instalar app" (beforeinstallprompt) | instalar app install prompt beforeinstallprompt pwa add to home screen ios safari compartilhar adicionar tela inicio |
| .ai/rag/chunks/jose-jwt.md | jose JWT (assinar e verificar) | jose jwt SignJWT jwtVerify HS256 token session secret expiration sub payload |
| .ai/rag/chunks/libsql-basics.md | @libsql/client básico | libsql createClient execute batch rows args sqlite query insert select update delete rowsAffected Row InValue undefined |
| .ai/rag/chunks/next-api-response.md | Respostas em Route Handlers | Response json status headers route handler api ok fail content-type vcard svg png download content-disposition |
| .ai/rag/chunks/next-cookies-async.md | cookies() e headers() são async | cookies headers async await next/headers cookie set delete get session |
| .ai/rag/chunks/next-env-vars.md | Variáveis de ambiente no Next | env process.env NEXT_PUBLIC .env.local .env.example AUTH_SECRET DATABASE_URL vercel environment variables |
| .ai/rag/chunks/next-params-promise.md | Next.js 15+ params e searchParams são Promise | params promise await slug id dynamic route page route handler searchParams next15 next16 Property does not exist on type |
| .ai/rag/chunks/next-redirect-notfound.md | redirect e notFound | redirect notFound next/navigation 404 not-found login guard dashboard layout useRouter push refresh |
| .ai/rag/chunks/next-use-client.md | Server Component vs Client Component ("use client") | use client server component useState useEffect onClick hooks server-only import client boundary hydration |
| .ai/rag/chunks/phone-normalization.md | Normalizar telefone (Brasil) | telefone phone normalizar dígitos DDI 55 DDD whatsapp formato e164 máscara formatar exibir |
| .ai/rag/chunks/private-share-links.md | Cartão privado e links temporários com token | privado private visibility share link token expira validade expires_at t query getCardAccess withToken share_links revog |
| .ai/rag/chunks/pwa-manifest-icons.md | Manifest PWA e ícones | pwa manifest manifest.ts webmanifest icons 192 512 maskable apple-touch-icon instalar standalone theme_color sharp |
| .ai/rag/chunks/qrcode-lib.md | Gerar QR code com a lib qrcode | qrcode qr code svg png toString toBuffer toDataURL gerar imagem baixar download |
| .ai/rag/chunks/service-worker.md | Service worker (public/sw.js) | service worker sw.js cache offline fetch install activate skipWaiting clients.claim network-first cache-first register |
| .ai/rag/chunks/slugify.md | slugify (texto para slug de URL) | slug slugify url acentos normalize NFD kebab unique sufixo |
| .ai/rag/chunks/vcard-format.md | Formato vCard 3.0 | vcard vcf contato adicionar contato celular BEGIN:VCARD FN N TEL EMAIL URL escape CRLF text/vcard iphone android |
| .ai/rag/chunks/vercel-sqlite-turso.md | SQLite na Vercel (por que Turso) | vercel sqlite serverless filesystem read-only ephemeral turso libsql deploy production database banco produção |
| .ai/rag/chunks/vitest-setup.md | Vitest setup e uso | vitest test teste describe it expect config alias @ vitest.config.ts npm test run |
| .ai/rag/chunks/web-share-clipboard.md | Compartilhar e copiar link (Web Share API, Clipboard) | navigator.share web share api compartilhar clipboard copiar link writeText fallback mobile |
| .ai/rag/chunks/windows-shell.md | Comandos no Windows (PowerShell/Git Bash) | windows powershell bash curl.exe rm cp mkdir env variável comando não encontrado path barra |
| .ai/rag/chunks/zod-basics.md | zod para validar entrada | zod schema safeParse validation z.object z.string email min max regex enum infer issues |
| .ai/skills/auth-session/SKILL.md | auth-session | Autenticação com e-mail/senha - hash bcryptjs, sessão JWT (jose) em cookie httpOnly, requireUser e proteção do dashboard |
| .ai/skills/debugging/SKILL.md | debugging | Procedimento para consertar erros de TypeScript, lint, testes, build do Next ou runtime. Use quando um comando de verifi |
| .ai/skills/nextjs-page/SKILL.md | nextjs-page | Criar páginas e componentes React no Next.js App Router com Tailwind, escolhendo entre Server e Client Component. Use em |
| .ai/skills/nextjs-route-handler/SKILL.md | nextjs-route-handler | Criar endpoints REST no Next.js App Router (src/app/api/**/route.ts) com validação zod, sessão e respostas padronizadas  |
| .ai/skills/pwa/SKILL.md | pwa | Transformar o app Next.js em PWA instalável - manifest.ts, ícones, service worker em public/sw.js e registro no client.  |
| .ai/skills/safe-editing/SKILL.md | safe-editing | Técnica para editar arquivos com segurança e sem quebrar código. Use sempre que for alterar um arquivo existente ou quan |
| .ai/skills/sqlite-repository/SKILL.md | sqlite-repository | Acesso ao banco SQLite/libSQL com @libsql/client e SQL puro; criar repositórios, migrations e mapear linhas para tipos.  |
| .ai/skills/task-workflow/SKILL.md | task-workflow | Ciclo de vida das tarefas em .ai/tasks (ver status, finalizar, bloquear, pausar). Use ao iniciar e ao terminar qualquer  |
| .ai/skills/testing-vitest/SKILL.md | testing-vitest | Escrever e rodar testes unitários com Vitest para funções puras em src/lib. Use quando a tarefa pede testes ou ao criar  |
| .ai/skills/vcard-contacts/SKILL.md | vcard-contacts | Gerar vCard (.vcf) para adicionar contato no celular e montar links de contato (tel, wa.me, mailto, redes sociais). Use  |
| .ai/context/api-contract.md | Contrato da API REST |  |
| .ai/context/architecture.md | Arquitetura |  |
| .ai/context/conventions.md | Convenções de código |  |
| .ai/context/data-model.md | Modelo de dados (SQLite) |  |
| .ai/context/project.md | Projeto: visit-card (cartão de visita digital) |  |
| .ai/context/stack.md | Stack e comandos |  |
| .ai/memory/decisions.md | Decisões de arquitetura (ADR curto) | decisão decisões arquitetura por que escolha adr turso libsql jose bcryptjs middleware orm |
| .ai/memory/lessons.md | Lições aprendidas (erros que já aconteceram) | lessons lições erro erros já vistos solução correção recorrente |
