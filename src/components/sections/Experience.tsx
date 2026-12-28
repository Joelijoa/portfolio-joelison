"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, MotionValue } from "framer-motion";
import { experiences } from "@/lib/data";
import type { Experience as Mission } from "@/lib/data";
import { onFocusItem } from "@/lib/focus";
import Block, { Container, Kicker } from "@/components/ui/Block";
import Waves from "@/components/ui/Waves";

/* Ordre chronologique : la première face est le premier stage, la dernière le poste actuel. */
const MISSIONS = [...experiences].reverse();
const N = MISSIONS.length;
const pad = (n: number) => String(n).padStart(2, "0");
const yearOf = (m: Mission) => m.period.match(/\d{4}/)?.[0] ?? "";

/* Couleur de face par mission, comme les couleurs d'un cube : on commence par le bordeaux. */
const FACE = [
  { bg: "bg-accent", soft: "bg-paper/10", muted: "text-paper/70", chip: "border-paper/30 text-paper/85" },
  { bg: "bg-ink",    soft: "bg-paper/[0.07]", muted: "text-paper/60", chip: "border-paper/25 text-paper/80" },
];
const faceOf = (i: number) => FACE[i % FACE.length];

/* ── Face du bloc : la fiche complète d'une mission ───────── */
function MissionFace({ mission, index }: { mission: Mission; index: number }) {
  const f = faceOf(index);
  return (
    <div className={`relative h-full w-full overflow-hidden rounded-[1.75rem] ${f.bg} text-paper p-8 xl:p-10 short:p-6 flex flex-col`}>
      {/* Phase en filigrane, qui habille la face */}
      <span aria-hidden className="absolute -left-2 -bottom-6 display text-[9rem] xl:text-[11rem] leading-none text-paper/[0.07] whitespace-nowrap select-none">
        {mission.phase}
      </span>

      {/* En-tête de face */}
      <div className="relative flex items-center gap-3 text-sm">
        <span className={`rounded-full ${f.soft} px-3 py-1 font-semibold tabular`}>
          {pad(index + 1)} · {mission.phase}
        </span>
        <span className={f.muted}>{mission.period}</span>
        {mission.current && (
          <span className="ml-auto rounded-full bg-paper text-accent px-3 py-1 font-semibold">En poste</span>
        )}
      </div>

      {/* Corps */}
      <div className="relative mt-7 short:mt-4 grid grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] short:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-10 xl:gap-14 short:gap-8 flex-1 min-h-0">
        <div className="flex flex-col">
          <h3 className="display text-[clamp(1.5rem,2.1vw,2.1rem)]">{mission.role}</h3>
          <p className={`mt-3 ${f.muted}`}>
            {mission.company}, {mission.location}
            <span className="block">{mission.contract}</span>
          </p>
          {mission.note && (
            <p className={`mt-auto rounded-2xl ${f.soft} p-4 leading-snug font-medium`}>{mission.note}</p>
          )}
        </div>
        <div className="flex flex-col">
          <p className="leading-snug text-paper/90">{mission.summary}</p>
          <ul className="mt-4 short:mt-3 space-y-2 short:space-y-1">
            {mission.details.slice(0, 4).map((d, k) => (
              <li key={k} className="relative pl-5 leading-snug text-[0.95rem]">
                <span aria-hidden className="absolute left-0 top-[0.5em] w-2 h-2 rounded-[2px] bg-paper" />
                {d}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Pied de face */}
      <div className="relative mt-5 short:mt-3 flex flex-wrap gap-1.5">
        {mission.stack.slice(0, 7).map((s) => (
          <span key={s} className={`rounded-full border px-2.5 py-0.5 text-xs ${f.chip}`}>{s}</span>
        ))}
      </div>
    </div>
  );
}

/* ── Le bloc 3D : il pivote d'un quart de tour par mission ── */
const TURN = 0.55; // part du défilement d'une mission consacrée à la rotation
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* Angle pour une progression p (0 → N-1) : quart de tour à chaque mission, avec un palier entre deux. */
function angleAt(p: number) {
  const t = Math.max(0, p);
  const k = Math.floor(t);
  const frac = Math.min(1, (t - k) / TURN);
  return Math.min(N - 1, k + ease(frac)) * 90;
}

/* Mission affichée sur la face f quand le bloc est au quart de tour q (la plus proche parmi celles ≡ f mod 4). */
function missionOnFace(f: number, q: number) {
  for (let m = q - 1; m <= q + 2; m++) if (m >= 0 && m < N && m % 4 === f) return m;
  return -1;
}

function Cube({ progress, onTurn }: { progress: MotionValue<number>; onTurn: (q: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 960, height: 500 });
  const [q, setQ] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Le bloc prend la hauteur restante sous le menu, une fois retirés le titre et la frise (20,5 rem).
    const measure = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      setSize({
        width: el.clientWidth * (window.innerWidth < 1280 || window.innerHeight < 800 ? 0.96 : 0.86),
        height: Math.min(32.5 * rem, window.innerHeight - 20.5 * rem),
      });
    };
    measure();
    window.addEventListener("resize", measure);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  // L'angle suit le défilement à travers un ressort : la rotation reste fluide même avec une molette crantée.
  const target = useTransform(progress, (p) => -angleAt(p));
  const angle  = useSpring(target, { stiffness: 90, damping: 22, mass: 0.6 });
  useMotionValueEvent(angle, "change", (a) => {
    const next = Math.round(-a / 90);
    setQ(next);
    onTurn(next);
  });

  const half = size.width / 2;
  return (
    <div ref={ref} className="relative w-full" style={{ height: size.height + 24 }}>
      {/* Ombre portée au sol */}
      <div
        aria-hidden
        className="absolute left-1/2 -translate-x-1/2 bottom-0 h-10 rounded-[50%] bg-ink/25 blur-2xl"
        style={{ width: size.width * 0.8 }}
      />
      <div className="absolute inset-x-0 top-0 grid place-items-center [perspective:137.5rem]" style={{ height: size.height }}>
        {/* De face au repos : seule la mission en cours est visible, la 3D n'apparaît qu'en tournant */}
        <div className="relative [transform-style:preserve-3d]" style={{ width: size.width, height: size.height, transform: `translateZ(${-half}px)` }}>
          <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={{ rotateY: angle }}>
            {[0, 1, 2, 3].map((f) => {
              const m = missionOnFace(f, q);
              return (
                <div
                  key={f}
                  className="absolute inset-0 [backface-visibility:hidden]"
                  style={{ transform: `rotateY(${f * 90}deg) translateZ(${half}px)` }}
                >
                  {m >= 0 && <MissionFace mission={MISSIONS[m]} index={m} />}
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/* Frise sous le bloc : une case par mission, cliquable. */
function Timeline({ active, onPick }: { active: number; onPick: (i: number) => void }) {
  return (
    <ol className="grid gap-2" style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}>
      {MISSIONS.map((m, i) => {
        const state = i === active ? "active" : i < active ? "past" : "future";
        return (
          <li key={m.id}>
            <button onClick={() => onPick(i)} aria-current={i === active} className="group w-full text-left">
              <span
                className={`block h-1.5 rounded-full transition-colors duration-300 ${
                  state === "active" ? "bg-accent" : state === "past" ? "bg-ink" : "bg-line group-hover:bg-muted"
                }`}
              />
              <span className={`mt-2 block text-sm font-semibold transition-colors ${state === "active" ? "text-ink" : "text-muted"}`}>
                {m.phase}
              </span>
              <span className="block text-xs text-muted tabular">{yearOf(m)}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/* ── Section ──────────────────────────────────────────────── */
const RANGE: [number, number] = [0.05, 0.9];

/* Mobile : les missions s'empilent les unes sur les autres en défilant (cartes collantes),
   chacune arrive en pivotant comme une face du cube. */
const STACK_TOP  = 88; // sous le menu
const STACK_STEP = 12; // haut de chaque carte précédente laissé visible

/* La pile : toutes les cartes prennent la hauteur de la plus grande, pour qu'aucune ne dépasse derrière. */
function MobileStack() {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  const [top, setTop] = useState(STACK_TOP);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const bodies = Array.from(el.querySelectorAll<HTMLElement>("[data-mission-body]"));
    const measure = () => {
      const tallest = Math.ceil(Math.max(...bodies.map((b) => b.offsetHeight)));
      if (!tallest) return; // version ordinateur affichée
      setHeight(tallest);
      // Pile plus haute que l'écran : elle colle plus haut, pour qu'on puisse lire la fin des cartes.
      // clientHeight ne varie pas quand la barre d'adresse du téléphone se replie.
      const screen = document.documentElement.clientHeight;
      setTop(Math.min(STACK_TOP, screen - tallest - (N - 1) * STACK_STEP - 16));
    };
    measure();
    const ro = new ResizeObserver(measure);
    bodies.forEach((b) => ro.observe(b));
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  return (
    <div ref={ref} className="mt-10 flex flex-col">
      {[...MISSIONS].reverse().map((m, k) => (
        <MobileMission key={m.id} mission={m} order={k} top={top + k * STACK_STEP} height={height} />
      ))}
    </div>
  );
}

function MobileMission({ mission: m, order, top, height }: { mission: Mission; order: number; top: number; height: number }) {
  const reduce = useReducedMotion();
  const i = MISSIONS.indexOf(m);
  const f = faceOf(i);
  return (
    <motion.article
      id={`mission-${m.id}`}
      // La marge basse compense le décalage de chaque carte : à la fin, toute la pile se décolle au même moment.
      style={{
        top,
        height: height || undefined,
        marginTop: order === 0 ? 0 : 24,
        marginBottom: (N - 1 - order) * STACK_STEP,
        transformPerspective: 900,
      }}
      initial={reduce ? false : { rotateX: -24, y: 40, opacity: 0 }}
      whileInView={{ rotateX: 0, y: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
      className={`sticky shrink-0 origin-bottom overflow-hidden rounded-[1.75rem] ${f.bg} text-paper shadow-[0_-20px_40px_-25px_rgba(14,23,38,0.55)]`}
    >
      <span aria-hidden className="absolute inset-0 overflow-hidden rounded-[inherit]">
        <span className="absolute -right-2 -bottom-4 display text-7xl leading-none text-paper/[0.07] whitespace-nowrap">{m.phase}</span>
      </span>
      <div data-mission-body className="relative p-7">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className={`rounded-full ${f.soft} px-3 py-1 font-semibold tabular`}>{pad(i + 1)} · {m.phase}</span>
          <span className={f.muted}>{m.period}</span>
          {m.current && <span className="rounded-full bg-paper text-accent px-3 py-1 font-semibold">En poste</span>}
        </div>
        <h3 className="mt-5 display text-2xl">{m.role}</h3>
        <p className={`mt-2 ${f.muted}`}>{m.company}, {m.location}</p>
        <p className="mt-4 leading-snug text-paper/90">{m.summary}</p>
        {m.note && <p className={`mt-4 rounded-2xl ${f.soft} p-4 font-medium`}>{m.note}</p>}
        <div className="mt-5 flex flex-wrap gap-1.5">
          {m.stack.slice(0, 6).map((s) => (
            <span key={s} className={`rounded-full border px-2.5 py-0.5 text-xs ${f.chip}`}>{s}</span>
          ))}
        </div>
      </div>
    </motion.article>
  );
}

export default function Experience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  const progress = useTransform(scrollYProgress, RANGE, [0, N - 1]);

  const scrollToMission = (i: number) => {
    const el = containerRef.current;
    if (!el) return;
    const top   = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    const f     = RANGE[0] + ((i + TURN * 0.6) / (N - 1)) * (RANGE[1] - RANGE[0]);
    window.scrollTo({ top: top + Math.min(RANGE[1], f) * range, behavior: "smooth" });
  };

  // Lien depuis le tableau de valeur ou le cadran d'expertise.
  useEffect(() => onFocusItem((id) => {
    const i = MISSIONS.findIndex((m) => m.id === id);
    if (i < 0) return;
    if (window.matchMedia("(min-width: 768px) and (min-height: 400px) and (hover: hover) and (pointer: fine)").matches) scrollToMission(i);
    else document.getElementById(`mission-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }), []);

  const header = (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div>
        <Kicker>Parcours</Kicker>
        <h2 className="mt-4 display text-[clamp(2rem,3.6vw,3.25rem)]">Du code à la conformité.</h2>
      </div>
      <p className="text-muted max-w-xs md:text-right">
        {N} missions<span className="hidden pin:inline">, une face chacune. Faites défiler pour tourner le bloc</span><span className="pin:hidden">, de la plus récente à la première</span>.
      </p>
    </div>
  );

  return (
    <Block id="experience" tone="paper" prev="ink">
      {/* Desktop : le bloc pivote d'un quart de tour à chaque mission */}
      <div ref={containerRef} style={{ height: `${N * 60 + 60}vh` }} className="relative hidden pin:block">
        <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center pt-20 pb-4">
          {/* Les vagues restent en place derrière le bloc pendant tout le défilement */}
          <Waves />
          <Container className="relative w-full">
            {header}
            <div className="mt-8 short:mt-5">
              <Cube progress={progress} onTurn={setActive} />
            </div>
            <div className="mt-6 short:mt-3">
              <Timeline active={active} onPick={scrollToMission} />
            </div>
          </Container>
        </div>
      </div>

      {/* Mobile / tablette : les faces empilées, sans 3D */}
      <div className="pin:hidden relative overflow-clip">
        <Waves />
        <Container className="relative py-24">
          {header}
          <MobileStack />
        </Container>
      </div>
    </Block>
  );
}
