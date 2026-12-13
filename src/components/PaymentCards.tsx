"use client";

import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { CONTACT_STYLE } from "@/components/contact-style";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { withToken } from "@/lib/share-link";
import { BANK_ACCOUNT_TYPE_LABEL, formatPixKey, PIX_KEY_TYPE_INFO, type BankValue, type PixValue } from "@/lib/payment";

function CardHeader({ type, title, subtitle }: { type: "pix" | "bank"; title: string; subtitle: string }) {
  const style = CONTACT_STYLE[type];
  return (
    <div className="flex items-center gap-3">
      <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${style.tile}`}>
        <Icon name={style.icon} />
      </span>
      <div className="min-w-0">
        <p className="truncate font-semibold">{title}</p>
        <p className="truncate text-sm text-muted">{subtitle}</p>
      </div>
    </div>
  );
}

export function PixCard({
  slug,
  itemId,
  title,
  pix,
  payload,
  token,
}: {
  slug: string;
  itemId: string;
  title: string;
  pix: PixValue;
  payload: string;
  token: string | null;
}) {
  const [showQr, setShowQr] = useState(false);
  const keyText = formatPixKey(pix);

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card">
      <CardHeader type="pix" title={title} subtitle={`Chave ${PIX_KEY_TYPE_INFO[pix.keyType].label}`} />
      <div className="flex items-center gap-2 rounded-xl bg-surface-2 py-1 pr-1 pl-3">
        <p className="min-w-0 flex-1 truncate font-mono text-sm" title={keyText}>
          {keyText}
        </p>
        <CopyButton text={pix.key} variant="icon" label="Copiar chave Pix" copiedLabel="Chave copiada!" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <CopyButton text={payload} variant="primary" label="Copiar" copiedLabel="Copiado!" className="text-sm" ariaLabel="Copiar código Pix copia e cola" />
        <Button
          type="button"
          variant="secondary"
          icon={showQr ? "close" : "qr"}
          className="text-sm"
          aria-expanded={showQr}
          onClick={() => setShowQr((v) => !v)}
        >
          {showQr ? "Fechar QR" : "QR Pix"}
        </Button>
      </div>
      {showQr && (
        <div className="flex animate-fade-up flex-col items-center gap-2 pt-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={withToken(`/api/qr/${slug}?pix=${encodeURIComponent(itemId)}`, token)}
            alt="QR code Pix"
            width={512}
            height={512}
            className="aspect-square w-full max-w-56 rounded-2xl bg-white p-2"
          />
          <p className="text-center text-xs text-muted">Abra o app do banco, escolha Pix › Ler QR code e digite o valor.</p>
        </div>
      )}
    </div>
  );
}

function BankRow({ label, value, copyText }: { label: string; value: string; copyText?: string }) {
  return (
    <div className="flex items-center gap-2 py-1.5 pl-3">
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted">{label}</p>
        <p className="truncate font-medium">{value}</p>
      </div>
      {copyText !== undefined && <CopyButton text={copyText} variant="icon" label={`Copiar ${label.toLowerCase()}`} />}
    </div>
  );
}

export function BankCard({ title, bank }: { title: string; bank: BankValue }) {
  const all = [
    `Banco: ${bank.bank}`,
    `Agência: ${bank.agency}`,
    `${BANK_ACCOUNT_TYPE_LABEL[bank.accountType]}: ${bank.account}`,
    `Titular: ${bank.holder}`,
  ].join("\n");

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card">
      <CardHeader type="bank" title={title} subtitle={BANK_ACCOUNT_TYPE_LABEL[bank.accountType]} />
      <div className="divide-y divide-border rounded-xl bg-surface-2 pr-1">
        <BankRow label="Banco" value={bank.bank} />
        <BankRow label="Agência" value={bank.agency} copyText={bank.agency} />
        <BankRow label="Conta" value={bank.account} copyText={bank.account} />
        <BankRow label="Titular" value={bank.holder} copyText={bank.holder} />
      </div>
      <CopyButton text={all} variant="secondary" label="Copiar todos os dados" copiedLabel="Dados copiados!" className="text-sm" />
    </div>
  );
}
