"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { experiences, projects, skillGroups } from "@/lib/data";
import type { SkillGroup } from "@/lib/data";
import { focusItem, openContact } from "@/lib/focus";
import Block, { Container, Kicker } from "@/components/ui/Block";
import Pill from "@/components/ui/Pill";

const N = skillGroups.length;
const STEP_DEG = 360 / N;
const LABELS = new Map([
  ...experiences.map((e) => [e.id, e.short] as const),
  ...projects.map((p) => [p.id, p.short] as const),
]);

const SHORT_NAME: Record<string, string> = {
  "Gouvernance, Risque & Conformité": "GRC",
  "Pilotage de projet":               "Pilotage",
  "SOC & sécurité défensive":         "SOC",
  "Architecture & infrastructure":    "Architecture",
  "Tests d'intrusion":                "Pentest",
  "Forensique":                       "Forensique",
  "Développement sécurisé":           "Développement",
};

const pad = (n: number) => String(n).padStart(2, "0");

/* Détail d'un domaine (texte clair sur fond bleu nuit). */
function DomainDetail({ group, index }: { group: SkillGroup; index: number }) {
  return (
    <div>
      <p className="text-sm font-semibold text-paper/60 tabular">{pad(index + 1)} / {pad(N)}</p>
      <h3 className="mt-2 display text-3xl md:text-4xl">{group.category}</h3>
      <p className="mt-4 text-lg text-paper/80 leading-snug max-w-lg">{group.summary}</p>
      <ul className="mt-6 space-y-2 max-w-lg">
        {group.practice.map((line) => (
          <li key={line} className="relative pl-6 leading-snug text-paper/90">
            <span aria-hidden className="absolute left-0 top-[0.45em] w-2.5 h-2.5 rounded-full bg-accent" />
            {line}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-2">
        {group.evidence.map((id) => (
          <button
            key={id}
            onClick={() => focusItem(id)}
            className="rounded-full border border-paper/25 px-3.5 py-1.5 text-sm text-paper/90 hover:bg-paper hover:text-ink transition-colors"
          >
            {LABELS.get(id)}
          </button>
        ))}
      </div>
    </div>
  );
}

/* Mobile : petit cadran qui se remplit jusqu'au rang du domaine, puis le contenu arrive en cascade. */
function MobileDomain({ group, index }: { group: SkillGroup; index: number }) {
  const reduce = useReducedMotion();
  const share = (index + 1) / N;
  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 14 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.4 },
    transition: { delay, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] as const },
  });
  return (
    <div>
      <div className="flex items-center gap-4">
        <svg viewBox="0 0 48 48" className="w-14 h-14 -rotate-90 shrink-0" aria-hidden>
          <circle cx={24} cy={24} r={20} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={3} />
          <motion.circle
            cx={24} cy={24} r={20} fill="none" stroke="#9E1F45" strokeWidth={3} strokeLinecap="round"
            initial={{ pathLength: reduce ? share : 0 }}
            whileInView={{ pathLength: share }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
          />
        </svg>
        <p className="text-sm font-semibold text-paper/60 tabular">{pad(index + 1)} / {pad(N)}</p>
      </div>
      <motion.h3 {...fade(0.1)} className="mt-4 display text-3xl md:text-4xl">{group.category}</motion.h3>
      <motion.p {...fade(0.18)} className="mt-4 text-lg text-paper/80 leading-snug max-w-lg">{group.summary}</motion.p>
      <ul className="mt-6 space-y-2 max-w-lg">
        {group.practice.map((line, k) => (
          <motion.li key={line} {...fade(0.25 + k * 0.08)} className="relative pl-6 leading-snug text-paper/90">
            <span aria-hidden className="absolute left-0 top-[0.45em] w-2.5 h-2.5 rounded-full bg-accent" />
            {line}
          </motion.li>
        ))}
      </ul>
      <motion.div {...fade(0.35)} className="mt-6 flex flex-wrap gap-2">
        {group.evidence.map((id) => (
          <button
            key={id}
            onClick={() => focusItem(id)}
            className="rounded-full border border-paper/25 px-3.5 py-1.5 text-sm text-paper/90 active:bg-paper active:text-ink transition-colors"
          >
            {LABELS.get(id)}
          </button>
        ))}
      </motion.div>
    </div>
  );
}

