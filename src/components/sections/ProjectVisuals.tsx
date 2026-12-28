"use client";

import { useEffect, useRef } from "react";
import { cubicInOut, cubicOut, step } from "@/lib/ease";
import { createPen, GOLDEN } from "@/lib/dots";
import type { Pen } from "@/lib/dots";
import { useCalm } from "@/lib/useMedia";

/* Une illustration par projet, avec les mêmes points que le globe et les cartes de risques,
   en bleu nuit et bordeaux parce que les cartes de projets sont claires.
   Dessin dans un repère de 480 × 240. t (0 à 1) : l'animation d'arrivée ; time : un léger mouvement continu. */
const INK = "#0E1726", HOT = "#9E1F45";
const W = 480, H = 240;
const DURATION = 2.4;
type Visual = { label: string; draw: (p: Pen, t: number, time: number) => void };

/* Pseudo-aléatoire fixe : le dessin est le même à chaque visite. */
const noise = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

/* Annexe A de l'ISO 27001:2022 : 93 mesures en 4 thèmes. Elles s'allument une à une, les écarts en bordeaux. */
const THEMES = [
  { name: "Organisation", n: 37, x: 70 }, { name: "Humain", n: 8, x: 190 },
  { name: "Physique", n: 14, x: 284 }, { name: "Technique", n: 34, x: 410 },
];
const audit: Visual = {
  label: "Les 93 mesures de l'annexe A de l'ISO 27001 en 4 thèmes, avec les écarts repérés en bordeaux",
  draw: ({ dot, flush, text }, t, time) => {
    let k = 0;
    THEMES.forEach(({ name, n, x }, g) => {
      for (let i = 0; i < n; i++, k++) {
        const on = cubicOut(step(t, (k / 93) * 0.65, 0.12)), gap = noise(k + 3) > 0.84;
        const flag = gap ? cubicOut(step(t, 0.72 + noise(k) * 0.15, 0.13)) : 0;
        const r = 11.2 * Math.sqrt(i + 0.5), a = i * GOLDEN + g + time * 0.05;
        dot(x + r * Math.cos(a), 84 + r * Math.sin(a), 2.4 + 2 * on + 1.4 * flag, flag > 0.5 ? HOT : INK, 0.2 + 0.8 * on);
      }
      flush();
      text(`${n}`, x, 188, INK, 1, "center");
      text(name, x, 217, INK, 0.65, "center");
    });
  },
};

/* Volume d'alertes : deux pics surgissent, une enceinte de points les met en quarantaine. */
const SPIKES = [13, 28];
const siem: Visual = {
  label: "Volume d'alertes dans le temps, avec deux pics mis en quarantaine",
  draw: ({ dot, flush, text }, t, time) => {
    for (let c = 0; c < 40; c++) {
      const spike = SPIKES.some((s) => Math.abs(s - c) <= 1), peak = SPIKES.includes(c);
      const base = 2 + 3.2 * noise(c) + 0.9 * Math.sin(time * 1.6 + c * 0.7);
      const height = spike
        ? 2 + (peak ? 11 : 7) * cubicOut(step(t, 0.3 + (c > 20 ? 0.12 : 0), 0.22))
        : base * cubicOut(step(t, c * 0.006, 0.25));
      for (let r = 0; r < 14; r++) {
        const on = r < height, hot = spike && height > 5;
        dot(6 + c * 12, 200 - r * 12, on ? 4.2 : 1.4, on && hot ? HOT : INK, on ? (hot ? 1 : 0.8) : 0.16);
      }
    }
    SPIKES.forEach((s, i) => {
      const n = Math.round(44 * cubicInOut(step(t, 0.62 + i * 0.1, 0.25)));
      // Contour ouvert en bas : on monte à gauche, on passe au-dessus, on redescend à droite
      for (let k = 0; k < n; k++) {
        const x = 6 + s * 12;
        const [px, py] = k < 18 ? [x - 30, 204 - k * 9.6] : k < 26 ? [x - 30 + (k - 17.5) * 7.05, 34] : [x + 30, 40.8 + (k - 26) * 9.6];
        dot(px, py, 1.9);
      }
    });
    flush();
    text("Alertes", 2, 226, INK, 0.65);
    text("Quarantaine automatique", 478, 226, INK, step(t, 0.85, 0.15), "right");
  },
};

