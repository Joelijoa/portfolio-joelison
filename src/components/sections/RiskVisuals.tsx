"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "framer-motion";
import { cubicInOut, cubicOut, step } from "@/lib/ease";

/* Cinq illustrations faites des mêmes points que le globe, une par risque.
   Rose : le risque (et l'ISO 27001 dans la deuxième). Blanc : la situation maîtrisée. Dessin dans un repère de 640 × 600.
   t (0 à 1) suit le défilement ; time (secondes) donne un léger mouvement continu. */

const VIVID = "#F0527D", WHITE = "#FFFFFF", CARD = "#18243C";
const W = 640, H = 600;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

type Align = "left" | "center" | "right";
type Pen = {
  ctx: CanvasRenderingContext2D;
  dot: (x: number, y: number, r: number, color?: string, alpha?: number) => void;
  /** Trace les points en attente, groupés par couleur : un seul remplissage par groupe. */
  flush: () => void;
  text: (s: string, x: number, y: number, color?: string, alpha?: number, align?: Align) => void;
  check: (x: number, y: number, size: number) => void;
};
type Visual = { label: string; draw: (p: Pen, t: number, time: number) => void };

const bell = (d2: number, w: number) => Math.exp(-d2 / (2 * w * w));

/* 1. Relief des risques : trois pics critiques s'aplatissent l'un après l'autre. */
const PEAKS = [
  { u: 0.27, v: 0.36, h: 250, w: 0.075, start: 0.62 },
  { u: 0.72, v: 0.24, h: 170, w: 0.07, start: 0.48 },
  { u: 0.64, v: 0.74, h: 190, w: 0.08, start: 0.34 },
];
const place = (u: number, v: number, h: number) => {
  const p = 0.62 + 0.38 * v; // perspective : le fond est plus petit
  return [320 + (u - 0.5) * 626 * p, 165 + v * 385 - h * p];
};
const relief: Visual = {
  label: "Relief des risques : trois pics critiques s'aplatissent une fois traités",
  draw: ({ dot, flush, text, check, ctx }, t, time) => {
    const state = PEAKS.map((k) => {
      const down = cubicInOut(step(t, k.start, 0.3));
      return { ...k, down, now: k.h * cubicOut(step(t, 0, 0.25)) * (1 - 0.86 * down) };
    });
    for (let j = 0; j < 32; j++) for (let i = 0; i < 48; i++) {
      const u = i / 47, v = j / 31;
      let h = 6 * Math.sin(u * 9 + time * 0.6) * Math.cos(v * 7 - time * 0.4), hot = 0;
      for (const k of state) {
        const b = bell((u - k.u) ** 2 + (v - k.v) ** 2, k.w);
        h += k.now * b;
        if (b > 0.14 && k.now > 45) hot = 1;
      }
      const [x, y] = place(u, v, h);
      dot(x, y, 1.4 + 1.5 * v + hot * 0.9, hot ? VIVID : WHITE, hot || 0.25 + 0.6 * v);
    }
    flush();
    state.forEach((k) => {
      const a = step(k.down, 0.8, 0.2);
      if (!a) return;
      const [x, y] = place(k.u, k.v, k.now);
      ctx.globalAlpha = a;
      ctx.strokeStyle = WHITE; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 48); ctx.stroke();
      check(x, y - 62, 15 * a);
      ctx.globalAlpha = 1;
    });
    text("Risques critiques", 320, 40, VIVID, step(t, 0.1, 0.12) * (1 - step(t, 0.6, 0.12)), "center");
    text("Risques traités", 320, 84, WHITE, step(t, 0.88, 0.1), "center");
  },
};

/* 2. Un point par exigence, qui s'allume une fois couverte. */
const DNSSI = 104, ISO = 114;
const coverage: Visual = {
  label: "Un point par exigence : 114 contrôles ISO 27001 et 104 règles DNSSI s'allument un à un",
  draw: ({ dot, flush, text }, t, time) => {
    const p = step(t, 0, 0.85), inner = Math.round(DNSSI * p), outer = Math.round(ISO * p);
    for (let i = 0; i < DNSSI + ISO; i++) {
      const iso = i >= DNSSI, on = iso ? i - DNSSI < outer : i < inner;
      const r = 16.6 * Math.sqrt(i + 6), a = i * GOLDEN + time * 0.03;
      dot(320 + r * Math.cos(a), 262 + r * Math.sin(a), on ? 6.4 : 4.2, iso ? VIVID : WHITE, on ? 1 : 0.2);
    }
    dot(58, 566, 7, VIVID); dot(398, 566, 7, WHITE);
    flush();
    text(`${outer} contrôles ISO 27001`, 74, 566);
    text(`${inner} règles DNSSI`, 414, 566);
  },
};

