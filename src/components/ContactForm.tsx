"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Input, Select } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { CONTACT_STYLE } from "@/components/contact-style";
import { CONTACT_TYPES, checkContactValue, getContactTypeInfo, type ContactGroup } from "@/lib/contact-types";
import {
  BANK_ACCOUNT_TYPES,
  BANK_ACCOUNT_TYPE_LABEL,
  formatPixKey,
  parseBankValue,
  parsePixValue,
  PIX_KEY_TYPES,
  PIX_KEY_TYPE_INFO,
  type BankAccountType,
  type PixKeyType,
} from "@/lib/payment";
import { formatPhone } from "@/lib/phone";
import type { ContactType } from "@/lib/types";

const GROUPS: Array<{ id: ContactGroup; label: string }> = [
  { id: "contact", label: "Contato" },
  { id: "social", label: "Redes sociais" },
  { id: "payment", label: "Pagamento" },
];

type Initial = { id: string; type: ContactType; label: string; value: string };

type PixFields = { keyType: PixKeyType; key: string; city: string };
type BankFields = { bank: string; agency: string; account: string; accountType: BankAccountType; holder: string };

const EMPTY_PIX: PixFields = { keyType: "email", key: "", city: "" };
const EMPTY_BANK: BankFields = { bank: "", agency: "", account: "", accountType: "checking", holder: "" };

function initialSimpleValue(initial?: Initial): string {
  if (!initial) return "";
  const info = getContactTypeInfo(initial.type);
  if (info.kind === "phone") return formatPhone(initial.value);
  if (info.kind === "pix" || info.kind === "bank") return "";
  return initial.value;
}

function initialPix(initial?: Initial): PixFields {
  const pix = initial?.type === "pix" ? parsePixValue(initial.value) : null;
  return pix ? { keyType: pix.keyType, key: formatPixKey(pix), city: pix.city } : EMPTY_PIX;
}

function initialBank(initial?: Initial): BankFields {
  return (initial?.type === "bank" ? parseBankValue(initial.value) : null) ?? EMPTY_BANK;
}

