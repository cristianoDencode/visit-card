import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Avatar } from "@/components/Avatar";
import { buttonClass } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { CONTACT_STYLE } from "@/components/contact-style";

const FEATURES: Array<{ icon: IconName; title: string; text: string }> = [
  { icon: "qr", title: "QR code na hora", text: "A pessoa aponta a câmera e abre seu cartão — sem app." },
  { icon: "userPlus", title: "Salvar com um toque", text: "Seus contatos vão direto para a agenda do celular." },
  { icon: "pix", title: "Pix e dados bancários", text: "Receba pagamentos com QR Pix e “copia e cola”." },
];

const PREVIEW: Array<{ type: "whatsapp" | "instagram" | "pix"; title: string; sub: string }> = [
  { type: "whatsapp", title: "WhatsApp", sub: "+55 (21) 99999-8888" },
  { type: "instagram", title: "Instagram", sub: "@anasilva" },
  { type: "pix", title: "Pix", sub: "ana@silva.dev" },
];

export default function Home() {
  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[48rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-500/25 via-violet-500/20 to-fuchsia-500/25 blur-3xl"
      />
      <header className="relative mx-auto flex w-full max-w-5xl items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-2">
        <span className="flex items-center gap-2 font-semibold">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-fg">
            <Icon name="qr" className="size-[18px]" />
          </span>
          Visit Card
        </span>
        <div className="flex items-center gap-2">
          <Link href="/login" className="hidden px-3 text-sm font-medium text-muted hover:text-fg sm:block">
            Entrar
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="relative mx-auto grid w-full max-w-5xl flex-1 items-center gap-12 px-4 py-10 md:grid-cols-2 md:py-16">
        <section className="flex flex-col gap-6 animate-fade-up">
          <span className="w-fit rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted">
            Grátis · sem instalar nada
          </span>
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-balance sm:text-5xl">
            Seu cartão de visita,{" "}
            <span className="bg-gradient-to-r from-indigo-500 to-fuchsia-500 bg-clip-text text-transparent">
              no bolso de todo mundo
            </span>
          </h1>
          <p className="max-w-md text-lg text-muted text-pretty">
            Mostre o QR code e a pessoa salva seus contatos, redes e Pix com um toque.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/register" className={buttonClass("primary", "sm:px-6")}>
              Criar meu cartão grátis
            </Link>
            <Link href="/login" className={buttonClass("secondary", "sm:px-6")}>
              Já tenho conta
            </Link>
          </div>
          <ul className="mt-2 grid gap-4 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <li key={feature.title} className="flex gap-3 lg:flex-col">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                  <Icon name={feature.icon} />
                </span>
                <span>
                  <span className="block font-semibold">{feature.title}</span>
                  <span className="text-sm text-muted">{feature.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label="Exemplo de cartão" className="mx-auto w-full max-w-sm animate-fade-up [animation-delay:120ms]">
          <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-card">
            <div className="h-24 bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500" />
            <div className="-mt-12 flex flex-col items-center gap-1 px-5 pb-5 text-center">
              <Avatar name="Ana Silva" size="lg" className="ring-4 ring-surface" />
              <p className="mt-2 text-xl font-bold">Ana Silva</p>
              <p className="text-sm text-muted">Designer de produto</p>
              <span className={buttonClass("primary", "mt-4 w-full pointer-events-none")}>
                <Icon name="userPlus" /> Salvar contato
              </span>
              <ul className="mt-3 flex w-full flex-col gap-2">
                {PREVIEW.map((row) => (
                  <li key={row.type} className="flex items-center gap-3 rounded-2xl border border-border p-3 text-left">
                    <span className={`grid size-10 place-items-center rounded-xl ${CONTACT_STYLE[row.type].tile}`}>
                      <Icon name={CONTACT_STYLE[row.type].icon} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{row.title}</span>
                      <span className="block truncate text-xs text-muted">{row.sub}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative py-6 text-center text-xs text-muted">
        Visit Card · seu cartão digital com QR code
      </footer>
    </div>
  );
}
