"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { profile } from "@/lib/data";
import Pill from "@/components/ui/Pill";
import { openContact } from "@/lib/focus";
import DotSphere from "@/components/ui/DotSphere";
import Waves from "@/components/ui/Waves";

/* Ce que devient le système d'information du client : le dernier mot défile. */
const OUTCOMES = ["conforme.", "protégé.", "auditable.", "maîtrisé."];
const CYCLE_MS = 2200;

const FACTS: [string, string][] = [
  ["Poste actuel", "Consultante GRC Junior, DATAPROTECT"],
  ["Basée à", profile.location],
  ["Formation", "Ingénieure d'État en cybersécurité, 2026"],
];

export default function Hero() {
  const reduce = useReducedMotion();
  const [k, setK] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setK((n) => (n + 1) % OUTCOMES.length), CYCLE_MS);
    return () => clearInterval(id);
  }, [reduce]);

  const word = reduce ? OUTCOMES[OUTCOMES.length - 1] : OUTCOMES[k];

  /* Effet rideau : le hero reste en place pendant que le bloc suivant le recouvre.
     S'il est plus haut que l'écran (mobile), il ne se fige qu'une fois son bas atteint. */
  const ref = useRef<HTMLElement>(null);
  const [stickTop, setStickTop] = useState(0);
  const [height, setHeight]     = useState(1000);
  useEffect(() => {
    const measure = () => {
      if (!ref.current) return;
      setHeight(ref.current.offsetHeight);
      setStickTop(Math.min(0, window.innerHeight - ref.current.offsetHeight));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Pendant qu'il est recouvert, le hero recule légèrement. Un élément épinglé ne bouge pas :
  // on se base donc sur le défilement de la page, sur la hauteur du hero.
  const { scrollY } = useScroll();
  const scale   = useTransform(scrollY, [0, height], reduce ? [1, 1] : [1, 0.94]);
  const opacity = useTransform(scrollY, [0, height], reduce ? [1, 1] : [1, 0.35]);

  return (
    <section id="hero" ref={ref} data-tone="paper" className="sticky z-0 bg-paper overflow-hidden" style={{ top: stickTop }}>
      {/* Vagues fines qui dérivent sur le fond blanc, estompées au centre pour laisser respirer l'accroche */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          maskImage: "radial-gradient(ellipse 55% 50% at 50% 48%, transparent 30%, black 75%)",
          WebkitMaskImage: "radial-gradient(ellipse 55% 50% at 50% 48%, transparent 30%, black 75%)",
        }}
      >
        <Waves />
      </div>
      <motion.div style={{ scale, opacity }} className="origin-top relative max-w-7xl mx-auto px-5 md:px-10 pt-24 md:pt-28 short:pt-20 pb-5 md:pb-6 min-h-[100svh] flex flex-col">
        {/* Une seule colonne, centrée, posée sur le globe */}
        <div className="relative flex-1 flex flex-col items-center justify-center text-center">
          {/* Le globe, centré exactement sur l'accroche : risques détectés (bordeaux) puis traités (bleu nuit) */}
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[175vw] sm:w-[min(110vw,72rem)]">
            <DotSphere />
          </div>

          {/* Accroche : le dernier mot change toutes les deux secondes */}
          <h1 className="relative flex flex-col items-center">
            <span className="rounded-full bg-ink text-paper px-4 py-1.5 text-sm font-semibold">Joanna Joelison, consultante GRC</span>{" "}
            <span className="block mt-6 sm:mt-8 short:mt-5 display text-[clamp(1.9rem,8.6vw,2.6rem)] sm:text-[clamp(2.4rem,min(6.4vw,11vh),5.75rem)] [text-shadow:0_0_24px_#fff,0_0_8px_#fff]">
            <span className="block">Votre système</span>{" "}
            <span className="block">d&apos;information,</span>{" "}
            <span className="sr-only">conforme, protégé, auditable et maîtrisé.</span>
            {/* Fenêtre un peu plus haute que la ligne pour laisser passer les accents (É), sans montrer le mot suivant */}
            <span aria-hidden className="relative block overflow-hidden h-[1.08em] -mt-[0.14em] -mb-[0.08em] text-accent">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={word}
                  className="absolute inset-x-0 top-[0.16em] text-center"
                  initial={{ y: "160%" }}
                  animate={{ y: "0%" }}
                  exit={{ y: "-170%" }}
                  transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  {word}
                </motion.span>
              </AnimatePresence>
            </span>
            </span>
          </h1>

          <p className="relative mt-5 sm:mt-7 short:mt-5 text-base sm:text-lg leading-snug text-ink/85 max-w-xl [text-shadow:0_0_16px_#fff,0_0_6px_#fff]">
            Gouvernance, gestion des risques, audit et conformité : j&apos;accompagne les organisations
            pour sécuriser leur système d&apos;information, avec un vrai socle technique en sécurité opérationnelle.
          </p>
          <div className="relative mt-7 sm:mt-8 short:mt-6 flex flex-wrap justify-center gap-3">
            <Pill onClick={openContact}>Me contacter</Pill>
            <Pill href="#projects" variant="outline">Voir mes projets</Pill>
          </div>
        </div>

        {/* Bas de page : légende du globe et informations clés */}
        <div className="relative mt-10 sm:mt-16 short:mt-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 border-t border-line pt-4 sm:pt-5 bg-paper">
          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 sm:gap-y-4 flex-1">
            {FACTS.map(([label, value]) => (
              <div key={label} className="[&:last-child]:col-span-2 sm:[&:last-child]:col-span-1 sm:pr-6 sm:[&:not(:first-child)]:pl-6 sm:[&:not(:first-child)]:border-l border-line">
                <dt className="text-xs sm:text-sm text-muted">{label}</dt>
                <dd className="mt-0.5 sm:mt-1 text-sm sm:text-base font-semibold leading-snug">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex gap-5 text-xs sm:text-sm text-muted lg:pl-6 shrink-0">
            <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-accent" />Risque détecté</span>
            <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-ink" />Risque traité</span>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
