"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  MotionValue,
} from "framer-motion";
import { profile, risks } from "@/lib/data";
import type { Risk } from "@/lib/data";

/* ── Échelle de cotation (probabilité × impact) ───────────── */
type Level = "critical" | "high" | "moderate" | "low";

const LEVEL_COLOR: Record<Level, string> = {
  critical: "#D2453A",
  high:     "#E07B39",
  moderate: "#E6A23C",
  low:      "#3FA672",
};

const LEVEL_LABEL: Record<Level, string> = {
  critical: "Critique",
  high:     "Élevé",
  moderate: "Modéré",
  low:      "Faible",
};

const levelOf = (p: number, i: number): Level => {
  const score = p * i;
  if (score >= 15) return "critical";
  if (score >= 10) return "high";
  if (score >= 5) return "moderate";
  return "low";
};

/* ── Chronologie du traitement (fraction de la progression) ── */
const START = 0.1;
const STEP  = 0.075;
const MOVE  = 0.12;
const windowFor = (k: number): [number, number] => [START + k * STEP, START + k * STEP + MOVE];

const INHERENT_CRITICAL = risks.filter((r) => levelOf(...r.inherent) === "critical").length;

/* Centre d'une case, en % du plateau. Les risques qui partagent une case résiduelle sont décalés. */
const center = ([p, i]: [number, number], dx = 0) => ({
  x: ((p - 0.5) / 5) * 100 + dx,
  y: ((5 - i + 0.5) / 5) * 100,
});

const residualOffset = (risk: Risk) => {
  const twins = risks.filter((r) => r.residual[0] === risk.residual[0] && r.residual[1] === risk.residual[1]);
  if (twins.length < 2) return 0;
  return twins.indexOf(risk) === 0 ? -5 : 5;
};

/* ── Marqueur de risque ───────────────────────────────────── */
function Marker({ risk, k, progress }: { risk: Risk; k: number; progress: MotionValue<number> }) {
  const [a, b] = windowFor(k);
  const from = center(risk.inherent);
  const to   = center(risk.residual, residualOffset(risk));

  const left  = useTransform(progress, [a, b], [`${from.x}%`, `${to.x}%`]);
  const top   = useTransform(progress, [a, b], [`${from.y}%`, `${to.y}%`]);
  const color = useTransform(progress, [a, b], [LEVEL_COLOR[levelOf(...risk.inherent)], LEVEL_COLOR[levelOf(...risk.residual)]]);
  const ghost = useTransform(progress, [a, a + 0.02], [0, 1]);

  return (
    <>
      {/* Position inhérente, laissée en pointillés une fois le risque traité */}
      <motion.span
        aria-hidden
        style={{ left: `${from.x}%`, top: `${from.y}%`, opacity: ghost }}
        className="absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full border border-dashed border-mist/40"
      />
      <motion.span
        title={`${risk.id} : ${risk.label}`}
        style={{ left, top, backgroundColor: color }}
        className="absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full grid place-items-center text-[0.65rem] sm:text-[0.7rem] md:text-xs font-bold text-night shadow-[0_0_0_3px_#0E1726] tabular"
      >
        {risk.id}
      </motion.span>
    </>
  );
}

/* ── Plateau 5 × 5 ────────────────────────────────────────── */
function RiskMatrix({ progress }: { progress: MotionValue<number> }) {
  const rows = [5, 4, 3, 2, 1];
  const cols = [1, 2, 3, 4, 5];

  return (
    <figure className="w-full">
      <div className="grid grid-cols-[1.5rem_1fr] gap-2">
        <div className="flex items-center justify-center">
          <span className="-rotate-90 whitespace-nowrap text-xs text-haze">Impact</span>
        </div>
        <div className="relative aspect-square">
          <div className="absolute inset-0 grid grid-cols-5 grid-rows-5 gap-1">
            {rows.map((i) =>
              cols.map((p) => {
                const c = LEVEL_COLOR[levelOf(p, i)];
                return (
                  <div
                    key={`${p}-${i}`}
                    className="rounded-[3px]"
                    style={{ backgroundColor: `${c}38`, boxShadow: `inset 0 0 0 1px ${c}59` }}
                  />
                );
              })
            )}
          </div>
          {risks.map((r, k) => (
            <Marker key={r.id} risk={r} k={k} progress={progress} />
          ))}
        </div>
        <div />
        <figcaption className="text-center text-xs text-haze">Probabilité</figcaption>
      </div>
    </figure>
  );
}

