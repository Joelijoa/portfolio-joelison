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
        <circle cx={100} cy={100} r={98} fill="none" stroke="rgba(255,255,255,0.35)" />
        <text fontSize={11.5} fontWeight={700} letterSpacing={1.4} fill="#FFFFFF">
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

function CourseCard({ item }: { item: EducationItem }) {
  const ref    = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const value  = useCountUp(item.progress ?? 0, inView);

  return (
    <div ref={ref} className="rounded-[2rem] bg-paper p-8 md:p-10 flex flex-col h-full shadow-[0_30px_60px_-40px_rgba(14,23,38,0.4)]">
      <p className="self-start rounded-full bg-moderate/15 text-[#8A5A00] px-3 py-1 text-sm font-semibold">En cours</p>
      <p className="mt-8 display text-[clamp(3rem,5.5vw,4.5rem)] leading-none tabular">
        {value}<span className="text-moderate">%</span>
      </p>
      <div
        role="progressbar"
        aria-valuenow={item.progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progression de la formation"
        className="mt-6 h-3 rounded-full bg-line overflow-hidden"
      >
        <motion.div
          className="h-full rounded-full bg-moderate"
          initial={{ width: 0 }}
          animate={{ width: inView ? `${item.progress}%` : 0 }}
          transition={{ duration: 1.4, ease: [0.2, 0.8, 0.2, 1] }}
        />
      </div>
      <h3 className="mt-8 display text-2xl md:text-3xl">{item.title}</h3>
      <p className="mt-3 text-ink/80">{item.specialty}</p>
      <p className="mt-auto pt-6 text-sm text-muted">{item.school}, {item.period}</p>
    </div>
  );
}

export default function Education() {
  return (
    <Block id="education" tone="surface" prev="paper">
      <Container className="py-24 md:py-32">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <Kicker>Formation</Kicker>
            <h2 className="mt-4 display text-[clamp(2rem,3.6vw,3.25rem)]">Les bases<br />et la suite.</h2>
          </div>
          <p className="text-muted max-w-xs md:text-right">
            Un diplôme d&apos;ingénieure en cybersécurité, et une formation continue pour aller plus loin en conformité.
          </p>
        </div>

        <div className="mt-16 grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-6">
          {/* Diplôme : grand panneau sombre */}
          <article className="relative rounded-[2rem] bg-ink text-paper p-8 md:p-12 overflow-hidden flex flex-col">
            <span aria-hidden className="absolute -right-4 -bottom-10 display text-[clamp(9rem,20vw,17rem)] leading-none text-paper/[0.06] select-none">
              ISMAGI
            </span>
            <div className="relative flex flex-col sm:flex-row sm:items-center gap-8 md:gap-10">
              <Seal item={degree} />
              <div>
                <p className="text-sm font-semibold text-paper/60">Obtenu en {degree.period}</p>
                <h3 className="mt-2 display text-3xl md:text-4xl">{degree.title}</h3>
              </div>
            </div>
            <dl className="relative mt-12 grid sm:grid-cols-2 gap-6 border-t border-paper/15 pt-8">
              <div>
                <dt className="text-sm text-paper/60">Spécialité</dt>
                <dd className="mt-1 text-xl font-semibold">{degree.specialty}</dd>
              </div>
              <div>
                <dt className="text-sm text-paper/60">École</dt>
                <dd className="mt-1 text-xl font-semibold">{degree.school}</dd>
              </div>
            </dl>
          </article>

          {/* Formation en cours : compteur animé */}
          <CourseCard item={course} />
        </div>

        {/* Langues */}
        <div className="mt-6 grid sm:grid-cols-3 gap-6">
          {languages.map(([lang, lvl], i) => (
            <div
              key={lang}
              className={`rounded-[2rem] p-7 flex items-end justify-between gap-4 ${i === 0 ? "bg-accent text-paper" : "bg-paper"}`}
            >
              <p className="display text-3xl">{lang}</p>
              <p className={`text-sm font-semibold ${i === 0 ? "text-paper/80" : "text-muted"}`}>{lvl}</p>
            </div>
          ))}
        </div>
      </Container>
    </Block>
  );
}
