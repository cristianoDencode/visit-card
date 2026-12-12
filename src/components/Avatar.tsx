export function initials(displayName: string): string {
  const [first = "", second = ""] = displayName.trim().split(/\s+/);
  return `${first.charAt(0)}${second.charAt(0)}`.toUpperCase() || "?";
}

const sizes = {
  sm: "size-11 text-base",
  md: "size-16 text-xl",
  lg: "size-24 text-3xl",
};

export function Avatar({ name, size = "md", className = "" }: { name: string; size?: keyof typeof sizes; className?: string }) {
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 font-bold tracking-tight text-white ${sizes[size]} ${className}`}
    >
      {initials(name)}
    </span>
  );
}
