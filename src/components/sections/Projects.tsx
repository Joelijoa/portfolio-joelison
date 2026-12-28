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
import Drawer, { drawerItem } from "@/components/ui/Drawer";

const CATEGORY_LABEL: Record<Project["category"], string> = {
  "GRC":                "Audit",
  "Offensive Security": "Pentest",
  "Defensive Security": "Défense",
  "Forensics":          "Forensique",
  "Development":        "Développement",
};

const yearOf = (p: Project) => p.period?.match(/\d{4}(?!.*\d{4})/)?.[0] ?? "";

/* ── Panneau "dossier" ────────────────────────────────────── */
function ProjectDrawer({ project, onClose, onNavigate }: { project: Project; onClose: () => void; onNavigate: (p: Project) => void }) {
  const index = projects.findIndex((p) => p.id === project.id);
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];

  const header = (
    <motion.div variants={drawerItem} className={`relative ${TINT[project.category]} px-6 md:px-9 pt-20 pb-8`}>
      <span className="absolute left-6 md:left-9 top-6 display text-4xl text-ink/15 tabular">{String(index + 1).padStart(2, "0")}</span>
      <div className="h-52 md:h-60">
        <ProjectVisual id={project.id} />
      </div>
      <span className="absolute left-6 md:left-9 -bottom-3.5 rounded-full bg-paper px-3.5 py-1.5 text-xs font-semibold text-ink shadow-[0_6px_16px_-8px_rgba(14,23,38,0.4)]">
        {CATEGORY_LABEL[project.category]} · {project.period}
      </span>
    </motion.div>
  );

  const footer = (
    <nav aria-label="Autres dossiers" className="grid grid-cols-2 divide-x divide-line">
      {[{ p: prev, dir: "Précédent" }, { p: next, dir: "Suivant" }].map(({ p, dir }) => (
        <button
          key={dir}
          onClick={() => onNavigate(p)}
          className={`group px-6 md:px-9 py-4 hover:bg-surface transition-colors ${dir === "Suivant" ? "text-right" : "text-left"}`}
        >
          <span className={`flex items-center gap-1.5 text-xs font-semibold text-muted ${dir === "Suivant" ? "justify-end" : ""}`}>
            {dir === "Précédent" && <span className="transition-transform group-hover:-translate-x-0.5">←</span>}
            Dossier {dir.toLowerCase()}
            {dir === "Suivant" && <span className="transition-transform group-hover:translate-x-0.5">→</span>}
          </span>
          <span className="mt-1 block font-semibold leading-snug line-clamp-1 group-hover:text-accent transition-colors">{p.title}</span>
        </button>
      ))}
    </nav>
  );

  return (
    <Drawer label={project.title} onClose={onClose} header={header} footer={footer} resetKey={project.id}>
      <motion.h3 variants={drawerItem} className="mt-10 display text-3xl md:text-4xl leading-[0.95]">{project.title}</motion.h3>
      <motion.p variants={drawerItem} className="mt-3 text-muted">
        {project.subtitle}
        {project.company && <>, {project.company}</>}
      </motion.p>
      <motion.p variants={drawerItem} className="mt-6 text-lg leading-relaxed text-ink/85">{project.description}</motion.p>

      <motion.h4 variants={drawerItem} className="mt-10 font-semibold">Démarche</motion.h4>
      {/* Frise verticale : étapes reliées par un filet */}
      <ol className="relative mt-5">
        <span aria-hidden className="absolute left-[0.6875rem] top-2 bottom-2 w-px bg-line" />
        {project.highlights.map((h, i) => (
          <motion.li key={i} variants={drawerItem} className="relative grid grid-cols-[2.25rem_1fr] items-baseline pb-5 last:pb-0">
            <span className="relative grid place-items-center w-6 h-6 rounded-full bg-accent text-paper text-xs font-bold tabular ring-4 ring-paper">{i + 1}</span>
            <span className="leading-relaxed">{h}</span>
          </motion.li>
        ))}
      </ol>

      <motion.div variants={drawerItem} className="mt-10 rounded-2xl bg-surface p-5">
        <h4 className="text-sm font-semibold text-muted">Outils et référentiels</h4>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.stack.map((s) => <Chip key={s}>{s}</Chip>)}
        </div>
      </motion.div>

      <motion.div variants={drawerItem} className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">Un besoin similaire&nbsp;?</p>
        <Pill onClick={() => { onClose(); setTimeout(openContact, 350); }}>Me contacter</Pill>
      </motion.div>
    </Drawer>
  );
}

