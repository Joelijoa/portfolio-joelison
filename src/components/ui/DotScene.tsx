"use client";

import { useEffect, useRef } from "react";
import { createPen } from "@/lib/dots";
import type { Pen } from "@/lib/dots";
import { useCalm } from "@/lib/useMedia";

/* Dessin en points, en pixels d'écran. `dt` vaut Infinity quand les animations sont réduites :
   les valeurs suivies par `approach` prennent alors directement leur état final. */
export type Scene = (p: Pen, s: { w: number; h: number; time: number; dt: number }) => void;

/** Rapproche une valeur de sa cible, à la même vitesse quel que soit l'écran. */
export const approach = (from: number, to: number, dt: number, speed: number) => from + (to - from) * (1 - Math.exp(-dt * speed));

export default function DotScene({ draw, color, className = "" }: { draw: Scene; color: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const latest = useRef(draw);
  const still = useRef(() => {});
  const calm = useCalm();
  latest.current = draw;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let raf = 0, last = 0, time = 0, w = 0, h = 0, dpr = 1, visible = true;
    const pen = createPen(ctx, () => 12, color);
    const paint = (dt: number) => {
      if (!w || !h) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      latest.current(pen, { w, h, time, dt });
      pen.flush();
    };
    const ro = new ResizeObserver(() => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      paint(calm ? Infinity : 0);
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(canvas);
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      if (!visible) return;
      time += dt;
      paint(dt);
    };
    if (!calm) raf = requestAnimationFrame(loop);
    still.current = () => { if (calm) paint(Infinity); };
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); still.current = () => {}; };
  }, [calm, color]);

  // Sans animation, on redessine quand l'état change
  useEffect(() => { still.current(); }, [draw]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none block ${className}`} />;
}
