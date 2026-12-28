"use client";

import { useId, useRef, useState } from "react";
import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { education, languages } from "@/lib/data";
import type { Education as EducationItem } from "@/lib/data";
import Block, { Container, Kicker } from "@/components/ui/Block";
import Pill from "@/components/ui/Pill";

/* Devant : le diplôme et le dernier certificat obtenu. Derrière : les formations en cours. */
const [degree, certificate] = education.filter((e) => e.status === "Obtenu");
const ongoing = education.filter((e) => e.status === "En cours");

/* Sceau du diplôme, texte sur le pourtour, en rotation lente. */
function Seal({ item }: { item: EducationItem }) {
  const ringId = useId(); // le sceau est rendu deux fois (ordinateur et mobile)
  const ring = `${item.title} · ${item.school} · ${item.period} · `;
  return (
    <div className="relative w-44 h-44 md:w-56 md:h-56 short:w-44 short:h-44 shrink-0">
      <svg viewBox="0 0 200 200" className="spin-slow absolute inset-0 w-full h-full" aria-hidden>
        <defs>
          <path id={ringId} d="M 100 100 m -82 0 a 82 82 0 1 1 164 0 a 82 82 0 1 1 -164 0" />
        </defs>
        <circle cx={100} cy={100} r={98} fill="none" stroke="rgba(14,23,38,0.25)" />
        <text fontSize={11.5} fontWeight={700} letterSpacing={1.4} fill="#0E1726">
          <textPath href={`#${ringId}`} textLength={510} lengthAdjust="spacing">{ring.toUpperCase()}</textPath>
        </text>
      </svg>
      <div className="absolute inset-[22%] rounded-full bg-accent grid place-items-center text-center text-paper">
        <div>
          <p className="display text-3xl md:text-4xl leading-none">{item.period}</p>
          <p className="mt-1 text-[0.65rem] md:text-xs font-semibold uppercase tracking-wide text-paper/80">Diplômée</p>
        </div>
      </div>
    </div>
  );
}

/* Bande de sécurité holographique, comme sur les diplômes et billets : micro-texte vertical
   et reflet lumineux qui la parcourt de haut en bas. */
function SecurityStrip() {
  const micro = "ISMAGI · INGÉNIEUR D'ÉTAT · CYBERSÉCURITÉ · 2026 · ";
  return (
    <div aria-hidden className="pointer-events-none absolute right-8 md:right-12 top-0 bottom-0 w-9 overflow-hidden">
      {/* Reflets irisés de la bande */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(158,31,69,0.05),rgba(158,31,69,0.16),rgba(216,154,30,0.12),rgba(158,31,69,0.14),rgba(158,31,69,0.05))]" />
      <div className="absolute inset-y-0 left-0 w-px bg-accent/25" />
      <div className="absolute inset-y-0 right-0 w-px bg-accent/25" />
      {/* Micro-texte vertical */}
      <p className="absolute inset-0 flex items-center justify-center">
        <span className="whitespace-nowrap text-[0.55rem] font-bold tracking-[0.3em] text-accent/55 [writing-mode:vertical-rl]">
          {micro.repeat(6)}
        </span>
      </p>
      {/* Reflet lumineux qui balaie la bande */}
      <span className="security-sheen absolute left-0 right-0 h-40 bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.9),transparent)]" />
    </div>
  );
}

/* Jauge de niveau de langue sur l'échelle européenne (A1 → C2). « Courant » est placé au niveau C1. */
const CEFR = ["A1", "A2", "B1", "B2", "C1", "C2"];
function levelIndex(lvl: string) {
  if (/courant/i.test(lvl)) return 4;
  const found = CEFR.filter((c) => lvl.toUpperCase().includes(c));
  return found.length ? CEFR.indexOf(found[found.length - 1]) : 0;
}

