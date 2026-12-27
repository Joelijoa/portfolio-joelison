"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, MotionValue } from "framer-motion";
import { experiences } from "@/lib/data";
import type { Experience as Mission } from "@/lib/data";
import { onFocusItem } from "@/lib/focus";
import Block, { Container, Kicker } from "@/components/ui/Block";
import Waves from "@/components/ui/Waves";

/* Ordre chronologique : la première face est le premier stage, la dernière le poste actuel. */
const MISSIONS = [...experiences].reverse();
const N = MISSIONS.length;
const pad = (n: number) => String(n).padStart(2, "0");

/* La colonne gauche d'une face fait ~26rem utiles ; une capitale grasse occupe ~0,7 em. */
const phaseSize = (word: string) => `${Math.min(3.5, 25 / (word.length * 0.72)).toFixed(2)}rem`;

/* Couleur de face par mission, comme les couleurs d'un cube : on commence par le bordeaux. */
const FACE: { bg: string; text: string; muted: string; chip: string }[] = [
  { bg: "bg-accent", text: "text-paper", muted: "text-paper/75", chip: "border-paper/30 text-paper/85" },
  { bg: "bg-ink",    text: "text-paper", muted: "text-paper/65", chip: "border-paper/25 text-paper/80" },
];
const faceOf = (i: number) => FACE[i % FACE.length];

