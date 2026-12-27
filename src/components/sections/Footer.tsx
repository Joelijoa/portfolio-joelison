"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform, MotionValue } from "framer-motion";
import { contact, profile } from "@/lib/data";
import Block from "@/components/ui/Block";
import Pill from "@/components/ui/Pill";
import { openContact } from "@/lib/focus";

/* Tampons ronds posés en désordre à côté de la colonne « Ailleurs ». */
const STAMPS = [
  { text: "ISO 27001",  ring: "Conformité · Audit · Risques · ",       pos: "left-0 top-0",          rot: -12, size: "w-40 h-40" },
  { text: "DNSSI",      ring: "Maroc · Sécurité des SI · ",            pos: "left-[8.25rem] top-[3.5rem]", rot: 9, size: "w-36 h-36" },
  { text: "Casablanca", ring: "Joanna Joelison · Consultante GRC · ",  pos: "left-[2.5rem] top-[9rem]", rot: -5, size: "w-40 h-40" },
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

/* Tampon encreur blanc : double cercle, inscription sur le pourtour, libellé au centre. */
function Stamp({ stamp, spin, className = "" }: { stamp: (typeof STAMPS)[number]; spin?: MotionValue<number>; className?: string }) {
  const id = useId().replace(/:/g, "");
  const still = useMotionValue(0);
  const rotate = useTransform(spin ?? still, (r) => r + stamp.rot);
  return (
    <motion.div
      aria-hidden
      style={{ rotate }}
      whileHover={{ scale: 1.08, rotate: 0 }}
      className={`cursor-default text-paper/90 ${stamp.size} ${className || "relative"}`}
    >
      <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full">
        <defs>
          <path id={`stamp-${id}`} d="M 100 100 m -74 0 a 74 74 0 1 1 148 0 a 74 74 0 1 1 -148 0" />
        </defs>
        <circle cx={100} cy={100} r={96} fill="none" stroke="currentColor" strokeWidth={4} />
        <circle cx={100} cy={100} r={88} fill="none" stroke="currentColor" strokeWidth={1.2} />
        <circle cx={100} cy={100} r={58} fill="none" stroke="currentColor" strokeWidth={1.2} strokeDasharray="3 4" />
        <text fontSize={14} fontWeight={700} letterSpacing={2} fill="currentColor">
          <textPath href={`#stamp-${id}`} textLength={460} lengthAdjust="spacing">{stamp.ring.toUpperCase()}</textPath>
        </text>
      </svg>
      <span className="absolute inset-0 grid place-items-center display text-[0.8rem] lg:text-[0.9rem] text-center leading-none">
        {stamp.text}
      </span>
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
        <div className="grid md:grid-cols-3 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1.1fr)] gap-12 pb-16 border-b border-paper/15">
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
          <div className="relative hidden lg:block self-start h-[19rem] -mt-6">
            {STAMPS.map((st) => <Stamp key={st.text} stamp={st} spin={spin} className={`absolute ${st.pos}`} />)}
          </div>
          <div className="lg:hidden md:col-span-3 flex flex-wrap justify-center gap-2 -my-2">
            {STAMPS.map((st, i) => <Stamp key={st.text} stamp={{ ...st, size: "w-28 h-28" }} className={i === 1 ? "relative mt-6" : "relative"} />)}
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
