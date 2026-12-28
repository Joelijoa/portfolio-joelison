"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import type { MotionValue } from "framer-motion";
import { profile } from "@/lib/data";
import Pill from "@/components/ui/Pill";
import { notifyTone, openContact } from "@/lib/focus";
import { jumpToSection } from "@/lib/jump";
import Globe from "@/components/ui/Globe";
import { PIN, useCalm, useMedia } from "@/lib/useMedia";

/* Ce que devient le système d'information du client : le dernier mot défile. */
const OUTCOMES = ["conforme.", "protégé.", "auditable.", "maîtrisé."];
const CYCLE_MS = 2200;

const FACTS: [string, string][] = [
  ["Poste actuel", "Consultante GRC Junior, DATAPROTECT"],
  ["Basée à", profile.location],
  ["Formation", "Ingénieure d'État en cybersécurité, 2026"],
];

/* Phrase révélée à l'intérieur du globe, une fois le zoom terminé. */
export const HEADLINE = "Je rends vos risques visibles, puis je les traite.";
export const SUBLINE =
  "De l'analyse de risques à la mise en conformité, avec un socle technique acquis en SOC, en architecture Zero Trust et en développement.";
const WORDS = HEADLINE.split(" ");

function Word({ word, index, progress }: { word: string; index: number; progress: MotionValue<number> }) {
  const range = [0.42 + index * 0.022, 0.56 + index * 0.022];
  const opacity = useTransform(progress, range, [0, 1]);
  const y = useTransform(progress, range, ["60%", "0%"]);
  return <motion.span style={{ opacity, y }} className="inline-block mr-[0.25em]">{word}</motion.span>;
}

/* La phrase qui se compose mot à mot à l'intérieur du globe. */
function Inside({ progress, className }: { progress: MotionValue<number>; className: string }) {
  const opacity = useTransform(progress, [0.68, 0.8], [0, 1]);
  return (
    <div className={`absolute inset-0 pointer-events-none flex-col items-center justify-center text-center text-paper px-5 md:px-10 ${className}`}>
      <h2 className="display text-[clamp(2rem,min(10.5vw,11vh),5rem)] pin:text-[5.5rem] max-w-[68rem] [text-wrap:balance]">
        <span className="sr-only">{HEADLINE}</span>
        <span aria-hidden>{WORDS.map((w, i) => <Word key={i} word={w} index={i} progress={progress} />)}</span>
      </h2>
      <motion.p style={{ opacity }} className="mt-5 pin:mt-7 text-base md:text-xl leading-snug text-paper/80 max-w-2xl">{SUBLINE}</motion.p>
    </div>
  );
}

