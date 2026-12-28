"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue } from "framer-motion";
import { contact, profile } from "@/lib/data";
import Block, { Container } from "@/components/ui/Block";
import Globe from "@/components/ui/Globe";
import Pill from "@/components/ui/Pill";
import { openContact } from "@/lib/focus";
import { jumpToSection, jumpToTop } from "@/lib/jump";
import { useCalm } from "@/lib/useMedia";

/* Tampons alignés sur une ligne. */
const STAMPS = [
  { text: "ISO 27001",  top: "Conformité",      bottom: "Audit · Risques" },
  { text: "DNSSI",      top: "Maroc",           bottom: "Sécurité des SI" },
  { text: "Casablanca", top: "Joanna Joelison", bottom: "Consultante GRC" },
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

/* Tampon au cadre en points. Il « frappe » la page à son arrivée, l'un après l'autre.
   Les textes suivent la largeur du tampon (cqw) : les trois tiennent sur une ligne, même sur téléphone. */
function Stamp({ stamp, order }: { stamp: (typeof STAMPS)[number]; order: number }) {
  const calm = useCalm();
  const mention = "text-[clamp(0.42rem,5.4cqw,0.8rem)] font-bold uppercase tracking-[0.06em] sm:tracking-[0.22em] whitespace-nowrap";
  return (
    <motion.div
      aria-hidden
      initial={{ scale: 1.7, rotate: order % 2 ? 9 : -9, opacity: 0 }}
      whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={calm ? { duration: 0 } : { delay: 0.15 + order * 0.22, type: "spring", stiffness: 420, damping: 20 }}
      className="[container-type:inline-size] text-paper/90 rounded-xl border-[3px] sm:border-4 border-dotted border-current py-3 sm:py-5 text-center"
    >
      <p className={mention}>{stamp.top}</p>
      <p className="my-2 sm:my-3 display text-[clamp(0.6rem,12cqw,2.75rem)] leading-none whitespace-nowrap">{stamp.text}</p>
      <p className={mention}>{stamp.bottom}</p>
    </motion.div>
  );
}

export default function Footer() {
  const zoom = useMotionValue(0);
  const calm = useCalm();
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
      <footer className="relative pt-20 md:pt-28 pb-10 overflow-hidden">
        <Container>
        {/* Rangée d'informations */}
        <div className="grid md:grid-cols-[minmax(0,1.3fr)_minmax(0,0.6fr)_minmax(0,1.1fr)] gap-12 md:gap-8 xl:gap-12">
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
                  <FooterLink onClick={() => jumpToSection(l.id)}>{l.label}</FooterLink>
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

          <div className="mt-14 md:mt-20 grid grid-cols-3 gap-2.5 sm:gap-6">
            {STAMPS.map((st, i) => <Stamp key={st.text} stamp={st} order={i} />)}
          </div>
        </Container>

        {/* Le globe de l'accueil se lève à l'horizon, sur Casablanca */}
        <div className="relative mt-10 md:mt-14 h-44 md:h-72 short:h-60 [mask-image:linear-gradient(#000_55%,transparent)]">
          <Globe zoom={zoom} wide={false} foot still={calm} />
        </div>

        <Container>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm text-paper/60">
          <span>&copy; 2026 {profile.name}</span>
          <span>{profile.headline}, {profile.location}</span>
          <button
            onClick={jumpToTop}
            className="rounded-full border border-paper/25 px-4 py-2 font-semibold text-paper hover:bg-paper hover:text-ink transition-colors"
          >
            Retour en haut
          </button>
        </div>
        </Container>
      </footer>
    </Block>
  );
}
