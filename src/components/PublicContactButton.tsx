import { buildContactHref, getContactTypeInfo } from "@/lib/contact-types";
import { describeContact } from "@/lib/contact-display";
import { CONTACT_STYLE } from "@/components/contact-style";
import { Icon } from "@/components/ui/Icon";
import type { PublicCard } from "@/lib/types";
import { withToken } from "@/lib/share-link";

type Props = { slug: string; item: PublicCard["items"][number]; token: string | null };

const rowClassName =
  "group flex min-h-16 w-full min-w-0 items-center gap-3 rounded-2xl border border-border bg-surface p-3 shadow-card transition-[transform,border-color] hover:border-primary/40 active:scale-[.98]";

export function PublicContactButton({ slug, item, token }: Props) {
  const info = getContactTypeInfo(item.type);
  const style = CONTACT_STYLE[item.type];
  const { title, subtitle } = describeContact(item);
  const href = buildContactHref(item.type, item.value);
  const isExternal = info.kind === "url" || info.kind === "handle" || item.type === "whatsapp";

  const content = (
    <>
      <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${style.tile}`}>
        <Icon name={style.icon} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-semibold">{title}</span>
        <span className="truncate text-sm text-muted">{subtitle}</span>
      </span>
      <Icon
        name={isExternal ? "external" : style.icon}
        className="size-4 text-muted opacity-60 transition-opacity group-hover:opacity-100"
      />
    </>
  );

  if (item.type === "phone") {
    return (
      <div className="flex gap-2">
        <a href={href} className={rowClassName} aria-label={`Ligar para ${subtitle}`}>
          {content}
        </a>
        <a
          href={withToken(`/api/vcard/${slug}?item=${encodeURIComponent(item.id)}`, token)}
          aria-label={`Salvar ${subtitle} na agenda`}
          title="Salvar na agenda"
          className="grid w-14 shrink-0 place-items-center rounded-2xl border border-border bg-surface text-muted shadow-card transition-colors hover:text-primary active:scale-95"
        >
          <Icon name="userPlus" />
        </a>
      </div>
    );
  }

  if (!isExternal) {
    return (
      <a href={href} className={rowClassName}>
        {content}
      </a>
    );
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={rowClassName}>
      {content}
    </a>
  );
}
