/* Primitives de mise en page "rapport d'audit".
   Grille commune à tout le document : marge gauche (n° de clause / dates),
   colonne de texte (~68 caractères), marge droite (annotations de l'auditrice). */
export const DOC_GRID =
  "grid grid-cols-1 md:grid-cols-[6.5rem_minmax(0,40rem)] xl:grid-cols-[7.5rem_minmax(0,42rem)_minmax(0,16rem)] gap-x-10 xl:gap-x-14";

export function MarginNote({ children }: { children: React.ReactNode }) {
  return (
    <aside className="self-start mt-4 xl:mt-1 md:col-start-2 xl:col-start-3 border-l-2 border-audit pl-3 text-[0.8125rem] leading-snug italic text-audit">
      {children}
    </aside>
  );
}

export function Clause({
  id,
  number,
  title,
  intro,
  children,
}: {
  id: string;
  number: string;
  title: string;
  intro?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="border-t border-rule pt-12 md:pt-16 pb-14 md:pb-20">
      <header className={`${DOC_GRID} mb-10 md:mb-12`}>
        <p className="font-condensed text-3xl md:text-4xl font-semibold text-audit leading-none mb-3 md:mb-0">
          &sect;{number}
        </p>
        <div>
          <h2 className="font-condensed font-bold text-ink leading-[0.95] tracking-tight text-[2.25rem] md:text-[3.25rem]">
            {title}
          </h2>
          {intro && (
            <p className="mt-4 text-ink-soft text-[0.9375rem] leading-relaxed max-w-[38rem]">{intro}</p>
          )}
        </div>
      </header>
      {children}
    </section>
  );
}
