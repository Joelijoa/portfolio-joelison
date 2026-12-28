"use client";

import { useCallback, useRef } from "react";
import DotScene, { approach } from "@/components/ui/DotScene";
import type { Scene } from "@/components/ui/DotScene";
import { cubicInOut, cubicOut, step } from "@/lib/ease";
import { GOLDEN } from "@/lib/dots";

const noise = (n: number) => { const v = Math.sin(n * 91.7 + 47.3) * 43758.5453; return v - Math.floor(v); };

/* Trame de points derrière l'en-tête : des ondes la traversent, comme un signal émis. */
const signal: Scene = ({ dot }, { w, h, time }) => {
  const gap = 17, cx = w * 0.8, cy = h * 0.6;
  for (let y = gap / 2; y < h; y += gap) for (let x = gap / 2; x < w; x += gap) {
    const wave = Math.max(0, Math.sin(Math.hypot(x - cx, y - cy) / 30 - time * 1.4)) ** 3;
    // Estompée derrière le texte : à gauche en version large, en bas en version étroite
    const clear = w > 520 ? step(x / w, 0.4, 0.3) : h > 300 ? 1 - step(y / h, 0.35, 0.15) : 0;
    dot(x, y, 0.9 + 0.9 * wave, undefined, (0.17 + 0.17 * wave) * (0.4 + 0.6 * clear));
  }
};
export const Signal = () => <DotScene draw={signal} color="#FFFFFF" className="absolute inset-0 w-full h-full" />;

/* Enveloppe : les points se rassemblent à l'ouverture. Chaque étape remplie allume une ligne de la lettre ;
   quand tout est rempli, la lettre rentre, le rabat se ferme et le sceau se pose. Repère de 210 × 200. */
export function Envelope({ steps, className }: { steps: boolean[]; className: string }) {
  const state = useRef({ gather: 0, close: 0, lit: [0, 0, 0] });
  const [a, b, c] = steps;

  const draw = useCallback<Scene>(({ dot, flush, ctx }, { w, h, time, dt }) => {
    const s = state.current, full = a && b && c;
    s.gather = Math.min(1, s.gather + dt / 1.5);
    s.lit = s.lit.map((v, i) => approach(v, [a, b, c][i] ? 1 : 0, dt, 5));
    // La dernière ligne finit de s'allumer avant que la lettre rentre
    const target = full && s.lit.every((v) => v > 0.9) ? 1 : 0;
    s.close = dt === Infinity ? target : Math.max(0, Math.min(1, s.close + (target ? dt : -dt) / 1.3));

    const inside = cubicInOut(step(s.close, 0, 0.5)), shut = cubicInOut(step(s.close, 0.4, 0.45)), seal = cubicOut(step(s.close, 0.8, 0.2));
    const k = Math.min(w / 210, h / 200);
    ctx.save();
    ctx.translate(w / 2, h / 2 + (24 + 3 * Math.sin(time * 1.3)) * k);
    ctx.scale(k, k);

    let n = 0;
    const put = (x: number, y: number, r: number, alpha = 1) => {
      const i = n++, g = cubicOut(step(s.gather, 0.15 + noise(i) * 0.3, 0.55));
      dot(x + (noise(i + 500) - 0.5) * 150 * (1 - g), y + (noise(i + 900) - 0.5) * 130 * (1 - g), r, undefined, alpha * g);
    };
    const line = (x0: number, y0: number, x1: number, y1: number, count: number, r: number, alpha = 1, keep = (_x: number, _y: number) => true) => {
      for (let i = 0; i < count; i++) {
        const x = x0 + ((x1 - x0) * i) / count, y = y0 + ((y1 - y0) * i) / count;
        // Place nette autour du sceau
        if (keep(x, y) && !(seal && Math.hypot(x, y - 24) < 27 * seal)) put(x, y, r, alpha); else n++;
      }
    };
    const fold = (x: number) => -45 + 68 * (1 - Math.abs(x) / 90); // bord avant de l'enveloppe

    // Corps
    line(-90, -45, -90, 65, 13, 2.5); line(-90, 65, 90, 65, 21, 2.5); line(90, 65, 90, -45, 13, 2.5);
    const front = 0.85 - 0.55 * shut;
    line(-90, -45, 0, 23, 13, 2.2, front); line(90, -45, 0, 23, 13, 2.2, front);

    // Lettre, visible seulement au-dessus du bord avant
    const top = -112 + 112 * inside, seen = (x: number, y: number) => y < fold(x) - 3;
    line(-62, top + 90, -62, top, 10, 1.8, 0.8, seen); line(-62, top, 62, top, 14, 1.8, 0.8, seen); line(62, top, 62, top + 90, 10, 1.8, 0.8, seen);
    s.lit.forEach((v, row) => {
      for (let i = 0; i < 10; i++) {
        const x = -45 + i * 10, y = top + 24 + row * 21, on = step(v * 1.4, i * 0.04, 0.5);
        if (seen(x, y)) put(x, y, 1.6 + 1.9 * on, 0.35 + 0.65 * on); else n++;
      }
    });

    // Rabat : derrière la lettre quand il est ouvert, par-dessus quand il se ferme
    const apex = -112 + 140 * shut, over = (x: number, y: number) => shut > 0.45 || Math.abs(x) > 66 || y < top - 4;
    line(-90, -45, 0, apex, 14, 2.5, 1, over); line(90, -45, 0, apex, 14, 2.5, 1, over);
    line(-90, -45, 90, -45, 21, 2.2, shut);
    for (let i = 0; i < 30; i++) {
      const r = 3.6 * Math.sqrt(i + 0.4) * seal, t = i * GOLDEN + time * 0.3;
      if (seal) dot(r * Math.cos(t), 24 + r * Math.sin(t), 2.3 * seal);
    }
    // Les points sont tracés ici, dans le repère de l'enveloppe
    flush();
    ctx.restore();
  }, [a, b, c]);

  return <DotScene draw={draw} color="#FFFFFF" className={className} />;
}

/* Avion en papier : il suit une courbe de points et recommence. */
const PLANE = (() => {
  const pts: [number, number][] = [];
  for (let x = -24; x <= 28; x += 5) for (let y = -20; y <= 20; y += 5) {
    const wing = ((28 - x) / 52) * 20, notch = x < -8 ? ((-8 - x) / 16) * 9 : 0;
    if (Math.abs(y) <= wing && Math.abs(y) >= notch) pts.push([x, y]);
  }
  return pts;
})();
const flight: Scene = ({ dot }, { w, h, time, dt }) => {
  const at = (q: number) => [q * w, h * (0.68 - 0.3 * q - 0.2 * Math.sin(q * Math.PI * 2))];
  const p = dt === Infinity ? 0.72 : -0.1 + 1.25 * cubicInOut((time % 3.6) / 3.6);
  for (let i = 0; i < 60; i++) {
    const q = i / 60, [x, y] = at(q), passed = q < p - 0.05;
    dot(x, y, passed ? 2 : 1.3, undefined, passed ? 0.3 + 0.6 * (q / Math.max(p, 0.1)) : 0.18);
  }
  const [x, y] = at(p), [x2, y2] = at(p + 0.01), a = Math.atan2(y2 - y, x2 - x), c = Math.cos(a), s = Math.sin(a);
  PLANE.forEach(([u, v]) => dot(x + u * c - v * s, y + u * s + v * c, 2.1));
};
export const Plane = ({ className }: { className: string }) => <DotScene draw={flight} color="#9E1F45" className={className} />;
