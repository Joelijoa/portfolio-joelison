"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  MotionValue,
} from "framer-motion";
import { profile } from "@/lib/data";
import Pill from "@/components/ui/Pill";
import Logo from "@/components/ui/Logo";

/* Ce que devient le système d'information du client : le dernier mot défile. */
const OUTCOMES = ["conforme.", "protégé.", "auditable.", "maîtrisé."];
const CYCLE_MS = 2200;

/* Référentiels en orbite autour de l'emblème (position en %, profondeur pour la parallaxe). */
const ORBIT = [
  { label: "ISO 27001",  x: 6,  y: 18, depth: 1.4, tone: "bg-ink text-paper" },
  { label: "DNSSI",      x: 70, y: 8,  depth: 0.9, tone: "bg-accent text-paper" },
  { label: "EBIOS RM",   x: 72, y: 72, depth: 1.2, tone: "bg-paper text-ink border border-line" },
  { label: "Zero Trust", x: 2,  y: 76, depth: 0.8, tone: "bg-paper text-ink border border-line" },
];

const FACTS: [string, string][] = [
  ["Poste actuel", "Consultante GRC Junior, DATAPROTECT"],
  ["Basée à", profile.location],
  ["Formation", "Ingénieure d'État en cybersécurité, 2026"],
];

/* Pastille de référentiel : se déplace avec la souris selon sa profondeur. */
function OrbitChip({ chip, mx, my }: { chip: (typeof ORBIT)[number]; mx: MotionValue<number>; my: MotionValue<number> }) {
  const x = useTransform(mx, (v) => v * 18 * chip.depth);
  const y = useTransform(my, (v) => v * 18 * chip.depth);
  return (
    <motion.span
      style={{ left: `${chip.x}%`, top: `${chip.y}%`, x, y }}
      className={`absolute whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold shadow-[0_14px_30px_-16px_rgba(14,23,38,0.45)] ${chip.tone}`}
    >
      {chip.label}
    </motion.span>
  );
}

/* Emblème : le logo en grand, un anneau de texte qui tourne et les référentiels autour. */
function Emblem() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 15 });
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 15 });
  const logoX = useTransform(mx, (v) => v * -8);
  const logoY = useTransform(my, (v) => v * -8);

  const onMove = (e: React.MouseEvent) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 2);
    my.set(((e.clientY - r.top) / r.height - 0.5) * 2);
  };
  const onLeave = () => { mx.set(0); my.set(0); };

  const ring = "Gouvernance · Risque · Conformité · Gouvernance · Risque · Conformité · ";

  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave} className="relative aspect-square w-full max-w-[30rem] mx-auto">
      {/* Anneau de texte */}
      <svg viewBox="0 0 400 400" className="spin-slow absolute inset-0 w-full h-full" aria-hidden>
        <defs>
          <path id="hero-ring" d="M 200 200 m -170 0 a 170 170 0 1 1 340 0 a 170 170 0 1 1 -340 0" />
        </defs>
        <circle cx={200} cy={200} r={190} fill="none" stroke="#E1E6ED" />
        <text fontSize={13} fontWeight={700} letterSpacing={3} fill="#5A6A82">
          <textPath href="#hero-ring" textLength={1060} lengthAdjust="spacing">{ring.toUpperCase()}</textPath>
        </text>
      </svg>

      {/* Disque central et logo */}
      <div className="absolute inset-[22%] rounded-full bg-surface grid place-items-center shadow-[inset_0_0_0_1px_#E1E6ED]">
        <motion.div style={{ x: logoX, y: logoY }}>
          <Logo badge className="w-28 h-28 md:w-36 md:h-36 drop-shadow-[0_24px_30px_rgba(14,23,38,0.3)]" />
        </motion.div>
      </div>

      {ORBIT.map((c) => <OrbitChip key={c.label} chip={c} mx={mx} my={my} />)}
    </div>
  );
}

export default function Hero() {
  const reduce = useReducedMotion();
  const [k, setK] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setK((n) => (n + 1) % OUTCOMES.length), CYCLE_MS);
    return () => clearInterval(id);
  }, [reduce]);

  const word = reduce ? OUTCOMES[OUTCOMES.length - 1] : OUTCOMES[k];

  /* Effet rideau : le hero reste en place pendant que le bloc suivant le recouvre.
     S'il est plus haut que l'écran (mobile), il ne se fige qu'une fois son bas atteint. */
  const ref = useRef<HTMLElement>(null);
  const [stickTop, setStickTop] = useState(0);
  const [height, setHeight]     = useState(1000);
  useEffect(() => {
    const measure = () => {
      if (!ref.current) return;
      setHeight(ref.current.offsetHeight);
      setStickTop(Math.min(0, window.innerHeight - ref.current.offsetHeight));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Pendant qu'il est recouvert, le hero recule légèrement. Un élément épinglé ne bouge pas :
  // on se base donc sur le défilement de la page, sur la hauteur du hero.
  const { scrollY } = useScroll();
  const scale   = useTransform(scrollY, [0, height], reduce ? [1, 1] : [1, 0.94]);
  const opacity = useTransform(scrollY, [0, height], reduce ? [1, 1] : [1, 0.35]);

  return (
    <section id="hero" ref={ref} data-tone="paper" className="sticky z-0 bg-paper" style={{ top: stickTop }}>
      <motion.div style={{ scale, opacity }} className="origin-top max-w-7xl mx-auto px-5 md:px-10 pt-28 md:pt-32 pb-12 md:pb-16 min-h-[92vh] flex flex-col">
        <div className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-x-12 gap-y-12 items-center flex-1">
          {/* Gauche : qui je suis, l'accroche, les actions */}
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-ink text-paper px-4 py-1.5 text-sm font-semibold">Joanna Joelison</span>
              <span className="text-muted">Consultante GRC Junior</span>
            </div>

            {/* Accroche : le dernier mot change toutes les deux secondes */}
            <h1 className="mt-8 display text-[clamp(2.4rem,5vw,4.5rem)]">
              <span className="block">Votre système</span>
              <span className="block">d&apos;information,</span>
              <span className="sr-only">conforme, protégé, auditable et maîtrisé.</span>
              {/* Fenêtre un peu plus haute que la ligne pour laisser passer les accents (É), sans montrer le mot suivant */}
              <span aria-hidden className="relative block overflow-hidden h-[1.08em] -mt-[0.14em] -mb-[0.08em] text-accent">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={word}
                    className="absolute left-0 top-[0.16em]"
                    initial={{ y: "160%" }}
                    animate={{ y: "0%" }}
                    exit={{ y: "-170%" }}
                    transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
                  >
                    {word}
                  </motion.span>
                </AnimatePresence>
              </span>
            </h1>

            <p className="mt-7 text-lg leading-snug text-ink/80 max-w-md">
              J&apos;accompagne les organisations de l&apos;analyse de risques à la mise en conformité
              ISO 27001 et DNSSI, avec un vrai socle technique en sécurité opérationnelle.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Pill href="#contact">Me contacter</Pill>
              <Pill href="#projects" variant="outline">Voir mes projets</Pill>
            </div>
          </div>

          {/* Droite : l'emblème */}
          <Emblem />
        </div>

        {/* Ligne d'informations clés */}
        <dl className="mt-12 grid sm:grid-cols-3 border-t border-line">
          {FACTS.map(([label, value]) => (
            <div key={label} className="pt-5 sm:pr-6 sm:[&:not(:first-child)]:pl-6 sm:[&:not(:first-child)]:border-l border-line">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="mt-1 font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </motion.div>
    </section>
  );
}