/* ── Hero ─────────────────────────────────────────────────── */
export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const matrixRef    = useRef<HTMLDivElement>(null);
  const reduce       = useReducedMotion();
  const progress     = useMotionValue(0);
  const [treated, setTreated]     = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  const matrixInView = useInView(matrixRef, { once: true, amount: 0.6 });
  const hintOpacity  = useTransform(progress, [0, 0.05], [1, 0]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Desktop : la progression suit le défilement de la section épinglée.
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (isDesktop && !reduce) progress.set(v);
  });

  // Mobile : pas d'épinglage, l'animation se joue une fois quand la matrice est visible.
  useEffect(() => {
    if (reduce) { progress.set(1); return; }
    if (isDesktop) { progress.set(scrollYProgress.get()); return; }
    if (!matrixInView) return;
    const controls = animate(progress, 1, { duration: 6, ease: "linear" });
    return () => controls.stop();
  }, [reduce, isDesktop, matrixInView, progress, scrollYProgress]);

  useMotionValueEvent(progress, "change", (v) => {
    setTreated(risks.filter((_, k) => v >= windowFor(k)[1]).length);
  });

  const remainingCritical = risks.filter(
    (r, k) => k >= treated && levelOf(...r.inherent) === "critical"
  ).length;

  const status =
    treated === 0
      ? `${risks.length} risques identifiés, dont ${INHERENT_CRITICAL} critiques.`
      : treated < risks.length
        ? `Traitement en cours : ${treated} sur ${risks.length}, ${remainingCritical} critique${remainingCritical > 1 ? "s" : ""} restant${remainingCritical > 1 ? "s" : ""}.`
        : "Tous les risques sont ramenés sous le seuil d'acceptation.";

  return (
    <div id="hero" ref={containerRef} className="relative lg:h-[300vh]">
      <div className="lg:sticky lg:top-0 lg:h-screen lg:overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 md:px-10 pt-24 pb-16 lg:py-0 lg:h-full grid lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,36rem)] gap-x-16 gap-y-10 lg:grid-rows-[auto_auto] lg:content-center">

          {/* Identité */}
          <div className="lg:col-start-1 lg:row-start-1 lg:pt-14">
            <h1 className="wide font-extrabold leading-[0.95] tracking-tight text-[clamp(2.3rem,4.6vw,4.4rem)]">
              Joelison Joanna
              <br />
              Voninjohary
            </h1>
            <p className="mt-5 text-lg md:text-xl text-mist/90 max-w-[34rem] leading-snug">
              {profile.headline} chez DATAPROTECT. J&apos;identifie, j&apos;évalue et je traite
              les risques des systèmes d&apos;information.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#experience" className="rounded-full bg-mist text-night px-5 py-2.5 font-semibold hover:bg-low transition-colors">
                Voir mon parcours
              </a>
              <a href="#contact" className="rounded-full border border-line px-5 py-2.5 font-semibold hover:border-mist transition-colors">
                Me contacter
              </a>
            </div>
          </div>

          {/* Cartographie (entre identité et suivi sur mobile, à droite sur desktop) */}
          <div ref={matrixRef} className="lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-center lg:pt-14">
            <RiskMatrix progress={progress} />
          </div>

          {/* Suivi du traitement */}
          <div className="lg:col-start-1 lg:row-start-2">
            <p aria-live="polite" className="text-sm md:text-base text-mist lg:mt-2">
              {status}
            </p>

            <ol className="mt-4 border-t border-line">
              {risks.map((r, k) => {
                const done  = k < treated;
                const level = done ? levelOf(...r.residual) : levelOf(...r.inherent);
                return (
                  <li key={r.id} className="grid grid-cols-[2.25rem_1fr_auto] items-baseline gap-x-3 py-1.5 border-b border-line/60 text-sm">
                    <span className="text-haze tabular">{r.id}</span>
                    <span className={done ? "text-mist" : "text-mist/80"}>
                      {r.label}
                      {k === treated - 1 && (
                        <span className="block text-xs text-low leading-snug mt-0.5">
                          {r.treatment} ({r.appliedIn})
                        </span>
                      )}
                    </span>
                    <span className="text-xs font-semibold whitespace-nowrap" style={{ color: LEVEL_COLOR[level] }}>
                      {done ? "Traité" : LEVEL_LABEL[level]}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        <motion.p
          aria-hidden
          style={{ opacity: hintOpacity }}
          className="hidden lg:block absolute bottom-6 inset-x-0 text-center text-sm text-haze"
        >
          Faites défiler pour traiter les risques
        </motion.p>
      </div>
    </div>
  );
}
