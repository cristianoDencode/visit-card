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
