"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform, MotionValue } from "framer-motion";
import { experiences } from "@/lib/data";
import type { Experience as Mission } from "@/lib/data";
import { onFocusItem } from "@/lib/focus";
import Block, { Container, Kicker } from "@/components/ui/Block";
import { Chip } from "@/components/ui/Section";

/* Ordre chronologique : l'étage du bas est la première mission, celui du haut la plus récente. */
const MISSIONS = [...experiences].reverse();
const N = MISSIONS.length;
const pad = (n: number) => String(n).padStart(2, "0");

/* ── Tour façon Rubik's Cube ──────────────────────────────── */
type LayerState = "past" | "active" | "future";

const STICKER: Record<LayerState, string> = {
  past:   "bg-ink",
  active: "bg-accent",
  future: "bg-paper border border-line",
};

/* Une face d'étage : trois pastilles, comme une rangée de cube. */
function Face({ state, transform, width, height }: { state: LayerState; transform: string; width: number; height: number }) {
  return (
    <div
      className="absolute left-0 top-0 grid grid-cols-3 gap-[5px] p-[5px] rounded-[10px] bg-ink/90 [backface-visibility:hidden]"
      style={{ width, height, transform }}
    >
      {[0, 1, 2].map((k) => (
        <span key={k} className={`rounded-[6px] transition-colors duration-500 ${STICKER[state]}`} />
      ))}
    </div>
  );
}

/* Face supérieure de l'étage du haut : grille 3 × 3. */
function TopFace({ state, size, height }: { state: LayerState; size: number; height: number }) {
  return (
    <div
      className="absolute left-0 grid grid-cols-3 grid-rows-3 gap-[5px] p-[5px] rounded-[10px] bg-ink/90"
      style={{ width: size, height: size, top: (height - size) / 2, transform: `rotateX(90deg) translateZ(${height / 2}px)` }}
    >
      {Array.from({ length: 9 }).map((_, k) => (
        <span key={k} className={`rounded-[6px] transition-colors duration-500 ${STICKER[state]}`} />
      ))}
    </div>
  );
}

