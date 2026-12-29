"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

/* Apparition en cascade des blocs du panneau, juste après son arrivée. */
export const drawerItem = {
  hidden: { opacity: 0, y: 16 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.2, 0.8, 0.2, 1] } },
};

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled])';

/* Pied de panneau : élément précédent et suivant. */
export function DrawerPager({ label, kind, previous, next, onMove }: {
  label: string;
  /** Intitulé au-dessus du suivant : « Dossier suivant », « Mission suivante ». */
  kind: string;
  previous: string;
  next: string;
  onMove: (dir: -1 | 1) => void;
}) {
  const arrow = "grid place-items-center w-11 h-11 rounded-full border border-line hover:bg-ink hover:text-paper hover:border-ink transition-colors";
  return (
    <nav aria-label={label} className="flex items-center gap-2 px-6 md:px-9 py-3">
      <button onClick={() => onMove(-1)} aria-label={`Précédent : ${previous}`} className={arrow}>
        <span aria-hidden>←</span>
      </button>
      <button onClick={() => onMove(1)} className="group flex-1 min-w-0 px-3 text-right">
        <span className="block text-xs text-muted">{kind}</span>
        <span className="block truncate text-sm font-semibold group-hover:text-accent transition-colors">{next}</span>
      </button>
      <button onClick={() => onMove(1)} tabIndex={-1} aria-hidden className={arrow}>→</button>
    </nav>
  );
}

/* Panneau latéral flottant commun (dossiers de projets, contact).
   Barre du haut fixe, contenu qui défile, pied de panneau fixe.
   À placer dans un <AnimatePresence> chez l'appelant. */
export default function Drawer({
  label,
  bar,
  onClose,
  header,
  children,
  footer,
  resetKey,
  onArrow,
}: {
  label: string;
  /** Intitulé affiché dans la barre du haut. */
  bar: React.ReactNode;
  /** Change quand le contenu change (projet suivant) : remonte en haut et rejoue la cascade. */
  resetKey?: string;
  onClose: () => void;
  /** Flèches gauche (-1) et droite (1) du clavier. */
  onArrow?: (dir: -1 | 1) => void;
  header?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: scrollRef });
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });

  // Écran tactile : le panneau se ferme aussi en le faisant glisser vers la droite.
  const [touch, setTouch] = useState(false);
  useEffect(() => setTouch(window.matchMedia("(pointer: coarse)").matches), []);

  // Ces fonctions changent à chaque rendu : on garde la dernière version sans relancer l'effet.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const arrowRef = useRef(onArrow);
  arrowRef.current = onArrow;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [resetKey]);

  // Bouton d'origine, lu avant que « Fermer » ne prenne le focus : il le récupère à la fermeture, sans faire défiler la page.
  const [previous] = useState(() => (typeof document === "undefined" ? null : (document.activeElement as HTMLElement | null)));

  useEffect(() => {
    window.dispatchEvent(new Event("lenis:stop"));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return closeRef.current();
      const typing = (e.target as HTMLElement).closest?.("input, textarea");
      if (!typing && e.key === "ArrowLeft") arrowRef.current?.(-1);
      if (!typing && e.key === "ArrowRight") arrowRef.current?.(1);
      // La touche Tab reste dans le panneau tant qu'il est ouvert.
      if (e.key === "Tab" && panelRef.current) {
        const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
        const first = items[0], last = items[items.length - 1];
        const inside = panelRef.current.contains(document.activeElement);
        if (e.shiftKey && (!inside || document.activeElement === first)) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && (!inside || document.activeElement === last)) { e.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.dispatchEvent(new Event("lenis:start"));
      window.removeEventListener("keydown", onKey);
      previous?.focus?.({ preventScroll: true });
    };
  }, [previous]);

  return (
    <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-ink/50 backdrop-blur-[3px]" onClick={onClose} />
      <motion.aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        initial={reduce ? { opacity: 0 } : { x: "105%" }}
        animate={reduce ? { opacity: 1 } : { x: 0 }}
        exit={reduce ? { opacity: 0 } : { x: "105%" }}
        transition={{ type: "spring", stiffness: 260, damping: 32 }}
        drag={touch && !reduce ? "x" : false}
        dragDirectionLock
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0, right: 0.7 }}
        onDragEnd={(_, info) => { if (info.offset.x > 110 || info.velocity.x > 600) onClose(); }}
        className="absolute right-0 top-0 h-full w-full sm:right-3 sm:top-3 sm:h-[calc(100%-1.5rem)] sm:max-w-[40rem] sm:rounded-[2rem] overflow-hidden bg-paper text-ink shadow-[-40px_0_80px_-30px_rgba(14,23,38,0.5)] flex flex-col"
      >
        {/* Barre du haut : toujours visible, le contenu défile dessous sans la croiser */}
        <div className="relative z-20 shrink-0 flex items-center justify-between gap-4 bg-paper pl-6 md:pl-9 pr-3 md:pr-4 h-16">
          <div className="min-w-0 truncate text-sm font-semibold">{bar}</div>
          <button
            onClick={onClose}
            autoFocus
            className="group shrink-0 inline-flex items-center gap-2.5 rounded-full bg-surface pl-4 pr-3.5 h-10 text-sm font-semibold hover:bg-ink hover:text-paper transition-colors"
          >
            Fermer
            <svg aria-hidden viewBox="0 0 12 12" className="w-3 h-3 transition-transform duration-300 group-hover:rotate-90">
              <path d="M2.5 2.5 L9.5 9.5 M9.5 2.5 L2.5 9.5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
            </svg>
          </button>
          {/* Barre de lecture */}
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-line">
            <motion.span style={{ scaleX: progress }} className="absolute inset-0 origin-left bg-accent" />
          </span>
        </div>

        <div ref={scrollRef} className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y" data-lenis-prevent>
          <motion.div key={resetKey} initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.12 } } }}>
            {header}
            <div className="px-6 md:px-9 pb-10">{children}</div>
          </motion.div>
        </div>

        {footer && <div className="relative z-10 shrink-0 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)]">{footer}</div>}
      </motion.aside>
    </motion.div>
  );
}
