"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { contact, profile } from "@/lib/data";
import Block, { Container } from "@/components/ui/Block";
import Globe from "@/components/ui/Globe";
import Pill from "@/components/ui/Pill";
import { openContact } from "@/lib/focus";
import { jumpToSection, jumpToTop } from "@/lib/jump";
import { useCalm } from "@/lib/useMedia";

/* Tampons encreurs : leurs centres sont sur une même ligne, chacun juste un peu de travers, comme à la main. */
const STAMPS = [
  { text: "ISO 27001",  size: 35, top: "Conformité",      bottom: "Audit · Risques", tilt: -9 },
  { text: "DNSSI",      size: 46, top: "Maroc", bottom: "Sécurité des SI", tilt: 6 },
  { text: "CASABLANCA", size: 27, top: "Joanna Joelison", bottom: "Consultante GRC", tilt: -6 },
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
  const cls = "group inline-flex items-center gap-2 max-md:[&>svg]:hidden";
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

/* Tampon rond : double anneau, mentions en arc de cercle, bandeau central et encre irrégulière.
   Il « frappe » la page à son arrivée, l'un après l'autre. */
function Stamp({ stamp, order }: { stamp: (typeof STAMPS)[number]; order: number }) {
  const calm = useCalm();
  const id = `tampon-${order}`;
  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 200 200"
      initial={{ scale: 1.8, rotate: stamp.tilt * 3, opacity: 0 }}
      whileInView={{ scale: 1, rotate: stamp.tilt, opacity: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={calm ? { duration: 0 } : { delay: 0.15 + order * 0.25, type: "spring", stiffness: 420, damping: 22 }}
      className="w-full h-auto overflow-visible text-[#F0527D]"
    >
      <defs>
        <path id={`${id}-haut`} d="M 29 100 A 71 71 0 0 1 171 100" />
        <path id={`${id}-bas`} d="M 17 100 A 83 83 0 0 0 183 100" />
        {/* Encre mal répartie : petits manques et bords légèrement mordus */}
        <filter id={`${id}-encre`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.12" numOctaves={3} seed={[3, 21, 17][order]} result="grain" />
          <feDisplacementMap in="SourceGraphic" in2="grain" scale={1.5} result="bords" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 5.2" result="manques" />
          <feComposite in="bords" in2="manques" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#${id}-encre)`} fill="none" stroke="currentColor">
        <circle cx={100} cy={100} r={96} strokeWidth={5} />
        <circle cx={100} cy={100} r={89} strokeWidth={1.5} />
        <circle cx={100} cy={100} r={62} strokeWidth={4} strokeLinecap="round" strokeDasharray="0.1 7.69" />
        <g fill="currentColor" stroke="none" textAnchor="middle" className="font-bold uppercase">
          <text fontSize={15} letterSpacing={1.5}><textPath href={`#${id}-haut`} startOffset="50%">{stamp.top}</textPath></text>
          <text fontSize={15} letterSpacing={1.5}><textPath href={`#${id}-bas`} startOffset="50%">{stamp.bottom}</textPath></text>
          <text x={100} y={67} fontSize={18}>★</text>
          <text x={100} y={146} fontSize={18}>★</text>
        </g>
        <rect x={-2} y={76} width={204} height={48} rx={5} className="fill-ink" strokeWidth={4} />
        <text x={100} y={100 + stamp.size * 0.355} textAnchor="middle" fontSize={stamp.size} fill="currentColor" stroke="none" className="display">{stamp.text}</text>
      </g>
    </motion.svg>
  );
}

export default function Footer() {
  const ref = useRef<HTMLElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const calm = useCalm();
  // Miroir de l'accueil : on arrive à l'intérieur du globe, puis il se dézoome jusqu'à son emplacement
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const zoom = useTransform(scrollYProgress, (v) => (calm ? 0 : 1 - Math.min(1, Math.max(0, (v - 0.3) / 0.66)) ** 1.5));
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

  const social = (
    <>
      <li><FooterLink href={contact.linkedin}>LinkedIn</FooterLink></li>
      <li><FooterLink href={contact.github}>GitHub</FooterLink></li>
    </>
  );

  return (
    <Block tone="ink" prev="accent">
      <footer ref={ref} className="relative pt-12 md:pt-16 pb-7 overflow-hidden rounded-t-[2rem] md:rounded-t-[3.5rem]">
        <Globe zoom={zoom} wide={false} still={calm} slot={slot} />
        <Container className="relative">
        {/* Téléphone : le globe se pose à droite du bouton. Ordinateur : entre le texte et les tampons. */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.35fr)] items-center gap-x-6 md:gap-x-10 xl:gap-x-14 gap-y-6 md:gap-y-8">
          <div className="col-span-2 md:col-span-1">
            <p className="display text-3xl md:text-4xl">Un besoin en sécurité&nbsp;?</p>
            <p className="mt-3 text-paper/70 max-w-sm">
              Audit, conformité ISO 27001 et DNSSI, analyse de risques : je réponds à chaque message.
            </p>
            <div className="mt-5 hidden md:block"><Pill onClick={openContact} variant="light">Me contacter</Pill></div>
          </div>

          <div className="md:hidden">
            <Pill onClick={openContact} variant="light">Me contacter</Pill>
            <ul className="mt-5 space-y-2 text-lg">{social}</ul>
          </div>
          <div ref={slot} aria-hidden className="w-36 h-36 md:w-56 md:h-56 xl:w-64 xl:h-64 md:justify-self-center" />

          <div className="col-span-2 xl:col-span-1">
            <div className="grid grid-cols-3 gap-4 sm:gap-8 xl:gap-5 px-1 max-w-[30rem] mx-auto xl:mr-0">
              {STAMPS.map((st, i) => <Stamp key={st.text} stamp={st} order={i} />)}
            </div>
            <div className="mt-6 flex flex-wrap items-center md:justify-center xl:justify-end gap-x-6 gap-y-2">
              <ul className="hidden md:flex gap-x-2">{social}</ul>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="text-paper/70 [overflow-wrap:anywhere]">{contact.email}</span>
                <button onClick={copyEmail} className="text-sm font-semibold underline underline-offset-4 decoration-paper/40 hover:decoration-paper">
                  {copied ? "Copiée" : "Copier"}
                </button>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-7 md:mt-9 pt-5 border-t border-paper/15 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 text-sm text-paper/60">
          <nav aria-label="Pied de page" className="w-full md:w-auto md:order-2">
            <ul className="flex flex-wrap max-md:justify-between gap-y-2 md:gap-x-3 text-paper">
              {LINKS.map((l) => (
                <li key={l.id}><FooterLink onClick={() => jumpToSection(l.id)}>{l.label}</FooterLink></li>
              ))}
            </ul>
          </nav>
          <span className="md:order-1">
            &copy; 2026 {profile.name}
            {time && <span className="tabular block">{contact.location} · {time}</span>}
          </span>
          <button
            onClick={jumpToTop}
            className="md:order-3 rounded-full border border-paper/25 px-4 py-2 font-semibold text-paper hover:bg-paper hover:text-ink transition-colors"
          >
            Retour en haut
          </button>
        </div>
        </Container>
      </footer>
    </Block>
  );
}