/* Mémoire vive : une lecture balaie les octets et révèle les blocs injectés. */
const BLOCKS = [[2, 7, 8], [3, 7, 11], [6, 22, 7], [7, 20, 9], [9, 10, 5]]; // [ligne, colonne, longueur]
const dfir: Visual = {
  label: "Extrait de mémoire vive : une lecture révèle les blocs de code injectés",
  draw: ({ dot, flush, text, ctx }, t, time) => {
    const scan = 1.06 * cubicInOut(step(t, 0.05, 0.75));
    for (let r = 0; r < 12; r++) for (let c = 0; c < 36; c++) {
      const read = c / 36 < scan, hot = read && BLOCKS.some(([br, bc, n]) => br === r && c >= bc && c < bc + n);
      const v = noise(r * 41 + c);
      const beat = hot ? 0.5 * Math.sin(time * 3 - c * 0.5) : 0.6 * Math.sin(time * 0.8 + v * 20);
      const x = 8 + c * 13.2 + Math.floor(c / 4) * 0.5, y = 10 + r * 16;
      dot(x, y, hot ? 5 + beat : 1.6 + 2.6 * v * (read ? 1 : 0.5) + beat * 0.4, hot ? HOT : INK, hot ? 1 : read ? 0.3 + 0.5 * v : 0.2);
    }
    flush();
    if (scan < 1.05 && t > 0.05) {
      ctx.globalAlpha = 0.9; ctx.fillStyle = INK;
      ctx.fillRect(4 + scan * 472, 2, 2, 190);
      ctx.globalAlpha = 1;
    }
    text("Mémoire vive", 2, 222, INK, 0.65);
    text("Code injecté", 478, 222, HOT, step(t, 0.8, 0.15), "right");
  },
};

/* Chemin d'attaque : chaque étape franchie passe au bordeaux, jusqu'aux privilèges SYSTEM. */
const STAGES = [
  { name: "Scan", x: 46, y: 158, n: 16 }, { name: "SMB 445", x: 170, y: 128, n: 24 },
  { name: "MS17-010", x: 296, y: 96, n: 34 }, { name: "SYSTEM", x: 424, y: 62, n: 62 },
];
const pentest: Visual = {
  label: "Chemin d'attaque : scan, port SMB 445, faille MS17-010, privilèges SYSTEM",
  draw: ({ dot, flush, text }, t, time) => {
    STAGES.forEach((s, i) => {
      const hit = step(t, 0.06 + i * 0.27, 0.12), last = i === 3;
      const size = 4.9 * Math.sqrt(s.n);
      const next = STAGES[i + 1];
      if (next) {
        const nextSize = 4.9 * Math.sqrt(next.n), d = Math.hypot(next.x - s.x, next.y - s.y);
        const go = step(t, 0.14 + i * 0.27, 0.2);
        for (let k = 0; k <= 8; k++) {
          const q = (size + 10 + ((d - size - nextSize - 20) * k) / 8) / d, on = k / 8 <= go && go > 0;
          const pulse = on ? 0.8 * Math.max(0, Math.sin(time * 3 - k * 0.8 - i * 2)) : 0;
          dot(s.x + (next.x - s.x) * q, s.y + (next.y - s.y) * q, (on ? 2.8 : 1.8) + pulse, on ? HOT : INK, on ? 1 : 0.35);
        }
      }
      const beat = last && hit === 1 ? 1 + 0.05 * Math.sin(time * 3) : 1;
      for (let k = 0; k < s.n; k++) {
        const r = 4.9 * Math.sqrt(k + 0.4) * beat, a = k * GOLDEN + time * 0.1;
        const hot = k / s.n < hit;
        dot(s.x + r * Math.cos(a), s.y + r * Math.sin(a), hot ? 3.1 : 2.3, hot ? HOT : INK, hot ? 1 : 0.6);
      }
      flush();
      text(s.name, s.x, s.y + size + 24, INK, 0.55 + 0.45 * hit, "center");
    });
  },
};