/* Une langue du bandeau : arrive en glissant, puis sa jauge se remplit cran par cran. */
function LanguageItem({ name, level, index, active }: { name: string; level: string; index: number; active: boolean }) {
  const reduce = useReducedMotion();
  const reached = levelIndex(level);
  const [hover, setHover] = useState(false);
  const base = 0.25 + index * 0.35; // chaque langue démarre après la précédente

  return (
    <motion.div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={active ? { opacity: 1, y: 0 } : undefined}
      transition={{ delay: base, duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      className="flex-1 min-w-0 px-0 lg:px-6 py-3 lg:py-0 first:pl-0"
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-semibold">{name}</p>
        <p className="text-sm text-paper/70">{level}</p>
      </div>
      <div className="relative mt-2.5 flex gap-1">
        {CEFR.map((c, i) => (
          <span key={c} className="relative h-1.5 flex-1 rounded-full bg-paper/20 overflow-visible">
            {i <= reached && (
              <motion.span
                className={`absolute inset-0 rounded-full origin-left ${hover && i === reached ? "bg-moderate" : "bg-paper"}`}
                initial={reduce ? false : { scaleX: 0 }}
                animate={active ? { scaleX: 1 } : undefined}
                transition={{ delay: base + 0.3 + i * 0.09, duration: 0.25, ease: "easeOut" }}
              />
            )}
            {/* Niveau atteint, affiché au survol */}
            {i === reached && (
              <span
                className={`absolute -top-6 left-1/2 -translate-x-1/2 rounded-md bg-paper text-accent px-1.5 py-0.5 text-[0.65rem] font-bold tabular transition-all duration-200 ${
                  hover ? "opacity-100 -translate-y-0.5" : "opacity-0 translate-y-1"
                }`}
              >
                {c}
              </span>
            )}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

/* Bandeau compact des langues, animé à son apparition. */
function LanguagesStrip() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  return (
    <div ref={ref} className="mt-6 rounded-[1.5rem] border border-paper/20 bg-paper/[0.07] backdrop-blur-sm px-6 md:px-8 py-5 flex flex-col lg:flex-row lg:items-center gap-2 lg:gap-0">
      <p className="lg:pr-8 lg:mr-2 lg:border-r border-paper/20 text-sm font-semibold text-paper/70 shrink-0">Langues</p>
      <div className="flex flex-col lg:flex-row flex-1 lg:divide-x divide-paper/20">
        {languages.map(([name, level], i) => (
          <LanguageItem key={name} name={name} level={level} index={i} active={inView} />
        ))}
      </div>
    </div>
  );
}

/* Diplôme : certificat blanc, double filet d'encadrement. */
function DegreeCard({ item }: { item: EducationItem }) {
  return (
    <article className="relative h-full rounded-[2rem] bg-paper text-ink p-8 md:p-12 short:p-8 overflow-hidden flex flex-col shadow-[0_40px_80px_-40px_rgba(14,23,38,0.55)]">
      <span aria-hidden className="pointer-events-none absolute inset-3 rounded-[1.5rem] border border-ink/15" />
      <span aria-hidden className="pointer-events-none absolute inset-[1.125rem] rounded-[1.25rem] border border-accent/20" />
      <SecurityStrip />
      <span aria-hidden className="absolute -right-4 -bottom-10 display text-[clamp(9rem,20vw,17rem)] leading-none text-ink/[0.04] select-none">
        ISMAGI
      </span>
      <div className="relative pr-10 lg:pr-16 flex flex-col sm:flex-row sm:items-center gap-8 md:gap-10 lg:gap-8">
        <Seal item={item} />
        <div>
          <p className="text-sm font-semibold text-accent">Obtenu en {item.period}</p>
          <h3 className="mt-2 display text-[clamp(1.5rem,7vw,1.875rem)] md:text-4xl lg:text-[clamp(1.6rem,2.6vw,2.25rem)]">{item.title}</h3>
        </div>
      </div>
      <dl className="relative mt-10 short:mt-6 pr-10 grid sm:grid-cols-2 gap-6 border-t border-line pt-8 short:pt-5">
        <div>
          <dt className="text-sm text-muted">Spécialité</dt>
          <dd className="mt-1 text-xl font-semibold leading-snug">{item.specialty}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">École</dt>
          <dd className="mt-1 text-xl font-semibold leading-snug">{item.school}</dd>
        </div>
      </dl>
    </article>
  );
}

/* Certificat obtenu : carte bleu nuit, avec son lien de vérification public. */
function CertificateCard({ item }: { item: EducationItem }) {
  return (
    <article className="relative h-full overflow-hidden rounded-[2rem] bg-ink text-paper p-8 md:p-10 short:p-8 flex flex-col shadow-[0_40px_80px_-40px_rgba(14,23,38,0.55)]">
      <span aria-hidden className="pointer-events-none absolute inset-3 rounded-[1.5rem] border border-paper/15" />
      <span aria-hidden className="absolute -right-3 -bottom-8 display text-[10rem] leading-none text-paper/[0.05] select-none">IBM</span>
      <p className="relative self-start flex items-center gap-2 rounded-full bg-paper text-ink pl-1.5 pr-3 py-1 text-sm font-semibold">
        <span className="grid place-items-center w-5 h-5 rounded-full bg-accent text-paper">
          <svg viewBox="0 0 16 16" className="w-2.5 h-2.5" aria-hidden>
            <path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        Certificat obtenu
      </p>
      <h3 className="relative mt-7 short:mt-5 display text-[clamp(1.4rem,6.6vw,1.75rem)] lg:text-[clamp(1.25rem,2vw,1.75rem)] leading-[1.02]">{item.title}</h3>
      <p className="relative mt-3 text-paper/75 leading-snug">{item.specialty}</p>
      <div className="relative mt-auto pt-6 flex flex-wrap items-end justify-between gap-4">
        <p className="text-sm text-paper/60">
          <span className="block font-semibold text-paper">{item.school}</span>
          {item.period}
        </p>
        {item.verifyUrl && <Pill href={item.verifyUrl} variant="light">Vérifier</Pill>}
      </div>
    </article>
  );
}

/* Formation en cours : contour pointillé, pas encore de certificat. */
function OngoingCard({ item }: { item: EducationItem }) {
  return (
    <article className="relative h-full overflow-hidden rounded-[2rem] border-2 border-dashed border-paper/35 bg-paper/[0.07] p-8 md:p-10 short:p-8 flex flex-col">
      <p className="self-start flex items-center gap-2.5 rounded-full bg-paper text-accent px-3 py-1 text-sm font-semibold">
        <span aria-hidden className="relative flex w-2 h-2">
          <span className="absolute inset-0 rounded-full bg-accent/70 animate-ping" />
          <span className="relative w-2 h-2 rounded-full bg-accent" />
        </span>
        En cours
      </p>
      <h3 className="mt-7 short:mt-5 display text-[clamp(1.4rem,6.6vw,1.75rem)] lg:text-[clamp(1.4rem,2.4vw,2.1rem)] leading-[1.02]">{item.title}</h3>
      <p className="mt-3 text-paper/80 leading-snug">{item.specialty}</p>
      <p className="mt-auto pt-6 text-sm text-paper/65">{item.school}, certificat à venir</p>
    </article>
  );
}

/* Ordinateur : les deux cartes de devant sont les battants d'une porte. Le défilement les ouvre
   vers l'extérieur et découvre les formations en cours, placées derrière. */
const OPENING: [number, number] = [0.2, 0.75];

function Doors({ header }: { header: React.ReactNode }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const open = useSpring(useTransform(scrollYProgress, OPENING, [0, 1]), { stiffness: 110, damping: 26 });

  const left       = useTransform(open, [0, 1], reduce ? [0, 0] : [0, -105]);
  const right      = useTransform(open, [0, 1], reduce ? [0, 0] : [0, 105]);
  const doorFade   = useTransform(open, reduce ? [0, 0.5] : [0.6, 0.92], [1, 0]);
  const behindFade = useTransform(open, reduce ? [0.5, 1] : [0.08, 0.6], [0, 1]);
  const behindZoom = useTransform(open, [0.08, 0.95], reduce ? [1, 1] : [0.9, 1]);

  // Les cartes invisibles sortent aussi de la navigation au clavier.
  const [stage, setStage] = useState<"closed" | "moving" | "open">("closed");
  useMotionValueEvent(open, "change", (v) => setStage(v < 0.05 ? "closed" : v > 0.93 ? "open" : "moving"));
  const isOpen = stage === "open";

  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (isOpen ? 0 : 0.9 * range), behavior: "smooth" });
  };

  const doorVisibility = isOpen ? ("hidden" as const) : ("visible" as const);
  return (
    <div ref={ref} className="relative hidden pin:block h-[240vh]">
      <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center pt-20 pb-4">
        <Container className="w-full">
          {header}
          <div className="relative mt-10 short:mt-6 [perspective:112rem]">
            {/* Derrière : formations en cours */}
            <motion.div
              style={{ opacity: behindFade, scale: behindZoom, visibility: stage === "closed" ? "hidden" : "visible" }}
              className="absolute inset-0 grid grid-cols-2 gap-6"
            >
              {ongoing.map((e) => <OngoingCard key={e.id} item={e} />)}
            </motion.div>
            {/* Devant : les deux battants, charnières sur les bords extérieurs */}
            <div className={`relative grid grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-6 min-h-[22rem] ${isOpen ? "pointer-events-none" : ""}`}>
              <motion.div style={{ rotateY: left, opacity: doorFade, visibility: doorVisibility, transformPerspective: 1800 }} className="origin-left [backface-visibility:hidden]">
                <DegreeCard item={degree} />
              </motion.div>
              <motion.div style={{ rotateY: right, opacity: doorFade, visibility: doorVisibility, transformPerspective: 1800 }} className="origin-right [backface-visibility:hidden]">
                <CertificateCard item={certificate} />
              </motion.div>
            </div>
          </div>
          <div className="mt-6 short:mt-4 flex items-center gap-5 text-sm font-semibold">
            <button onClick={toggle} className="shrink-0 underline underline-offset-4 decoration-paper/40 hover:decoration-paper">
              {isOpen ? "Revenir aux diplômes obtenus" : `Ouvrir : ${ongoing.length} formations en cours`}
            </button>
            <div aria-hidden className="relative h-px flex-1 bg-paper/20">
              <motion.div style={{ scaleX: open }} className="absolute inset-0 origin-left bg-paper" />
            </div>
          </div>
        </Container>
      </div>
    </div>
  );
}

/* Téléphone et tablette : cartes empilées ; celles en cours s'ouvrent à leur apparition. */
function StackedCards() {
  const reduce = useReducedMotion();
  return (
    <div className="mt-14 grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-6">
      <DegreeCard item={degree} />
      <CertificateCard item={certificate} />
      <div className="lg:col-span-2 grid sm:grid-cols-2 gap-6">
        {ongoing.map((e, i) => (
          <motion.div
            key={e.id}
            initial={reduce ? false : { rotateX: -50, opacity: 0 }}
            whileInView={{ rotateX: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: i * 0.12, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
            style={{ transformPerspective: 900 }}
            className="origin-top"
          >
            <OngoingCard item={e} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default function Education() {
  const header = (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
      <div>
        <Kicker tone="accent">Formation</Kicker>
        <h2 className="mt-4 display text-[clamp(2rem,3.6vw,3.25rem)]">Les bases<br />et la suite.</h2>
      </div>
      <p className="text-paper/80 max-w-xs md:text-right">
        Un diplôme d&apos;ingénieure en cybersécurité, un certificat IBM en conformité, et deux autres formations en cours.
      </p>
    </div>
  );

  return (
    <Block id="education" tone="accent" prev="paper">
      <Doors header={header} />
      <Container className="pin:hidden pt-24 md:pt-32">
        {header}
        <StackedCards />
      </Container>
      {/* Langues : bandeau compact animé */}
      <Container className="pb-24 md:pb-32">
        <LanguagesStrip />
      </Container>
    </Block>
  );
}
