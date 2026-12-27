"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

/* Apparition en cascade des blocs du panneau, juste après son arrivée. */
export const drawerItem = {
  hidden: { opacity: 0, y: 16 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.2, 0.8, 0.2, 1] } },
};

/* Panneau latéral flottant commun (dossiers de projets, contact).
   À placer dans un <AnimatePresence> chez l'appelant. */
export default function Drawer({
  label,
  onClose,
  header,
  children,
  footer,
  resetKey,
}: {
  label: string;
  /** Change quand le contenu change (projet suivant) : remonte en haut et rejoue la cascade. */
  resetKey?: string;
  onClose: () => void;
  header?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  const scrollRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: scrollRef });
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });

  // onClose peut changer à chaque rendu : on garde la dernière version sans relancer l'effet.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [resetKey]);

  useEffect(() => {
    // Le focus revient au bouton d'origine à la fermeture.
    const previous = document.activeElement as HTMLElement | null;
    window.dispatchEvent(new Event("lenis:stop"));
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeRef.current(); };
    window.addEventListener("keydown", onKey);
    return () => {
      window.dispatchEvent(new Event("lenis:start"));
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, []);

  return (
    <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-ink/45 backdrop-blur-[3px]" onClick={onClose} />
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-label={label}
        initial={reduce ? { opacity: 0 } : { x: "105%" }}
        animate={reduce ? { opacity: 1 } : { x: 0 }}
        exit={reduce ? { opacity: 0 } : { x: "105%" }}
        transition={{ type: "spring", stiffness: 260, damping: 32 }}
        className="absolute right-0 top-0 h-full w-full sm:right-3 sm:top-3 sm:h-[calc(100%-1.5rem)] sm:max-w-[38rem] sm:rounded-[2rem] overflow-hidden bg-paper text-ink shadow-[-40px_0_80px_-30px_rgba(14,23,38,0.5)] flex flex-col"
      >
        {/* Barre de lecture */}
        <motion.span aria-hidden style={{ scaleX: progress }} className="absolute left-0 top-0 z-20 h-1 w-full origin-left bg-accent" />

        {/* Fermeture */}
        <div className="absolute right-4 top-4 z-20 flex items-center gap-2">
          <span className="hidden sm:inline rounded-full bg-paper/90 backdrop-blur px-2.5 py-1 text-xs font-semibold text-muted shadow-sm">Échap</span>
          <button
            onClick={onClose}
            aria-label="Fermer"
            autoFocus
            className="group grid place-items-center w-11 h-11 rounded-full bg-paper text-ink shadow-[0_8px_20px_-8px_rgba(14,23,38,0.45)] hover:bg-ink hover:text-paper transition-colors"
          >
            <svg aria-hidden viewBox="0 0 12 12" className="w-3.5 h-3.5 transition-transform duration-300 group-hover:rotate-90">
              <path d="M2.5 2.5 L9.5 9.5 M9.5 2.5 L2.5 9.5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain" data-lenis-prevent>
          <motion.div key={resetKey} initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.15 } } }}>
            {header}
            <div className="px-6 md:px-9 pb-10">{children}</div>
          </motion.div>
        </div>

        {footer && <div className="shrink-0 border-t border-line bg-paper">{footer}</div>}
      </motion.aside>
    </motion.div>
  );
}
