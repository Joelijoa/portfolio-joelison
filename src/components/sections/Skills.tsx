"use client";

import { useState } from "react";
import { skillGroups } from "@/lib/data";
import Section, { Chip } from "@/components/ui/Section";

export default function Skills() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <Section
      id="skills"
      title="Expertise"
      intro="Sept domaines, chacun justifié par les missions où je l'ai mis en œuvre."
    >
      <ul className="border-t border-line">
        {skillGroups.map((g, i) => {
          const isOpen = open === i;
          const panelId = `skill-panel-${i}`;
          return (
            <li key={g.category} className="border-b border-line">
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="w-full flex items-center gap-6 py-6 text-left group"
              >
                <span className="flex-1 text-xl md:text-[1.75rem] font-semibold leading-tight group-hover:text-low transition-colors">
                  {g.category}
                </span>
                <span className="hidden md:block text-sm text-haze text-right max-w-[16rem]">
                  {g.appliedIn.join(", ")}
                </span>
                <span
                  aria-hidden
                  className={`relative block w-4 h-4 shrink-0 transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`}
                >
                  <span className="absolute inset-x-0 top-1/2 h-px bg-mist" />
                  <span className="absolute inset-y-0 left-1/2 w-px bg-mist" />
                </span>
              </button>

              {isOpen && (
                <div id={panelId} className="pb-8 grid md:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] gap-8">
                  <div>
                    <p className="text-haze">{g.summary}</p>
                    <ul className="mt-4 space-y-2">
                      {g.practice.map((line) => (
                        <li key={line} className="relative pl-6 leading-relaxed text-mist/90">
                          <span aria-hidden className="absolute left-0 text-low">✓</span>
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm text-haze mb-3 md:hidden">Mis en œuvre : {g.appliedIn.join(", ")}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {g.skills.map((s) => <Chip key={s}>{s}</Chip>)}
                    </div>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