/* Trafic réseau : les paquets passent le point de contrôle, le suspect y est arrêté et encerclé. */
const GATE = 300;
const ids: Visual = {
  label: "Flux de paquets réseau : un paquet suspect est arrêté et signalé au point de contrôle",
  draw: ({ dot, flush, text, ctx }, t, time) => {
    for (let k = 0; k < 24; k++) dot(GATE, 6 + k * 8, 1.7, INK, 0.7);
    for (let lane = 0; lane < 6; lane++) {
      const y = 16 + lane * 33;
      for (let c = 0; c < 40; c++) dot(6 + c * 12, y, 1.2, INK, 0.18);
      if (lane === 3) continue;
      const speed = 26 + 22 * noise(lane + 2);
      for (let k = 0; k < 5; k++) {
        const x = ((k * 104 + noise(lane * 9 + k) * 50 + time * speed) % 520) - 20;
        const edge = Math.max(0, Math.min(1, x / 24, (476 - x) / 24)); // apparaît et disparaît en douceur
        for (let d = 0; d < 3; d++) dot(x + d * 10 - 10, y, 4.2, INK, 0.85 * edge);
      }
    }
    const y = 16 + 3 * 33, x = -20 + (GATE - 6) * cubicOut(step(t, 0.05, 0.6));
    const beat = t === 1 ? 0.5 * Math.sin(time * 3) : 0;
    for (let d = 0; d < 9; d++) dot(x + (d % 3) * 10 - 10, y + Math.floor(d / 3) * 10 - 10, 4.6 + beat, HOT, step(x, -14, 30));
    flush();
    const ring = cubicInOut(step(t, 0.62, 0.22));
    if (ring) {
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(x, y, 27, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ring); ctx.stroke();
    }
    text("Trafic réseau", 2, 222, INK, 0.65);
    text("Signature détectée", 478, 222, HOT, step(t, 0.82, 0.15), "right");
  },
};

const VISUALS: Record<string, Visual> = {
  "audit-ssi-iso27001": audit,
  "siem-monitoring":    siem,
  "forensics-dfir":     dfir,
  "pentest-ms17-010":   pentest,
  "ids-system":         ids,
};

/* Le dessin se joue quand il arrive à l'écran, puis à chaque survol de sa carte.
   `active` (carrousel tactile) : il se joue quand sa carte passe au centre. */
export default function ProjectVisual({ id, active }: { id: string; active?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const replay = useRef(() => {});
  const calm = useCalm();
  const visual = VISUALS[id];

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !visual) return;
    let raf = 0, last = 0, time = 0, visible = false, scale = 1, ox = 0, oy = 0, size = 16;
    // Avancement en secondes ; une carte de carrousel en retrait montre son dessin terminé
    let played = calm || active !== undefined ? DURATION : 0;
    const pen = createPen(ctx, () => size, INK);

    const paint = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, ox, oy);
      visual.draw(pen, Math.min(1, played / DURATION), time);
    };
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      canvas.width = w * dpr; canvas.height = h * dpr;
      scale = Math.min(canvas.width / W, canvas.height / H);
      ox = (canvas.width - W * scale) / 2; oy = (canvas.height - H * scale) / 2;
      // Environ 12 px à l'écran, sans que les légendes se touchent
      size = Math.min(20, Math.max(15, (12 * dpr) / scale));
      paint();
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      if (!visible) return;
      time += dt; played += dt;
      paint();
    };
    const restart = () => { if (!calm && played >= DURATION) played = 0; };
    replay.current = restart;

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.intersectionRatio > 0.3; }, { threshold: [0, 0.3, 0.31] });
    io.observe(canvas);
    const card = canvas.closest(".group");
    const onEnter = (e: Event) => { if ((e as PointerEvent).pointerType === "mouse") restart(); };
    card?.addEventListener("pointerenter", onEnter);
    if (calm) document.fonts.ready.then(paint);
    else raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      card?.removeEventListener("pointerenter", onEnter);
    };
    // `active` ne sert ici qu'à l'état de départ
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visual, calm]);

  useEffect(() => { if (active) replay.current(); }, [active]);

  return visual ? <canvas ref={ref} role="img" aria-label={visual.label} className="block w-full h-full" /> : null;
}
