import { useEffect } from "react";
import type { MotionValue } from "framer-motion";

/* Aller directement à un endroit de la page, sans traverser les sections animées qui le séparent.
   Un voile de la couleur d'arrivée se pose, la page se déplace dessous, puis il se retire. */
const JUMP_EVENT = "portfolio:jump";
const VEIL = { paper: "#FFFFFF", surface: "#FFFFFF", accent: "#9E1F45", ink: "#0E1726" } as const;
type VeilTone = keyof typeof VEIL;

const frame = () => new Promise<void>((done) => { requestAnimationFrame(() => done()); });
let current = 0;

/** `target` est relu au moment du déplacement. Rend `false` si un autre saut a pris la suite. */
export async function jumpTo(target: () => number, tone: VeilTone = "paper"): Promise<boolean> {
  const id = ++current;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (Math.abs(target() - window.scrollY) < 4) return true;

  const veil = document.createElement("div");
  veil.setAttribute("aria-hidden", "true");
  // Sous la barre de navigation, qui reste visible
  veil.style.cssText = `position:fixed;inset:0;z-index:35;pointer-events:none;opacity:0;background:${VEIL[tone]}`;
  if (!calm) {
    document.body.appendChild(veil);
    await veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, easing: "ease-out", fill: "forwards" }).finished;
  }
  if (id === current) {
    const top = Math.max(0, Math.round(target()));
    // Lenis d'abord, pour couper l'élan de la molette ; il est absent sur écran tactile.
    window.dispatchEvent(new CustomEvent<number>("lenis:jump", { detail: top }));
    window.scrollTo({ top, behavior: "instant" as ScrollBehavior });
    // Les valeurs liées au défilement se mettent à jour, puis les ressorts s'y calent sans animation.
    await frame(); await frame();
    window.dispatchEvent(new Event(JUMP_EVENT));
    await frame();
  }
  if (!calm) veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: "ease-in-out", fill: "forwards" }).finished.then(() => veil.remove());
  return id === current;
}

export function jumpToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return Promise.resolve(false);
  return jumpTo(() => el.getBoundingClientRect().top + window.scrollY, el.dataset.tone as VeilTone);
}

export const jumpToTop = () => jumpTo(() => 0);

/** Après un saut, le ressort prend sa valeur d'arrivée au lieu de rejouer tout le trajet. */
export function useSettleOnJump(spring: MotionValue<number>, source: MotionValue<number>) {
  useEffect(() => {
    const settle = () => spring.jump(source.get());
    window.addEventListener(JUMP_EVENT, settle);
    return () => window.removeEventListener(JUMP_EVENT, settle);
  }, [spring, source]);
}
