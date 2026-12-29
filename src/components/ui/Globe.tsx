"use client";

import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import type { MotionValue } from "framer-motion";
import { LAND, LAND_POINTS } from "@/lib/land";

/* Globe terrestre en points. Des risques y sont détectés (rose) puis traités (coche blanche), en boucle.
   `zoom` (0 à 1) fait entrer dans le globe jusqu'à ce qu'il remplisse l'écran. */

type Vec = [number, number, number];
const RAD = Math.PI / 180;
const INK = "#0E1726", ACCENT = "#9E1F45", VIVID = "#F0527D";

const at = (lat: number, lon: number): Vec => [
  Math.cos(lat * RAD) * Math.sin(lon * RAD),
  Math.sin(lat * RAD),
  Math.cos(lat * RAD) * Math.cos(lon * RAD),
];
const CASABLANCA = at(33.57, -7.59);
// Positions purement illustratives ; la cinquième porte l'étiquette.
const RISKS: [number, number][] = [
  [48, 3], [52, -1], [40, -3], [30, 31], [14, -15], [6, 3], [-1, 36],
  [-19, 47], [41, 29], [60, 15], [24, 46], [-26, 28], [45, -73], [-15, -48],
];
const LABELLED = 4;
const TREATED_AT = 4, CYCLE_END = 10, PAUSE = -4; // secondes

function landPoints() {
  const bits = atob(LAND);
  const golden = Math.PI * (3 - Math.sqrt(5));
  const pts: Vec[] = [];
  for (let i = 0; i < LAND_POINTS; i++) {
    if (!((bits.charCodeAt(i >> 3) >> (i & 7)) & 1)) continue;
    const y = 1 - (2 * (i + 0.5)) / LAND_POINTS;
    const r = Math.sqrt(1 - y * y);
    pts.push([r * Math.sin(i * golden), y, r * Math.cos(i * golden)]);
  }
  return pts;
}

