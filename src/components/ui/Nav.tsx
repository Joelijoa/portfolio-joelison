"use client";

import { useState, useEffect } from "react";
import Pill from "@/components/ui/Pill";
import Logo from "@/components/ui/Logo";

const SECTIONS = [
  { id: "projects",   label: "Projets" },
  { id: "skills",     label: "Expertise" },
  { id: "experience", label: "Parcours" },
  { id: "education",  label: "Formation" },
  { id: "contact",    label: "Contact" },
];

export default function Nav() {
  const [active, setActive]     = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      // Section active = la dernière dont le haut a passé le tiers supérieur de l'écran.
      const threshold = window.innerHeight * 0.35;
      let current: string | null = null;
      for (const { id } of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= threshold) current = id;
      }
      // En butée de page, la dernière section (Contact) est forcément celle lue.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4)
        current = SECTIONS[SECTIONS.length - 1].id;
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 px-3 md:px-6 pt-3">
      <div
        className={`max-w-7xl mx-auto h-14 px-3 md:px-4 rounded-full flex items-center justify-between transition-all duration-300 ${
          scrolled || menuOpen ? "bg-paper/90 backdrop-blur-md shadow-[0_10px_30px_-18px_rgba(14,23,38,0.45)]" : ""
        }`}
      >
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center gap-2.5 pl-1"
          aria-label="Haut de page"
        >
          <Logo className="w-9 h-9" />
          <span className="hidden sm:inline display text-xl">Joanna Joelison</span>
        </button>

        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex items-center gap-1 text-sm font-medium">
            {SECTIONS.slice(0, -1).map(({ id, label }) => (
              <li key={id}>
                <button
                  onClick={() => go(id)}
                  className={`rounded-full px-3.5 py-2 transition-colors ${active === id ? "bg-ink text-paper" : "hover:bg-surface"}`}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <Pill onClick={() => go("contact")}>Me contacter</Pill>
          </div>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="md:hidden text-sm font-semibold px-4 py-2 rounded-full border border-ink/20 bg-paper"
          >
            {menuOpen ? "Fermer" : "Menu"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-menu" aria-label="Sections" className="md:hidden mt-2 rounded-3xl bg-paper shadow-[0_20px_40px_-20px_rgba(14,23,38,0.45)] p-3">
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
