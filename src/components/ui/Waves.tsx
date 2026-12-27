"use client";

import { useId } from "react";

/* Fond de vagues fines : lignes ondulées parallèles qui dérivent lentement vers la gauche.
   Les fréquences divisent 800 px, donc un décalage de 800 px boucle sans saut. */
const WIDTH = 1600;
const HEIGHT = 900;
const LINES = 30;
const PERIOD = 800;

function wavePath(i: number) {
  const base = 20 + (i * (HEIGHT - 40)) / (LINES - 1);
  const a1 = 14 + 10 * Math.sin(i * 0.45);      // amplitude qui varie d'une ligne à l'autre
  const a2 = 6 + 4 * Math.cos(i * 0.7);
  const p1 = i * 0.32;                          // déphasage progressif : les vagues se suivent
  const p2 = i * 0.55;
  const pts: string[] = [];
  for (let x = -PERIOD; x <= WIDTH + PERIOD; x += 20) {
    const y =
      base +
      a1 * Math.sin((2 * Math.PI * x) / PERIOD + p1) +
      a2 * Math.sin((4 * Math.PI * x) / PERIOD + p2);
    pts.push(`${x.toFixed(0)} ${y.toFixed(1)}`);
  }
  return `M ${pts.join(" L ")}`;
}

const PATHS = Array.from({ length: LINES }, (_, i) => wavePath(i));

export default function Waves({
  className = "",
  color = "#8A94A6",
  opacity = 0.28,
}: {
  className?: string;
  color?: string;
  opacity?: number;
}) {
  // Identifiants uniques : le fond est rendu deux fois (desktop et mobile), dont une masquée.
  const uid = useId().replace(/:/g, "");
  const fadeId = `waves-fade-${uid}`;
  const maskId = `waves-mask-${uid}`;

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    >
      <defs>
        {/* Les lignes s'estompent vers le haut et le bas */}
        <linearGradient id={fadeId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity={0} />
          <stop offset="25%" stopColor="#fff" stopOpacity={1} />
          <stop offset="75%" stopColor="#fff" stopOpacity={1} />
          <stop offset="100%" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <mask id={maskId}>
          <rect width={WIDTH} height={HEIGHT} fill={`url(#${fadeId})`} />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`}>
        <g className="waves-drift" fill="none" stroke={color} strokeWidth={0.8} strokeOpacity={opacity}>
          {PATHS.map((d, i) => <path key={i} d={d} />)}
        </g>
      </g>
    </svg>
  );
}
