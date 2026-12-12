import { AuthForm } from "@/components/AuthForm";
import { AuthShell } from "@/components/AuthShell";

export const metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <AuthShell title="Bem-vindo de volta" subtitle="Entre para editar e compartilhar seu cartão.">
      <AuthForm mode="login" />
    </AuthShell>
  );
}
