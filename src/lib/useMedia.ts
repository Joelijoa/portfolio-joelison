import { useEffect, useState } from "react";

/* Requêtes identiques aux écrans « pin » et « deck » de tailwind.config.ts */
export const PIN = "(min-width: 768px) and (min-height: 400px) and (hover: hover) and (pointer: fine)";
export const DECK = `(min-height: 540px), (${PIN})`;

export function useMedia(query: string, initial = false) {
  const [ok, setOk] = useState(initial);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setOk(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [query]);
  return ok;
}

/* Valeur identique au premier rendu côté serveur et navigateur, contrairement à useReducedMotion. */
export const useCalm = () => useMedia("(prefers-reduced-motion: reduce)");
