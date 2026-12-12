# Projeto: visit-card (cartão de visita digital)

## Problema
Uma pessoa quer passar seus contatos (telefone, WhatsApp, e-mail, redes sociais) para outra.
Em vez de ditar, ela mostra um **QR code**. Quem escaneia abre um link com uma **lista de botões**.
Cada botão ADICIONA o contato ao celular (vCard) ou ABRE a rede social.

## Personas
- **Dono do cartão (owner)**: cria conta, cadastra contatos pelo celular (PWA), mostra o QR code.
- **Visitante (visitor)**: escaneia o QR, vê a página pública, toca nos botões. NÃO precisa de conta.

## Funcionalidades do MVP
1. Cadastro e login (e-mail + senha).
2. Perfil: nome de exibição, título (ex: "Designer"), slug (link público `/c/<slug>`).
3. Itens de contato: tipo (phone, whatsapp, email, instagram, linkedin, ...), rótulo, valor, ordem.
4. Página pública `/c/<slug>`:
   - Botão grande "Salvar contato" → baixa vCard com TODOS os dados → celular abre "Adicionar contato".
   - Lista de botões, um por item:
     - phone → vCard só com nome + aquele telefone (adiciona aos contatos)
     - whatsapp → abre `https://wa.me/<numero>`
     - email → `mailto:`
     - redes sociais / site → abre a URL
5. Tela "Compartilhar": QR code do link público, copiar link, botão "Compartilhar" (Web Share API), baixar QR.
6. PWA: instalável no celular (manifest + service worker), tela de compartilhar funciona offline depois de aberta uma vez.
7. API REST (JSON) para tudo acima.

## Fora do MVP (não fazer agora)
- Vários cartões por usuário, upload de avatar, temas, analytics, recuperação de senha, login social.

## Deploy
Vercel. Banco SQLite via **libSQL/Turso** em produção (ver `architecture.md`, seção Banco).
