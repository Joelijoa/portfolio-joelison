"use client";

import { useEffect, useRef } from "react";
import { useMotionValueEvent } from "framer-motion";
import type { MotionValue } from "framer-motion";
import { cubicInOut, cubicOut, step } from "@/lib/ease";

/* Cinq illustrations, une par risque. Le SVG est rendu dans son état final (risque traité) ;
   `draw(svg, t)` le replace à l'avancement t (0 à 1), directement dans le DOM pour rester fluide. */

const INK = "#0E1726", ACCENT = "#9E1F45", VIVID = "#F0527D", GREY = "#C3CAD6", MUTED = "#5A6A82";
type Draw = (svg: SVGSVGElement, t: number) => void;
type Visual = { label: string; art: JSX.Element; draw: Draw };

const all = (svg: SVGSVGElement, sel: string) => Array.from(svg.querySelectorAll<SVGElement>(sel));
const set = (el: Element, attrs: Record<string, string | number>) => {
  for (const k in attrs) el.setAttribute(k, String(attrs[k]));
};

/* 1. Matrice de risques : ils apparaissent en zone critique puis descendent. */
const TINTS = ["#FFFFFF", "#FBEFF3", "#F3D6DF", "#E5AFC0", "#D27F98", "#BB4C6D", ACCENT];
const cell = (c: number, r: number) => [70 + c * 128 + 59, 20 + (3 - r) * 128 + 59];
// [vraisemblance, gravité] avant puis après traitement
const MOVES = [[3, 3, 1, 0], [2, 3, 0, 1], [3, 2, 1, 1], [1, 3, 0, 0], [3, 1, 2, 0], [2, 2, 0, 2]];
const matrix: Visual = {
  label: "Matrice de risques : six risques passent de la zone critique à la zone acceptable",
  art: (
    <>
      {[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].map((c) => (
        <rect key={`${r}${c}`} x={70 + c * 128} y={20 + (3 - r) * 128} width={118} height={118} rx={14} fill={TINTS[r + c]} />
      )))}
      {MOVES.map((_, i) => (
        <g key={i} className="v-risk">
          <circle r={30} fill={INK} />
          <text y={7} textAnchor="middle" fill="#fff">R{i + 1}</text>
        </g>
      ))}
      <text x={321} y={572} textAnchor="middle">Vraisemblance</text>
      <text transform="translate(44 271) rotate(-90)" textAnchor="middle">Gravité</text>
    </>
  ),
  draw: (svg, t) => all(svg, ".v-risk").forEach((g, i) => {
    const [c, r, c2, r2] = MOVES[i];
    const [x, y] = cell(c, r), [x2, y2] = cell(c2, r2);
    const m = cubicInOut(step(t, 0.4 + i * 0.04, 0.4));
    set(g, { transform: `translate(${x + (x2 - x) * m} ${y + (y2 - y) * m}) scale(${cubicOut(step(t, i * 0.03, 0.2))})` });
  }),
};

/* 2. Contrôles couverts, un par un. */
const CONTROLS = [
  { n: 114, y: 112, fill: ACCENT, text: "contrôles ISO 27001" },
  { n: 104, y: 422, fill: INK, text: "règles DNSSI" },
];
const coverage: Visual = {
  label: "114 contrôles ISO 27001 et 104 règles DNSSI se remplissent un à un",
  art: (
    <>
      {CONTROLS.map(({ n, y, fill, text }) => (
        <g key={n} className="v-group">
          <text className="v-count" x={16} y={y - 30} fill={fill} style={{ fontSize: 92, fontWeight: 700, letterSpacing: "-0.05em" }}>{n}</text>
          <text x={200} y={y - 34} style={{ fontSize: "1.25em" }}>{text}</text>
          {Array.from({ length: n }, (_, i) => (
            <rect key={i} className="v-ctl" x={20 + (i % 19) * 32} y={y + Math.floor(i / 19) * 28} width={22} height={18} rx={5} />
          ))}
        </g>
      ))}
    </>
  ),
  draw: (svg, t) => all(svg, ".v-group").forEach((g, k) => {
    const { n, fill } = CONTROLS[k];
    const count = Math.round(n * step(t, 0, 0.8));
    g.querySelector(".v-count")!.textContent = String(count);
    g.querySelectorAll(".v-ctl").forEach((r, i) => set(r, { fill: i < count ? fill : "#fff" }));
  }),
};

