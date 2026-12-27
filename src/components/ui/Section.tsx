/* Section en flux normal.
   - layout "stack" : titre puis introduction ; "split" : titre à gauche, introduction alignée à droite.
   - tone "light" (blanc), "surface" (gris très clair) ou "accent" (aplat bordeaux, texte blanc). */
type Layout = "stack" | "split";
type Tone = "light" | "surface" | "accent";

const TONE: Record<Tone, string> = {
  light:   "bg-paper",
  surface: "bg-surface",
  accent:  "bg-accent text-paper",
};

export default function Section({
  id,
  title,
  intro,
  aside,
  layout = "stack",
  tone = "light",
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  aside?: React.ReactNode;
  layout?: Layout;
  tone?: Tone;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={TONE[tone]}>
      <div className="max-w-7xl mx-auto px-5 md:px-10 py-24 md:py-32">
        <SectionHeader title={title} intro={intro} aside={aside} layout={layout} tone={tone} />
        {children}
      </div>
    </section>
  );
}

export function SectionHeader({
  title,
  intro,
  aside,
  layout = "stack",
  tone = "light",
}: {
  title: string;
  intro?: string;
  aside?: React.ReactNode;
  layout?: Layout;
  tone?: Tone;
}) {
  const introColor = tone === "accent" ? "text-paper/75" : "text-muted";
  return (
    <header
      className={
        layout === "split"
          ? "mb-14 md:mb-20 grid md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] gap-x-12 gap-y-5 md:items-end"
          : "mb-14 md:mb-20 max-w-3xl"
      }
    >
      <h2 className="wide font-extrabold tracking-[-0.03em] leading-[0.9] text-[clamp(2.75rem,7.5vw,6rem)]">
        {title}
      </h2>
      {(intro || aside) && (
        <div className={layout === "split" ? "md:pb-2" : "mt-6"}>
          {intro && <p className={`${introColor} text-lg leading-relaxed`}>{intro}</p>}
          {aside}
        </div>
      )}
    </header>
  );
}

export function Chip({ children, tone = "light" }: { children: React.ReactNode; tone?: Tone }) {
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs ${
        tone === "accent" ? "border-paper/30 text-paper/80" : "border-line bg-paper text-muted"
      }`}
    >
      {children}
    </span>
  );
}
