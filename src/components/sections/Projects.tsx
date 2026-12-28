"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion";
import { projects } from "@/lib/data";
import type { Project } from "@/lib/data";
import { onFocusItem, openContact } from "@/lib/focus";
import { jumpTo, useSettleOnJump } from "@/lib/jump";
import { PIN } from "@/lib/useMedia";
import Block, { Container, Kicker } from "@/components/ui/Block";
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
  const at = (d: number) => projects[(index + d + projects.length) % projects.length];
  const next = at(1);

  const header = (
    <motion.div variants={drawerItem} className={`${TINT[project.category]} px-6 md:px-9 py-7`}>
      <div className="h-40 md:h-48 short:h-36">
        <ProjectVisual id={project.id} />
      </div>
    </motion.div>
  );

  const arrow = "grid place-items-center w-11 h-11 rounded-full border border-line hover:bg-ink hover:text-paper hover:border-ink transition-colors";
  const footer = (
    <nav aria-label="Autres dossiers" className="flex items-center gap-2 px-6 md:px-9 py-3">
      <button onClick={() => onNavigate(at(-1))} aria-label={`Dossier précédent : ${at(-1).title}`} className={arrow}>
        <span aria-hidden>←</span>
      </button>
      <button onClick={() => onNavigate(next)} className="group flex-1 min-w-0 px-3 text-right">
        <span className="block text-xs text-muted">Dossier suivant</span>
        <span className="block truncate text-sm font-semibold group-hover:text-accent transition-colors">{next.title}</span>
      </button>
      <button onClick={() => onNavigate(next)} tabIndex={-1} aria-hidden className={arrow}>→</button>
    </nav>
  );

  return (
    <Drawer
      label={project.title}
      bar={<>Dossier <span className="tabular">{index + 1}</span><span className="text-muted tabular"> / {projects.length}</span></>}
      onClose={onClose}
      onArrow={(d) => onNavigate(at(d))}
      header={header}
      footer={footer}
      resetKey={project.id}
    >
      <motion.p variants={drawerItem} className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <span className="rounded-full bg-accent text-paper px-3 py-1 font-semibold">{CATEGORY_LABEL[project.category]}</span>
        <span className="text-muted">{project.period}{project.company && ` · ${project.company}`}</span>
      </motion.p>
      <motion.h3 variants={drawerItem} className="mt-4 display text-[1.7rem] md:text-4xl leading-[0.98] text-balance">{project.title}</motion.h3>
      <motion.p variants={drawerItem} className="mt-5 text-base md:text-lg leading-relaxed text-ink/85">{project.description}</motion.p>

      <motion.div variants={drawerItem} className="mt-6 flex flex-wrap gap-1.5" aria-label="Outils et référentiels">
        {project.stack.map((s) => (
          <span key={s} className="rounded-full bg-surface px-3 py-1 text-sm font-medium">{s}</span>
        ))}
      </motion.div>

      <motion.h4 variants={drawerItem} className="mt-10 display text-xl">Ma démarche</motion.h4>
      <ol className="mt-4 border-t border-line">
        {project.highlights.map((h, i) => {
          // « Intitulé — détail » ou « Intitulé : détail » : l'intitulé passe en gras.
          const [, head, tail] = h.match(/^(.+?)(?: — | : )(.+)$/) ?? [null, h, ""];
          return (
            <motion.li key={i} variants={drawerItem} className="grid grid-cols-[2.75rem_1fr] border-b border-line py-4">
              <span className="display text-xl leading-tight text-accent tabular">{String(i + 1).padStart(2, "0")}</span>
              <span className="leading-snug">
                <span className="font-semibold">{head}</span>
                {tail && <span className="mt-1 block text-ink/75">{tail.charAt(0).toUpperCase() + tail.slice(1)}</span>}
              </span>
            </motion.li>
          );
        })}
      </ol>

      <motion.div variants={drawerItem} className="mt-10 rounded-[1.5rem] bg-accent text-paper p-6 flex flex-wrap items-center justify-between gap-4">
        <p className="display text-xl">Un besoin similaire&nbsp;?</p>
        <Pill variant="light" onClick={() => { onClose(); setTimeout(openContact, 350); }}>Me contacter</Pill>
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
          <div key={p.id} id={`projet-${p.id}`} className={item(i)}>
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
  useSettleOnJump(smooth, scrollYProgress);
  const x        = useTransform(smooth, [0, 1], [0, -maxX]);
  const progress = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  // Lien depuis le tableau de valeur ou une mission.
  useEffect(() => onFocusItem((id) => {
    const p = projects.find((x) => x.id === id);
    if (!p) return;
    const pinned = window.matchMedia(PIN).matches;
    // La carte du projet est au centre quand on referme sa fiche.
    const top = () => {
      const box = pinned ? containerRef.current : document.getElementById("projects");
      if (!box) return window.scrollY;
      const start = box.getBoundingClientRect().top + window.scrollY;
      const card = trackRef.current?.children[projects.indexOf(p)] as HTMLElement | undefined;
      if (!pinned || !card || !trackRef.current) return start;
      const max = trackRef.current.scrollWidth - window.innerWidth;
      const shift = card.offsetLeft + card.offsetWidth / 2 - window.innerWidth / 2;
      return start + Math.min(1, Math.max(0, shift / Math.max(1, max))) * (box.offsetHeight - window.innerHeight);
    };
    const slide = document.getElementById(`projet-${id}`);
    const row = slide?.parentElement;
    if (!pinned && slide && row) row.scrollTo({ left: slide.offsetLeft - row.offsetLeft - (row.clientWidth - slide.offsetWidth) / 2 });
    jumpTo(top).then((arrived) => { if (arrived) setOpen(p); });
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
    <Block id="projects" tone="paper" prev="ink">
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
