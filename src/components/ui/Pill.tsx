/* Bouton en pilule avec flèche diagonale. */
type Variant = "dark" | "light" | "outline" | "outline-light";

const VARIANT: Record<Variant, string> = {
  dark:            "bg-ink text-paper hover:bg-accent",
  light:           "bg-paper text-ink hover:bg-ink hover:text-paper",
  outline:         "border border-ink/25 text-ink hover:border-ink",
  "outline-light": "border border-paper/40 text-paper hover:bg-paper hover:text-accent",
};

function Arrow() {
  return (
    <svg aria-hidden viewBox="0 0 12 12" className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
      <path d="M3 9 L9 3 M4 3 H9 V8" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Pill({
  href,
  onClick,
  variant = "dark",
  children,
  type,
}: {
  href?: string;
  onClick?: () => void;
  variant?: Variant;
  children: React.ReactNode;
  type?: "button" | "submit";
}) {
  const cls = `group inline-flex items-center gap-2.5 rounded-full px-5 py-3 text-sm font-semibold transition-colors ${VARIANT[variant]}`;
  if (href) {
    const external = href.startsWith("http");
    return (
      <a href={href} onClick={onClick && ((e) => { e.preventDefault(); onClick(); })} className={cls} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
        {children}
        <Arrow />
      </a>
    );
  }
  return (
    <button type={type ?? "button"} onClick={onClick} className={cls}>
      {children}
      <Arrow />
    </button>
  );
}
