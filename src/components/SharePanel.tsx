"use client";

import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import { Button, buttonClass } from "@/components/ui/Button";
import { CopyButton } from "@/components/CopyButton";
import { Icon } from "@/components/ui/Icon";

type Props = {
  url: string; // link that is copied/shared
  qrSrc: string; // <img> src of the QR (SVG)
  downloadHref: string; // PNG download href
  downloadName: string; // downloaded file name
  name: string;
  headline: string;
  note?: string; // extra text under the QR, e.g. "Válido até 12/12/2026, 14:30"
};

export function SharePanel({ url, qrSrc, downloadHref, downloadName, name, headline, note }: Props) {
  const [shareError, setShareError] = useState(false);
  const displayUrl = url.replace(/^https?:\/\//, "");

  async function shareLink() {
    setShareError(false);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: name, text: `Cartão de ${name}`, url });
      } catch {
        /* user cancelled the share dialog */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      setShareError(true);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-card">
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <Avatar name={name} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-semibold">{name}</p>
            {headline && <p className="truncate text-sm text-muted">{headline}</p>}
          </div>
        </div>
        <div className="flex flex-col items-center gap-3 px-5 py-6">
          {/* The QR stays black on white in both themes so every camera can read it. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrSrc}
            alt={`QR code do cartão de ${name}`}
            width={512}
            height={512}
            className="aspect-square w-full max-w-64 rounded-2xl bg-white p-2"
          />
          <p className="text-center text-sm text-muted">Peça para a pessoa apontar a câmera do celular.</p>
          {note && <p className="text-center text-sm font-medium">{note}</p>}
        </div>
        <div className="flex items-center gap-2 border-t border-border bg-surface-2/60 py-2 pr-2 pl-4">
          <Icon name="website" className="size-4 text-muted" />
          <p className="min-w-0 flex-1 truncate font-mono text-sm">{displayUrl}</p>
          <CopyButton text={url} variant="icon" label="Copiar link" copiedLabel="Link copiado!" />
        </div>
      </div>

      <Button type="button" icon="share" onClick={shareLink}>
        Compartilhar link
      </Button>
      <div className="grid grid-cols-2 gap-2">
        <a href={downloadHref} download={downloadName} className={buttonClass("secondary", "text-sm")}>
          <Icon name="download" className="size-5" /> Baixar QR
        </a>
        <a href={url} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary", "text-sm")}>
          <Icon name="external" className="size-5" /> Ver cartão
        </a>
      </div>
      {shareError && (
        <p role="alert" className="text-sm text-danger">
          Não foi possível compartilhar. Use o botão de copiar.
        </p>
      )}
    </div>
  );
}