/* 3. Un pic d'alertes est repéré, puis isolé. */
const SPIKES: Record<number, number> = { 19: 270, 20: 350, 21: 240 };
const BARS = Array.from({ length: 30 }, (_, i) => Math.round(SPIKES[i] ?? 40 + 38 * Math.abs(Math.sin(i * 1.7) + Math.sin(i * 0.6))));
const detection: Visual = {
  label: "Un pic d'alertes est repéré puis mis en quarantaine",
  art: (
    <>
      {BARS.map((_, i) => <rect key={i} className="v-bar" x={22 + i * 20} width={12} rx={6} fill={SPIKES[i] ? ACCENT : GREY} />)}
      <line className="v-scan" y1={70} y2={500} stroke={INK} strokeWidth={3} />
      <rect className="v-box" x={388} y={108} width={82} height={392} rx={18} fill="none" stroke={ACCENT} strokeWidth={5} pathLength={1} strokeDasharray="1" />
      <g className="v-tag">
        <rect x={190} y={40} width={280} height={46} rx={23} fill={ACCENT} />
        <text x={330} y={70} textAnchor="middle" fill="#fff">Mis en quarantaine</text>
      </g>
      <text x={22} y={545}>Alertes remontées par le SIEM</text>
    </>
  ),
  draw: (svg, t) => {
    all(svg, ".v-bar").forEach((b, i) => {
      const h = BARS[i] * cubicOut(SPIKES[i] ? step(t, 0.4 + (i - 19) * 0.03, 0.12) : step(t, i * 0.02, 0.12));
      set(b, { y: 480 - h, height: h });
    });
    const x = 20 + 600 * step(t, 0, 0.62);
    set(svg.querySelector(".v-scan")!, { x1: x, x2: x, opacity: 1 - step(t, 0.6, 0.05) });
    set(svg.querySelector(".v-box")!, { "stroke-dashoffset": 1 - cubicInOut(step(t, 0.62, 0.25)), opacity: t > 0.62 ? 1 : 0 });
    const tag = step(t, 0.84, 0.12);
    set(svg.querySelector(".v-tag")!, { opacity: tag, transform: `translate(0 ${14 * (1 - tag)})` });
  },
};

