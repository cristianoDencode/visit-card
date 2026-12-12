import { AuthForm } from "@/components/AuthForm";
import { AuthShell } from "@/components/AuthShell";

export const metadata = { title: "Criar conta" };

export default function RegisterPage() {
  return (
    <AuthShell title="Crie seu cartão" subtitle="Leva menos de um minuto. Depois é só adicionar seus contatos.">
      <AuthForm mode="register" />
    </AuthShell>
  );
}
