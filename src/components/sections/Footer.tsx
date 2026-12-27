"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, MotionValue } from "framer-motion";
import { contact, profile } from "@/lib/data";
import Block from "@/components/ui/Block";
import Pill from "@/components/ui/Pill";

/* Pastilles autocollantes posées sur le grand prénom. */
const STICKERS = [
  { text: "ISO 27001", pos: "left-[1%] bottom-[4%]",  rot: -14, tone: "bg-accent text-paper" },
  { text: "DNSSI",     pos: "left-[60%] -top-[38%]",  rot: 8,   tone: "bg-paper text-ink" },
  { text: "Casablanca", pos: "right-[1%] bottom-[0%]", rot: 12,  tone: "bg-accent text-paper" },
];

const LINKS = [
  { id: "projects",   label: "Projets" },
  { id: "skills",     label: "Expertise" },
  { id: "experience", label: "Parcours" },
  { id: "education",  label: "Formation" },
  { id: "contact",    label: "Contact" },
];

/* Pastille desktop : elle finit de tourner quand le bas de page arrive. */
function Sticker({ sticker, spin }: { sticker: (typeof STICKERS)[number]; spin: MotionValue<number> }) {
  const rotate = useTransform(spin, (r) => r + sticker.rot);
  return (
    <motion.span
      aria-hidden
      style={{ rotate }}
      whileHover={{ scale: 1.12 }}
      className={`sticker absolute hidden md:grid place-items-center w-32 h-32 lg:w-36 lg:h-36 display text-xl text-center cursor-default ${sticker.pos} ${sticker.tone}`}
    >
      {sticker.text}
    </motion.span>
  );
}

export default function Footer() {
  const ref    = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  // Le prénom monte légèrement et les pastilles tournent pendant l'arrivée en bas de page.
  const nameY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [80, 0]);
  const spin  = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-40, 0]);

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <Block tone="ink" prev="accent">
      <footer ref={ref} className="max-w-7xl mx-auto px-5 md:px-10 pt-20 md:pt-28 pb-10 overflow-hidden">
        {/* Rangée d'informations */}
        <div className="grid md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] gap-12 pb-16 border-b border-paper/15">
          <div>
            <p className="display text-3xl md:text-4xl">Un besoin en sécurité&nbsp;?</p>
            <p className="mt-4 text-paper/70 max-w-sm">
              Audit, conformité ISO 27001 et DNSSI, analyse de risques : je réponds à chaque message.
            </p>
            <div className="mt-6">
              <Pill href={`mailto:${contact.email}`} variant="light">Écrire un email</Pill>
            </div>
          </div>
          <nav aria-label="Pied de page">
            <p className="text-sm font-semibold text-paper/50">Navigation</p>
            <ul className="mt-4 space-y-2">
              {LINKS.map((l) => (
                <li key={l.id}>
                  <button onClick={() => go(l.id)} className="text-lg hover:text-accent transition-colors">{l.label}</button>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="text-sm font-semibold text-paper/50">Ailleurs</p>
            <ul className="mt-4 space-y-2 text-lg">
              <li><a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">LinkedIn</a></li>
              <li><a href={contact.github} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">GitHub</a></li>
              <li className="text-paper/70">{contact.location}</li>
            </ul>
          </div>
        </div>

        {/* Grand prénom et pastilles */}
        <div className="relative mt-16 md:mt-20">
          <motion.p
            aria-hidden
            style={{ y: nameY }}
            className="display text-center text-paper text-[clamp(3.5rem,13vw,11rem)] leading-[0.78] select-none"
          >
            Joanna
          </motion.p>
          {STICKERS.map((s) => <Sticker key={s.text} sticker={s} spin={spin} />)}
        </div>
        <div aria-hidden className="md:hidden mt-8 flex justify-center gap-4">
          {STICKERS.map((s) => (
            <span key={s.text} style={{ transform: `rotate(${s.rot}deg)` }} className={`sticker grid place-items-center w-20 h-20 display text-xs text-center ${s.tone}`}>
              {s.text}
            </span>
          ))}
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm text-paper/60">
          <span>&copy; 2026 {profile.name}</span>
          <span>{profile.headline}, {profile.location}</span>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="rounded-full border border-paper/25 px-4 py-2 font-semibold text-paper hover:bg-paper hover:text-ink transition-colors"
          >
            Retour en haut
          </button>
        </div>
      </footer>
    </Block>
  );
}