/* Téléphone et tablette : le globe se lève sous le texte, se fixe en haut de l'écran, puis on y entre. */
function TouchGlobe({ still }: { still: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const zoom = useTransform(scrollYProgress, (v) => (still ? 0 : Math.min(1, v / 0.5) ** 2));
  const [inside, setInside] = useState(false);
  useMotionValueEvent(zoom, "change", (v) => setInside(v > 0.6));
  useEffect(notifyTone, [inside]);

  return (
    <div ref={ref} className={`pin:hidden relative mt-8 ${still ? "h-[62vw] max-h-[80vh]" : "h-[230vh]"}`}>
      <div data-tone={inside ? "ink" : "paper"} className={`overflow-hidden ${still ? "relative h-full" : "sticky top-0 h-screen"}`}>
        <Globe zoom={zoom} wide={false} still={still} />
        {!still && <Inside progress={scrollYProgress} className="flex" />}
      </div>
    </div>
  );
}

export default function Hero() {
  const reduce = useCalm();
  const [k, setK] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setK((n) => (n + 1) % OUTCOMES.length), CYCLE_MS);
    return () => clearInterval(id);
  }, [reduce]);

  const word = reduce ? OUTCOMES[OUTCOMES.length - 1] : OUTCOMES[k];

  /* Ordinateur : la scène reste épinglée pendant que le défilement fait entrer dans le globe. */
  const wide = useMedia(PIN, true);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const zoom = useTransform(scrollYProgress, (v) => (wide && !reduce ? Math.min(1, v / 0.5) ** 3 : 0));
  const introOpacity = useTransform(scrollYProgress, (v) => (wide && !reduce ? Math.max(0, 1 - v / 0.16) : 1));
  const introY = useTransform(scrollYProgress, (v) => (wide && !reduce ? -60 * Math.min(1, v / 0.16) : 0));
  const introVisibility = useTransform(introOpacity, (v) => (v === 0 ? "hidden" : "visible"));
  const [inside, setInside] = useState(false); // le globe remplit l'écran : la navigation passe en blanc
  useMotionValueEvent(zoom, "change", (v) => setInside(v > 0.72));
  useEffect(notifyTone, [inside]);

  return (
    <section
      id="hero"
      ref={ref}
      data-tone={inside ? "ink" : "paper"}
      className={`relative bg-paper ${reduce ? "" : "pin:h-[250vh]"}`}
    >
      <div className="relative pin:overflow-hidden pin:sticky pin:top-0 pin:h-screen">
        <div className="hidden pin:block absolute inset-0">{wide && <Globe zoom={zoom} wide still={!!reduce} />}</div>

        <motion.div
          style={{ opacity: introOpacity, y: introY, visibility: introVisibility }}
          className="relative max-w-7xl mx-auto px-5 md:px-10 pt-24 md:pt-28 short:pt-20 pin:pb-8 pin:h-full flex flex-col items-center text-center pin:items-start pin:text-left"
        >
          <div className="flex-1 flex flex-col justify-center items-center pin:items-start pin:max-w-[36rem]">
            {/* Accroche : le dernier mot change toutes les deux secondes */}
            <h1 className="flex flex-col items-center pin:items-start">
              <span className="rounded-full bg-ink text-paper px-4 py-1.5 text-sm font-semibold">Joanna Joelison, consultante GRC</span>{" "}
              <span className="block mt-6 sm:mt-8 short:mt-5 display text-[clamp(1.9rem,8.6vw,2.6rem)] sm:text-[clamp(2.4rem,6.4vw,4.5rem)] pin:text-[3.7rem]">
                <span className="block">Votre système</span>{" "}
                <span className="block">d&apos;information,</span>{" "}
                <span className="sr-only">conforme, protégé, auditable et maîtrisé.</span>
                {/* Fenêtre un peu plus haute que la ligne pour laisser passer les accents (É), sans montrer le mot suivant */}
                <span aria-hidden className="relative block overflow-hidden h-[1.08em] -mt-[0.14em] -mb-[0.08em] text-accent">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={word}
                      className="absolute inset-x-0 top-[0.16em] text-center pin:text-left"
                      initial={{ y: "160%" }}
                      animate={{ y: "0%" }}
                      exit={{ y: "-170%" }}
                      transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
                    >
                      {word}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </span>
            </h1>

            <p className="mt-5 sm:mt-7 short:mt-5 text-base sm:text-lg leading-snug text-ink/85 max-w-xl pin:max-w-[27rem]">
              Gouvernance, gestion des risques, audit et conformité : j&apos;accompagne les organisations
              pour sécuriser leur système d&apos;information, avec un vrai socle technique en sécurité opérationnelle.
            </p>
            <div className="mt-7 sm:mt-8 short:mt-6 flex flex-wrap justify-center gap-3">
              <Pill onClick={openContact}>Me contacter</Pill>
              <Pill href="#projects" onClick={() => jumpToSection("projects")} variant="outline">Voir mes projets</Pill>
            </div>
          </div>

          <dl className="mt-10 pin:mt-6 w-full pin:max-w-[24rem] text-left grid grid-cols-2 sm:grid-cols-3 pin:grid-cols-1 gap-x-4 gap-y-3 pin:gap-y-1.5 border-t border-line pt-4">
            {FACTS.map(([label, value]) => (
              <div key={label} className="[&:last-child]:col-span-2 sm:[&:last-child]:col-span-1 pin:flex pin:gap-3 pin:items-baseline">
                <dt className="text-xs sm:text-sm text-muted pin:w-24 shrink-0">{label}</dt>
                <dd className="mt-0.5 pin:mt-0 text-sm font-semibold leading-snug">{value}</dd>
              </div>
            ))}
          </dl>
        </motion.div>

        {!wide && <TouchGlobe still={!!reduce} />}
        {!reduce && <Inside progress={scrollYProgress} className="hidden pin:flex" />}
      </div>
    </section>
  );
}
