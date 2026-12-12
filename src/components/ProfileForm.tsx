"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { Button, buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import type { Profile } from "@/lib/types";

function sanitizeSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .slice(0, 40);
}

export function ProfileForm({ profile, appUrl }: { profile: Profile; appUrl: string }) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [headline, setHeadline] = useState(profile.headline);
  const [slug, setSlug] = useState(sanitizeSlug(profile.slug));
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const dirty =
    displayName !== profile.displayName || headline !== profile.headline || slug !== profile.slug;
  const host = appUrl.replace(/^https?:\/\//, "");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    setLoading(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, headline, slug: sanitizeSlug(slug) }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error?.message ?? "Erro ao salvar");
        return;
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
      router.refresh();
    } catch {
      setError("Sem conexão. Verifique sua internet e tente de novo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
        <div className="h-16 bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500" />
        <div className="px-4 pb-4">
          <Avatar name={displayName || "?"} size="md" className="-mt-8 ring-4 ring-surface" />
          <p className="mt-2 truncate text-lg font-bold">{displayName || "Seu nome"}</p>
          <p className="truncate text-sm text-muted">{headline || "Seu título ou profissão"}</p>
        </div>
        <div className="flex gap-2 border-t border-border bg-surface-2/60 px-4 py-3">
          <a
            href={`/c/${profile.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass("secondary", "min-h-10 flex-1 text-sm")}
          >
            <Icon name="external" className="size-4" /> Ver cartão
          </a>
          <Link href="/dashboard/share" className={buttonClass("primary", "min-h-10 flex-1 text-sm")}>
            <Icon name="qr" className="size-4" /> Mostrar QR
          </Link>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            type="text"
            required
            maxLength={80}
            value={displayName}
            onChange={(e) => setDisplayName(e.currentTarget.value)}
            label="Nome"
            placeholder="Ana Silva"
            autoComplete="name"
          />
          <Input
            type="text"
            maxLength={120}
            value={headline}
            onChange={(e) => setHeadline(e.currentTarget.value)}
            label="Título ou profissão"
            placeholder="Designer de produto"
            hint="Aparece logo abaixo do seu nome."
            autoComplete="organization-title"
          />
          <Input
            type="text"
            required
            minLength={3}
            maxLength={40}
            value={slug}
            onChange={(e) => setSlug(sanitizeSlug(e.currentTarget.value))}
            label="Seu link"
            prefix="/c/"
            placeholder="ana-silva"
            hint={
              <>
                <span className="font-mono text-fg">{`${host}/c/${slug || "…"}`}</span>
                <br />
                Letras minúsculas, números e hífen. Se mudar, o QR code antigo deixa de funcionar.
              </>
            }
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
          />
          {error && <Alert tone="danger">{error}</Alert>}
          {saved && <Alert tone="success">Perfil salvo!</Alert>}
          <Button type="submit" loading={loading} disabled={!dirty}>
            {dirty ? "Salvar alterações" : "Tudo salvo"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
