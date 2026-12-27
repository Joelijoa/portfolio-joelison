"use client";

import { useState } from "react";
import { experiences, projects, skillGroups } from "@/lib/data";
import { focusItem } from "@/lib/focus";
import Section, { Chip } from "@/components/ui/Section";

/* Preuves possibles : missions (de la plus récente à la plus ancienne) puis projets. */
const ITEMS = [
  ...experiences.map((e) => ({ id: e.id, label: e.short, kind: "Mission" })),
  ...projects.map((p) => ({ id: p.id, label: p.short, kind: "Projet" })),
];

const yOf = (index: number, count: number) => ((index + 0.5) / count) * 100;

export default function Skills() {
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered]   = useState<number | null>(null);
  const shown  = hovered ?? selected;
  const group  = skillGroups[selected];
  const linked = new Set(skillGroups[shown].evidence);

  return (
    <Section
      id="skills"
      title="Expertise"
      layout="split"
      intro="Chaque domaine est relié aux missions et projets où je l'ai réellement mis en œuvre. Sélectionnez-en un pour voir le détail."
    >
      {/* Desktop : graphe domaines → preuves */}
      <div className="hidden lg:grid grid-cols-[minmax(0,19rem)_minmax(6rem,1fr)_minmax(0,17.5rem)] h-[34rem]">
        <ul className="flex flex-col">
          {skillGroups.map((g, i) => (
            <li key={g.category} className="flex-1 flex">
              <button
                onClick={() => setSelected(i)}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                aria-pressed={selected === i}
                className={`w-full flex items-center justify-between gap-3 rounded-xl px-4 text-left transition-colors ${
                  shown === i ? "bg-ink text-paper" : "hover:bg-surface"
                }`}
              >
                <span className="font-semibold leading-tight">{g.category}</span>
                <span className={`text-sm tabular shrink-0 ${shown === i ? "text-paper/70" : "text-muted"}`}>
                  {g.evidence.length}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full" aria-hidden>
          {/* Liens du domaine actif dessinés en dernier, donc au premier plan */}
          {skillGroups
            .flatMap((g, i) => g.evidence.map((id) => ({ g, i, id })))
            .sort((a, b) => Number(a.i === shown) - Number(b.i === shown))
            .map(({ g, i, id }) => {
              const j  = ITEMS.findIndex((it) => it.id === id);
              const y1 = yOf(i, skillGroups.length);
              const y2 = yOf(j, ITEMS.length);
              const on = i === shown;
              return (
                <path
                  key={`${g.category}-${id}`}
                  d={`M 0 ${y1} C 50 ${y1}, 50 ${y2}, 100 ${y2}`}
                  fill="none"
                  stroke={on ? "#9E1F45" : "#E1E6ED"}
                  strokeWidth={on ? 2.5 : 1}
                  vectorEffect="non-scaling-stroke"
                  className="transition-[stroke] duration-300"
                />
              );
            })}
        </svg>

        <ul className="flex flex-col">
          {ITEMS.map((it) => {
            const on = linked.has(it.id);
            return (
              <li key={it.id} className="flex-1 flex">
                <button
                  onClick={() => focusItem(it.id)}
                  title={it.kind}
                  className={`w-full flex items-center gap-2 rounded-lg px-3 text-left text-sm transition-colors ${
                    on ? "text-ink" : "text-muted/60 hover:text-ink"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 transition-colors ${on ? "bg-accent" : "bg-line"}`}
                  />
                  <span className={on ? "font-semibold" : ""}>{it.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Mobile : sélecteur de domaines */}
      <div className="lg:hidden flex flex-wrap gap-2">
        {skillGroups.map((g, i) => (
          <button
            key={g.category}
            onClick={() => setSelected(i)}
            aria-pressed={selected === i}
            className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
              selected === i ? "bg-ink text-paper border-ink" : "border-line"
            }`}
          >
            {g.category}
          </button>
        ))}
      </div>

      {/* Détail du domaine sélectionné */}
      <div className="mt-12 lg:mt-16 border-t-2 border-ink pt-10 grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-10 lg:gap-16">
        <div>
          <h3 className="wide text-3xl md:text-[2.6rem] font-extrabold leading-[1.02] tracking-tight">{group.category}</h3>
          <p className="mt-2 text-muted text-lg">{group.summary}</p>
          <ul className="mt-6 space-y-2.5">
            {group.practice.map((line) => (
              <li key={line} className="relative pl-6 leading-relaxed">
                <span aria-hidden className="absolute left-0 text-accent">✓</span>
                {line}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Outils et référentiels</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {group.skills.map((s) => <Chip key={s}>{s}</Chip>)}
          </div>
          <p className="mt-8 text-sm font-semibold">Preuves</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {group.evidence.map((id) => {
              const it = ITEMS.find((x) => x.id === id)!;
              return (
                <li key={id}>
                  <button
                    onClick={() => focusItem(id)}
                    className="rounded-full bg-paper border border-line px-3.5 py-1.5 text-sm hover:border-ink transition-colors"
                  >
                    {it.label} <span className="text-muted">({it.kind.toLowerCase()})</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Section>
  );
}
