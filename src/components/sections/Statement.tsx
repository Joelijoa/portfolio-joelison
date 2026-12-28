"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform, MotionValue } from "framer-motion";
import { experiences, pillars } from "@/lib/data";
import type { Pillar } from "@/lib/data";
import { focusItem } from "@/lib/focus";
import Block, { Container, Kicker } from "@/components/ui/Block";
import Pill from "@/components/ui/Pill";

const HEADLINE = "Je rends vos risques visibles, puis je les traite.";
const WORDS = HEADLINE.split(" ");
const EXPERIENCE_IDS = new Set(experiences.map((e) => e.id));
const N = pillars.length;
const SCAN: [number, number] = [0.12, 0.82]; // portion du défilement épinglé où la ligne de scan balaie les tuiles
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

/* Tuile à deux faces : recto = le risque, verso = ce que j'apporte. Elle se retourne en 3D. */
function FlipTile({ pillar, index, flipped, onToggle }: { pillar: Pillar; index: number; flipped: boolean; onToggle?: () => void }) {
  return (
    <div className="[perspective:1200px] h-[13rem] sm:h-[16.5rem]">
      <div
        className="relative h-full w-full [transform-style:preserve-3d] transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
        style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
      >
        {/* Recto : le risque */}
        <button
          type="button"
          onClick={onToggle}
          tabIndex={flipped ? -1 : 0}
          className="absolute inset-0 rounded-[1.5rem] border border-paper/25 bg-paper/[0.06] p-5 flex flex-col text-left [backface-visibility:hidden]"
        >
          <div className="flex items-center justify-between text-sm font-semibold text-paper/60">
            <span className="tabular">Risque {pad(index + 1)}</span>
            <span className="relative flex w-3 h-3">
              <span className="absolute inset-0 rounded-full bg-paper/70 animate-ping" />
              <span className="relative w-3 h-3 rounded-full bg-paper" />
            </span>
          </div>
          <p className="mt-auto display text-lg xl:text-xl leading-[1.05] text-paper">{pillar.risk}</p>
        </button>

        {/* Verso : traité */}
        <div className="absolute inset-0 rounded-[1.5rem] bg-paper text-ink p-5 flex flex-col [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <div className="flex items-center justify-between text-sm font-semibold">
            <span className="text-muted tabular">Traité {pad(index + 1)}</span>
            <span className="grid place-items-center w-6 h-6 rounded-full bg-accent text-paper">
              <svg viewBox="0 0 16 16" className="w-3 h-3" aria-hidden>
                <path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
          <p className="mt-4 display text-base xl:text-lg leading-[1.08]">{pillar.need}</p>
          <p className="mt-2 text-[0.8rem] leading-snug text-ink/75">{pillar.proof}</p>
          <button
            onClick={() => focusItem(pillar.target)}
            tabIndex={flipped ? 0 : -1}
            className="mt-auto pt-3 self-start text-sm font-semibold underline underline-offset-4 decoration-line hover:decoration-accent"
          >
            {EXPERIENCE_IDS.has(pillar.target) ? "Voir la mission" : "Voir le projet"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* Mobile : la tuile se retourne quand elle apparaît, et d'un toucher ensuite. */
function MobileFlipTile({ pillar, index }: { pillar: Pillar; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.7 });
  const [flipped, setFlipped] = useState(false);
  useEffect(() => {
    if (!inView) return;
    const t = setTimeout(() => setFlipped(true), 600);
    return () => clearTimeout(t);
  }, [inView]);
  return (
    <div ref={ref}>
      <FlipTile pillar={pillar} index={index} flipped={flipped} onToggle={() => setFlipped((v) => !v)} />
    </div>
  );
}

export default function Statement() {
  const reduce = useReducedMotion();
  const pinRef = useRef<HTMLDivElement>(null);
  // L'accroche existe en version desktop et mobile : chacune suit son propre défilement.
  const desktopHeadline = useRef<HTMLHeadingElement>(null);
  const mobileHeadline  = useRef<HTMLHeadingElement>(null);
  const { scrollYProgress: desktopProgress } = useScroll({ target: desktopHeadline, offset: ["start 0.9", "end 0.45"] });
  const { scrollYProgress: mobileProgress }  = useScroll({ target: mobileHeadline,  offset: ["start 0.9", "end 0.45"] });

  // Balayage : la ligne de scan traverse la rangée de tuiles, chaque tuile se retourne à son passage.
  const { scrollYProgress } = useScroll({ target: pinRef, offset: ["start start", "end end"] });
  const scan = useTransform(scrollYProgress, SCAN, [0, 1], { clamp: true });
  const scanLeft = useTransform(scan, (v) => `${v * 100}%`);
  const scanOpacity = useTransform(scrollYProgress, [SCAN[0] - 0.05, SCAN[0], SCAN[1], SCAN[1] + 0.05], [0, 1, 1, 0]);
  const [treated, setTreated] = useState(reduce ? N : 0);
  useMotionValueEvent(scan, "change", (v) => {
    if (!reduce) setTreated(Math.min(N, Math.floor(v * N + 0.5)));
  });

  const intro = (headlineRef: React.RefObject<HTMLHeadingElement>, headlineProgress: MotionValue<number>) => (
    <>
      <Kicker tone="accent">Ce que je fais</Kicker>
      <h2 ref={headlineRef} className="mt-4 display text-[clamp(2rem,3.6vw,3.25rem)] max-w-4xl">
        <span className="sr-only">{HEADLINE}</span>
        <span aria-hidden>
          {WORDS.map((w, i) =>
            reduce ? <span key={i} className="inline-block mr-[0.25em]">{w}</span> : <Word key={i} word={w} index={i} progress={headlineProgress} />
          )}
        </span>
      </h2>
      <p className="mt-4 text-base md:text-lg leading-snug text-paper/85 max-w-2xl short:max-w-4xl">
        Consultante GRC, j&apos;accompagne les organisations de l&apos;analyse de risques à la
        mise en conformité, avec un socle technique acquis en SOC, en architecture Zero Trust
        et en développement.
      </p>
    </>
  );

  return (
    <Block id="apport" tone="accent" overlap className="shadow-[0_-30px_60px_-30px_rgba(14,23,38,0.35)]">
      {/* Desktop : accroche, texte et cartes sur un seul écran épinglé ; le défilement retourne les cartes */}
      <div ref={pinRef} className="relative hidden pin:block h-[230vh]">
        <div className="sticky top-0 h-screen flex flex-col justify-center pt-20 pb-4">
          <Container className="w-full flex flex-col items-center text-center">
            {intro(desktopHeadline, desktopProgress)}

            <div className="mt-8 short:mt-6 w-full flex items-end justify-between">
              <p className="display text-xl">Cinq risques. Cinq réponses.</p>
              <p aria-live="polite" className="text-paper/80 tabular">
                Risques traités : <span className="font-semibold text-paper">{treated}/{N}</span>
              </p>
            </div>

            <div className="relative mt-4 w-full text-left">
              <div className="grid grid-cols-5 gap-4">
                {pillars.map((p, k) => <FlipTile key={p.id} pillar={p} index={k} flipped={k < treated} />)}
              </div>
              {/* Ligne de scan */}
              <motion.div
                aria-hidden
                style={{ left: scanLeft, opacity: scanOpacity }}
                className="pointer-events-none absolute -top-4 -bottom-4 w-px -translate-x-1/2 bg-paper shadow-[0_0_24px_6px_rgba(255,255,255,0.55)]"
              />
            </div>
          </Container>
        </div>
      </div>

      {/* Mobile / tablette : tuiles empilées, retournées à leur apparition */}
      <Container className="pin:hidden pt-24 pb-24">
        <div className="flex flex-col items-center text-center">{intro(mobileHeadline, mobileProgress)}</div>
        <p className="mt-12 display text-2xl text-center">Cinq risques. Cinq réponses.</p>
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {pillars.map((p, k) => <MobileFlipTile key={p.id} pillar={p} index={k} />)}
        </div>
        <div className="mt-10 flex justify-center">
          <Pill href="#experience" variant="light">Mon parcours</Pill>
        </div>
      </Container>
    </Block>
  );
}