function Tower({ active, spin, size = 200 }: { active: number; spin: MotionValue<number>; size?: number }) {
  const height = Math.round(size * 0.28);
  const gap    = Math.round(size * 0.04);
  const half   = size / 2;

  return (
    <div className="grid place-items-center [perspective:1400px]" style={{ height: N * (height + gap) + size * 0.9 }}>
      <motion.div
        className="relative [transform-style:preserve-3d]"
        style={{ width: size, height: N * (height + gap), rotateX: -22, rotateY: spin }}
      >
        {MISSIONS.map((m, i) => {
          const state: LayerState = i < active ? "past" : i === active ? "active" : "future";
          // Un étage atteint pivote d'un quart de tour, comme une couche de Rubik's Cube.
          const twist = i <= active ? 90 : 0;
          const top = (N - 1 - i) * (height + gap);
          return (
            <div
              key={m.id}
              className="absolute left-0 [transform-style:preserve-3d] transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
              style={{ width: size, height, top, transform: `rotateY(${twist}deg)` }}
            >
              <Face state={state} width={size} height={height} transform={`translateZ(${half}px)`} />
              <Face state={state} width={size} height={height} transform={`rotateY(90deg) translateZ(${half}px)`} />
              <Face state={state} width={size} height={height} transform={`rotateY(180deg) translateZ(${half}px)`} />
              <Face state={state} width={size} height={height} transform={`rotateY(-90deg) translateZ(${half}px)`} />
              {i === N - 1 && <TopFace state={state} size={size} height={height} />}
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}

/* ── Fiche de mission ─────────────────────────────────────── */
function MissionDetail({ mission, index }: { mission: Mission; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const details = expanded ? mission.details : mission.details.slice(0, 3);
  const hidden  = mission.details.length - 3;

  return (
    <div>
      <p className="text-sm font-semibold text-accent tabular">
        Étage {pad(index + 1)} / {pad(N)}, {mission.phase}
        {mission.current && <span className="ml-2 rounded-full bg-accent text-paper px-2.5 py-0.5">En poste</span>}
      </p>
      <h3 className="mt-3 display text-[clamp(1.75rem,2.8vw,2.6rem)]">{mission.role}</h3>
      <p className="mt-3 text-muted">
        <span className="text-ink font-medium">{mission.company}</span>, {mission.location}, {mission.period}
      </p>
      <p className="mt-5 text-lg leading-snug text-ink/90 max-w-2xl">{mission.summary}</p>
      {mission.note && <p className="mt-5 border-l-4 border-accent pl-4 font-medium max-w-2xl">{mission.note}</p>}
      <ul className="mt-5 space-y-2 max-w-2xl">
        {details.map((d, i) => (
          <li key={i} className="relative pl-6 leading-snug text-ink/85">
            <span aria-hidden className="absolute left-0 top-[0.45em] w-2.5 h-2.5 rounded-[3px] bg-accent" />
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
    </div>
  );
}

/* Liste des étages, à côté de la tour : on peut sauter à une mission. */
function FloorList({ active, onPick }: { active: number; onPick: (i: number) => void }) {
  return (
    <ol className="flex flex-col-reverse gap-1.5">
      {MISSIONS.map((m, i) => (
        <li key={m.id}>
          <button
            onClick={() => onPick(i)}
            className={`flex items-center gap-3 text-sm transition-colors ${i === active ? "text-ink font-semibold" : "text-muted hover:text-ink"}`}
          >
            <span className={`w-2.5 h-2.5 rounded-[3px] ${i < active ? "bg-ink" : i === active ? "bg-accent" : "border border-line"}`} />
            <span className="tabular">{pad(i + 1)}</span>
            <span>{m.phase}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

export default function Experience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  // La tour fait un tour et demi sur l'ensemble de la section.
  const spin = useSpring(useTransform(scrollYProgress, [0, 1], [-30, 510]), { stiffness: 70, damping: 20 });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActive(Math.min(N - 1, Math.floor(v * N)));
  });

  // Sur mobile, la tour tourne doucement d'elle-même.
  const idle = useIdleSpin(0);

  const scrollToFloor = (i: number) => {
    const el = containerRef.current;
    if (!el) return;
    const top   = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((i + 0.5) / N) * range, behavior: "smooth" });
  };

  // Lien depuis le tableau de valeur ou le cadran d'expertise.
  useEffect(() => onFocusItem((id) => {
    const i = MISSIONS.findIndex((m) => m.id === id);
    if (i < 0) return;
    if (window.matchMedia("(min-width: 1024px)").matches) scrollToFloor(i);
    else document.getElementById(`mission-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }), []);

  const header = (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
      <div>
        <Kicker>Parcours</Kicker>
        <h2 className="mt-4 display text-[clamp(2.5rem,5.6vw,5rem)]">Du code<br />à la conformité.</h2>
      </div>
      <p className="text-muted max-w-xs md:text-right">
        {N} missions empilées comme les étages d&apos;un cube : du développement à la GRC.
      </p>
    </div>
  );

  return (
    <Block id="experience" tone="paper" prev="ink">
      {/* Desktop : tour épinglée qui tourne au défilement */}
      <div ref={containerRef} style={{ height: `${N * 70 + 60}vh` }} className="relative hidden lg:block">
        <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center">
          <Container className="w-full">
            {header}
            <div className="mt-10 grid grid-cols-[auto_minmax(0,22rem)_minmax(0,1fr)] gap-12 items-center">
              <FloorList active={active} onPick={scrollToFloor} />
              <Tower active={active} spin={spin} size={190} />
              <div className="min-h-[24rem]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={MISSIONS[active].id}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.3 }}
                  >
                    <MissionDetail mission={MISSIONS[active]} index={active} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </Container>
        </div>
      </div>

      {/* Mobile / tablette : tour complète qui tourne seule, puis les missions empilées */}
      <Container className="lg:hidden py-24">
        {header}
        <div className="mt-10">
          <Tower active={N - 1} spin={idle} size={130} />
        </div>
        <div className="mt-6">
          {[...MISSIONS].reverse().map((m) => (
            <article key={m.id} id={`mission-${m.id}`} className="py-10 border-t border-line">
              <MissionDetail mission={m} index={MISSIONS.indexOf(m)} />
            </article>
          ))}
        </div>
      </Container>
    </Block>
  );
}

/* Rotation continue et lente, sans lien avec le défilement (utilisée sur mobile). */
function useIdleSpin(start: number) {
  const spin = useSpring(start, { stiffness: 20, damping: 30 });
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let angle = start;
    const id = setInterval(() => { angle += 90; spin.set(angle); }, 2600);
    return () => clearInterval(id);
  }, [spin, start]);
  return spin;
}
