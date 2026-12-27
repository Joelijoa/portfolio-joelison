"use client";

import { useState, useEffect } from "react";

const SECTIONS = [
  { id: "experience", label: "Parcours" },
  { id: "skills",     label: "Expertise" },
  { id: "projects",   label: "Projets" },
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
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
        scrolled || menuOpen ? "bg-paper/90 backdrop-blur-md border-b border-line" : "border-b border-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 md:px-10 h-16 flex items-center justify-between">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="font-semibold tracking-tight"
        >
          Joanna Joelison
        </button>

        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex items-center gap-7 text-sm">
            {SECTIONS.map(({ id, label }) => (
              <li key={id}>
                <button
                  onClick={() => go(id)}
                  className={`transition-colors ${active === id ? "text-ink" : "text-muted hover:text-ink"}`}
                >
                  {label}
                  <span
                    aria-hidden
                    className={`block h-0.5 mt-1 rounded-full bg-accent transition-transform origin-left ${active === id ? "scale-x-100" : "scale-x-0"}`}
                  />
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <button
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className="md:hidden text-sm px-3 py-1.5 rounded-full border border-line"
        >
          {menuOpen ? "Fermer" : "Menu"}
        </button>
      </div>

      {menuOpen && (
        <nav id="mobile-menu" aria-label="Sections" className="md:hidden border-t border-line">
          <ul className="px-5 py-3">
            {SECTIONS.map(({ id, label }) => (
              <li key={id}>
                <button
                  onClick={() => go(id)}
                  className={`w-full text-left py-2.5 ${active === id ? "text-accent" : "text-ink"}`}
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
