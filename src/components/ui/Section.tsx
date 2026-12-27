/* Section en flux normal : titre élargi + phrase d'introduction. */
export default function Section({
  id,
  title,
  intro,
  children,
  className = "",
}: {
  id: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`border-t border-line ${className}`}>
      <div className="max-w-7xl mx-auto px-5 md:px-10 py-20 md:py-28">
        <SectionHeader title={title} intro={intro} />
        {children}
      </div>
    </section>
  );
}

export function SectionHeader({ title, intro }: { title: string; intro?: string }) {
  return (
    <header className="mb-12 md:mb-16 max-w-2xl">
      <h2 className="wide font-extrabold tracking-tight leading-none text-[clamp(2.1rem,5vw,3.6rem)]">
        {title}
      </h2>
      {intro && <p className="mt-4 text-muted text-lg leading-relaxed">{intro}</p>}
    </header>
  );
}

export function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block rounded-full border border-line bg-paper px-2.5 py-0.5 text-xs text-muted">
      {children}
    </span>
  );
}
