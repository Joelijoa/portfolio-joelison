"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  motionValue,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import Pill from "@/components/ui/Pill";

/* Constats d'audit cachés sous la surface (position en % de l'écran). */
const FINDINGS = [
  { label: "Accès non maîtrisés",          x: 62, y: 18 },
  { label: "Écart ISO 27001, A.5.15",      x: 80, y: 38 },
  { label: "Logs non centralisés",         x: 12, y: 62 },
  { label: "Règle DNSSI non appliquée",    x: 70, y: 64 },
  { label: "Vulnérabilité non corrigée",   x: 40, y: 12 },
  { label: "Absence de plan de continuité", x: 86, y: 14 },
  { label: "Mots de passe partagés",       x: 46, y: 78 },
];

const LENS = { desktop: 150, mobile: 105 };

/* Phrase d'accroche, rendue deux fois à la même place : surface et radiographie. */
function Headline({ lines }: { lines: string[] }) {
  return (
    <div className="absolute left-0 right-0 top-[24%] max-w-7xl mx-auto px-5 md:px-10">
      <p className="display text-[clamp(2.8rem,8.5vw,8rem)] leading-[0.9]">
        {lines.map((l) => <span key={l} className="block">{l}</span>)}
      </p>
    </div>
  );
}

export default function Hero() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);

  /* ── Effet rideau (le bloc suivant recouvre le hero) ─────── */
  const [height, setHeight] = useState(1000);
  const [size, setSize]     = useState({ w: 1400, h: 800 });
  const [lens, setLens]     = useState(LENS.desktop);
  useEffect(() => {
    const measure = () => {
      if (!ref.current) return;
      setHeight(ref.current.offsetHeight);
      setSize({ w: ref.current.offsetWidth, h: ref.current.offsetHeight });
      setLens(window.innerWidth < 768 ? LENS.mobile : LENS.desktop);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  const { scrollY } = useScroll();
  const scale   = useTransform(scrollY, [0, height], reduce ? [1, 1] : [1, 0.94]);
  const opacity = useTransform(scrollY, [0, height], reduce ? [1, 1] : [1, 0.35]);

  /* ── La loupe ─────────────────────────────────────────────── */
  const rawX = useMotionValue(-400);
  const rawY = useMotionValue(-400);
  const x = useSpring(rawX, { stiffness: 220, damping: 26, mass: 0.6 });
  const y = useSpring(rawY, { stiffness: 220, damping: 26, mass: 0.6 });
  const clip = useMotionTemplate`circle(${lens}px at ${x}px ${y}px)`;
  const ringX = useTransform(x, (v) => v - lens);
  const ringY = useTransform(y, (v) => v - lens);
  const [driven, setDriven] = useState(false); // le visiteur a pris la main

  // Balayage automatique tant que le visiteur ne bouge pas la souris (et en continu sur écran tactile).
  useEffect(() => {
    if (reduce || driven) return;
    const t = motionValue(0);
    const controls = animate(t, [0, 1], {
      duration: 14,
      repeat: Infinity,
      ease: "linear",
      onUpdate: (v) => {
        const a = v * Math.PI * 2;
        rawX.set(size.w * (0.5 + 0.38 * Math.sin(a * 2)));
        rawY.set(size.h * (0.48 + 0.3 * Math.sin(a * 3 + 0.6)));
      },
    });
    return () => controls.stop();
  }, [reduce, driven, size, rawX, rawY]);

  const onPointerMove = (e: React.PointerEvent) => {
    if (!ref.current) return;
    if (e.pointerType === "touch" && e.buttons === 0) return;
    const r = ref.current.getBoundingClientRect();
    setDriven(true);
    rawX.set(e.clientX - r.left);
    rawY.set(e.clientY - r.top);
  };

  /* ── Constats révélés ─────────────────────────────────────── */
  const [found, setFound] = useState<Set<number>>(new Set());
  useMotionValueEvent(x, "change", (vx) => {
    const vy = y.get();
    FINDINGS.forEach((f, i) => {
      if (found.has(i)) return;
      const dx = (f.x / 100) * size.w - vx;
      const dy = (f.y / 100) * size.h - vy;
      if (Math.hypot(dx, dy) < lens * 0.7) setFound((s) => new Set(s).add(i));
    });
  });
  const done = found.size === FINDINGS.length;

  return (
    <section
      id="hero"
      ref={ref}
      data-tone="paper"
      onPointerMove={onPointerMove}
      onPointerDown={onPointerMove}
      className="sticky top-0 z-0 h-screen min-h-[600px] bg-paper overflow-hidden select-none touch-pan-y"
    >
      <motion.div style={{ scale, opacity }} className="origin-top absolute inset-0">
        <h1 className="sr-only">
          Joanna Joelison, consultante GRC junior : votre système a l&apos;air sûr, j&apos;y trouve ce qui ne l&apos;est pas.
        </h1>

        {/* Surface : ce que tout le monde voit */}
        <div aria-hidden className="absolute inset-0 text-ink">
          <Headline lines={["Votre système", "a l'air sûr."]} />
          {/* Repères discrets là où se cachent les constats ; ils disparaissent une fois révélés */}
          {FINDINGS.map((f, i) => (
            <span
              key={f.label}
              className={`absolute -translate-x-1/2 -translate-y-1/2 text-2xl font-light leading-none transition-opacity duration-500 ${found.has(i) ? "opacity-0" : "text-ink/25"}`}
              style={{ left: `${f.x}%`, top: `${f.y}%` }}
            >
              +
            </span>
          ))}
        </div>

        {/* Radiographie : visible uniquement dans la loupe */}
        <motion.div aria-hidden style={{ clipPath: clip }} className="absolute inset-0 bg-accent text-paper">
          {/* Trame de radiographie */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.35) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
          <Headline lines={["J'y trouve", "ce qui ne l'est pas."]} />
          {FINDINGS.map((f, i) => (
            <span
              key={f.label}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 whitespace-nowrap rounded-full bg-paper text-accent px-3 py-1.5 text-sm font-semibold"
              style={{ left: `${f.x}%`, top: `${f.y}%` }}
            >
              <span className="w-2 h-2 rounded-full bg-accent" />
              {pad(i + 1)} {f.label}
            </span>
          ))}
        </motion.div>

        {/* Contour de la loupe */}
        <motion.div
          aria-hidden
          style={{ x: ringX, y: ringY, width: lens * 2, height: lens * 2 }}
          className="pointer-events-none absolute left-0 top-0 rounded-full border-2 border-ink/80 shadow-[0_0_0_8px_rgba(14,23,38,0.06),0_30px_60px_-20px_rgba(14,23,38,0.5)]"
        />

        {/* Barre du bas : toujours lisible, au-dessus de la loupe */}
        <div className="absolute inset-x-0 bottom-0 z-10">
          <div className="max-w-7xl mx-auto px-5 md:px-10 pb-8 md:pb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-ink text-paper px-4 py-1.5 text-sm font-semibold">Joanna Joelison</span>
                <span className="text-muted">Consultante GRC Junior chez DATAPROTECT</span>
              </p>
              <p aria-live="polite" className="mt-4 text-lg font-medium">
                {done ? (
                  <span className="text-accent">Audit terminé : parlons de votre système.</span>
                ) : (
                  <>
                    Passez la loupe pour auditer la page.{" "}
                    <span className="text-muted tabular">Constats révélés : {found.size}/{FINDINGS.length}</span>
                  </>
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Pill href="#contact">{done ? "Me confier un audit" : "Me contacter"}</Pill>
              <Pill href="#apport" variant="outline">Ce que je fais</Pill>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");
