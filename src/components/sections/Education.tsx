import { education, languages } from "@/lib/data";
import { Clause, DOC_GRID } from "@/components/doc/Clause";

export default function Education() {
  return (
    <Clause id="education" number="5" title="Formation">
      {education.map((item) => (
        <article
          key={item.id}
          className={`${DOC_GRID} py-8 border-t border-dotted border-rule first:border-t-0 first:pt-0`}
        >
          <div className="mb-2 md:mb-0 text-sm text-ink-soft leading-snug">
            <span className="block">{item.period}</span>
            <span className={`block mt-1 ${item.status === "En cours" ? "font-semibold text-ink" : ""}`}>
              {item.status}
            </span>
          </div>

          <div>
            <h3 className="font-condensed font-semibold text-ink text-[1.5rem] md:text-[1.75rem] leading-tight">
              {item.title}
            </h3>
            <p className="mt-1 text-ink">{item.specialty}</p>
            <p className="text-ink-soft">{item.school}</p>

            {item.progress !== undefined && (
              <div className="mt-4 max-w-sm">
                <div
                  role="progressbar"
                  aria-valuenow={item.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Progression de la formation"
                  className="h-1.5 bg-rule"
                >
                  <div className="h-full bg-ink" style={{ width: `${item.progress}%` }} />
                </div>
                <p className="mt-1.5 text-sm text-ink-soft">{item.progress} % réalisés</p>
              </div>
            )}
          </div>
        </article>
      ))}

      <div className={`${DOC_GRID} pt-8 border-t border-dotted border-rule`}>
        <p className="mb-2 md:mb-0 text-sm text-ink-soft">Langues</p>
        <ul className="flex flex-wrap gap-x-8 gap-y-1 text-ink">
          {languages.map(([lang, lvl]) => (
            <li key={lang}>
              <span className="font-medium">{lang}</span>
              <span className="text-ink-soft"> ({lvl})</span>
            </li>
          ))}
        </ul>
      </div>
    </Clause>
  );
}