export function ContactForm({
  initial,
  onDone,
  onCancel,
  defaultHolder = "",
}: {
  initial?: Initial;
  onDone?: () => void;
  onCancel?: () => void;
  defaultHolder?: string;
}) {
  const router = useRouter();
  const isNew = initial === undefined;
  const [type, setType] = useState<ContactType>(initial?.type ?? "whatsapp");
  const [label, setLabel] = useState(initial?.label ?? "");
  const [value, setValue] = useState(initialSimpleValue(initial));
  const [pix, setPix] = useState<PixFields>(initialPix(initial));
  const [bank, setBank] = useState<BankFields>(() => {
    const start = initialBank(initial);
    return start.holder ? start : { ...start, holder: defaultHolder };
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const info = getContactTypeInfo(type);

  function buildValue(): string {
    if (info.kind === "pix") return JSON.stringify(pix);
    if (info.kind === "bank") return JSON.stringify(bank);
    return value;
  }

  function reset() {
    setLabel("");
    setValue("");
    setPix(EMPTY_PIX);
    setBank({ ...EMPTY_BANK, holder: defaultHolder });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const payload = buildValue();
    const local = checkContactValue(type, payload);
    if (!local.ok) {
      setError(local.message);
      return;
    }

    setLoading(true);
    try {
      const url = isNew ? "/api/contacts" : `/api/contacts/${initial.id}`;
      const res = await fetch(url, {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, label, value: payload }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error?.message ?? "Erro ao salvar");
        return;
      }
      if (isNew) reset();
      router.refresh();
      onDone?.();
    } catch {
      setError("Sem conexão. Verifique sua internet e tente de novo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {isNew ? (
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-sm font-medium">O que você quer adicionar?</legend>
          {GROUPS.map((group) => (
            <div key={group.id} className="flex flex-col gap-2">
              <p className="text-xs font-semibold tracking-wide text-muted uppercase">{group.label}</p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {CONTACT_TYPES.filter((t) => t.group === group.id).map((t) => {
                  const selected = t.type === type;
                  const style = CONTACT_STYLE[t.type];
                  return (
                    <button
                      key={t.type}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setType(t.type);
                        setError(null);
                      }}
                      className={`flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-xl border px-1 py-2 text-xs font-medium transition-all active:scale-95 ${
                        selected
                          ? "border-primary bg-primary-soft text-fg ring-2 ring-primary/30"
                          : "border-border bg-surface text-muted hover:border-muted/40 hover:text-fg"
                      }`}
                    >
                      <span className={`grid size-9 place-items-center rounded-lg ${style.tile}`}>
                        <Icon name={style.icon} className="size-[18px]" />
                      </span>
                      <span className="text-center leading-tight">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </fieldset>
      ) : (
        <div className="flex items-center gap-3">
          <span className={`grid size-10 place-items-center rounded-xl ${CONTACT_STYLE[type].tile}`}>
            <Icon name={CONTACT_STYLE[type].icon} />
          </span>
          <p className="font-semibold">Editar {info.label}</p>
        </div>
      )}

      {info.kind === "pix" && (
        <>
          <Alert tone="info">
            Sua chave Pix ficará visível para quem abrir o cartão. Prefira <strong>e-mail</strong> ou{" "}
            <strong>chave aleatória</strong> em vez do CPF.
          </Alert>
          <Select
            label="Tipo de chave"
            value={pix.keyType}
            onChange={(e) => {
              const next = PIX_KEY_TYPES.find((k) => k === e.currentTarget.value);
              if (next) setPix({ ...pix, keyType: next, key: "" });
            }}
          >
            {PIX_KEY_TYPES.map((k) => (
              <option key={k} value={k}>
                {PIX_KEY_TYPE_INFO[k].label}
              </option>
            ))}
          </Select>
          <Input
            required
            type={pix.keyType === "email" ? "email" : "text"}
            inputMode={PIX_KEY_TYPE_INFO[pix.keyType].inputMode}
            value={pix.key}
            onChange={(e) => setPix({ ...pix, key: e.currentTarget.value })}
            label="Chave Pix"
            placeholder={PIX_KEY_TYPE_INFO[pix.keyType].placeholder}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
          />
          <Input
            maxLength={15}
            value={pix.city}
            onChange={(e) => setPix({ ...pix, city: e.currentTarget.value })}
            label="Cidade (opcional)"
            placeholder="Rio de Janeiro"
            hint="Usada no QR code Pix. Até 15 letras."
            autoComplete="address-level2"
          />
        </>
      )}

      {info.kind === "bank" && (
        <>
          <Alert tone="info">
            Os dados bancários ficarão visíveis para quem abrir o cartão. Não informamos CPF/CNPJ do titular.
          </Alert>
          <Input
            required
            maxLength={50}
            value={bank.bank}
            onChange={(e) => setBank({ ...bank, bank: e.currentTarget.value })}
            label="Banco"
            placeholder="Ex.: Nubank (260)"
            autoComplete="off"
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              required
              inputMode="numeric"
              maxLength={8}
              value={bank.agency}
              onChange={(e) => setBank({ ...bank, agency: e.currentTarget.value })}
              label="Agência"
              placeholder="0001"
              autoComplete="off"
            />
            <Input
              required
              inputMode="text"
              maxLength={20}
              value={bank.account}
              onChange={(e) => setBank({ ...bank, account: e.currentTarget.value })}
              label="Conta com dígito"
              placeholder="12345-6"
              autoComplete="off"
            />
          </div>
          <Select
            label="Tipo de conta"
            value={bank.accountType}
            onChange={(e) => {
              const next = BANK_ACCOUNT_TYPES.find((k) => k === e.currentTarget.value);
              if (next) setBank({ ...bank, accountType: next });
            }}
          >
            {BANK_ACCOUNT_TYPES.map((k) => (
              <option key={k} value={k}>
                {BANK_ACCOUNT_TYPE_LABEL[k]}
              </option>
            ))}
          </Select>
          <Input
            required
            maxLength={60}
            value={bank.holder}
            onChange={(e) => setBank({ ...bank, holder: e.currentTarget.value })}
            label="Titular"
            placeholder="Nome completo"
            autoComplete="off"
          />
        </>
      )}

      {info.kind !== "pix" && info.kind !== "bank" && (
        <Input
          required
          maxLength={300}
          type={info.kind === "email" ? "email" : info.kind === "phone" ? "tel" : "text"}
          inputMode={info.kind === "phone" ? "tel" : info.kind === "email" ? "email" : info.kind === "url" ? "url" : "text"}
          value={value}
          onChange={(e) => setValue(e.currentTarget.value)}
          label={info.kind === "handle" ? "Usuário ou link do perfil" : info.label}
          placeholder={info.placeholder}
          hint={info.kind === "phone" ? "Com DDD. Para outro país, comece com +." : undefined}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
        />
      )}

      <Input
        type="text"
        maxLength={40}
        value={label}
        onChange={(e) => setLabel(e.currentTarget.value)}
        label="Nome do botão (opcional)"
        placeholder={info.kind === "pix" ? "Ex.: Pix da loja" : `Ex.: ${info.label} comercial`}
        hint={`Se vazio, aparece “${info.label}”.`}
        autoComplete="off"
      />

      {error && <Alert tone="danger">{error}</Alert>}

      <div className="flex gap-2">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" loading={loading} icon={isNew ? "plus" : "check"}>
          {isNew ? "Adicionar ao cartão" : "Salvar"}
        </Button>
      </div>
    </form>
  );
}
