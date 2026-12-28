"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { education, languages } from "@/lib/data";
import type { Education as EducationItem } from "@/lib/data";
import Block, { Container, Kicker } from "@/components/ui/Block";

const degree = education.find((e) => e.status === "Obtenu")!;
const course = education.find((e) => e.status === "En cours")!;

/* Sceau du diplôme, texte sur le pourtour, en rotation lente. */
function Seal({ item }: { item: EducationItem }) {
  const ring = `${item.title} · ${item.school} · ${item.period} · `;
  return (
    <div className="relative w-44 h-44 md:w-56 md:h-56 shrink-0">
      <svg viewBox="0 0 200 200" className="spin-slow absolute inset-0 w-full h-full" aria-hidden>
        <defs>
          <path id="seal-ring" d="M 100 100 m -82 0 a 82 82 0 1 1 164 0 a 82 82 0 1 1 -164 0" />
        </defs>
        <circle cx={100} cy={100} r={98} fill="none" stroke="rgba(14,23,38,0.25)" />
        <text fontSize={11.5} fontWeight={700} letterSpacing={1.4} fill="#0E1726">
          <textPath href="#seal-ring" textLength={510} lengthAdjust="spacing">{ring.toUpperCase()}</textPath>
        </text>
      </svg>
      <div className="absolute inset-[22%] rounded-full bg-accent grid place-items-center text-center text-paper">
        <div>
          <p className="display text-3xl md:text-4xl leading-none">{item.period}</p>
          <p className="mt-1 text-[0.65rem] md:text-xs font-semibold uppercase tracking-wide text-paper/80">Diplômée</p>
        </div>
      </div>
    </div>
  );
}

/* Compteur qui monte jusqu'à la valeur quand il apparaît à l'écran. */
function useCountUp(target: number, active: boolean) {
  const reduce = useReducedMotion();
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) return;
    if (reduce) { setValue(target); return; }
    const controls = animate(0, target, { duration: 1.4, ease: [0.2, 0.8, 0.2, 1], onUpdate: (v) => setValue(Math.round(v)) });
    return () => controls.stop();
  }, [active, target, reduce]);
  return value;
}

/* Bande de sécurité holographique, comme sur les diplômes et billets : micro-texte vertical
   et reflet lumineux qui la parcourt de haut en bas. */
function SecurityStrip() {
  const micro = "ISMAGI · INGÉNIEUR D'ÉTAT · CYBERSÉCURITÉ · 2026 · ";
  return (
    <div aria-hidden className="pointer-events-none absolute right-8 md:right-12 top-0 bottom-0 w-9 overflow-hidden">
      {/* Reflets irisés de la bande */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(158,31,69,0.05),rgba(158,31,69,0.16),rgba(216,154,30,0.12),rgba(158,31,69,0.14),rgba(158,31,69,0.05))]" />
      <div className="absolute inset-y-0 left-0 w-px bg-accent/25" />
      <div className="absolute inset-y-0 right-0 w-px bg-accent/25" />
      {/* Micro-texte vertical */}
      <p className="absolute inset-0 flex items-center justify-center">
        <span className="whitespace-nowrap text-[0.55rem] font-bold tracking-[0.3em] text-accent/55 [writing-mode:vertical-rl]">
          {micro.repeat(6)}
        </span>
      </p>
      {/* Reflet lumineux qui balaie la bande */}
      <span className="security-sheen absolute left-0 right-0 h-40 bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.9),transparent)]" />
    </div>
  );
}

/* Jauge de niveau de langue sur l'échelle européenne (A1 → C2). « Courant » est placé au niveau C1. */
const CEFR = ["A1", "A2", "B1", "B2", "C1", "C2"];
function levelIndex(lvl: string) {
  if (/courant/i.test(lvl)) return 4;
  const found = CEFR.filter((c) => lvl.toUpperCase().includes(c));
  return found.length ? CEFR.indexOf(found[found.length - 1]) : 0;
}

