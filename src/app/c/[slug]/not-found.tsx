import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <span className="grid size-16 place-items-center rounded-2xl bg-surface-2 text-muted">
        <Icon name="qr" className="size-8" />
      </span>
      <h1 className="text-2xl font-bold">Cartão não encontrado</h1>
      <p className="text-muted">O link pode ter mudado ou o cartão foi removido.</p>
      <Link href="/" className={buttonClass("primary", "mt-2 px-6")}>
        Criar meu cartão
      </Link>
    </main>
  );
}
