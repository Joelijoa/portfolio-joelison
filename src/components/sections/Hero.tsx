"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Pill from "@/components/ui/Pill";

/* Ce que devient le système d'information du client : le dernier mot défile. */
const OUTCOMES = ["conforme.", "protégé.", "auditable.", "maîtrisé."];
const CYCLE_MS = 2200;

/* Badge circulaire, texte sur le pourtour, qui tourne lentement. */
function RotatingBadge() {
  const ring = "Gouvernance · Risque · Conformité · ";
  return (
    <div className="relative w-28 h-28 md:w-36 md:h-36 shrink-0">
      <svg viewBox="0 0 120 120" className="spin-slow absolute inset-0 w-full h-full" aria-hidden>
        <defs>
          <path id="badge-ring" d="M 60 60 m -46 0 a 46 46 0 1 1 92 0 a 46 46 0 1 1 -92 0" />
        </defs>
        <text fontSize={10.5} fontWeight={700} letterSpacing={2} fill="#0E1726">
          <textPath href="#badge-ring" textLength={285} lengthAdjust="spacing">{ring.toUpperCase()}</textPath>
        </text>
      </svg>
      <span className="absolute inset-[30%] rounded-full bg-accent grid place-items-center text-paper display text-xl md:text-2xl">
        GRC
      </span>
    </div>
  );
}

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
    <section id="hero" ref={ref} data-tone="paper" className="sticky z-0 bg-paper" style={{ top: stickTop }}>
      <motion.div style={{ scale, opacity }} className="origin-top max-w-7xl mx-auto px-5 md:px-10 pt-28 md:pt-36 pb-16 md:pb-24 min-h-[88vh] flex flex-col">
        {/* Qui je suis, en une ligne */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-ink text-paper px-4 py-1.5 text-sm font-semibold">Joanna Joelison</span>
          <span className="text-muted">Consultante GRC Junior chez DATAPROTECT</span>
        </div>

        {/* Accroche : le dernier mot change toutes les deux secondes */}
        <h1 className="mt-10 display text-[clamp(2.4rem,5.4vw,4.75rem)]">
          <span className="block">Votre système</span>
          <span className="block">d&apos;information,</span>
          <span className="sr-only">conforme, protégé, auditable et maîtrisé.</span>
          {/* Fenêtre un peu plus haute que la ligne pour laisser passer les accents (É), sans montrer le mot suivant */}
          <span aria-hidden className="relative block overflow-hidden h-[1.08em] -mt-[0.14em] -mb-[0.08em] text-accent">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={word}
                className="absolute left-0 top-[0.16em]"
                initial={{ y: "125%" }}
                animate={{ y: "0%" }}
                exit={{ y: "-135%" }}
                transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
              >
                {word}
              </motion.span>
            </AnimatePresence>
          </span>
        </h1>

        <div className="mt-auto pt-12 flex flex-col md:flex-row md:items-end justify-between gap-10">
          <RotatingBadge />
          <div className="max-w-sm">
            <p className="text-lg leading-snug">
              J&apos;accompagne les organisations de l&apos;analyse de risques à la mise en conformité
              ISO 27001 et DNSSI, avec un vrai socle technique en sécurité opérationnelle.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Pill href="#contact">Me contacter</Pill>
              <Pill href="#projects" variant="outline">Voir mes projets</Pill>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
