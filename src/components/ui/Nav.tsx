"use client";

import { useState, useEffect, useRef } from "react";
import { documentMeta } from "@/lib/data";

const SECTIONS = [
  { id: "synthese",   num: "1", label: "Synthèse" },
  { id: "experience", num: "2", label: "Parcours" },
  { id: "skills",     num: "3", label: "Déclaration d'applicabilité" },
  { id: "projects",   num: "4", label: "Travaux réalisés" },
  { id: "education",  num: "5", label: "Formation" },
  { id: "contact",    num: "6", label: "Contact" },
];

/* En-tête courant du rapport : référence, clause en cours de lecture,
   sommaire déroulant et export PDF (impression navigateur). */
export default function Nav() {
  const [active, setActive] = useState<string | null>(null);
  const [tocOpen, setTocOpen] = useState(false);
  const tocRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      // Clause active = la dernière dont le titre a passé le tiers haut de l'écran.
      const threshold = window.innerHeight * 0.35;
      let current: string | null = null;
      for (const { id } of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= threshold) current = id;
      }
      // En butée de page, la dernière clause (Contact) est forcément celle lue.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4)
        current = SECTIONS[SECTIONS.length - 1].id;
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!tocOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!tocRef.current?.contains(e.target as Node)) setTocOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setTocOpen(false); };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [tocOpen]);

  const go = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setTocOpen(false);
  };

  const current = SECTIONS.find((s) => s.id === active);

  return (
    <header className="no-print fixed top-0 inset-x-0 z-40 bg-paper/90 backdrop-blur-sm border-b border-rule">
      <div className="max-w-[80rem] mx-auto px-4 md:px-8 h-14 flex items-center gap-4 text-sm">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="font-condensed font-semibold text-ink tracking-wide shrink-0"
        >
          {documentMeta.reference}
        </button>

        <span className="hidden sm:block text-ink-soft truncate min-w-0">
          {current ? (
            <>
              <span className="text-audit font-medium">&sect;{current.num}</span> {current.label}
            </>
          ) : (
            "Page de garde"
          )}
        </span>

        <div className="ml-auto flex items-center gap-2 shrink-0">
          <div ref={tocRef} className="relative">
            <button
              onClick={() => setTocOpen((v) => !v)}
              aria-expanded={tocOpen}
              aria-controls="toc"
              className="px-3 py-1.5 border border-rule hover:border-ink text-ink transition-colors"
            >
              Sommaire
            </button>
            {tocOpen && (
              <nav
                id="toc"
                aria-label="Sommaire"
                className="absolute right-0 mt-2 w-[min(22rem,calc(100vw-2rem))] bg-sheet border border-rule shadow-[0_12px_32px_-12px_rgba(21,35,60,0.35)] p-4"
              >
                <ol className="space-y-1">
                  {SECTIONS.map(({ id, num, label }) => (
                    <li key={id}>
                      <button
                        onClick={() => go(id)}
                        className={`w-full flex items-baseline gap-2 py-1.5 text-left hover:text-audit transition-colors ${
                          id === active ? "text-audit" : "text-ink"
                        }`}
                      >
                        <span className="font-condensed font-semibold w-7 shrink-0">&sect;{num}</span>
                        <span>{label}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </div>

          <button
            onClick={() => window.print()}
            className="px-3 py-1.5 bg-ink text-sheet hover:bg-audit transition-colors"
          >
            <span className="hidden sm:inline">Exporter en </span>PDF
          </button>
        </div>
      </div>
    </header>
  );
}