/* Cadran : graduations et noms des domaines sur le pourtour, qui tournent avec le défilement. */
function Dial({ rotate, active }: { rotate: ReturnType<typeof useSpring>; active: number }) {
  return (
    <div className="relative w-full max-w-[34rem] short:max-w-[min(34rem,calc(100vh-11rem))] aspect-square mx-auto">
      {/* Repère fixe en haut */}
      <span aria-hidden className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rotate-45 bg-accent z-10" />

      <motion.div style={{ rotate }} className="absolute inset-0">
        <svg viewBox="-200 -200 400 400" className="w-full h-full" aria-hidden>
          <circle r={196} fill="none" stroke="rgba(255,255,255,0.18)" />
          {Array.from({ length: 70 }).map((_, k) => {
            const major = k % 10 === 0;
            return (
              <line
                key={k}
                x1={0}
                y1={-196}
                x2={0}
                y2={major ? -178 : -186}
                stroke="rgba(255,255,255,0.45)"
                strokeWidth={major ? 2 : 1}
                transform={`rotate(${(k * 360) / 70})`}
              />
            );
          })}
          {skillGroups.map((g, i) => (
            <text
              key={g.category}
              transform={`rotate(${i * STEP_DEG}) translate(0 -150)`}
              textAnchor="middle"
              fontSize={13}
              fontWeight={700}
              letterSpacing={1.5}
              fill={i === active ? "#FFFFFF" : "rgba(255,255,255,0.45)"}
            >
              {SHORT_NAME[g.category]?.toUpperCase()}
            </text>
          ))}
        </svg>
      </motion.div>

      {/* Centre : numéro du domaine actif */}
      <div className="absolute inset-[31%] rounded-full bg-paper text-ink grid place-items-center overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={active}
            initial={{ y: "70%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-70%", opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="display text-[clamp(2rem,3.6vw,3.25rem)] tabular"
          >
            {pad(active + 1)}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function Skills() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  const rotate = useSpring(useTransform(scrollYProgress, [0.05, 0.95], [0, -(N - 1) * STEP_DEG]), { stiffness: 80, damping: 20 });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActive(Math.min(N - 1, Math.max(0, Math.round(((v - 0.05) / 0.9) * (N - 1)))));
  });

  const title = <h2 className="mt-4 display text-[clamp(2rem,3.6vw,3.25rem)]">Ce que<br />je maîtrise.</h2>;

  return (
    <Block id="skills" tone="ink" prev="paper">
      {/* Desktop : cadran épinglé qui tourne au défilement */}
      <div ref={containerRef} style={{ height: `${N * 55 + 60}vh` }} className="relative hidden pin:block">
        <div className="sticky top-0 h-screen overflow-hidden">
          <Container className="h-full pt-20 pb-4 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-16 items-center">
            <div>
              <Kicker tone="ink">Expertise</Kicker>
              {title}
              <div className="mt-10 short:mt-6 min-h-[22rem]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                  >
                    <DomainDetail group={skillGroups[active]} index={active} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
            <div>
              <Dial rotate={rotate} active={active} />
              <p className="mt-6 text-center text-xs font-semibold uppercase tracking-wide text-paper/50">
                Faites défiler pour tourner le cadran
              </p>
            </div>
          </Container>
        </div>
      </div>

      {/* Mobile / tablette : domaines empilés */}
      <Container className="pin:hidden py-24">
        <Kicker tone="ink">Expertise</Kicker>
        {title}
        <div className="mt-12 grid lg:grid-cols-2 gap-x-16 gap-y-14">
          {skillGroups.map((g, i) => <MobileDomain key={g.category} group={g} index={i} />)}
        </div>
        <div className="mt-14"><Pill onClick={openContact} variant="light">Me contacter</Pill></div>
      </Container>
    </Block>
  );
}
