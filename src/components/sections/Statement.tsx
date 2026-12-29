"use client";

import { createRef, useRef } from "react";
import type { RefObject } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import type { MotionValue } from "framer-motion";
import { experiences, pillars } from "@/lib/data";
import type { Pillar } from "@/lib/data";
import { focusItem } from "@/lib/focus";
import { DECK, useCalm, useMedia } from "@/lib/useMedia";
import Block, { Container, Kicker } from "@/components/ui/Block";
import Pill from "@/components/ui/Pill";
import RiskVisual from "@/components/sections/RiskVisuals";
import { HEADLINE, SUBLINE } from "@/components/sections/Hero";

const EXPERIENCE_IDS = new Set(experiences.map((e) => e.id));
const N = pillars.length;

/* Une étape de la méthode : elle s'allume, et son trait descend vers la suivante, au rythme du dessin. */
function Step({ name, text, index, progress, done }: { name: string; text: string; index: number; progress: MotionValue<number>; done: boolean }) {
  const from = 0.12 + index * 0.27;
  const opacity = useTransform(progress, [from, from + 0.12], [0.45, 1]);
  const dot = useTransform(progress, [from, from + 0.12], [0, 1]);
  const line = useTransform(progress, [from + 0.08, from + 0.27], [0, 1]);
  return (
    <li className="relative pl-9 pb-5 short:pb-3 last:pb-0">
      {index < 2 && (
        <span aria-hidden className="absolute left-[0.4375rem] top-[0.75rem] -bottom-[0.25rem] w-0.5 bg-paper/20">
          <motion.span style={done ? undefined : { scaleY: line }} className="block h-full origin-top bg-paper" />
        </span>
      )}
      <span aria-hidden className="absolute left-0 top-[0.375rem] w-4 h-4 rounded-full border-2 border-paper/40 bg-ink">
        <motion.span style={done ? undefined : { scale: dot }} className="absolute -inset-0.5 rounded-full bg-paper" />
      </span>
      <motion.div style={done ? undefined : { opacity }}>
        <p className="text-xl short:text-lg font-semibold leading-snug">{name}</p>
        <p className="mt-0.5 leading-snug text-paper/75">{text}</p>
      </motion.div>
    </li>
  );
}

/* Une carte : le risque et sa réponse, avec un dessin qui avance au défilement.
   La carte suivante vient ensuite se poser dessus. */
function RiskCard({ pillar, index, mark, next, animated }: {
  pillar: Pillar;
  index: number;
  mark: RefObject<HTMLDivElement | null>;
  next: RefObject<HTMLDivElement | null>;
  animated: boolean;
}) {
  // Le dessin commence quand la carte arrive ; le risque est à son maximum quand elle se fixe.
  const { scrollYProgress: drawn } = useScroll({ target: mark, offset: ["start 0.26", "start -0.42"] });
  // Le repère suivant est rendu après cette carte : on attend qu'il existe avant de le mesurer.
  const { scrollYProgress: covered } = useScroll({ target: next, offset: ["start 0.85", "start 0"], layoutEffect: false });
  const last = index === N - 1;

  const scale = useTransform(covered, [0, 1], last ? [1, 1] : [1, 0.94]);
  const shade = useTransform(covered, [0, 1], last ? [0, 0] : [0, 0.5]);

  return (
    <motion.article
      data-tone="ink"
      style={animated ? { scale } : undefined}
      className="[--cp:1.5rem] tiny:[--cp:1.125rem] md:[--cp:2.25rem] relative deck:sticky deck:top-[var(--ct)] deck:h-[var(--ch)] origin-top overflow-hidden rounded-[2rem] border border-paper/15 bg-ink text-paper"
    >
      <div
        className={`relative h-full grid lg:grid-rows-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] ${
          animated ? "grid-rows-[minmax(0,1fr)_auto]" : "sm:grid-cols-2" /* téléphone à l'horizontale : cartes simples */
        }`}
      >
        <div className="p-[var(--cp)] flex flex-col items-start justify-end lg:justify-between order-2 lg:order-1">
          <div className="flex items-center gap-1.5 h-7 font-semibold text-sm sm:text-base tiny:hidden">
            {pillars.map((p, i) => (
              <span key={p.id} aria-hidden className={`w-3 h-3 rounded-full ${i <= index ? "bg-paper" : "border-2 border-paper/35"}`} />
            ))}
            <span className="ml-2">{index + 1} sur {N} {index ? "traités" : "traité"}</span>
          </div>
          <div className="mt-4 tiny:mt-0 lg:mt-3">
            <p className="tiny:text-sm text-[#F58BA8] font-semibold lg:text-xl leading-snug">{pillar.risk}</p>
            <h3 className={`mt-2 display pin:text-[min(2.6rem,3.6vw)] ${animated ? "text-[clamp(1.6rem,7vw,2.6rem)] tiny:text-[1.35rem]" : "text-[clamp(1.4rem,3.4vw,2.2rem)]"}`}>{pillar.need}</h3>
            <p className="roomy:hidden mt-3 tiny:mt-2 text-base tiny:text-sm leading-snug text-paper/75 max-w-[32em]">{pillar.proof}</p>
          </div>
          <ol className="hidden roomy:block mt-5 lg:mt-3 lg:max-w-[34rem]">
            {pillar.steps.map((s, i) => <Step key={s.name} {...s} index={i} progress={drawn} done={!animated} />)}
          </ol>
          <div className="mt-5 tiny:mt-3 lg:mt-3">
            <Pill variant="light" onClick={() => focusItem(pillar.target)}>{EXPERIENCE_IDS.has(pillar.target) ? "Voir la mission" : "Voir le projet"}</Pill>
          </div>
        </div>
        <div className="order-1 lg:order-2 min-h-0 p-3 pb-0 lg:p-6 self-center lg:self-stretch w-full deck:h-full overflow-hidden">
          <RiskVisual index={index} progress={drawn} covered={covered} done={!animated} />
        </div>
      </div>
      {animated && <motion.div aria-hidden style={{ opacity: shade }} className="pointer-events-none absolute inset-0 bg-ink" />}
    </motion.article>
  );
}

