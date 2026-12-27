"use client";

import { useState } from "react";
import { experiences } from "@/lib/data";
import type { Experience as Mission } from "@/lib/data";
import Section, { Chip } from "@/components/ui/Section";

const VISIBLE_DETAILS = 3;

function Period({ mission }: { mission: Mission }) {
  return (
    <>
      <span className="text-mist tabular">{mission.period}</span>
      <span className="block text-haze">{mission.contract}</span>
    </>
  );
}

function MissionItem({ mission, last }: { mission: Mission; last: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const details = expanded ? mission.details : mission.details.slice(0, VISIBLE_DETAILS);
  const hidden  = mission.details.length - VISIBLE_DETAILS;

  return (
    <li className="grid md:grid-cols-[12rem_1fr] gap-x-10">
      <div className="hidden md:block text-sm text-right pt-1">
        <Period mission={mission} />
      </div>

      <div className={`relative pl-8 ${last ? "" : "pb-14"} border-l border-line`}>
        <span
          aria-hidden
          className={`absolute -left-[6px] top-2 w-[11px] h-[11px] rounded-full ${
            mission.current ? "bg-low shadow-[0_0_0_4px_rgba(63,166,114,0.2)]" : "bg-night border-2 border-line"
          }`}
        />

        <div className="md:hidden text-sm mb-2">
          <Period mission={mission} />
        </div>

        {mission.current && <p className="text-sm font-semibold text-low mb-1">En poste</p>}
        <h3 className="text-xl md:text-2xl font-semibold leading-snug">{mission.role}</h3>
        <p className="mt-1 text-haze">
          <span className="text-mist">{mission.company}</span>, {mission.location}
          {mission.project && <>, projet {mission.project}</>}
        </p>

        <p className="mt-4 leading-relaxed text-mist/90 max-w-3xl">{mission.summary}</p>

        {mission.note && (
          <p className="mt-4 border-l-2 border-low pl-3 text-mist max-w-3xl">{mission.note}</p>
        )}

        <ul className="mt-4 space-y-1.5 max-w-3xl">
          {details.map((d, i) => (
            <li key={i} className="relative pl-5 leading-relaxed text-mist/85 before:content-[''] before:absolute before:left-0 before:top-[0.7em] before:w-2 before:h-px before:bg-haze">
              {d}
            </li>
          ))}
        </ul>
        {hidden > 0 && (
          <button
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="mt-3 text-sm font-medium text-mist underline underline-offset-4 decoration-line hover:decoration-mist"
          >
            {expanded ? "Masquer le détail" : `Afficher ${hidden} réalisation${hidden > 1 ? "s" : ""} de plus`}
          </button>
        )}

        <div className="mt-5 flex flex-wrap gap-1.5">
          {mission.stack.map((s) => <Chip key={s}>{s}</Chip>)}
        </div>
      </div>
    </li>
  );
}

export default function Experience() {
  return (
    <Section
      id="experience"
      title="Parcours"
      intro="De la supervision SOC à la conformité : chaque mission a élargi mon champ d'action sur le risque."
    >
      <ol>
        {experiences.map((m, i) => (
          <MissionItem key={m.id} mission={m} last={i === experiences.length - 1} />
        ))}
      </ol>
    </Section>
  );
}
