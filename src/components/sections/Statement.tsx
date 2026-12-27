"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform, MotionValue } from "framer-motion";
import { experiences, pillars } from "@/lib/data";
import type { Pillar } from "@/lib/data";
import { focusItem } from "@/lib/focus";
import Block, { Container, Kicker } from "@/components/ui/Block";
import Pill from "@/components/ui/Pill";

const HEADLINE = "Je rends vos risques visibles, puis je les traite.";
const WORDS = HEADLINE.split(" ");
const EXPERIENCE_IDS = new Set(experiences.map((e) => e.id));
const STEP_MS = 450;
const pad = (n: number) => String(n).padStart(2, "0");

/* Un mot de l'accroche : pâle au départ, il devient plein à mesure qu'on fait défiler. */
function Word({ word, index, progress }: { word: string; index: number; progress: MotionValue<number> }) {
  const start = index / WORDS.length;
  const opacity = useTransform(progress, [start, start + 1 / WORDS.length], [0.18, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block mr-[0.25em]">
      {word}
    </motion.span>
  );
}

/* Tuile de valeur : passe de « À traiter » à « Maîtrisé », révèle sa preuve au survol ou au toucher. */
function PillarTile({ pillar, index, done }: { pillar: Pillar; index: number; done: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      className={`relative rounded-[1.5rem] p-6 flex flex-col min-h-[15rem] text-left transition-colors duration-500 ${
        done ? "bg-paper text-ink" : "bg-paper/[0.08] text-paper border border-paper/20"
      }`}
    >
      <div className="flex items-center justify-between text-sm font-semibold">
        <span className={`tabular ${done ? "text-muted" : "text-paper/60"}`}>{pad(index + 1)}</span>
        <span className={`flex items-center gap-1.5 ${done ? "text-accent" : "text-paper/70"}`}>
          <span className={`w-2 h-2 rounded-full ${done ? "bg-accent" : "border border-paper/60"}`} />
          {done ? "Maîtrisé" : "À traiter"}
        </span>
      </div>

      <p className="mt-6 display text-lg xl:text-xl leading-[1.08]">{pillar.need}</p>

      <div className="mt-auto pt-5">
        <AnimatePresence initial={false} mode="wait">
          {open && done ? (
            <motion.div
              key="proof"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.2 }}
            >
              <p className="text-sm leading-snug text-ink/80">{pillar.proof}</p>
              <button
                onClick={() => focusItem(pillar.target)}
                className="mt-2 text-sm font-semibold underline underline-offset-4 decoration-line hover:decoration-accent"
              >
                {EXPERIENCE_IDS.has(pillar.target) ? "Voir la mission" : "Voir le projet"}
              </button>
            </motion.div>
          ) : (
            <motion.button
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(true)}
              className={`text-sm font-semibold ${done ? "text-muted" : "text-paper/50"}`}
            >
              {done ? "Voir la preuve" : "Analyse en cours…"}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* Section « Ce que je fais » : une seule colonne, accroche révélée au défilement, puis les cinq tuiles. */
export default function Statement() {
  const reduce = useReducedMotion();
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({ target: headlineRef, offset: ["start 0.9", "end 0.45"] });

  // Les tuiles passent l'une après l'autre à « Maîtrisé » quand elles apparaissent.
  const inView = useInView(gridRef, { once: true, amount: 0.4 });
  const [done, setDone] = useState(0);
  useEffect(() => {
    if (reduce) { setDone(pillars.length); return; }
    if (!inView) return;
    const timers = pillars.map((_, k) => setTimeout(() => setDone(k + 1), 300 + k * STEP_MS));
    return () => timers.forEach(clearTimeout);
  }, [inView, reduce]);

  return (
    <Block id="apport" tone="accent" overlap className="shadow-[0_-30px_60px_-30px_rgba(14,23,38,0.35)]">
      <Container className="py-24 md:py-36 flex flex-col items-center text-center">
        <Kicker tone="accent">Ce que je fais</Kicker>

        <h2 ref={headlineRef} className="mt-8 display text-[clamp(2.2rem,5vw,4.5rem)] max-w-5xl">
          <span className="sr-only">{HEADLINE}</span>
          <span aria-hidden>
            {WORDS.map((w, i) =>
              reduce ? <span key={i} className="inline-block mr-[0.25em]">{w}</span> : <Word key={i} word={w} index={i} progress={scrollYProgress} />
            )}
          </span>
        </h2>

        <p className="mt-8 text-lg md:text-xl leading-snug text-paper/85 max-w-2xl">
          Consultante GRC, j&apos;accompagne les organisations de l&apos;analyse de risques à la
          mise en conformité, avec un socle technique acquis en SOC, en architecture Zero Trust
          et en développement.
        </p>

        <div ref={gridRef} className="mt-16 md:mt-20 w-full grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {pillars.map((p, k) => <PillarTile key={p.id} pillar={p} index={k} done={k < done} />)}
        </div>

        <p aria-live="polite" className="mt-6 text-sm text-paper/70">
          {done < pillars.length ? `Analyse en cours : ${done} sur ${pillars.length}` : "Cinq besoins couverts. Survolez une tuile pour voir la preuve."}
        </p>

        <div className="mt-10">
          <Pill href="#experience" variant="light">Mon parcours</Pill>
        </div>
      </Container>
    </Block>
  );
}
