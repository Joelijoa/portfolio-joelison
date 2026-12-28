"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform, MotionValue } from "framer-motion";
import { contact, profile } from "@/lib/data";
import Block from "@/components/ui/Block";
import Pill from "@/components/ui/Pill";
import { openContact } from "@/lib/focus";

/* Tampons rectangulaires posés en désordre à côté de la colonne « Ailleurs ». */
const STAMPS = [
  { text: "ISO 27001",  top: "Conformité",      bottom: "Audit · Risques",      pos: "left-0 top-2",               rot: -10 },
  { text: "DNSSI",      top: "Maroc",           bottom: "Sécurité des SI",      pos: "left-[5.5rem] top-[7.75rem]", rot: 7 },
  { text: "Casablanca", top: "Joanna Joelison", bottom: "Consultante GRC",      pos: "left-[0.5rem] top-[15rem]",  rot: -4 },
];

const LINKS = [
  { id: "projects",   label: "Projets" },
  { id: "skills",     label: "Expertise" },
  { id: "experience", label: "Parcours" },
  { id: "education",  label: "Formation" },
];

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

/* Tampon encreur blanc rectangulaire : double cadre, mention en haut et en bas, libellé au centre. */
function Stamp({ stamp, spin, hit, className = "" }: { stamp: (typeof STAMPS)[number]; spin?: MotionValue<number>; hit?: number; className?: string }) {
  const reduce = useReducedMotion();
  const still = useMotionValue(0);
  const rotate = useTransform(spin ?? still, (r) => r + stamp.rot);
  return (
    <motion.div
      aria-hidden
      style={{ rotate }}
      whileHover={{ scale: 1.06, rotate: 0 }}
      // Mobile : le tampon « frappe » l'écran à son apparition (hit = ordre d'arrivée).
      {...(hit !== undefined && !reduce && {
        initial: { scale: 1.6, opacity: 0 },
        whileInView: { scale: 1, opacity: 1 },
        viewport: { once: true, amount: 0.6 },
        transition: { delay: hit * 0.18, type: "spring", stiffness: 420, damping: 18 },
      })}
      className={`cursor-default text-paper/90 border-[3px] border-current rounded-md p-1 ${className || "relative"}`}
    >
      <div className="border border-current rounded-[0.2rem] px-5 py-2.5 text-center">
        <p className="text-[0.6rem] font-bold uppercase tracking-[0.25em] whitespace-nowrap">{stamp.top}</p>
        <p className="my-1.5 border-y border-dashed border-current py-1.5 display text-xl xl:text-2xl leading-none whitespace-nowrap">{stamp.text}</p>
        <p className="text-[0.6rem] font-bold uppercase tracking-[0.25em] whitespace-nowrap">{stamp.bottom}</p>
      </div>
    </motion.div>
  );
}

export default function Footer() {
  const ref    = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  // Les tampons finissent de tourner pendant l'arrivée en bas de page.
  const spin = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-40, 0]);

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  const time = useCasablancaTime();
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
        <div className="grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.6fr)_minmax(0,1.3fr)] xl:grid-cols-[minmax(0,1.3fr)_minmax(0,0.6fr)_minmax(0,1.2fr)_minmax(0,1.1fr)] gap-12 md:gap-8 xl:gap-12 pb-16 border-b border-paper/15">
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

          {/* Tampons, posés en désordre */}
          <div className="relative hidden xl:block self-start h-[22rem] -mt-6">
            {STAMPS.map((st) => <Stamp key={st.text} stamp={st} spin={spin} className={`absolute ${st.pos}`} />)}
          </div>
          <div className="xl:hidden md:col-span-3 flex flex-wrap justify-center gap-4 py-2">
            {STAMPS.map((st, i) => <Stamp key={st.text} stamp={st} hit={i} className={i === 1 ? "relative mt-5" : "relative"} />)}
          </div>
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