/* 3. Une alerte jaillit d'une activité normale : elle est encerclée puis retombe. */
const detection: Visual = {
  label: "Une alerte surgit dans une activité normale, elle est encerclée puis isolée",
  draw: ({ dot, flush, text, ctx }, t, time) => {
    const cu = 0.6, cv = 0.5;
    const height = 270 * cubicOut(step(t, 0.2, 0.2)) * (1 - 0.6 * cubicInOut(step(t, 0.7, 0.28)));
    for (let j = 0; j < 26; j++) for (let i = 0; i < 58; i++) {
      const u = i / 57, v = j / 25;
      const near = Math.min(1, Math.hypot((u - cu) * 1.6, v - cv) * 3);
      const wave = (9 * Math.sin(u * 14 + j * 0.45 + time * 1.1) + 6 * Math.sin(u * 27 - j * 0.6 - time * 0.8)) * near;
      const b = bell(((u - cu) * 1.5) ** 2 + (v - cv) ** 2, 0.085);
      const hot = b > 0.1 && height > 12;
      const [x, y] = place(u, v, wave + height * b);
      dot(x, y, 1.4 + 1.4 * v + (hot ? 1 : 0), hot ? VIVID : WHITE, hot ? 1 : 0.22 + 0.55 * v);
    }
    flush();
    const ring = cubicInOut(step(t, 0.45, 0.25));
    if (ring) {
      const [x, y] = place(cu, cv, 0);
      ctx.strokeStyle = WHITE; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(x, y, 108, 70, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ring); ctx.stroke();
    }
    text("Alerte détectée", 320, 40, VIVID, step(t, 0.28, 0.1) * (1 - step(t, 0.66, 0.08)), "center");
    text("Incident isolé", 320, 84, WHITE, step(t, 0.78, 0.12), "center");
  },
};

/* 4. Quatorze services, six réseaux. Sans cloison l'intrusion gagne tout ; les anneaux se ferment et la confinent. */
const NETS = [3, 2, 3, 2, 2, 2].map((n, k) => ({ n, x: 112 + (k % 3) * 208, y: k > 2 ? 400 : 180 }));
const SERVICES = NETS.flatMap(({ n, x, y }) =>
  Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + 0.5 + (i * 2 * Math.PI) / n;
    return { x: x + 44 * Math.cos(a), y: y + 44 * Math.sin(a) };
  })
);
const HIT = 5; // premier service du réseau en haut à droite
const reach = SERVICES.map((s) => Math.hypot(s.x - SERVICES[HIT].x, s.y - SERVICES[HIT].y) / 560);
const segments: Visual = {
  label: "Quatorze services dans six réseaux isolés : l'intrusion reste confinée à un seul service",
  draw: ({ dot, flush, text }, t, time) => {
    const wall = cubicInOut(step(t, 0.42, 0.28));
    // Passages ouverts entre les réseaux, coupés par la segmentation
    const open = 1 - step(t, 0.42, 0.14);
    if (open) NETS.forEach((a, i) => NETS.forEach((b, j) => {
      if (j <= i || Math.hypot(a.x - b.x, a.y - b.y) > 230) return;
      for (let k = 1; k < 16; k++) dot(a.x + ((b.x - a.x) * k) / 16, a.y + ((b.y - a.y) * k) / 16, 1.8, WHITE, 0.35 * open);
    }));
    NETS.forEach(({ x, y }) => {
      for (let i = 0; i < 48; i++) {
        const on = i / 48 < wall, a = -Math.PI / 2 + (i * Math.PI) / 24;
        dot(x + 94 * Math.cos(a), y + 94 * Math.sin(a), on ? 3 : 1.6, WHITE, on ? 0.95 : 0.2);
      }
    });
    SERVICES.forEach((s, i) => {
      const hot = i === HIT || (t > 0.05 + reach[i] * 0.33 && t < 0.92 - reach[i] * 0.25);
      const beat = i === HIT ? 1 + 0.1 * Math.sin(time * 3) : 1;
      for (let k = 0; k < 24; k++) {
        const r = 5.2 * Math.sqrt(k + 0.3) * beat, a = k * GOLDEN;
        dot(s.x + r * Math.cos(a), s.y + r * Math.sin(a), 2.7, hot ? VIVID : WHITE);
      }
    });
    flush();
    text("Intrusion en cours", 320, 40, VIVID, step(t, 0.06, 0.1) * (1 - step(t, 0.5, 0.1)), "center");
    text("Un seul service touché", 320, 40, WHITE, step(t, 0.88, 0.1), "center");
    text("14 services, 6 réseaux isolés", 320, 556, WHITE, 0.7, "center");
  },
};

