"use client";

import { useState, useEffect } from "react";
import Pill from "@/components/ui/Pill";
import Logo from "@/components/ui/Logo";
import { TONE_EVENT, openContact } from "@/lib/focus";
import type { LogoTone } from "@/components/ui/Logo";

const SECTIONS = [
  { id: "projects",   label: "Projets" },
  { id: "skills",     label: "Expertise" },
  { id: "experience", label: "Parcours" },
  { id: "education",  label: "Formation" },
];

const TONES: LogoTone[] = ["paper", "surface", "accent", "ink"];

/* Fond de la section située sous un point de l'écran (hors barre de navigation). */
function toneAt(x: number, y: number): LogoTone {
  for (const el of document.elementsFromPoint(x, y)) {
    if (el.closest("header")) continue;
    const tone = el.closest<HTMLElement>("[data-tone]")?.dataset.tone as LogoTone | undefined;
    if (tone && TONES.includes(tone)) return tone;
  }
  return "paper";
}

export default function Nav() {
  const [active, setActive]     = useState<string | null>(null);
  const [tone, setTone]         = useState<LogoTone>("paper");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      // Le logo et le bouton s'adaptent au fond de la section qu'ils survolent.
      setTone(toneAt(48, 36));

      // Section active = la dernière dont le haut a passé le tiers supérieur de l'écran.
      const threshold = window.innerHeight * 0.35;
      let current: string | null = null;
      for (const { id } of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= threshold) current = id;
      }
      // En butée de page, la dernière section (Formation) est forcément celle lue.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4)
        current = SECTIONS[SECTIONS.length - 1].id;
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener(TONE_EVENT, onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener(TONE_EVENT, onScroll);
    };
  }, []);

  const go = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  const dark = tone === "accent" || tone === "ink";

  return (
    <header className="fixed top-0 inset-x-0 z-40 px-4 md:px-8 pt-4">
      <div className="max-w-7xl mx-auto h-12 flex items-center justify-between">
        {/* Logo seul, sans fond : ses couleurs suivent la section en dessous */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Haut de page"
          className="shrink-0"
        >
          <Logo tone={tone} className="w-10 h-10" />
        </button>

        {/* Liens dans une pilule discrète, lisible sur tous les fonds */}
        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex items-center gap-1 rounded-full bg-paper/85 backdrop-blur-md p-1 text-sm font-medium shadow-[0_10px_30px_-18px_rgba(14,23,38,0.45)]">
            {SECTIONS.map(({ id, label }) => (
              <li key={id}>
                <button
                  onClick={() => go(id)}
                  className={`rounded-full px-4 py-2 transition-colors ${active === id ? "bg-ink text-paper" : "text-ink hover:bg-surface"}`}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <Pill onClick={openContact} variant={dark ? "light" : "dark"}>Me contacter</Pill>
          </div>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="md:hidden text-sm font-semibold px-4 py-2 rounded-full bg-paper/90 backdrop-blur-md text-ink shadow-[0_10px_30px_-18px_rgba(14,23,38,0.45)]"
          >
            {menuOpen ? "Fermer" : "Menu"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-menu" aria-label="Sections" className="md:hidden mt-3 rounded-3xl bg-paper shadow-[0_20px_40px_-20px_rgba(14,23,38,0.45)] p-3">
          <ul>
            {SECTIONS.map(({ id, label }) => (
              <li key={id}>
                <button
                  onClick={() => go(id)}
                  className={`w-full text-left display text-3xl px-3 py-2 ${active === id ? "text-accent" : "text-ink"}`}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
