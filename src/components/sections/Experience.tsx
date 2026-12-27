"use client";

import { useState } from "react";
import { experiences } from "@/lib/data";
import type { Experience as Mission } from "@/lib/data";
import { Clause, DOC_GRID, MarginNote } from "@/components/doc/Clause";

const VISIBLE_DETAILS = 3;

function MissionEntry({ mission }: { mission: Mission }) {
  const [expanded, setExpanded] = useState(false);
  const [start, end] = mission.period.split(" — ");
  const hidden = mission.details.length - VISIBLE_DETAILS;

  return (
    <article className={`${DOC_GRID} py-10 border-t border-dotted border-rule first:border-t-0 first:pt-0`}>
      {/* Marge gauche : période */}
      <div className="mb-3 md:mb-0 text-sm text-ink-soft leading-snug flex flex-wrap md:block gap-x-1.5 gap-y-0.5">
        <span>{start}</span>
        <span className="md:hidden">—</span>
        <span className="md:block">{end}</span>
        <span className="w-full md:mt-2 md:block">{mission.contract}</span>
        {mission.current && (
          <span className="w-full md:mt-1 md:block font-semibold text-ink">En poste</span>
        )}
      </div>

      <div>
        {mission.project && (
          <p className="text-sm text-ink-soft mb-1">Projet {mission.project}</p>
        )}
        <h3 className="font-condensed font-semibold text-ink text-[1.5rem] md:text-[1.75rem] leading-tight">
          {mission.role}
        </h3>
        <p className="mt-1 text-ink">
          <span className="font-medium">{mission.company}</span>
          <span className="text-ink-soft">, {mission.location}</span>
        </p>

        <p className="mt-4 leading-relaxed text-ink">{mission.summary}</p>

        <ul className="mt-4 space-y-1.5">
          {mission.details.map((d, i) => (
            <li
              key={i}
              className={`pl-5 relative leading-relaxed text-ink before:content-[''] before:absolute before:left-0 before:top-[0.7em] before:w-2.5 before:h-px before:bg-ink-soft ${
                i >= VISIBLE_DETAILS && !expanded ? "hidden print:block" : ""
              }`}
            >
              {d}
            </li>
          ))}
        </ul>
        {hidden > 0 && (
          <button
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="no-print mt-3 text-sm font-medium text-ink underline underline-offset-4 decoration-rule hover:decoration-ink"
          >
            {expanded ? "Masquer le détail" : `Afficher ${hidden} réalisation${hidden > 1 ? "s" : ""} de plus`}
          </button>
        )}

        {mission.outcomes && (
          <div className="mt-6">
            <h4 className="text-sm font-semibold text-ink">Résultats</h4>
            <ul className="mt-2 space-y-1.5">
              {mission.outcomes.map((o, i) => (
                <li key={i} className="pl-5 relative leading-relaxed text-ink">
                  <span aria-hidden className="absolute left-0 text-ink-soft">✓</span>
                  {o}
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="mt-5 text-sm text-ink-soft leading-relaxed">
          <span className="font-medium text-ink">Environnement : </span>
          {mission.stack.join(", ")}
        </p>
      </div>

      {mission.note && <MarginNote>{mission.note}</MarginNote>}
    </article>
  );
}

export default function Experience() {
  return (
    <Clause
      id="experience"
      number="2"
      title="Parcours"
      intro={`${experiences.length} missions, de la plus récente à la plus ancienne.`}
    >
      {experiences.map((mission) => (
        <MissionEntry key={mission.id} mission={mission} />
      ))}
    </Clause>
  );
}
