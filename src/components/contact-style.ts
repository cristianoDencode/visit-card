import type { IconName } from "@/components/ui/Icon";
import type { ContactType } from "@/lib/types";

// Visual identity of each contact type (icon + tinted tile). Literal class
// strings so Tailwind can see them.
export const CONTACT_STYLE: Record<ContactType, { icon: IconName; tile: string }> = {
  phone: { icon: "phone", tile: "bg-sky-500/12 text-sky-600 dark:text-sky-400" },
  whatsapp: { icon: "whatsapp", tile: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400" },
  email: { icon: "email", tile: "bg-amber-500/12 text-amber-600 dark:text-amber-400" },
  website: { icon: "website", tile: "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400" },
  instagram: { icon: "instagram", tile: "bg-pink-500/12 text-pink-600 dark:text-pink-400" },
  linkedin: { icon: "linkedin", tile: "bg-blue-600/12 text-blue-700 dark:text-blue-400" },
  facebook: { icon: "facebook", tile: "bg-blue-500/12 text-blue-600 dark:text-blue-400" },
  tiktok: { icon: "tiktok", tile: "bg-fuchsia-500/12 text-fuchsia-600 dark:text-fuchsia-400" },
  x: { icon: "x", tile: "bg-zinc-500/15 text-zinc-800 dark:text-zinc-200" },
  youtube: { icon: "youtube", tile: "bg-red-500/12 text-red-600 dark:text-red-400" },
  github: { icon: "github", tile: "bg-zinc-500/15 text-zinc-800 dark:text-zinc-200" },
  telegram: { icon: "telegram", tile: "bg-cyan-500/12 text-cyan-600 dark:text-cyan-400" },
  pix: { icon: "pix", tile: "bg-teal-500/12 text-teal-600 dark:text-teal-400" },
  bank: { icon: "bank", tile: "bg-violet-500/12 text-violet-600 dark:text-violet-400" },
};