export default function Statement() {
  const reduce = useCalm();
  const tall = useMedia(DECK, true);
  const animated = tall && !reduce;
  // Un repère fixe avant chaque carte (et un après la dernière) : une carte épinglée ne peut pas mesurer son propre défilement.
  const marks = useRef(Array.from({ length: N + 1 }, () => createRef<HTMLDivElement>())).current;

  return (
    <Block id="apport" tone="ink">
      {/* Cette phrase apparaît déjà dans le globe, sauf quand les animations sont réduites */}
      <Container className={`pt-16 pb-12 text-center flex flex-col items-center ${reduce ? "" : "hidden"}`}>
        <Kicker tone="ink">Ce que je fais</Kicker>
        <h2 className="mt-4 display text-[clamp(2rem,8vw,3.5rem)] max-w-4xl">{HEADLINE}</h2>
        <p className="mt-4 text-base md:text-lg leading-snug text-paper/80 max-w-2xl">{SUBLINE}</p>
      </Container>

      <div className="max-w-[88rem] mx-auto px-3 md:px-8 pb-24 md:pb-32">
        {/* L'écart est porté par le repère, pas par une marge : toutes les cartes se libèrent ainsi en même temps */}
        {/* --ch : hauteur d'une carte ; --ct : distance au haut de l'écran une fois fixée, pour la centrer sous le menu */}
        <div className="[--ch:min(calc(100svh-6.25rem),39rem)] sm:[--ch:min(calc(100svh-6.25rem),42rem)] lg:[--ch:min(calc(100svh-6.25rem),36rem)] [--ct:max(5rem,calc((100svh-var(--ch))/2+1.5rem))]">
          {pillars.map((p, i) => (
            <div key={p.id} className="contents">
              <div aria-hidden className={i ? (animated ? "h-[calc(140svh-var(--ch)-var(--ct))]" : "h-5") : ""} />
              {/* Remonté de --ct : le repère touche le haut de l'écran au moment où la carte se fixe */}
              <div ref={marks[i]} aria-hidden className={`h-px ${animated ? "relative -top-[var(--ct)]" : ""}`} />
              <RiskCard key={String(animated)} pillar={p} index={i} mark={marks[i]} next={marks[i + 1]} animated={animated} />
            </div>
          ))}
          {/* Laisse le temps à la dernière réponse de se dessiner avant que la pile reparte */}
          {animated && <div aria-hidden className="h-[46svh]" />}
          <div ref={marks[N]} aria-hidden className="h-px" />
        </div>
      </div>
    </Block>
  );
}