/* 5. Chantiers en points : ce qui dépasse l'échéance est rose, puis tout rentre dans le plan. [nom, début, durée, retard] */
const TASKS: [string, number, number, number][] = [
  ["Backlog", 0, 170, 60], ["Frontend", 90, 220, 220], ["Backend", 130, 250, 190], ["Intégration API", 250, 190, 150], ["Livrables", 330, 120, 145],
];
const DEADLINE = 480;
const planning: Visual = {
  label: "Cinq chantiers en retard reviennent avant l'échéance",
  draw: ({ dot, flush, text }, t, time) => {
    TASKS.forEach(([, x, w, late], i) => {
      const end = x + w * cubicOut(step(t, i * 0.03, 0.25)) + late * cubicOut(step(t, 0.18 + i * 0.03, 0.22)) * (1 - cubicInOut(step(t, 0.5 + i * 0.05, 0.28)));
      const y = 122 + i * 96;
      for (let c = 0; c < 50; c++) {
        const px = c * 12, on = px >= x && px < end;
        for (let r = 0; r < 3; r++)
          dot(26 + px, y + r * 12, on ? 4 + 0.5 * Math.sin(time * 2 - c * 0.35) : 1.7, on && px + 26 > DEADLINE ? VIVID : WHITE, on ? 1 : 0.2);
      }
    });
    for (let k = 0; k < 36; k++) dot(DEADLINE, 66 + k * 13, 2, WHITE, 0.9);
    flush();
    TASKS.forEach(([name], i) => text(name, 22, 100 + i * 96, WHITE, 0.75));
    text("Échéance", DEADLINE, 44, WHITE, 1, "center");
  },
};

const VISUALS = [relief, coverage, detection, segments, planning];

export default function RiskVisual({ index, progress, covered, done }: {
  index: number;
  progress: MotionValue<number>;
  /** Avancement de la carte suivante : à 1, celle-ci est cachée et cesse d'être dessinée. */
  covered: MotionValue<number>;
  done: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { label, draw } = VISUALS[index];

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const font = getComputedStyle(document.body).fontFamily;
    let raf = 0, visible = false, scale = 1, ox = 0, oy = 0, size = 18;

    const batches = new Map<string, { color: string; alpha: number; dots: number[] }>();
    const pen: Pen = {
      ctx,
      dot: (x, y, r, color = WHITE, alpha = 1) => {
        const a = Math.round(alpha * 12) / 12, key = color + a;
        let b = batches.get(key);
        if (!b) batches.set(key, (b = { color, alpha: a, dots: [] }));
        b.dots.push(x, y, r);
      },
      flush: () => {
        batches.forEach(({ color, alpha, dots }) => {
          ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.beginPath();
          for (let i = 0; i < dots.length; i += 3) {
            ctx.moveTo(dots[i] + dots[i + 2], dots[i + 1]);
            ctx.arc(dots[i], dots[i + 1], dots[i + 2], 0, 7);
          }
          ctx.fill();
        });
        batches.clear();
        ctx.globalAlpha = 1;
      },
      text: (s, x, y, color = WHITE, alpha = 1, align = "left") => {
        if (alpha <= 0) return;
        ctx.globalAlpha = alpha; ctx.fillStyle = color;
        ctx.font = `600 ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = "middle";
        ctx.fillText(s, x, y);
        ctx.globalAlpha = 1;
      },
      check: (x, y, s) => {
        ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
        ctx.strokeStyle = CARD; ctx.lineWidth = s * 0.2;
        ctx.beginPath(); ctx.moveTo(x - s * 0.42, y); ctx.lineTo(x - s * 0.1, y + s * 0.34); ctx.lineTo(x + s * 0.46, y - s * 0.34); ctx.stroke();
      },
    };

    const paint = (now: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, ox, oy);
      draw(pen, done ? 1 : progress.get(), now / 1000);
    };
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      canvas.width = w * dpr; canvas.height = h * dpr;
      scale = Math.min(canvas.width / W, canvas.height / H);
      ox = (canvas.width - W * scale) / 2; oy = (canvas.height - H * scale) / 2;
      // Jamais moins de 12 px à l'écran, sans dépasser la place prévue pour les légendes
      size = Math.min(25, Math.max(20, (12 * dpr) / scale));
      paint(0);
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (visible && progress.get() > 0 && covered.get() < 1) paint(now);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(canvas);
    if (done) document.fonts.ready.then(() => paint(0));
    else raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [draw, progress, covered, done]);

  return <canvas ref={ref} role="img" aria-label={label} className="block w-full h-[17rem] deck:h-full" />;
}