/* ── Contenu d'une face : la fiche complète d'une mission ─── */
function MissionFace({ mission, index }: { mission: Mission; index: number }) {
  const f = faceOf(index);
  return (
    <div className={`h-full w-full rounded-[1.75rem] ${f.bg} ${f.text} p-8 xl:p-12 grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-10 xl:gap-14`}>
      <div className="flex flex-col">
        <p className={`text-sm font-semibold tabular ${f.muted}`}>
          {pad(index + 1)} / {pad(N)}, {mission.period}
        </p>
        {/* Taille calculée sur la longueur du mot pour qu'il reste dans sa colonne */}
        <p className="mt-4 display leading-[0.85] whitespace-nowrap" style={{ fontSize: phaseSize(mission.phase) }}>
          {mission.phase}
        </p>
        <p className={`mt-4 text-lg ${f.muted}`}>{mission.company}, {mission.location}</p>
        {mission.current && (
          <p className="mt-4 self-start rounded-full bg-paper text-accent px-3 py-1 text-sm font-semibold">En poste</p>
        )}
        <span aria-hidden className="mt-auto display text-[5rem] leading-none opacity-15 tabular">{pad(index + 1)}</span>
      </div>
      <div className="flex flex-col">
        <h3 className="display text-[clamp(1.25rem,1.7vw,1.65rem)]">{mission.role}</h3>
        <p className="mt-4 leading-snug text-paper/90">{mission.summary}</p>
        <ul className="mt-5 space-y-2">
          {mission.details.slice(0, 3).map((d, k) => (
            <li key={k} className="relative pl-5 leading-snug">
              <span aria-hidden className="absolute left-0 top-[0.45em] w-2 h-2 rounded-[2px] bg-paper" />
              {d}
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-5 flex flex-wrap gap-1.5">
          {mission.stack.slice(0, 6).map((s) => (
            <span key={s} className={`rounded-full border px-2.5 py-0.5 text-xs ${f.chip}`}>{s}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Le cube : un bloc entier qui tourne d'un quart de tour par mission ── */
const SLICES = 1;
const GAP = 8;
const SLICE_DELAY = 0.16; // décalage entre deux étages (en fraction d'une mission)
const TURN = 0.5;         // durée d'un quart de tour (en fraction d'une mission)

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* Angle d'un étage pour une progression p (0 → N-1) : il tourne de 90° à chaque mission, avec un retard propre. */
function sliceAngle(p: number, s: number) {
  const t = Math.max(0, p - s * SLICE_DELAY);
  const k = Math.floor(t);
  const frac = Math.min(1, (t - k) / TURN);
  return Math.min(N - 1, k + ease(frac)) * 90;
}

/* Mission affichée sur la face f quand l'étage est au quart de tour q : la plus proche parmi celles ≡ f (mod 4). */
function missionOnFace(f: number, q: number) {
  for (let m = q - 1; m <= q + 2; m++) if (m >= 0 && m < N && ((m % 4) + 4) % 4 === f) return m;
  return -1;
}

function Slice({
  s,
  width,
  height,
  progress,
}: {
  s: number;
  width: number;
  height: number;
  progress: MotionValue<number>;
}) {
  const sliceH = (height - GAP * (SLICES - 1)) / SLICES;
  const angle  = useTransform(progress, (p) => -sliceAngle(p, s));
  const [q, setQ] = useState(0);
  useMotionValueEvent(angle, "change", (a) => setQ(Math.round(-a / 90)));

  const half = width / 2;
  return (
    <div className="relative [transform-style:preserve-3d]" style={{ width, height: sliceH, transform: `translateZ(${-half}px)` }}>
      <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={{ rotateY: angle }}>
        {[0, 1, 2, 3].map((f) => {
          const m = missionOnFace(f, q);
          return (
            <div
              key={f}
              className="absolute inset-0 overflow-hidden [backface-visibility:hidden]"
              style={{ transform: `rotateY(${f * 90}deg) translateZ(${half}px)` }}
            >
              {m >= 0 && (
                <div style={{ height, transform: `translateY(${-s * (sliceH + GAP)}px)` }}>
                  <MissionFace mission={MISSIONS[m]} index={m} />
                </div>
              )}
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}

function Cube({ progress }: { progress: MotionValue<number> }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 1100, height: 560 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setSize({ width: el.clientWidth, height: Math.min(600, Math.max(460, window.innerHeight * 0.62)) });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  return (
    <div ref={ref} className="w-full [perspective:2600px]">
      <div className="flex flex-col [transform-style:preserve-3d]" style={{ gap: GAP }}>
        {Array.from({ length: SLICES }).map((_, s) => (
          <Slice key={s} s={s} width={size.width} height={size.height} progress={progress} />
        ))}
      </div>
    </div>
  );
}

/* ── Section ──────────────────────────────────────────────── */
export default function Experience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  // Progression en "missions" : 0 sur la première face, N-1 sur la dernière (avec une marge à chaque bout).
  const progress = useTransform(scrollYProgress, [0.04, 0.92], [0, N - 1 + SLICE_DELAY * (SLICES - 1)]);

  // Mission active = celle que montre la face avant du bloc.
  useMotionValueEvent(progress, "change", (p) => setActive(Math.round(sliceAngle(p, 0) / 90)));

  const scrollToMission = (i: number) => {
    const el = containerRef.current;
    if (!el) return;
    const top   = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    const target = 0.04 + (i / (N - 1 + SLICE_DELAY * (SLICES - 1))) * 0.88 + 0.02;
    window.scrollTo({ top: top + target * range, behavior: "smooth" });
  };

  // Lien depuis le tableau de valeur ou le cadran d'expertise.
  useEffect(() => onFocusItem((id) => {
    const i = MISSIONS.findIndex((m) => m.id === id);
    if (i < 0) return;
    if (window.matchMedia("(min-width: 1024px)").matches) scrollToMission(i);
    else document.getElementById(`mission-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }), []);

  const title = (
    <div>
      <Kicker>Parcours</Kicker>
      <h2 className="mt-4 display text-[clamp(2rem,3.6vw,3.25rem)]">Du code à la conformité.</h2>
    </div>
  );

  return (
    <Block id="experience" tone="paper" prev="ink">
      {/* Desktop : la section entière tourne comme un Rubik's Cube, un étage après l'autre */}
      <div ref={containerRef} style={{ height: `${N * 80 + 80}vh` }} className="relative hidden lg:block">
        <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center">
          {/* Les vagues restent en place derrière le bloc pendant tout le défilement */}
          <Waves />
          <Container className="relative w-full">
            <div className="flex items-end justify-between gap-10 mb-8">
              {title}
              <ol className="flex gap-1.5" aria-label="Missions">
                {MISSIONS.map((m, i) => (
                  <li key={m.id}>
                    <button
                      onClick={() => scrollToMission(i)}
                      aria-label={`${pad(i + 1)} ${m.phase}`}
                      aria-current={i === active}
                      className={`h-9 rounded-lg px-3 text-xs font-semibold transition-colors ${
                        i === active ? "bg-accent text-paper" : i < active ? "bg-ink text-paper" : "bg-surface text-muted hover:text-ink"
                      }`}
                    >
                      {i === active ? m.phase : pad(i + 1)}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            <Cube progress={progress} />
          </Container>
        </div>
      </div>

      {/* Mobile / tablette : les faces empilées, sans 3D */}
      <div className="lg:hidden relative overflow-hidden">
      <Waves />
      <Container className="relative py-24">
        {title}
        <p className="mt-4 text-muted">{N} missions, de mon premier stage de développement à mon poste de consultante GRC.</p>
        <div className="mt-10 space-y-5">
          {[...MISSIONS].reverse().map((m) => {
            const i = MISSIONS.indexOf(m);
            const f = faceOf(i);
            return (
              <article key={m.id} id={`mission-${m.id}`} className={`rounded-[1.75rem] ${f.bg} ${f.text} p-7`}>
                <p className={`text-sm font-semibold tabular ${f.muted}`}>{pad(i + 1)} / {pad(N)}, {m.period}</p>
                <p className="mt-3 display text-4xl">{m.phase}</p>
                <h3 className="mt-4 display text-2xl">{m.role}</h3>
                <p className={`mt-2 ${f.muted}`}>{m.company}, {m.location}</p>
                <p className="mt-4 leading-snug text-paper/90">{m.summary}</p>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {m.stack.slice(0, 6).map((s) => (
                    <span key={s} className={`rounded-full border px-2.5 py-0.5 text-xs ${f.chip}`}>{s}</span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </Container>
      </div>
    </Block>
  );
}
