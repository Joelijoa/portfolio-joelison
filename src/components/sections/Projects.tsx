"use client";

import { useState } from "react";
import { projects } from "@/lib/data";
import type { Project } from "@/lib/data";
import Section, { Chip } from "@/components/ui/Section";

const CATEGORY_LABEL: Record<Project["category"], string> = {
  "GRC":                "Audit et conformité",
  "Offensive Security": "Test d'intrusion",
  "Defensive Security": "Sécurité défensive",
  "Forensics":          "Forensique",
  "Development":        "Développement",
};

function ProjectCard({ project, wide }: { project: Project; wide: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <article className={`rounded-2xl border border-line bg-deep/50 p-6 md:p-8 flex flex-col ${wide ? "md:col-span-2" : ""}`}>
      <p className="text-sm text-haze">
        {CATEGORY_LABEL[project.category]}
        {project.period && <span className="tabular">, {project.period}</span>}
      </p>
      <h3 className={`mt-2 font-semibold leading-tight ${wide ? "text-2xl md:text-3xl" : "text-xl md:text-2xl"}`}>
        {project.title}
      </h3>
      <p className="mt-1 text-haze">{project.subtitle}</p>
      <p className={`mt-4 leading-relaxed text-mist/90 ${wide ? "max-w-3xl" : ""}`}>{project.description}</p>

      {open && (
        <ol className="mt-5 space-y-2">
          {project.highlights.map((h, i) => (
            <li key={i} className="grid grid-cols-[1.5rem_1fr] leading-relaxed text-mist/90">
              <span className="text-haze tabular">{i + 1}.</span>
              <span>{h}</span>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-auto pt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="flex flex-wrap gap-1.5 flex-1">
          {project.stack.slice(0, wide ? 6 : 4).map((s) => <Chip key={s}>{s}</Chip>)}
        </div>
        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="text-sm font-medium text-mist underline underline-offset-4 decoration-line hover:decoration-mist"
        >
          {open ? "Masquer la démarche" : "Voir la démarche"}
        </button>
      </div>
    </article>
  );
}

export default function Projects() {
  return (
    <Section
      id="projects"
      title="Projets"
      intro="Audits, analyses et mises en œuvre techniques menés en formation et en entreprise."
    >
      <div className="grid md:grid-cols-2 gap-5 items-start">
        {projects.map((p, i) => (
          <ProjectCard key={p.id} project={p} wide={i === 0} />
        ))}
      </div>
    </Section>
  );
}