/* Une langue du bandeau : arrive en glissant, puis sa jauge se remplit cran par cran. */
function LanguageItem({ name, level, index, active }: { name: string; level: string; index: number; active: boolean }) {
  const reduce = useReducedMotion();
  const reached = levelIndex(level);
  const [hover, setHover] = useState(false);
  const base = 0.25 + index * 0.35; // chaque langue démarre après la précédente

  return (
    <motion.div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={active ? { opacity: 1, y: 0 } : undefined}
      transition={{ delay: base, duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      className="flex-1 min-w-0 px-0 lg:px-6 py-3 lg:py-0 first:pl-0"
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-semibold">{name}</p>
        <p className="text-sm text-paper/70">{level}</p>
      </div>
      <div className="relative mt-2.5 flex gap-1">
        {CEFR.map((c, i) => (
          <span key={c} className="relative h-1.5 flex-1 rounded-full bg-paper/20 overflow-visible">
            {i <= reached && (
              <motion.span
                className={`absolute inset-0 rounded-full origin-left ${hover && i === reached ? "bg-moderate" : "bg-paper"}`}
                initial={reduce ? false : { scaleX: 0 }}
                animate={active ? { scaleX: 1 } : undefined}
                transition={{ delay: base + 0.3 + i * 0.09, duration: 0.25, ease: "easeOut" }}
              />
            )}
            {/* Niveau atteint, affiché au survol */}
            {i === reached && (
              <span
                className={`absolute -top-6 left-1/2 -translate-x-1/2 rounded-md bg-paper text-accent px-1.5 py-0.5 text-[0.65rem] font-bold tabular transition-all duration-200 ${
                  hover ? "opacity-100 -translate-y-0.5" : "opacity-0 translate-y-1"
                }`}
              >
                {c}
              </span>
            )}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

/* Bandeau compact des langues, animé à son apparition. */
function LanguagesStrip() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  return (
    <div ref={ref} className="mt-6 rounded-[1.5rem] border border-paper/20 bg-paper/[0.07] backdrop-blur-sm px-6 md:px-8 py-5 flex flex-col lg:flex-row lg:items-center gap-2 lg:gap-0">
      <p className="lg:pr-8 lg:mr-2 lg:border-r border-paper/20 text-sm font-semibold text-paper/70 shrink-0">Langues</p>
      <div className="flex flex-col lg:flex-row flex-1 lg:divide-x divide-paper/20">
        {languages.map(([name, level], i) => (
          <LanguageItem key={name} name={name} level={level} index={i} active={inView} />
        ))}
      </div>
    </div>
  );
}

function CourseCard({ item }: { item: EducationItem }) {
  const ref    = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const value  = useCountUp(item.progress ?? 0, inView);

  return (
    <div ref={ref} className="relative overflow-hidden rounded-[2rem] border border-paper/20 bg-paper/[0.07] backdrop-blur-sm p-8 md:p-10 flex flex-col h-full">
      <p className="self-start rounded-full bg-paper text-accent px-3 py-1 text-sm font-semibold">En cours</p>
      <p className="mt-8 display text-[clamp(3rem,5.5vw,4.5rem)] leading-none tabular">
        {value}<span className="text-paper/55">%</span>
      </p>
      {/* Barre en 10 segments qui se remplissent l'un après l'autre */}
      <div
        role="progressbar"
        aria-valuenow={item.progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progression de la formation"
        className="relative mt-6 flex gap-1.5"
      >
        {Array.from({ length: 10 }).map((_, k) => {
          const fill = Math.max(0, Math.min(1, ((item.progress ?? 0) - k * 10) / 10));
          return (
            <span key={k} className="h-3 flex-1 rounded-full bg-paper/20 overflow-hidden">
              <motion.span
                className="block h-full rounded-full bg-paper"
                initial={{ width: 0 }}
                animate={{ width: inView ? `${fill * 100}%` : 0 }}
                transition={{ delay: k * 0.08, duration: 0.35, ease: "easeOut" }}
              />
            </span>
          );
        })}
      </div>

      {/* Mini-frise : où j'en suis */}
      <ol className="relative mt-5 grid grid-cols-[1fr_auto_1fr] gap-2 text-xs font-semibold">
        <li className="text-paper">Démarrée</li>
        <li className="text-center text-paper whitespace-nowrap">En cours, {item.progress} %</li>
        <li className="text-right text-paper/55">Certificat</li>
      </ol>
      <h3 className="relative mt-8 display text-2xl md:text-3xl">{item.title}</h3>
      <p className="mt-3 text-paper/80">{item.specialty}</p>
      <p className="mt-auto pt-6 text-sm text-paper/60">{item.school}, {item.period}</p>
    </div>
  );
}

export default function Education() {
  return (
    <Block id="education" tone="accent" prev="paper">
      <Container className="py-24 md:py-32">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <Kicker tone="accent">Formation</Kicker>
            <h2 className="mt-4 display text-[clamp(2rem,3.6vw,3.25rem)]">Les bases<br />et la suite.</h2>
          </div>
          <p className="text-paper/80 max-w-xs md:text-right">
            Un diplôme d&apos;ingénieure en cybersécurité, et une formation continue pour aller plus loin en conformité.
          </p>
        </div>

        <div className="mt-16 grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-6">
          {/* Diplôme : certificat blanc, double filet d'encadrement */}
          <article className="relative rounded-[2rem] bg-paper text-ink p-8 md:p-12 overflow-hidden flex flex-col shadow-[0_40px_80px_-40px_rgba(14,23,38,0.55)]">
            <span aria-hidden className="pointer-events-none absolute inset-3 rounded-[1.5rem] border border-ink/15" />
            <span aria-hidden className="pointer-events-none absolute inset-[1.125rem] rounded-[1.25rem] border border-accent/20" />
            <SecurityStrip />
            <span aria-hidden className="absolute -right-4 -bottom-10 display text-[clamp(9rem,20vw,17rem)] leading-none text-ink/[0.04] select-none">
              ISMAGI
            </span>
            <div className="relative pr-10 flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center lg:items-start xl:items-center gap-8 md:gap-10">
              <Seal item={degree} />
              <div>
                <p className="text-sm font-semibold text-accent">Obtenu en {degree.period}</p>
                <h3 className="mt-2 display text-[clamp(1.5rem,7vw,1.875rem)] md:text-4xl">{degree.title}</h3>
              </div>
            </div>
            <dl className="relative mt-12 pr-10 grid sm:grid-cols-2 gap-6 border-t border-line pt-8">
              <div>
                <dt className="text-sm text-muted">Spécialité</dt>
                <dd className="mt-1 text-xl font-semibold">{degree.specialty}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">École</dt>
                <dd className="mt-1 text-xl font-semibold">{degree.school}</dd>
              </div>
            </dl>
          </article>

          {/* Formation en cours : compteur animé */}
          <CourseCard item={course} />
        </div>

        {/* Langues : bandeau compact animé */}
        <LanguagesStrip />
      </Container>
    </Block>
  );
}
