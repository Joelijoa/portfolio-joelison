"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  motionValue,
  MotionValue,
} from "framer-motion";
import { experiences } from "@/lib/data";
import type { Experience as Mission } from "@/lib/data";
import { onFocusItem } from "@/lib/focus";
import { SectionHeader, Chip } from "@/components/ui/Section";

/* Ordre chronologique : la trajectoire se lit de gauche (2024) à droite (aujourd'hui). */
const MISSIONS = [...experiences].reverse();
const N = MISSIONS.length;

/* Coordonnées dans un repère 0–100 (x : temps, y : étendue du périmètre). */
const point = (i: number) => ({
  x: 6 + (i * 88) / (N - 1),
  y: 88 - ((MISSIONS[i].scope - 1) / 4) * 76,
});

const ZERO = motionValue(0);

const PATH = MISSIONS.map((_, i) => {
  const { x, y } = point(i);
  if (i === 0) return `M ${x} ${y}`;
  const prev = point(i - 1);
  const mid = (prev.x + x) / 2;
  return `C ${mid} ${prev.y}, ${mid} ${y}, ${x} ${y}`;
}).join(" ");

/* ── Courbe de trajectoire ────────────────────────────────── */
function Trajectory({
  active,
  onPick,
  drawn,
}: {
  active: number;
  onPick: (i: number) => void;
  drawn?: MotionValue<number>;
}) {
  // Sans progression de défilement (mobile), le tracé suit la mission affichée.
  const fallback = `inset(-20% ${100 - point(active).x}% -20% 0)`;
  const scrolled = useTransform(drawn ?? ZERO, (v) => `inset(-20% ${100 - v * 100}% -20% 0)`);
  const clip = drawn ? scrolled : fallback;
  return (
    <div className="relative h-full w-full">
      {/* Repères de périmètre */}
      <div aria-hidden className="absolute inset-0 flex flex-col justify-between py-[8%]">
        {[0, 1, 2].map((k) => <div key={k} className="border-t border-dashed border-line" />)}
      </div>

      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible" aria-hidden>
        <path d={PATH} fill="none" stroke="#D5DCE5" strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </svg>
      {/* Tracé parcouru, révélé de gauche à droite (pathLength est incompatible avec un trait non mis à l'échelle) */}
      <motion.div aria-hidden className="absolute inset-0" style={{ clipPath: clip }}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full overflow-visible">
          <path d={PATH} fill="none" stroke="#0E1726" strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
        </svg>
      </motion.div>

      {MISSIONS.map((m, i) => {
        const { x, y } = point(i);
        const state = i === active ? "active" : i < active ? "past" : "future";
        return (
          <button
            key={m.id}
            onClick={() => onPick(i)}
            aria-label={`${m.short}, ${m.period}`}
            aria-current={i === active}
            style={{ left: `${x}%`, top: `${y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 group"
          >
            <span
              className={`block rounded-full transition-all duration-300 ${
                state === "active"
                  ? "w-5 h-5 bg-accent shadow-[0_0_0_6px_rgba(158,31,69,0.18)]"
                  : state === "past"
                    ? "w-3.5 h-3.5 bg-ink"
                    : "w-3.5 h-3.5 bg-paper border-2 border-line group-hover:border-ink"
              }`}
            />
            <span
              className={`absolute left-1/2 -translate-x-1/2 top-full mt-2 whitespace-nowrap text-xs transition-colors ${
                state === "active" ? "text-ink font-semibold" : "text-muted"
              }`}
            >
              {m.phase}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ── Fiche de mission ─────────────────────────────────────── */
function MissionCard({ mission, compact = false }: { mission: Mission; compact?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const limit   = compact ? 3 : 4;
  const details = expanded ? mission.details : mission.details.slice(0, limit);
  const hidden  = mission.details.length - limit;

  return (
    <article
      className={
        compact
          ? "h-full rounded-3xl border border-line bg-paper p-6 shadow-[0_20px_50px_-30px_rgba(14,23,38,0.35)]"
          : "border-t-2 border-ink pt-8"
      }
    >
      <div className={compact ? "" : "grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-12 gap-y-6"}>
        <div>
          <p className="text-sm text-muted tabular">
            {mission.period}, {mission.contract.toLowerCase()}
            {mission.current && <span className="ml-2 font-semibold text-accent">En poste</span>}
          </p>
          <h3 className={`mt-2 font-semibold leading-[1.1] tracking-tight ${compact ? "text-2xl" : "text-3xl xl:text-[2.4rem]"}`}>{mission.role}</h3>
          <p className="mt-1 text-muted">
            <span className="text-ink font-medium">{mission.company}</span>, {mission.location}
          </p>
          <p className="mt-4 leading-relaxed text-ink/85">{mission.summary}</p>
          {mission.note && (
            <p className="mt-4 rounded-xl bg-accent/10 px-4 py-3 text-ink">{mission.note}</p>
          )}
        </div>

        <div className={compact ? "mt-5" : ""}>
          <ul className="space-y-2">
            {details.map((d, i) => (
              <li key={i} className="relative pl-6 leading-snug text-ink/85">
                <span aria-hidden className="absolute left-0 text-accent">✓</span>
                {d}
              </li>
            ))}
          </ul>
          {hidden > 0 && (
            <button
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className="mt-3 text-sm font-semibold underline underline-offset-4 decoration-line hover:decoration-ink"
            >
              {expanded ? "Masquer" : `${hidden} réalisation${hidden > 1 ? "s" : ""} de plus`}
            </button>
          )}
          <div className="mt-5 flex flex-wrap gap-1.5">
            {mission.stack.slice(0, compact ? 5 : 8).map((s) => <Chip key={s}>{s}</Chip>)}
          </div>
        </div>
      </div>
    </article>
  );
}

/* ── Section ──────────────────────────────────────────────── */
export default function Experience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const rowRef       = useRef<HTMLDivElement>(null);
  const [active, setActive]             = useState(N - 1);
  const [mobileActive, setMobileActive] = useState(N - 1);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  const drawn = useTransform(scrollYProgress, [0, 1], [0.06, 1]);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActive(Math.min(N - 1, Math.floor(v * N)));
  });

  // Desktop : amène le défilement sur la mission i (section épinglée).
  const scrollToMission = (i: number) => {
    const el = containerRef.current;
    if (!el) return;
    const top   = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((i + 0.5) / N) * range, behavior: "smooth" });
  };

  // Mobile : fait glisser le carrousel jusqu'à la fiche i.
  const showMobileCard = (i: number) => {
    const row = rowRef.current;
    const card = row?.children[i] as HTMLElement | undefined;
    if (row && card) row.scrollTo({ left: card.offsetLeft - (row.clientWidth - card.clientWidth) / 2, behavior: "smooth" });
  };

  const onRowScroll = () => {
    const row = rowRef.current;
    if (!row) return;
    const mid = row.scrollLeft + row.clientWidth / 2;
    let best = 0;
    Array.from(row.children).forEach((c, i) => {
      const el = c as HTMLElement;
      if (Math.abs(el.offsetLeft + el.clientWidth / 2 - mid) < Math.abs((row.children[best] as HTMLElement).offsetLeft + (row.children[best] as HTMLElement).clientWidth / 2 - mid)) best = i;
    });
    setMobileActive(best);
  };

  // Au chargement, le carrousel mobile démarre sur la mission la plus récente.
  useEffect(() => {
    const row = rowRef.current;
    if (row) row.scrollLeft = row.scrollWidth;
  }, []);

  // Lien depuis la matrice des risques ou le graphe d'expertise.
  useEffect(() => onFocusItem((id) => {
    const i = MISSIONS.findIndex((m) => m.id === id);
    if (i < 0) return;
    if (window.matchMedia("(min-width: 1024px)").matches) {
      scrollToMission(i);
    } else {
      document.getElementById("experience")?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => showMobileCard(i), 400);
    }
  }), []);

  return (
    <section id="experience" className="border-t border-line bg-surface">
      {/* Desktop : trajectoire épinglée */}
      <div ref={containerRef} style={{ height: `${N * 70 + 60}vh` }} className="relative hidden lg:block">
        <div className="sticky top-0 h-screen overflow-hidden flex flex-col max-w-7xl mx-auto px-10 pt-24 pb-10">
          <div className="flex items-end justify-between gap-10">
            <h2 className="wide font-extrabold tracking-[-0.03em] leading-[0.9] text-[clamp(2.75rem,5.5vw,4.75rem)]">
              Parcours
            </h2>
            <p className="text-muted max-w-md text-right">
              Du développement à la GRC : chaque mission a élargi mon périmètre sur le risque.
            </p>
          </div>

          <div className="relative h-[22vh] min-h-[140px] mt-8 mb-12">
            <Trajectory active={active} onPick={scrollToMission} drawn={drawn} />
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={MISSIONS[active].id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                <MissionCard mission={MISSIONS[active]} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Mobile / tablette : trajectoire statique + carrousel natif */}
      <div className="lg:hidden py-20">
        <div className="px-5 md:px-10">
          <SectionHeader title="Parcours" intro="Du développement à la GRC : chaque mission a élargi mon périmètre sur le risque." />
          <div className="relative h-36 mb-14 mx-2">
            <Trajectory active={mobileActive} onPick={showMobileCard} />
          </div>
        </div>
        <div ref={rowRef} onScroll={onRowScroll} className="snap-row flex gap-4 overflow-x-auto px-5 md:px-10 pb-6">
          {MISSIONS.map((m) => (
            <div key={m.id} className="shrink-0 w-[86%] sm:w-[70%]">
              <MissionCard mission={m} compact />
            </div>
          ))}
        </div>
        <p className="px-5 text-center text-sm text-muted">Faites glisser pour parcourir les missions.</p>
      </div>
    </section>
  );
}
