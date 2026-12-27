"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform, MotionValue } from "framer-motion";
import { contact, profile } from "@/lib/data";
import Block from "@/components/ui/Block";
import Pill from "@/components/ui/Pill";
import { openContact } from "@/lib/focus";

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
];

const NAME = "Joanna";

/* Lien du pied de page : soulignement qui se dessine et petite flèche au survol. */
function FooterLink({ children, onClick, href }: { children: React.ReactNode; onClick?: () => void; href?: string }) {
  const inner = (
    <>
      <span className="relative">
        {children}
        <span className="absolute left-0 -bottom-0.5 h-px w-full origin-left scale-x-0 bg-paper transition-transform duration-300 group-hover:scale-x-100" />
      </span>
      <svg aria-hidden viewBox="0 0 12 12" className="w-3 h-3 opacity-0 -translate-x-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0">
        <path d="M3 9 L9 3 M4 3 H9 V8" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </>
  );
  const cls = "group inline-flex items-center gap-2 text-lg";
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
  ) : (
    <button onClick={onClick} className={cls}>{inner}</button>
  );
}

/* Heure locale de Casablanca, mise à jour chaque minute (affichée après le montage). */
function useCasablancaTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Casablanca" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return time;
}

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
  const time = useCasablancaTime();
  // Déclenché sur le bloc du prénom : les lettres masquées ne sont pas visibles elles-mêmes.
  const nameRef = useRef<HTMLDivElement>(null);
  const nameInView = useInView(nameRef, { once: true, amount: 0.3 });
  const [copied, setCopied] = useState(false);
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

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
              <Pill onClick={openContact} variant="light">Me contacter</Pill>
            </div>
          </div>
          <nav aria-label="Pied de page">
            <p className="text-sm font-semibold text-paper/50">Navigation</p>
            <ul className="mt-4 space-y-2">
              {LINKS.map((l) => (
                <li key={l.id}>
                  <FooterLink onClick={() => go(l.id)}>{l.label}</FooterLink>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="text-sm font-semibold text-paper/50">Ailleurs</p>
            <ul className="mt-4 space-y-2">
              <li><FooterLink href={contact.linkedin}>LinkedIn</FooterLink></li>
              <li><FooterLink href={contact.github}>GitHub</FooterLink></li>
              <li className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="text-paper/70 [overflow-wrap:anywhere]">{contact.email}</span>
                <button onClick={copyEmail} className="text-sm font-semibold underline underline-offset-4 decoration-paper/40 hover:decoration-paper">
                  {copied ? "Copiée" : "Copier"}
                </button>
              </li>
            </ul>
            {/* Heure locale en direct */}
            <p className="mt-6 flex items-center gap-2.5 text-sm text-paper/70">
              <span className="relative flex w-2 h-2">
                <span className="absolute inset-0 rounded-full bg-paper/70 animate-ping" />
                <span className="relative w-2 h-2 rounded-full bg-paper" />
              </span>
              {contact.location}
              {time && <span className="tabular text-paper">· {time}</span>}
            </p>
          </div>
        </div>

        {/* Grand prénom et pastilles */}
        <div ref={nameRef} className="relative mt-16 md:mt-20">
          <motion.p
            aria-label={NAME}
            style={{ y: nameY }}
            className="display flex justify-center text-paper text-[clamp(3.5rem,13vw,11rem)] leading-[0.78] select-none"
          >
            {/* Les lettres montent l'une après l'autre, et bondissent au survol */}
            {NAME.split("").map((ch, i) => (
              <span key={i} aria-hidden className="inline-block overflow-hidden pt-[0.06em]">
                <motion.span
                  className="inline-block cursor-default transition-colors duration-200 hover:text-accent"
                  initial={reduce ? false : { y: "105%" }}
                  animate={nameInView ? { y: "0%" } : undefined}
                  transition={{ delay: i * 0.07, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
                  whileHover={reduce ? undefined : { y: "-8%", transition: { type: "spring", stiffness: 400, damping: 12 } }}
                >
                  {ch}
                </motion.span>
              </span>
            ))}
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