/* ── Carrousel mobile ─────────────────────────────────────── */
/* La carte au centre est « active » : son illustration s'anime comme au survol sur ordinateur. */
function MobileCarousel({ onOpen }: { onOpen: (p: Project) => void }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const count = projects.length + 1; // + carte « Parlons-en »

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const items = Array.from(row.children) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(items.indexOf(e.target as HTMLElement)); }),
      { root: row, threshold: 0.6 }
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const goTo = (i: number) => {
    const el = rowRef.current?.children[i] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  };

  const item = (i: number) =>
    `w-[82%] sm:w-[60%] lg:w-[30rem] shrink-0 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
      active === i ? "pv-on scale-100 opacity-100" : "scale-[0.94] opacity-60"
    }`;

  return (
    <>
      <div ref={rowRef} className="snap-row mt-10 flex gap-4 overflow-x-auto px-5 md:px-10 pb-4">
        {projects.map((p, i) => (
          <div key={p.id} className={item(i)}>
            <ProjectCard project={p} index={i} onOpen={() => onOpen(p)} />
          </div>
        ))}
        <div className={item(projects.length)}><MoreCard /></div>
      </div>
      {/* Position dans le carrousel */}
      <div className="mt-4 flex justify-center gap-1.5" role="tablist" aria-label="Projets">
        {Array.from({ length: count }).map((_, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={active === i}
            aria-label={i < projects.length ? projects[i].title : "Parlons-en"}
            onClick={() => goTo(i)}
            className={`h-1.5 rounded-full transition-all duration-300 ${active === i ? "w-6 bg-accent" : "w-1.5 bg-line"}`}
          />
        ))}
      </div>
    </>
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
        className={`relative overflow-hidden rounded-[1.75rem] ${TINT[project.category]} p-7 pt-16 h-64 md:h-80 short:h-64 transition-[transform,box-shadow] duration-500 group-hover:-translate-y-2 group-hover:shadow-[0_30px_50px_-30px_rgba(14,23,38,0.5)]`}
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

      <h3 className="mt-6 short:mt-5 display text-2xl md:text-[1.75rem] leading-tight transition-colors group-hover:text-accent">{project.title}</h3>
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
    <div className="relative overflow-hidden rounded-[1.75rem] bg-accent text-paper p-8 h-64 md:h-80 short:h-64 flex flex-col justify-between">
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
      <div ref={containerRef} style={{ height: `${projects.length * 55 + 110}vh` }} className="relative hidden pin:block">
        <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center pt-20 pb-4">
          <Container className="w-full">{header}</Container>
          <motion.div ref={trackRef} style={{ x }} className="mt-12 short:mt-6 flex gap-8 pl-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))] pr-10 w-max">
            {projects.map((p, i) => (
              <div key={p.id} className="w-[30rem] shrink-0">
                <ProjectCard project={p} index={i} onOpen={() => setOpen(p)} />
              </div>
            ))}
            <div className="w-[22rem] shrink-0"><MoreCard /></div>
          </motion.div>
          <Container className="w-full mt-12 short:mt-5">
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
      <div className="pin:hidden py-24">
        <Container>{header}</Container>
        <MobileCarousel onOpen={setOpen} />
      </div>

      <AnimatePresence>
        {open && <ProjectDrawer project={open} onClose={() => setOpen(null)} onNavigate={setOpen} />}
      </AnimatePresence>
    </Block>
  );
}
