/* Bloc pleine largeur. Un bloc coloré arrive avec des coins supérieurs arrondis,
   posé sur la couleur du bloc précédent (prev) pour que les coins se détachent. */
export type Tone = "paper" | "surface" | "mist" | "accent" | "ink";

const BG: Record<Tone, string> = {
  paper:   "bg-paper text-ink",
  surface: "bg-surface text-ink",
  mist:    "bg-mist text-ink",
  accent:  "bg-accent text-paper",
  ink:     "bg-ink text-paper",
};

export default function Block({
  id,
  tone = "paper",
  prev,
  overlap = false,
  className = "",
  children,
}: {
  id?: string;
  tone?: Tone;
  /** Couleur du bloc précédent : si elle diffère, les coins supérieurs sont arrondis. */
  prev?: Tone;
  /** Bloc qui glisse par-dessus le précédent : coins arrondis transparents, au premier plan. */
  overlap?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  if (overlap) {
    return (
      <section id={id} data-tone={tone} className={`relative z-10 ${BG[tone]} rounded-t-[2rem] md:rounded-t-[3.5rem] ${className}`}>
        {children}
      </section>
    );
  }
  const rounded = prev && prev !== tone;
  return (
    <div className={prev ? BG[prev].split(" ")[0] : ""}>
      <section
        id={id}
        data-tone={tone}
        className={`${BG[tone]} ${rounded ? "rounded-t-[2rem] md:rounded-t-[3.5rem]" : ""} ${className}`}
      >
        {children}
      </section>
    </div>
  );
}

export function Container({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`max-w-7xl mx-auto px-5 md:px-10 ${className}`}>{children}</div>;
}

/* Petit intitulé de section précédé d'une pastille. */
export function Kicker({ children, tone = "paper" }: { children: React.ReactNode; tone?: Tone }) {
  const dot = tone === "accent" ? "bg-paper" : "bg-accent";
  const text = tone === "accent" || tone === "ink" ? "text-paper/80" : "text-muted";
  return (
    <p className={`flex items-center gap-2 text-sm font-semibold ${text}`}>
      <span aria-hidden className={`w-2 h-2 rounded-full ${dot}`} />
      {children}
    </p>
  );
}
