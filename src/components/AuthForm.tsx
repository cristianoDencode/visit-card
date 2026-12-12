"use client";

import { useState } from "react";
import type { FormEvent, JSX } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";

export function AuthForm({ mode }: { mode: "login" | "register" }): JSX.Element {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isRegister = mode === "register";
  const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const body: { email: string; password: string; displayName?: string } = { email, password };
      if (isRegister) body.displayName = displayName;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 429) {
          setError("Muitas tentativas. Aguarde alguns minutos e tente de novo.");
        } else {
          setError(json.error?.message ?? (isRegister ? "Erro ao criar conta" : "Erro ao entrar"));
        }
        return;
      }
      router.push(isRegister ? "/dashboard/contacts" : "/dashboard");
      router.refresh();
    } catch {
      setError("Sem conexão. Verifique sua internet e tente de novo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {isRegister && (
          <Input
            type="text"
            required
            maxLength={80}
            value={displayName}
            onChange={(e) => setDisplayName(e.currentTarget.value)}
            label="Seu nome"
            placeholder="Como aparece no cartão"
            autoComplete="name"
            autoFocus
          />
        )}
        <Input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.currentTarget.value)}
          label="E-mail"
          placeholder="voce@email.com"
          autoComplete="email"
          inputMode="email"
          autoFocus={!isRegister}
        />
        <Input
          type={showPassword ? "text" : "password"}
          required
          minLength={isRegister ? 8 : undefined}
          maxLength={72}
          value={password}
          onChange={(e) => setPassword(e.currentTarget.value)}
          label="Senha"
          placeholder={isRegister ? "Mínimo de 8 caracteres" : "Sua senha"}
          hint={isRegister ? "Use pelo menos 8 caracteres." : undefined}
          autoComplete={isRegister ? "new-password" : "current-password"}
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              aria-pressed={showPassword}
              className="grid size-10 place-items-center rounded-lg text-muted hover:text-fg"
            >
              <Icon name={showPassword ? "eyeOff" : "eye"} className="size-5" />
            </button>
          }
        />
        {error && <Alert tone="danger">{error}</Alert>}
        <Button type="submit" loading={loading}>
          {isRegister ? "Criar conta" : "Entrar"}
        </Button>
      </form>
      <p className="text-center text-sm text-muted">
        {isRegister ? "Já tem conta? " : "Ainda não tem conta? "}
        <Link href={isRegister ? "/login" : "/register"} className="font-semibold text-primary hover:underline">
          {isRegister ? "Entrar" : "Criar conta grátis"}
        </Link>
      </p>
    </div>
  );
}
