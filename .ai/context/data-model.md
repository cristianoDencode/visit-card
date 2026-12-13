# Modelo de dados (SQLite)

```sql
CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS profiles (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  slug         TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  headline     TEXT NOT NULL DEFAULT '',
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS contact_items (
  id         TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type       TEXT NOT NULL,
  label      TEXT NOT NULL DEFAULT '',
  value      TEXT NOT NULL,
  position   INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contact_items_profile ON contact_items(profile_id, position);

CREATE TABLE IF NOT EXISTS _migrations (
  name       TEXT PRIMARY KEY,
  applied_at TEXT NOT NULL
);
```

## Tipos TypeScript (em `src/lib/types.ts`)
```ts
export const CONTACT_TYPE_IDS = [
  "phone", "whatsapp", "email", "website",
  "instagram", "linkedin", "facebook", "tiktok", "x", "youtube", "github", "telegram",
  "pix", "bank",
] as const;
export type ContactType = (typeof CONTACT_TYPE_IDS)[number];

export type User = { id: string; email: string; createdAt: string };
export type Profile = {
  id: string; userId: string; slug: string;
  displayName: string; headline: string;
  createdAt: string; updatedAt: string;
};
export type ContactItem = {
  id: string; profileId: string; type: ContactType;
  label: string; value: string; position: number; createdAt: string;
};
export type PublicCard = {
  slug: string; displayName: string; headline: string;
  items: Array<Pick<ContactItem, "id" | "type" | "label" | "value">>;
};
```

## Regras
- 1 usuário = 1 perfil (MVP). Perfil é criado junto com o cadastro.
- `slug`: 3–40 chars, `[a-z0-9-]`, único. Gerado do nome no cadastro (com sufixo se repetido).
- `value` guarda o dado "cru": telefone só dígitos com DDI (`5521999998888`), usuário de rede (`fulano`) ou URL.
- `position`: ordem na tela, começa em 0.
- `pix` e `bank` (grupo "payment"): `value` é JSON canônico, validado/normalizado em `src/lib/payment.ts`.
  - pix: `{"keyType":"cpf|cnpj|email|phone|random","key":"...","city":""}` (cpf/cnpj só dígitos/maiúsculas, phone `+55...`).
  - bank: `{"bank","agency","account","accountType":"checking|savings|payment","holder"}`. Sem CPF/CNPJ do titular.
  - Não entram no vCard. QR Pix (BR Code estático) em `src/lib/pix.ts`.
- Nenhum valor/label/nome aceita caracteres de controle (evita injeção de linha no vCard).

## Compartilhamento privado (E10 — links com validade)
Migration `db/migrations/003_share_links.sql`:
```sql
ALTER TABLE profiles ADD COLUMN visibility TEXT NOT NULL DEFAULT 'public';

CREATE TABLE IF NOT EXISTS share_links (
  id             TEXT PRIMARY KEY,
  profile_id     TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  token          TEXT NOT NULL UNIQUE,
  label          TEXT NOT NULL DEFAULT '',
  created_at     TEXT NOT NULL,
  expires_at     TEXT NOT NULL,
  view_count     INTEGER NOT NULL DEFAULT 0,
  last_viewed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_share_links_profile ON share_links(profile_id, expires_at);
```

Tipos (em `src/lib/types.ts`):
```ts
export type ProfileVisibility = "public" | "private";
// Profile ganha: visibility: ProfileVisibility;
export type ShareLink = {
  id: string; profileId: string; token: string; label: string;
  createdAt: string; expiresAt: string; viewCount: number; lastViewedAt: string | null;
};
export type ShareLinkView = ShareLink & { url: string }; // url = getShareUrl(slug, token)
```

Regras:
- `visibility = 'public'` (padrão): `/c/<slug>` abre para qualquer pessoa (comportamento antigo).
- `visibility = 'private'`: o cartão só abre com `?t=<token>` válido, ou para o próprio dono logado (preview).
- Token: 16 bytes aleatórios em base64url = 22 chars `[A-Za-z0-9_-]` (`generateShareToken` em `src/lib/share-link.ts`).
  Guardado em texto puro: só dá acesso de leitura ao cartão, que está no mesmo banco.
- Link ativo = `expires_at > agora` (datas ISO UTC: comparar strings funciona). Validades: `1h`, `24h`, `7d`, `30d`, `never` ("Sem prazo": `expires_at = NEVER_EXPIRES_AT = 9999-12-31T23:59:59.999Z`).
- Revogar = `DELETE` da linha. Links expirados do perfil são apagados ao criar um novo.
- Máximo de 50 links ativos por perfil (`MAX_ACTIVE_SHARE_LINKS`).
- `view_count`/`last_viewed_at`: contados pelo NAVEGADOR (`ShareViewBeacon` → `POST /api/share-links/view`), não no render da página:
  robôs de prévia (WhatsApp/Telegram) não rodam JS e o render pode acontecer 2x. Nenhum dado do visitante é guardado (sem IP, sem user-agent).