/* 4. Quatorze services dans six réseaux : sans cloison l'intrusion se propage, avec elle reste confinée. */
const NODES: [number, number, number][] = [3, 2, 2, 3, 2, 2].flatMap((n, k) => {
  const x = 20 + (k % 3) * 204, y = 20 + (k > 2 ? 262 : 0);
  const spots = n === 3 ? [[60, 70], [132, 125], [60, 180]] : [[62, 85], [130, 165]];
  return spots.map(([a, b]) => [x + a, y + b, k] as [number, number, number]);
});
const HIT = 5;
const gap = (i: number, j: number) => Math.hypot(NODES[i][0] - NODES[j][0], NODES[i][1] - NODES[j][1]);
const LINKS = NODES.flatMap((_, i) => NODES.map((_, j) => [i, j]).filter(([a, b]) => b > a && gap(a, b) < 215));
const ORDER = NODES.map((_, i) => i).filter((i) => i !== HIT).sort((a, b) => gap(a, HIT) - gap(b, HIT));
const segments: Visual = {
  label: "Quatorze services répartis dans six réseaux isolés : l'intrusion reste confinée à un seul",
  art: (
    <>
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <rect key={k} className="v-wall" x={20 + (k % 3) * 204} y={20 + (k > 2 ? 262 : 0)} width={192} height={250} rx={22}
          fill="#fff" stroke={INK} strokeWidth={3} pathLength={1} strokeDasharray="1" />
      ))}
      {LINKS.map(([i, j]) => (
        <line key={`${i}-${j}`} className={NODES[i][2] === NODES[j][2] ? undefined : "v-out"}
          x1={NODES[i][0]} y1={NODES[i][1]} x2={NODES[j][0]} y2={NODES[j][1]} stroke={GREY} strokeWidth={3} />
      ))}
      {NODES.map(([x, y], i) => <circle key={i} className="v-node" cx={x} cy={y} r={19} />)}
      <text x={20} y={574}>14 services, 6 réseaux isolés</text>
    </>
  ),
  draw: (svg, t) => {
    const wall = cubicInOut(step(t, 0.5, 0.3));
    all(svg, ".v-wall").forEach((w) => set(w, { "stroke-dashoffset": 1 - wall, "fill-opacity": wall, "stroke-opacity": wall ? 1 : 0 }));
    all(svg, ".v-out").forEach((l) => set(l, { opacity: 1 - step(t, 0.5, 0.15) }));
    const nodes = all(svg, ".v-node");
    set(nodes[HIT], { fill: VIVID, r: 19 + 7 * cubicOut(step(t, 0.82, 0.15)) });
    ORDER.forEach((i, k) => set(nodes[i], { fill: t > 0.1 + k * 0.025 && t < 0.86 - k * 0.012 ? VIVID : INK }));
  },
};

/* 5. Les chantiers dépassent l'échéance, puis reviennent dans le plan. [nom, début, durée, retard] */
const TASKS: [string, number, number, number][] = [
  ["Backlog", 0, 150, 90], ["Frontend", 90, 200, 210], ["Backend", 130, 230, 170], ["Intégration API", 250, 170, 130], ["Livrables", 350, 105, 145],
];
const planning: Visual = {
  label: "Cinq chantiers en retard reviennent avant l'échéance",
  art: (
    <>
      <text x={480} y={34} textAnchor="middle" fill={ACCENT}>Échéance</text>
      {TASKS.map(([name], i) => (
        <g key={name}>
          <text x={20} y={82 + i * 92}>{name}</text>
          <rect x={20} y={94 + i * 92} width={600} height={34} rx={17} fill="#fff" />
          <rect className="v-task" y={94 + i * 92} height={34} rx={17} fill={i % 2 ? ACCENT : INK} />
        </g>
      ))}
      <line x1={480} x2={480} y1={50} y2={530} stroke={ACCENT} strokeWidth={4} strokeDasharray="2 12" strokeLinecap="round" />
      <text x={20} y={572}>Cinq chantiers, une seule échéance</text>
    </>
  ),
  draw: (svg, t) => all(svg, ".v-task").forEach((r, i) => {
    const [, x, w, late] = TASKS[i];
    const grow = cubicOut(step(t, i * 0.03, 0.4)), back = cubicInOut(step(t, 0.5 + i * 0.03, 0.38));
    set(r, { x: 20 + x + late * grow * (1 - back), width: 34 + (w - 34) * grow });
  }),
};

const VISUALS = [matrix, coverage, detection, segments, planning];

export default function RiskVisual({ index, progress, done }: { index: number; progress: MotionValue<number>; done: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const { label, art, draw } = VISUALS[index];
  const render = (t: number) => { if (ref.current) draw(ref.current, done ? 1 : t); };
  useMotionValueEvent(progress, "change", render);
  useEffect(() => { render(progress.get()); });
  return (
    <svg ref={ref} viewBox="0 0 640 600" role="img" aria-label={label} fill={MUTED} className="w-full h-auto max-h-[20rem] deck:h-full deck:max-h-[42rem] font-semibold [font-size:23px] lg:[font-size:18px]">
      {art}
    </svg>
  );
}