export default function Globe({ zoom, wide, still, slot }: {
  zoom: MotionValue<number>;
  wide: boolean;
  still: boolean;
  /** Emplacement où le globe se pose une fois dézoomé (pied de page). Sans lui : position de l'accueil. */
  slot?: RefObject<HTMLElement | null>;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const pts = landPoints();
    const risks = RISKS.map(([a, b], i) => ({ p: at(a, b), t: still ? (i % 2 ? 5 : 1) : i === LABELLED ? 1 : -i * 1.15 }));
    const font = getComputedStyle(document.body).fontFamily;
    let W = 0, H = 0, dpr = 1, rem = 16;
    let raf = 0, last = 0, time = 0, visible = true;
    let rise = still || slot ? 1 : 0;
    let rest: { x: number; y: number; R: number } | null = null;
    let yaw = 0, yawTo = 0, tilt = 0, tiltTo = 0;
    let mx = -999, my = -999;

    const draw = () => {
      const k = zoom.get();
      // Ordinateur : grand globe à droite du texte. Tactile : horizon qui se lève sous le texte.
      const R0 = rest ? rest.R : wide ? Math.min(H * 0.47, W * 0.31) : W * 0.62;
      // Le texte (27 rem de large) reste toujours dégagé, quitte à couper un peu le bord droit du globe
      const textRight = Math.max(0, (W - 80 * rem) / 2) + 29.5 * rem;
      const x0 = rest ? rest.x : wide ? Math.max(W * 0.7, textRight + R0 + rem) : W / 2;
      const y0 = (rest ? rest.y : wide ? H * 0.62 : R0 + 6) + (1 - rise) * H * 0.5;
      const pull = Math.min(1, k * 1.4);
      const R = R0 * Math.pow((Math.hypot(W, H) * 0.72) / R0, k);
      const x = x0 + (W / 2 - x0) * pull;
      const y = y0 + (H / 2 - y0) * pull;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
      if (k < 0.9) {
        const g = ctx.createRadialGradient(x - R * 0.4, y - R * 0.5, R * 0.05, x - R * 0.2, y - R * 0.25, R * 1.15);
        g.addColorStop(0, `rgba(70,92,140,${0.55 * (1 - k)})`);
        g.addColorStop(1, "rgba(14,23,38,0)");
        ctx.fillStyle = g; ctx.fill();
      }
      if (rest) { // globe sombre sur fond sombre : un fin contour le détache
        ctx.strokeStyle = `rgba(255,255,255,${0.22 * (1 - k)})`; ctx.lineWidth = 1.5; ctx.stroke();
      }

      const a = (12 - 16 * Math.sin(time * 0.16)) * RAD + yaw;
      const b = ((wide ? 20 : 8) + tilt) * RAD;
      const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      const project = (p: Vec): Vec => {
        const px = p[0] * ca + p[2] * sa, pz = p[2] * ca - p[0] * sa;
        return [x + px * R, y - (p[1] * cb - pz * sb) * R, p[1] * sb + pz * cb];
      };

      // Trois couches selon la profondeur : un seul remplissage par couche
      const layers: Vec[][] = [[], [], []];
      for (const p of pts) {
        const q = project(p);
        if (q[2] > 0.04 && q[0] > -9 && q[0] < W + 9 && q[1] > -9 && q[1] < H + 9) layers[q[2] > 0.6 ? 2 : q[2] > 0.3 ? 1 : 0].push(q);
      }
      const s = Math.max(rest ? 0.7 : 1, R * 0.0046 * (1 - k * 0.45));
      // Pied de page : les points traversent le texte, ils restent donc discrets jusqu'à la fin du dézoom
      const glow = rest ? Math.max(0.16, 1 - k * 2.4) : 1 - k * 0.8;
      layers.forEach((layer, i) => {
        ctx.fillStyle = `rgba(255,255,255,${[0.3, 0.6, 0.92][i] * glow})`;
        ctx.beginPath();
        for (const q of layer) {
          const r = s * (0.55 + 0.45 * q[2]);
          ctx.moveTo(q[0] + r, q[1]); ctx.arc(q[0], q[1], r, 0, 7);
        }
        ctx.fill();
      });

      if (k >= 0.5) return;
      ctx.globalAlpha = 1 - k * 2;
      const u = Math.max(rest ? 3 : 4.5, R * 0.016);
      for (const r of risks) {
        const q = project(r.p);
        if (q[2] < 0.12) continue;
        if (r.t < TREATED_AT && Math.hypot(q[0] - mx, q[1] - my) < 46) r.t = TREATED_AT; // la souris traite le risque
        if (r.t < 0) continue;
        const done = r.t > TREATED_AT;
        if (!done) {
          const w = (r.t * 0.8) % 1;
          ctx.strokeStyle = `rgba(240,82,125,${1 - w})`; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(q[0], q[1], u * (1 + w * 2.6), 0, 7); ctx.stroke();
        }
        const size = done ? 1.25 * (1 + 0.5 * Math.max(0, 1 - (r.t - TREATED_AT) * 4)) : Math.min(1, r.t * 3);
        ctx.fillStyle = done ? "#fff" : VIVID;
        ctx.beginPath(); ctx.arc(q[0], q[1], u * size, 0, 7); ctx.fill();
        if (done) {
          ctx.strokeStyle = INK; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(q[0] - u * 0.5, q[1]); ctx.lineTo(q[0] - u * 0.1, q[1] + u * 0.42); ctx.lineTo(q[0] + u * 0.58, q[1] - u * 0.42); ctx.stroke();
        }
      }
      const label = (q: Vec, text: string) => {
        const f = rem * (wide ? 0.9 : 0.8), h = f * 2;
        ctx.font = `600 ${f}px ${font}`;
        const w = ctx.measureText(text).width + f * 1.6, lx = q[0] - w - u * 2.4, ly = q[1] - h / 2;
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(lx, ly, w, h, h / 2); ctx.fill();
        ctx.fillStyle = INK; ctx.fillText(text, lx + f * 0.8, ly + h * 0.67);
      };
      const shown = risks[LABELLED], qs = project(shown.p);
      if (wide && shown.t > 0.3 && qs[2] > 0.12) label(qs, shown.t > TREATED_AT ? "Risque traité" : "Risque détecté");
      const c = project(CASABLANCA);
      if (c[2] > 0.1) {
        ctx.fillStyle = ACCENT; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(c[0], c[1], u * 1.05, 0, 7); ctx.fill(); ctx.stroke();
        label(c, "Casablanca");
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      W = canvas.clientWidth; H = canvas.clientHeight;
      if (slot?.current) {
        const box = canvas.getBoundingClientRect(), s = slot.current.getBoundingClientRect();
        rest = { x: s.left - box.left + s.width / 2, y: s.top - box.top + s.height / 2, R: Math.min(s.width, s.height) / 2 };
      }
      canvas.width = W * dpr; canvas.height = H * dpr;
      draw();
    };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      if (!visible) return;
      time += dt;
      rise += (1 - rise) * Math.min(1, dt * 3.2);
      yaw += (yawTo - yaw) * Math.min(1, dt * 4);
      tilt += (tiltTo - tilt) * Math.min(1, dt * 4);
      for (const r of risks) { r.t += dt; if (r.t > CYCLE_END) r.t = PAUSE; }
      draw();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      yawTo = -(e.clientX / window.innerWidth - 0.6) * 0.7;
      tiltTo = (e.clientY / window.innerHeight - 0.5) * 16;
      const box = canvas.getBoundingClientRect();
      mx = e.clientX - box.left; my = e.clientY - box.top;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(canvas);
    if (still) document.fonts.ready.then(draw);
    else {
      raf = requestAnimationFrame(tick);
      window.addEventListener("pointermove", onMove);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [zoom, wide, still, slot]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 w-full h-full" />;
}
