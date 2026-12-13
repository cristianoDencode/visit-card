"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { SharePanel } from "@/components/SharePanel";
import { Alert } from "@/components/ui/Alert";
import { Button, buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  SHARE_DURATION_IDS,
  SHARE_DURATIONS,
  describeExpiry,
  formatExpiresAt,
  type ShareDuration,
} from "@/lib/share-link";
import type { ShareLinkView } from "@/lib/types";

type Props = { name: string; headline: string; initialLinks: ShareLinkView[] };

function describeViews(link: ShareLinkView): string {
  if (link.viewCount === 0) return "Ainda não foi aberto";
  const last = link.lastViewedAt ? ` · último em ${formatExpiresAt(link.lastViewedAt)}` : "";
  return `Aberto ${link.viewCount}x${last}`;
}

export function ShareLinksPanel({ name, headline, initialLinks }: Props) {
  const [links, setLinks] = useState<ShareLinkView[]>(initialLinks);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [duration, setDuration] = useState<ShareDuration>("24h");
  const [label, setLabel] = useState("");
  const [selected, setSelected] = useState<ShareLinkView | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/share-links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ duration, label }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error?.message ?? "Erro ao gerar link");
        return;
      }
      const link: ShareLinkView = json.data;
      setSelected(link);
      setLinks((prev) => [link, ...prev]);
      setLabel("");
    } catch {
      setError("Sem conexão. Verifique sua internet e tente de novo.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRevoke(link: ShareLinkView) {
    if (confirmId !== link.id) {
      setConfirmId(link.id);
      return;
    }
    setError(null);
    setRevokingId(link.id);
    try {
      const res = await fetch(`/api/share-links/${link.id}`, { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      // 404: already gone (revoked elsewhere or expired and cleaned up): drop it from the list too.
      if (!res.ok && res.status !== 404) {
        setError(json.error?.message ?? "Erro ao revogar link");
        return;
      }
      setLinks((prev) => prev.filter((item) => item.id !== link.id));
      setSelected((current) => (current?.id === link.id ? null : current));
      setConfirmId(null);
    } catch {
      setError("Sem conexão. Verifique sua internet e tente de novo.");
    } finally {
      setRevokingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <h2 className="font-semibold">Novo link temporário</h2>
          <div role="group" aria-label="Validade" className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {SHARE_DURATION_IDS.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={duration === id}
                onClick={() => setDuration(id)}
                className={buttonClass(duration === id ? "primary" : "secondary", "min-h-10 px-2 text-sm")}
              >
                {SHARE_DURATIONS[id].label}
              </button>
            ))}
          </div>
          <Input
            type="text"
            maxLength={40}
            value={label}
            onChange={(e) => setLabel(e.currentTarget.value)}
            label="Para quem? (opcional)"
            placeholder="Ex.: Feira de março"
            autoComplete="off"
          />
          {error && <Alert tone="danger">{error}</Alert>}
          <Button type="submit" icon="plus" loading={loading}>
            Gerar link
          </Button>
        </form>
      </Card>

      {selected && (
        <SharePanel
          url={selected.url}
          qrSrc={`/api/share-links/${selected.id}/qr`}
          downloadHref={`/api/share-links/${selected.id}/qr?format=png`}
          downloadName="qr-link.png"
          name={name}
          headline={headline}
          note={`${describeExpiry(selected.expiresAt)}${selected.label ? ` · ${selected.label}` : ""}`}
        />
      )}

      {links.length > 0 && (
        <section aria-labelledby="active-links-title" className="flex flex-col gap-2">
          <h2 id="active-links-title" className="px-1 text-xs font-semibold tracking-wide text-muted uppercase">
            Links ativos
          </h2>
          {links.map((link) => (
            <Card key={link.id}>
              <div className="flex flex-col gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{link.label || "Sem apelido"}</p>
                  {/* Dates are formatted on server and client: tolerate ICU differences. */}
                  <p className="text-sm text-muted" suppressHydrationWarning>
                    {describeExpiry(link.expiresAt)}
                  </p>
                  <p className="text-sm text-muted" suppressHydrationWarning>
                    {describeViews(link)}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    icon="qr"
                    className="min-h-10 text-sm"
                    aria-pressed={selected?.id === link.id}
                    onClick={() => setSelected(link)}
                  >
                    QR
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    icon="trash"
                    className="min-h-10 text-sm"
                    loading={revokingId === link.id}
                    onClick={() => handleRevoke(link)}
                    onBlur={() => setConfirmId((current) => (current === link.id ? null : current))}
                  >
                    {confirmId === link.id ? "Confirmar" : "Revogar"}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </section>
      )}
    </div>
  );
}
