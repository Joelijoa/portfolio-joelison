"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { projects } from "@/lib/data";
import type { Project } from "@/lib/data";
import { onFocusItem } from "@/lib/focus";
import Section, { Chip } from "@/components/ui/Section";
import ProjectVisual from "@/components/sections/ProjectVisuals";

const CATEGORY_LABEL: Record<Project["category"], string> = {
  "GRC":                "Audit et conformité",
  "Offensive Security": "Test d'intrusion",
  "Defensive Security": "Sécurité défensive",
  "Forensics":          "Forensique",
  "Development":        "Développement",
};

/* Mosaïque desktop : le projet GRC occupe la grande tuile. */
const SPAN: Record<string, string> = {
  "audit-ssi-iso27001": "lg:col-span-4",
  "siem-monitoring":    "lg:col-span-2",
  "forensics-dfir":     "lg:col-span-2",
  "pentest-ms17-010":   "lg:col-span-2",
  "ids-system":         "lg:col-span-2",
};

/* ── Panneau "dossier" ────────────────────────────────────── */
function ProjectDrawer({ project, onClose }: { project: Project; onClose: () => void }) {
  useEffect(() => {
    window.dispatchEvent(new Event("lenis:stop"));
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => {
      window.dispatchEvent(new Event("lenis:start"));
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-ink/30 backdrop-blur-[2px]" onClick={onClose} />
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "tween", duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
        className="absolute right-0 top-0 h-full w-full max-w-[38rem] bg-paper shadow-[-30px_0_60px_-30px_rgba(14,23,38,0.35)] flex flex-col"
      >
        <div className="flex items-center justify-between px-6 md:px-8 h-16 border-b border-line shrink-0">
          <p className="text-sm text-muted">{CATEGORY_LABEL[project.category]}</p>
          <button onClick={onClose} className="text-sm font-semibold rounded-full border border-line px-3.5 py-1.5 hover:border-ink" autoFocus>
            Fermer
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-6 md:px-8 py-8" data-lenis-prevent>
          <div className="rounded-2xl bg-surface p-5 h-48">
            <ProjectVisual id={project.id} />
          </div>
          <h3 className="wide mt-8 text-2xl md:text-3xl font-bold leading-tight">{project.title}</h3>
          <p className="mt-2 text-muted">
            {project.subtitle}
            {project.period && <span className="tabular">, {project.period}</span>}
            {project.company && <>, {project.company}</>}
          </p>
          <p className="mt-6 leading-relaxed text-ink/85">{project.description}</p>

          <h4 className="mt-8 font-semibold">Démarche</h4>
          <ol className="mt-4 space-y-4">
            {project.highlights.map((h, i) => (
              <li key={i} className="grid grid-cols-[2rem_1fr] items-baseline">
                <span className="grid place-items-center w-6 h-6 rounded-full bg-ink text-paper text-xs font-bold tabular">{i + 1}</span>
                <span className="leading-relaxed">{h}</span>
              </li>
            ))}
          </ol>

          <h4 className="mt-8 font-semibold">Outils et référentiels</h4>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.stack.map((s) => <Chip key={s}>{s}</Chip>)}
          </div>
        </div>
      </motion.aside>
    </motion.div>
  );
}

/* ── Section ──────────────────────────────────────────────── */
export default function Projects() {
  const [open, setOpen] = useState<Project | null>(null);

  // Lien depuis la matrice des risques ou le graphe d'expertise.
  useEffect(() => onFocusItem((id) => {
    const p = projects.find((x) => x.id === id);
    if (!p) return;
    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => setOpen(p), 500);
  }), []);

  return (
    <Section
      id="projects"
      title="Projets"
      tone="surface"
      intro="Audits, analyses et mises en œuvre techniques. Ouvrez un dossier pour voir la démarche complète."
    >
      <div className="grid lg:grid-cols-6 gap-5">
        {projects.map((p) => {
          const big = p.id === "audit-ssi-iso27001";
          return (
            <button
              key={p.id}
              onClick={() => setOpen(p)}
              className={`group text-left rounded-3xl border border-line bg-paper p-5 md:p-6 flex flex-col hover:border-ink hover:shadow-[0_24px_50px_-32px_rgba(14,23,38,0.45)] transition-[border-color,box-shadow] duration-300 ${SPAN[p.id] ?? "lg:col-span-2"}`}
            >
              <div className={`rounded-2xl bg-surface p-4 ${big ? "h-48 md:h-56" : "h-40"}`}>
                <ProjectVisual id={p.id} />
              </div>
              <p className="mt-5 text-sm text-muted">
                {CATEGORY_LABEL[p.category]}
                {p.period && <span className="tabular">, {p.period}</span>}
              </p>
              <h3 className={`mt-1.5 font-semibold leading-tight ${big ? "wide text-2xl md:text-3xl" : "text-xl"}`}>
                {p.title}
              </h3>
              <p className="mt-1.5 text-muted leading-snug">{p.subtitle}</p>
              {big && <p className="mt-4 leading-relaxed text-ink/85 max-w-2xl">{p.description}</p>}
              <span className="mt-auto pt-5 text-sm font-semibold underline underline-offset-4 decoration-line group-hover:decoration-ink">
                Ouvrir le dossier
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {open && <ProjectDrawer project={open} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </Section>
  );
}
