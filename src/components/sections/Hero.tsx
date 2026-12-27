"use client";

import { motion, useReducedMotion } from "framer-motion";
import { profile } from "@/lib/data";
import Pill from "@/components/ui/Pill";
import { Kicker } from "@/components/ui/Block";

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
  const line = (delay: number) =>
    reduce
      ? {}
      : { initial: { y: "105%" }, animate: { y: 0 }, transition: { delay, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] as const } };

  return (
    <section id="hero" className="bg-paper">
      <div className="max-w-7xl mx-auto px-5 md:px-10 pt-28 md:pt-36 pb-16 md:pb-24 min-h-[92vh] flex flex-col">
        <Kicker>{profile.headline} chez DATAPROTECT</Kicker>

        {/* Le nom, en affiche : chaque ligne glisse depuis le bas au chargement */}
        <h1 className="mt-6 display text-[clamp(3.6rem,14.5vw,13.5rem)]">
          <span className="block overflow-hidden pt-[0.04em] pb-[0.1em] -mb-[0.14em]"><motion.span className="block" {...line(0.05)}>Joelison</motion.span></span>
          <span className="block overflow-hidden pt-[0.04em] pb-[0.1em] -mb-[0.14em]"><motion.span className="block" {...line(0.15)}>Joanna</motion.span></span>
          <span className="block overflow-hidden pt-[0.04em] pb-[0.1em] -mb-[0.14em]"><motion.span className="block" {...line(0.25)}>Voninjohary</motion.span></span>
        </h1>

        <div className="mt-auto pt-12 flex flex-col md:flex-row md:items-end justify-between gap-10">
          <RotatingBadge />
          <div className="max-w-sm">
            <p className="text-lg leading-snug">
              Je rends les risques des systèmes d&apos;information visibles, puis je les traite :
              audit, conformité ISO 27001 et DNSSI, sécurité opérationnelle.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Pill href="#contact">Me contacter</Pill>
              <Pill href="#projects" variant="outline">Voir mes projets</Pill>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
