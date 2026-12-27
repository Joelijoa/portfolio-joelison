"use client";

import { useId } from "react";

/* Fond façon marbre blanc : fines veines grises en diagonale.
   Les tracés sont lissés puis déformés par une turbulence pour un rendu organique. */

const VEINS = [
  // Veines principales
  { d: "M -80 120 C 220 180, 380 60, 620 210 S 1010 420, 1260 360 S 1560 300, 1720 470", w: 1.3, o: 0.55 },
  { d: "M -60 520 C 180 470, 340 600, 560 560 S 900 380, 1160 520 S 1480 760, 1700 700", w: 1.1, o: 0.45 },
  { d: "M 240 -40 C 300 160, 520 260, 600 420 S 700 760, 920 960", w: 0.9, o: 0.4 },
  { d: "M 1100 -60 C 1060 140, 1220 260, 1320 420 S 1380 700, 1560 940", w: 1, o: 0.4 },
  // Veines secondaires, plus fines
  { d: "M 620 210 C 700 260, 760 240, 860 300 S 980 360, 1040 330", w: 0.6, o: 0.35 },
  { d: "M 560 560 C 640 620, 700 700, 820 720 S 1000 760, 1080 840", w: 0.55, o: 0.3 },
  { d: "M 1160 520 C 1220 470, 1300 480, 1380 430 S 1500 360, 1620 380", w: 0.5, o: 0.3 },
  { d: "M -40 300 C 120 320, 200 260, 320 300 S 460 380, 540 350", w: 0.5, o: 0.28 },
  { d: "M 860 40 C 900 120, 980 150, 1020 230 S 1080 320, 1060 400", w: 0.45, o: 0.25 },
  { d: "M 300 760 C 380 720, 460 760, 520 820 S 620 900, 700 880", w: 0.45, o: 0.25 },
  // Capillaires
  { d: "M 400 120 C 440 150, 470 140, 500 170", w: 0.35, o: 0.22 },
  { d: "M 1300 620 C 1340 600, 1380 640, 1420 620", w: 0.35, o: 0.22 },
  { d: "M 720 470 C 760 500, 800 490, 840 520", w: 0.3, o: 0.2 },
  { d: "M 140 660 C 180 640, 220 680, 260 660", w: 0.3, o: 0.2 },
];

export default function Marble({ className = "" }: { className?: string }) {
  // Identifiants uniques : le marbre est rendu deux fois (desktop et mobile), dont une masquée.
  const uid = useId().replace(/:/g, "");
  const filterId = `marble-organic-${uid}`;
  const cloudId  = `marble-cloud-${uid}`;
  return (
    <svg
      aria-hidden
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    >
      <defs>
        <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves={2} seed={7} result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale={16} xChannelSelector="R" yChannelSelector="G" result="warped" />
          <feGaussianBlur in="warped" stdDeviation={0.35} />
        </filter>
        <radialGradient id={cloudId} cx="30%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#EEF1F5" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Léger voile nuageux, typique du marbre */}
      <rect width="1600" height="900" fill={`url(#${cloudId})`} />

      <g filter={`url(#${filterId})`} fill="none" strokeLinecap="round">
        {/* Halo diffus autour des veines principales, pour la profondeur */}
        {VEINS.slice(0, 4).map((v, i) => (
          <path key={`halo-${i}`} d={v.d} stroke="#A7B0BF" strokeWidth={v.w * 9} strokeOpacity={0.07} />
        ))}
        {VEINS.map((v, i) => (
          <path key={i} d={v.d} stroke="#8A94A6" strokeWidth={v.w} strokeOpacity={v.o} />
        ))}
      </g>
    </svg>
  );
}
