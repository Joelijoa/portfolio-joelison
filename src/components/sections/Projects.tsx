"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion";
import { projects } from "@/lib/data";
import type { Project } from "@/lib/data";
import { onFocusItem, openContact } from "@/lib/focus";
import Block, { Container, Kicker } from "@/components/ui/Block";
import { Chip } from "@/components/ui/Section";
import Pill from "@/components/ui/Pill";
import ProjectVisual from "@/components/sections/ProjectVisuals";

const CATEGORY_LABEL: Record<Project["category"], string> = {
  "GRC":                "Audit",
  "Offensive Security": "Pentest",
  "Defensive Security": "Défense",
  "Forensics":          "Forensique",
  "Development":        "Développement",
};

const yearOf = (p: Project) => p.period?.match(/\d{4}(?!.*\d{4})/)?.[0] ?? "";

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
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={onClose} />
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "tween", duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
        className="absolute right-0 top-0 h-full w-full max-w-[38rem] bg-paper text-ink shadow-[-30px_0_60px_-30px_rgba(14,23,38,0.35)] flex flex-col"
      >
        <div className="flex items-center justify-between px-6 md:px-8 h-16 border-b border-line shrink-0">
          <p className="text-sm text-muted">{CATEGORY_LABEL[project.category]}, {project.period}</p>
          <button onClick={onClose} className="text-sm font-semibold rounded-full border border-line px-3.5 py-1.5 hover:border-ink" autoFocus>
            Fermer
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-6 md:px-8 py-8" data-lenis-prevent>
          <div className="rounded-2xl bg-surface p-5 h-48">
            <ProjectVisual id={project.id} />
          </div>
          <h3 className="mt-8 display text-3xl md:text-4xl">{project.title}</h3>
          <p className="mt-3 text-muted">
            {project.subtitle}
            {project.company && <>, {project.company}</>}
          </p>
          <p className="mt-6 leading-relaxed text-ink/85">{project.description}</p>

          <h4 className="mt-8 font-semibold">Démarche</h4>
          <ol className="mt-4 space-y-4">
            {project.highlights.map((h, i) => (
              <li key={i} className="grid grid-cols-[2rem_1fr] items-baseline">
                <span className="grid place-items-center w-6 h-6 rounded-full bg-accent text-paper text-xs font-bold tabular">{i + 1}</span>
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

/* ── Carte projet ─────────────────────────────────────────── */
/* Teinte de la zone d'illustration selon le type de projet. */
const TINT: Record<Project["category"], string> = {
  "GRC":                "bg-accent/[0.08]",
  "Defensive Security": "bg-ink/[0.05]",
  "Forensics":          "bg-moderate/[0.12]",
  "Offensive Security": "bg-critical/[0.07]",
  "Development":        "bg-surface",
};

function ProjectCard({ project, index, onOpen }: { project: Project; index: number; onOpen: () => void }) {
  return (
    <button onClick={onOpen} className="group text-left w-full">
      <div
        className={`relative overflow-hidden rounded-[1.75rem] ${TINT[project.category]} p-7 pt-16 h-64 md:h-80 transition-[transform,box-shadow] duration-500 group-hover:-translate-y-2 group-hover:shadow-[0_30px_50px_-30px_rgba(14,23,38,0.5)]`}
      >
        {/* Numéro et catégorie posés sur l'illustration */}
        <span className="absolute left-6 top-5 display text-3xl text-ink/15 tabular">{String(index + 1).padStart(2, "0")}</span>
        <span className="absolute right-5 top-5 rounded-full bg-paper px-3 py-1 text-xs font-semibold text-ink shadow-sm">
          {CATEGORY_LABEL[project.category]} · {yearOf(project)}
        </span>

        <div className="h-full transition-transform duration-500 group-hover:scale-[1.04]">
          <ProjectVisual id={project.id} />
        </div>

        {/* Bouton rond qui apparaît au survol */}
        <span className="absolute right-5 bottom-5 grid place-items-center w-11 h-11 rounded-full bg-ink text-paper opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
          <svg aria-hidden viewBox="0 0 12 12" className="w-3.5 h-3.5">
            <path d="M3 9 L9 3 M4 3 H9 V8" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>

      <h3 className="mt-6 display text-2xl md:text-[1.75rem] leading-tight transition-colors group-hover:text-accent">{project.title}</h3>
      <p className="mt-2 text-ink/75 leading-snug">{project.subtitle}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.stack.slice(0, 4).map((s) => (
          <span key={s} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">{s}</span>
        ))}
      </div>
    </button>
  );
}

function MoreCard() {
  return (
    <div className="relative overflow-hidden rounded-[1.75rem] bg-accent text-paper p-8 h-64 md:h-80 flex flex-col justify-between">
      <span aria-hidden className="absolute -right-6 -bottom-10 display text-[10rem] leading-none text-paper/10 select-none">?</span>
      <p className="relative display text-2xl md:text-3xl">Un projet de sécurité en tête&nbsp;?</p>
      <div className="relative">
        <Pill onClick={openContact} variant="light">Parlons-en</Pill>
      </div>
    </div>
  );
}

/* ── Section ──────────────────────────────────────────────── */
export default function Projects() {
  const [open, setOpen] = useState<Project | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef     = useRef<HTMLDivElement>(null);
  const [maxX, setMaxX] = useState(0);

  useEffect(() => {
    const compute = () => {
      if (trackRef.current) setMaxX(Math.max(0, trackRef.current.scrollWidth - window.innerWidth));
    };
    compute();
    window.addEventListener("resize", compute);
    return () => window.removeEventListener("resize", compute);
  }, []);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  const smooth   = useSpring(scrollYProgress, { stiffness: 70, damping: 22 });
  const x        = useTransform(smooth, [0, 1], [0, -maxX]);
  const progress = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  // Lien depuis le tableau de valeur ou une mission.
  useEffect(() => onFocusItem((id) => {
    const p = projects.find((x) => x.id === id);
    if (!p) return;
    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => setOpen(p), 500);
  }), []);

  const header = (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
      <div>
        <Kicker>Projets</Kicker>
        <h2 className="mt-4 display text-[clamp(2rem,3.6vw,3.25rem)]">Sur le terrain.</h2>
      </div>
      <p className="text-muted max-w-xs md:text-right">Audits, analyses et mises en œuvre techniques. Ouvrez un dossier pour la démarche complète.</p>
    </div>
  );

  return (
    <Block id="projects" tone="paper" prev="accent">
      {/* Desktop : défilement horizontal épinglé */}
      <div ref={containerRef} style={{ height: `${projects.length * 55 + 110}vh` }} className="relative hidden lg:block">
        <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center">
          <Container className="w-full">{header}</Container>
          <motion.div ref={trackRef} style={{ x }} className="mt-12 flex gap-8 pl-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))] pr-10 w-max">
            {projects.map((p, i) => (
              <div key={p.id} className="w-[30rem] shrink-0">
                <ProjectCard project={p} index={i} onOpen={() => setOpen(p)} />
              </div>
            ))}
            <div className="w-[22rem] shrink-0"><MoreCard /></div>
          </motion.div>
          <Container className="w-full mt-12">
            <div className="flex items-center gap-5">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted whitespace-nowrap">Continuer à défiler</span>
              <div className="relative flex-1 h-px bg-line">
                <motion.div style={{ width: progress }} className="absolute inset-y-0 left-0 bg-accent" />
              </div>
            </div>
          </Container>
        </div>
      </div>

      {/* Mobile / tablette : carrousel natif */}
      <div className="lg:hidden py-24">
        <Container>{header}</Container>
        <div className="snap-row mt-10 flex gap-5 overflow-x-auto px-5 md:px-10 pb-4">
          {projects.map((p, i) => (
            <div key={p.id} className="w-[82%] sm:w-[60%] shrink-0">
              <ProjectCard project={p} index={i} onOpen={() => setOpen(p)} />
            </div>
          ))}
          <div className="w-[82%] sm:w-[60%] shrink-0"><MoreCard /></div>
        </div>
      </div>

      <AnimatePresence>
        {open && <ProjectDrawer project={open} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </Block>
  );
}
