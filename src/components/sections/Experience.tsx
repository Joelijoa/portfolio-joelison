"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { experiences } from "@/lib/data";
import type { Experience as Mission } from "@/lib/data";
import { onFocusItem } from "@/lib/focus";
import Block, { Container, Kicker } from "@/components/ui/Block";
import { Chip } from "@/components/ui/Section";

/* Ordre chronologique : le parcours se lit comme une progression, de 2024 à aujourd'hui. */
const MISSIONS = [...experiences].reverse();
const N = MISSIONS.length;
const pad = (n: number) => String(n).padStart(2, "0");

/* La carte fait ~22rem de large utile ; une lettre condensée occupe ~0,52 em. */
const phaseSize = (word: string) => `${Math.min(5.5, 21 / (word.length * 0.54)).toFixed(2)}rem`;

/* Carte fixe à gauche : reprend la mission en cours de lecture. */
function StickyCard({ mission, index }: { mission: Mission; index: number }) {
  return (
    <div className="relative rounded-[2rem] bg-accent text-paper aspect-[4/5] p-8 overflow-hidden flex flex-col">
      <span aria-hidden className="absolute -right-6 -bottom-16 display text-[22rem] leading-none text-paper/10 tabular select-none">
        {pad(index + 1)}
      </span>
      <AnimatePresence mode="wait">
        <motion.div
          key={mission.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.3 }}
          className="relative flex-1 flex flex-col"
        >
          <p className="text-sm font-semibold text-paper/70 tabular">{mission.period}</p>
          {/* Taille calculée sur la longueur du mot : « Développement » tient sur une ligne sans être coupé */}
          <p className="mt-4 display whitespace-nowrap" style={{ fontSize: phaseSize(mission.phase) }}>
            {mission.phase}
          </p>
          <p className="mt-3 text-lg text-paper/85">{mission.company}</p>
          {mission.current && (
            <p className="mt-4 self-start rounded-full bg-paper text-accent px-3 py-1 text-sm font-semibold">En poste</p>
          )}
          <p className="mt-auto self-start rounded-full bg-paper text-ink px-4 py-2 text-sm font-semibold tabular">
            {pad(index + 1)} — {mission.short}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function MissionItem({ mission, index, active }: { mission: Mission; index: number; active: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const details = expanded ? mission.details : mission.details.slice(0, 3);
  const hidden  = mission.details.length - 3;

  return (
    <article
      data-index={index}
      className={`lg:min-h-[62vh] py-10 lg:py-14 border-t border-line first:border-t-0 transition-opacity duration-500 ${
        active ? "lg:opacity-100" : "lg:opacity-35"
      }`}
    >
      <p className="text-sm font-semibold text-accent tabular">
        {pad(index + 1)}
        <span className="lg:hidden text-muted font-normal">, {mission.phase}</span>
      </p>
      <h3 className="mt-2 display text-[clamp(1.75rem,2.8vw,2.6rem)]">{mission.role}</h3>
      <p className="mt-3 text-muted">
        <span className="text-ink font-medium">{mission.company}</span>, {mission.location}, {mission.period}
      </p>
      <p className="mt-5 text-lg leading-snug text-ink/90 max-w-2xl">{mission.summary}</p>
      {mission.note && (
        <p className="mt-5 border-l-4 border-accent pl-4 font-medium max-w-2xl">{mission.note}</p>
      )}
      <ul className="mt-5 space-y-2 max-w-2xl">
        {details.map((d, i) => (
          <li key={i} className="relative pl-6 leading-snug text-ink/85">
            <span aria-hidden className="absolute left-0 top-[0.45em] w-2.5 h-2.5 rounded-full border-2 border-accent" />
            {d}
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <button
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="mt-3 text-sm font-semibold underline underline-offset-4 decoration-line hover:decoration-accent"
        >
          {expanded ? "Masquer" : `${hidden} réalisation${hidden > 1 ? "s" : ""} de plus`}
        </button>
      )}
      <div className="mt-6 flex flex-wrap gap-1.5">
        {mission.stack.slice(0, 8).map((s) => <Chip key={s}>{s}</Chip>)}
      </div>
    </article>
  );
}

export default function Experience() {
  const listRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  // La mission active est celle qui traverse le milieu de l'écran.
  useEffect(() => {
    const items = listRef.current?.querySelectorAll<HTMLElement>("article[data-index]");
    if (!items) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
      }),
      { rootMargin: "-45% 0px -45% 0px" }
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Lien depuis le tableau de valeur ou le cadran d'expertise.
  useEffect(() => onFocusItem((id) => {
    const i = MISSIONS.findIndex((m) => m.id === id);
    if (i < 0) return;
    const el = listRef.current?.querySelector<HTMLElement>(`article[data-index="${i}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }), []);

  return (
    <Block id="experience" tone="paper" prev="ink">
      <Container className="py-24 md:py-32">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <Kicker>Parcours</Kicker>
            <h2 className="mt-4 display text-[clamp(2.5rem,5.6vw,5rem)]">Du code<br />à la conformité.</h2>
          </div>
          <p className="text-muted max-w-xs md:text-right">
            {N} missions, de mon premier stage de développement à mon poste de consultante GRC.
          </p>
        </div>

        <div className="mt-16 grid lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] gap-x-16">
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <StickyCard mission={MISSIONS[active]} index={active} />
            </div>
          </div>
          <div ref={listRef}>
            {MISSIONS.map((m, i) => (
              <MissionItem key={m.id} mission={m} index={i} active={i === active} />
            ))}
          </div>
        </div>
      </Container>
    </Block>
  );
}
