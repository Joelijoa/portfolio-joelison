"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import type { MotionValue } from "framer-motion";
import { education, languages } from "@/lib/data";
import type { Education as EducationItem } from "@/lib/data";
import Block, { Container, Kicker } from "@/components/ui/Block";
import Pill from "@/components/ui/Pill";
import { cubicInOut } from "@/lib/ease";
import { PIN, useCalm, useMedia } from "@/lib/useMedia";

const [degree, certificate] = education.filter((e) => e.status === "Obtenu");
const ongoing = education.filter((e) => e.status === "En cours");

/* Un sceau se pose sur la carte comme un coup de tampon. */
function Stamp({ className, children }: { className: string; children: React.ReactNode }) {
  const reduce = useCalm();
  return (
    <motion.div
      key={String(reduce)}
      initial={reduce ? false : { scale: 1.7, opacity: 0, rotate: -25 }}
      whileInView={{ scale: 1, opacity: 1, rotate: 0 }}
      viewport={{ once: true, amount: 0.4, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
      className={`relative shrink-0 ${className}`}
    >
      {children}
    </motion.div>
  );
}

/* Titre obtenu : texte sur le pourtour, en rotation lente. */
function Seal({ ring, big, small, light = false, className }: { ring: string; big: string; small: string; light?: boolean; className: string }) {
  const ringId = useId();
  return (
    <Stamp className={className}>
      <svg viewBox="0 0 200 200" className="block w-full" aria-hidden>
        <defs>
          <path id={ringId} d="M 100 100 m -82 0 a 82 82 0 1 1 164 0 a 82 82 0 1 1 -164 0" />
        </defs>
        <g className="spin-slow origin-center">
          <circle cx={100} cy={100} r={98} fill="none" stroke={light ? "rgba(255,255,255,0.3)" : "rgba(14,23,38,0.25)"} />
          <text fontSize={11.5} fontWeight={700} letterSpacing={1.4} fill={light ? "#FFFFFF" : "#0E1726"}>
            <textPath href={`#${ringId}`} textLength={510} lengthAdjust="spacing">{ring.toUpperCase()}</textPath>
          </text>
        </g>
        <circle cx={100} cy={100} r={57} fill="#9E1F45" />
        <text x={100} y={106} textAnchor="middle" fill="#FFFFFF" fontSize={36} fontWeight={800} letterSpacing={-1}>{big}</text>
        <text x={100} y={125} textAnchor="middle" fill="#FFFFFF" fontSize={11} fontWeight={600}>{small}</text>
      </svg>
    </Stamp>
  );
}

/* Titre en préparation : sceau encore vide, en pointillé. */
function PendingSeal({ text }: { text: string }) {
  return (
    <Stamp className="w-20 lg:w-24">
      <svg viewBox="0 0 160 160" className="block w-full" aria-hidden>
        <circle className="spin-slow origin-center" cx={80} cy={80} r={72} fill="none" stroke="#9E1F45" strokeWidth={3} strokeDasharray="2 11.08" strokeLinecap="round" />
        <text x={80} y={89} textAnchor="middle" fill="#9E1F45" fontSize={27} fontWeight={800}>{text}</text>
      </svg>
    </Stamp>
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
  const reduce = useCalm();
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
        <Seal ring={`${item.title} · ${item.school} · ${item.period} · `} big={item.period} small="Diplômée" className="w-40 md:w-48" />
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
      <div className="relative flex flex-wrap items-start justify-between gap-4">
      <p className="flex items-center gap-2 whitespace-nowrap rounded-full bg-paper text-ink pl-1.5 pr-3 py-1 text-sm font-semibold">
        <span className="grid place-items-center w-5 h-5 rounded-full bg-accent text-paper">
          <svg viewBox="0 0 16 16" className="w-2.5 h-2.5" aria-hidden>
            <path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        Certificat obtenu
      </p>
        <Seal ring="Cybersecurity compliance · IBM · 2026 · " big="IBM" small="Certifiée" light className="w-[clamp(5rem,22vw,6rem)] sm:w-28 lg:w-32" />
      </div>
      <h3 className="relative mt-5 display text-[clamp(1.4rem,6.6vw,1.75rem)] lg:text-[clamp(1.25rem,2vw,1.75rem)] leading-[1.02]">{item.title}</h3>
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

/* Formation en cours : carte claire, sceau pas encore apposé. */
function OngoingCard({ item }: { item: EducationItem }) {
  return (
    <article className="relative h-full overflow-hidden rounded-[2rem] bg-[#F6E4EA] text-ink p-8 md:p-10 short:p-8 flex flex-col">
      <div className="flex items-start justify-between gap-4">
        <p className="flex items-center gap-2.5 rounded-full bg-paper text-accent px-3 py-1 text-sm font-semibold">
          <span aria-hidden className="relative flex w-2 h-2">
            <span className="absolute inset-0 rounded-full bg-accent/70 animate-ping" />
            <span className="relative w-2 h-2 rounded-full bg-accent" />
          </span>
          En cours
        </p>
        <PendingSeal text={item.id === "is-auditing" ? "Audit" : "GRC"} />
      </div>
      <h3 className="mt-6 display text-[clamp(1.4rem,6.6vw,1.75rem)] leading-[1.02]">{item.title}</h3>
      <p className="mt-3 text-ink/75 leading-snug">{item.specialty}</p>
      <p className="mt-auto pt-5 text-sm text-ink/65">{item.school}, certificat à venir</p>
    </article>
  );
}

const CARDS = [
  { key: "degree",      span: "lg:col-span-7", tilt: -9, card: <DegreeCard item={degree} /> },
  { key: "certificate", span: "lg:col-span-5", tilt: 6,  card: <CertificateCard item={certificate} /> },
  ...ongoing.map((e, i) => ({ key: e.id, span: i % 2 ? "lg:col-span-7" : "lg:col-span-5", tilt: i % 2 ? 10 : -4, card: <OngoingCard item={e} /> })),
];

/* Ordinateur : la carte part d'un tas au centre et rejoint sa place au défilement. */
function DealtCard({ index, progress, children }: { index: number; progress: MotionValue<number>; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [from, setFrom] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const el = ref.current, table = el?.offsetParent as HTMLElement | null;
    if (!el || !table) return;
    const measure = () => setFrom({
      x: table.offsetWidth / 2 - (el.offsetLeft + el.offsetWidth / 2) + index * 14,
      y: table.offsetHeight * 0.36 - (el.offsetTop + el.offsetHeight / 2) + index * 10,
    });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(table);
    return () => ro.disconnect();
  }, [index]);
  const left = useTransform(progress, (v) => 1 - cubicInOut(v)); // chemin restant
  const x = useTransform(left, (v) => v * from.x);
  const y = useTransform(left, (v) => v * from.y);
  const rotate = useTransform(left, (v) => v * CARDS[index].tilt);
  const scale = useTransform(left, (v) => 1 - v * 0.2);
  return (
    <motion.div ref={ref} style={{ x, y, rotate, scale }} className={CARDS[index].span}>{children}</motion.div>
  );
}

function Cards() {
  const reduce = useCalm();
  const desktop = useMedia(PIN, true);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.88", "start 0.24"] });
  return (
    <div ref={ref} className="relative mt-14 grid grid-cols-1 lg:grid-cols-12 gap-5">
      {CARDS.map(({ key, span, tilt, card }, i) =>
        desktop && !reduce ? (
          <DealtCard key={key} index={i} progress={scrollYProgress}>{card}</DealtCard>
        ) : (
          /* Téléphone et tablette : chaque carte est posée à son apparition */
          <motion.div
            key={`${key}-${reduce}`}
            initial={reduce ? false : { y: 70, rotate: tilt / 2, scale: 0.94 }}
            whileInView={{ y: 0, rotate: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
            className={span}
          >
            {card}
          </motion.div>
        )
      )}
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
      <Container className="pt-24 md:pt-32">
        {header}
        <Cards />
      </Container>
      {/* Langues : bandeau compact animé */}
      <Container className="pb-24 md:pb-32">
        <LanguagesStrip />
      </Container>
    </Block>
  );
}
