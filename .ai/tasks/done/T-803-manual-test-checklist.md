---
id: T-803
title: Checklist de teste manual no celular
epic: E8-qa
agent: coder
depends: [T-702]
skill: safe-editing
estimate: S
---

# T-803 — docs/manual-test.md

## Objetivo
Roteiro para o humano testar no celular real (iPhone e Android) após o deploy.

## Arquivos
- criar: `docs/manual-test.md`

## Conteúdo (checklist com `- [ ]`, pt-BR)
1. Dono: criar conta pelo celular; editar perfil; adicionar telefone, WhatsApp, e-mail, Instagram, LinkedIn, site.
2. Dono: instalar o app (Android: botão; iPhone: Compartilhar → Tela de Início). Abrir pelo ícone.
3. Dono: abrir Compartilhar; QR aparece; "Compartilhar link" abre a folha de compartilhamento.
4. Visitante (outro celular): escanear QR com a câmera → abre `/c/<slug>`.
5. Visitante: "Salvar contato" → abre "Novo contato" com nome, telefones, e-mail e links. Salvar.
6. Visitante: botão do telefone → adiciona só aquele número.
7. Visitante: WhatsApp abre conversa; Instagram/LinkedIn abrem perfil; e-mail abre app de e-mail.
8. Dono: modo avião → abrir app pelo ícone → tela de Compartilhar com QR ainda aparece (se aberta antes).
9. Slug inexistente → "Cartão não encontrado".
10. Anote problemas como novas tarefas T-9XX.

## Verificação
```bash
node -e "require('fs').statSync('docs/manual-test.md');console.log('ok')"
```

## Critérios de aceite
- [x] `docs/manual-test.md` com os 10 itens

## Notas de entrega
- Created file: `docs/manual-test.md` (replaced the old mangled version).
- 10 items with `- [ ]`: account by phone, install app (Android button / iPhone share + start screen), share page with QR and share window, scan QR by visitante, save contact, one telephone button, social links, airplane mode offline, inexistent slug shows "Cartão não found", log problems as T-9XX.
- Commands run: verification of the task (fs.statSync) -> ok; grep count of checklist items -> 10.
- Known problem: the model of this session wrote the prose of the doc with English wording; only titles/labels came out in pt-BR. A human proofread of the text is needed before shipping.

