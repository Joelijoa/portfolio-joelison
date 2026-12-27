import { projects } from "@/lib/data";
import type { Project } from "@/lib/data";
import { Clause, DOC_GRID } from "@/components/doc/Clause";

const CATEGORY_LABEL: Record<Project["category"], string> = {
  "GRC":                "Audit et conformité",
  "Offensive Security": "Test d'intrusion",
  "Defensive Security": "Sécurité défensive",
  "Forensics":          "Forensique",
  "Development":        "Développement",
};

export default function Projects() {
  return (
    <Clause
      id="projects"
      number="4"
      title="Travaux réalisés"
      intro="Audits, analyses et mises en œuvre techniques menés en formation et en entreprise."
    >
      {projects.map((p, i) => (
        <article
          key={p.id}
          className={`${DOC_GRID} py-10 border-t border-dotted border-rule first:border-t-0 first:pt-0`}
        >
          <div className="mb-3 md:mb-0 text-sm leading-snug">
            <span className="block font-condensed font-semibold text-audit text-base">Fiche 4.{i + 1}</span>
            {p.period && <span className="block mt-1 text-ink-soft">{p.period}</span>}
          </div>

          <div>
            <p className="text-sm text-ink-soft mb-1">
              {CATEGORY_LABEL[p.category]}
              {p.company && `, ${p.company}`}
            </p>
            <h3 className="font-condensed font-semibold text-ink text-[1.5rem] md:text-[1.75rem] leading-tight">
              {p.title}
            </h3>
            <p className="mt-4 leading-relaxed text-ink">{p.description}</p>

            <h4 className="mt-6 text-sm font-semibold text-ink">Démarche</h4>
            <ol className="mt-2 space-y-1.5">
              {p.highlights.map((h, j) => (
                <li key={j} className="grid grid-cols-[1.75rem_1fr] leading-relaxed text-ink">
                  <span className="text-ink-soft tabular-nums">{j + 1}.</span>
                  <span>{h}</span>
                </li>
              ))}
            </ol>

            <p className="mt-5 text-sm text-ink-soft leading-relaxed">
              <span className="font-medium text-ink">Outils et référentiels : </span>
              {p.stack.join(", ")}
            </p>
          </div>
        </article>
      ))}
    </Clause>
  );
}
