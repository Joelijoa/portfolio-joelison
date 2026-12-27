"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { experiences, pillars, profile } from "@/lib/data";
import { focusItem } from "@/lib/focus";

const EXPERIENCE_IDS = new Set(experiences.map((e) => e.id));
const STEP_MS = 550;

/* Anneau de progression : besoins couverts sur le total. */
function Ring({ done, total }: { done: number; total: number }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 76 76" className="w-16 h-16 shrink-0" role="img" aria-label={`${done} besoins couverts sur ${total}`}>
      <circle cx={38} cy={38} r={r} fill="none" stroke="#E1E6ED" strokeWidth={7} />
      <circle
        cx={38}
        cy={38}
        r={r}
        fill="none"
        stroke="#9E1F45"
        strokeWidth={7}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - done / total)}
        transform="rotate(-90 38 38)"
        className="transition-[stroke-dashoffset] duration-500 ease-out"
      />
      <text x={38} y={43} textAnchor="middle" fontSize={15} fontWeight={800} fill="#0E1726" className="tabular">
        {done}/{total}
      </text>
    </svg>
  );
}

/* Pastille d'état d'une ligne : à traiter, puis maîtrisé. */
function StatusDot({ done }: { done: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid place-items-center w-7 h-7 rounded-full shrink-0 transition-colors duration-300 ${
        done ? "bg-accent text-paper" : "bg-paper border-2 border-dashed border-moderate"
      }`}
    >
      {done && (
        <motion.svg viewBox="0 0 16 16" className="w-3.5 h-3.5" initial={{ scale: 0.4 }} animate={{ scale: 1 }}>
          <path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      )}
    </span>
  );
}

export default function Hero() {
  const reduce = useReducedMotion();
  const [done, setDone] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const inView   = useInView(boardRef, { once: true, amount: 0.5 });

  // Une seule séquence, lancée quand le tableau est visible (sous le pli sur mobile) :
  // chaque besoin passe de "à traiter" à "maîtrisé".
  useEffect(() => {
    if (reduce) { setDone(pillars.length); return; }
    if (!inView) return;
    const timers = pillars.map((_, k) => setTimeout(() => setDone(k + 1), 500 + k * STEP_MS));
    return () => timers.forEach(clearTimeout);
  }, [reduce, inView]);

  return (
    <div id="hero" className="relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 md:px-10 pt-28 pb-24 lg:pt-36 lg:pb-32">

        {/* Identité : le nom porte la page */}
        <p className="text-muted text-lg">{profile.headline} chez DATAPROTECT, Rabat</p>
        <h1 className="mt-4 wide font-extrabold tracking-[-0.04em] leading-[0.86] text-[clamp(2.6rem,7.1vw,7rem)]">
          Joelison Joanna
          <br />
          Voninjohary
        </h1>

        <div className="mt-14 md:mt-20 pt-10 border-t-2 border-ink grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-x-16 gap-y-14 items-start">
          <div>
            <p className="text-2xl md:text-[1.75rem] leading-[1.3] text-ink max-w-[30rem]">
              J&apos;aide les organisations à connaître leurs risques, à se mettre en conformité
              et à protéger leur système d&apos;information.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#experience" className="rounded-full bg-ink text-paper px-6 py-3 font-semibold hover:bg-accent transition-colors">
                Voir mon parcours
              </a>
              <a href="#contact" className="rounded-full border border-ink/20 px-6 py-3 font-semibold hover:border-ink transition-colors">
                Me contacter
              </a>
            </div>
          </div>

          {/* Tableau de bord : ce que j'apporte */}
          <div ref={boardRef} className="relative">
            <div aria-hidden className="absolute -inset-4 md:-inset-6 rounded-[2.5rem] bg-surface rotate-[-2deg]" />
            <div className="relative rounded-3xl border border-line bg-paper p-5 md:p-7 shadow-[0_30px_60px_-35px_rgba(14,23,38,0.45)]">
              <div className="flex items-center justify-between gap-6 pb-5 border-b border-line">
                <div>
                  <p className="font-semibold text-lg">Ce que j&apos;apporte</p>
                  <p aria-live="polite" className="text-sm text-muted mt-0.5">
                    {done < pillars.length ? "Évaluation en cours…" : "Cliquez sur un point pour voir la preuve."}
                  </p>
                </div>
                <Ring done={done} total={pillars.length} />
              </div>

              <ul>
                {pillars.map((p, k) => {
                  const isDone = k < done;
                  const isOpen = open === p.id;
                  return (
                    <li key={p.id} className="border-b border-line last:border-0">
                      <button
                        onClick={() => setOpen(isOpen ? null : p.id)}
                        aria-expanded={isOpen}
                        className="w-full flex items-center gap-4 py-4 text-left group"
                      >
                        <StatusDot done={isDone} />
                        <span className={`flex-1 font-medium leading-snug transition-colors ${isDone ? "text-ink" : "text-muted"}`}>
                          {p.need}
                        </span>
                        <span className={`text-xs font-semibold whitespace-nowrap ${isDone ? "text-accent" : "text-moderate"}`}>
                          {isDone ? "Maîtrisé" : "À traiter"}
                        </span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22 }}
                            className="overflow-hidden"
                          >
                            <div className="pl-11 pb-4">
                              <p className="text-ink/80 leading-relaxed">{p.proof}</p>
                              <button
                                onClick={() => focusItem(p.target)}
                                className="mt-2 text-sm font-semibold underline underline-offset-4 decoration-line hover:decoration-ink"
                              >
                                {EXPERIENCE_IDS.has(p.target) ? "Voir la mission" : "Voir le projet"}
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
