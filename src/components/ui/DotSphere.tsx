"use client";

import { useEffect, useRef } from "react";

/* Globe de points en rotation lente. Quelques points s'allument en bordeaux (risque détecté)
   puis passent au bleu nuit (risque traité) ; de nouveaux risques apparaissent ailleurs. */

const POINTS = 700;
const ACTIVE_RISKS = 9;
const DETECT_MS = 2600; // durée d'un risque en bordeaux avant d'être traité
const TREATED_MS = 5200; // durée pendant laquelle un risque traité reste visible

type Risk = { index: number; born: number };

/* Répartition régulière des points sur la sphère (spirale de Fibonacci). */
function fibonacciSphere(n: number) {
  const pts: [number, number, number][] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    pts.push([Math.cos(theta) * r, y, Math.sin(theta) * r]);
  }
  return pts;
}

export default function DotSphere({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !wrap || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pts = fibonacciSphere(POINTS);
    const risks: Risk[] = [];
    let size = 0;
    let dpr = 1;
    let unit = 1; // taille des points, à l'échelle de la page
    let rotY = 0;
    let tiltX = -0.35, tiltTarget = -0.35;
    let spinBoost = 0, spinTarget = 0;
    let kick = 0; // élan donné par le défilement (utile au doigt, sans souris)
    let lastScroll = window.scrollY;
    let raf = 0;
    let visible = true;

    const resize = () => {
      size = wrap.clientWidth;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      unit = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    // Seuls les points de la face avant peuvent devenir des risques, pour qu'on les voie naître.
    const spawn = (now: number) => {
      for (let tries = 0; tries < 40; tries++) {
        const index = Math.floor(Math.random() * POINTS);
        if (risks.some((r) => r.index === index)) continue;
        const [x, , z] = pts[index];
        const zr = x * Math.sin(rotY) + z * Math.cos(rotY);
        if (zr < 0.2) continue;
        risks.push({ index, born: now });
        return;
      }
    };

    const onMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      tiltTarget = -0.35 + Math.max(-0.5, Math.min(0.5, ny)) * 0.5;
      spinTarget = Math.max(-0.5, Math.min(0.5, nx)) * 0.012;
    };
    const onLeave = () => { tiltTarget = -0.35; spinTarget = 0; };
    const onScroll = () => {
      const d = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      kick = Math.max(-0.06, Math.min(0.06, kick + d * 0.0006));
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    // Écoute sur la fenêtre : la sphère peut être placée derrière du contenu.
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(wrap);

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible && !reduce) return;

      tiltX += (tiltTarget - tiltX) * 0.05;
      spinBoost += (spinTarget - spinBoost) * 0.05;
      kick *= 0.94;
      if (!reduce) rotY += 0.0022 + spinBoost + kick;

      // Cycle de vie des risques
      for (let i = risks.length - 1; i >= 0; i--) {
        if (now - risks[i].born > DETECT_MS + TREATED_MS) risks.splice(i, 1);
      }
      while (risks.length < ACTIVE_RISKS) spawn(now - Math.random() * DETECT_MS);

      const R = size * 0.45;
      const c = size / 2;
      const cy = Math.cos(rotY), sy = Math.sin(rotY);
      const cx = Math.cos(tiltX), sx = Math.sin(tiltX);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      // Points ordinaires
      for (let i = 0; i < POINTS; i++) {
        const [x, y, z] = pts[i];
        const x1 = x * cy + z * sy;
        const z1 = -x * sy + z * cy;
        const y2 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx;
        const depth = (z2 + 1) / 2; // 0 au fond, 1 devant
        const persp = 1 / (1.9 - z2 * 0.6);
        ctx.fillStyle = `rgba(14, 23, 38, ${0.1 + depth * 0.55})`;
        ctx.beginPath();
        ctx.arc(c + x1 * R * persp * 1.3, c + y2 * R * persp * 1.3, (0.7 + depth * 1.5) * unit, 0, Math.PI * 2);
        ctx.fill();
      }

      // Risques : bordeaux pulsant, puis bleu nuit une fois traités
      for (const r of risks) {
        const [x, y, z] = pts[r.index];
        const x1 = x * cy + z * sy;
        const z1 = -x * sy + z * cy;
        const y2 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx;
        if (z2 < -0.1) continue;
        const persp = 1 / (1.9 - z2 * 0.6);
        const px = c + x1 * R * persp * 1.3;
        const py = c + y2 * R * persp * 1.3;
        const age = now - r.born;
        const detected = age < DETECT_MS;
        const fade = detected ? Math.min(1, age / 400) : Math.max(0, 1 - (age - DETECT_MS) / TREATED_MS);

        if (detected) {
          const pulse = (age % 1300) / 1300;
          ctx.strokeStyle = `rgba(158, 31, 69, ${(1 - pulse) * 0.6 * fade})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(px, py, (5 + pulse * 18) * unit, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = detected ? `rgba(158, 31, 69, ${fade})` : `rgba(14, 23, 38, ${0.85 * fade})`;
        ctx.beginPath();
        ctx.arc(px, py, (detected ? 5 : 4) * unit, 0, Math.PI * 2);
        ctx.fill();
        if (!detected) {
          // Coche discrète sur le risque traité
          ctx.strokeStyle = `rgba(255, 255, 255, ${fade})`;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(px - 2 * unit, py);
          ctx.lineTo(px - 0.5 * unit, py + 1.6 * unit);
          ctx.lineTo(px + 2.2 * unit, py - 1.6 * unit);
          ctx.stroke();
        }
      }

      if (reduce) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={wrapRef} className={`relative aspect-square w-full ${className}`}>
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0" />
    </div>
  );
}
