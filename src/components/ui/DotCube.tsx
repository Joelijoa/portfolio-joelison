"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "framer-motion";
import { cubicInOut } from "@/lib/ease";

/* Rubik's Cube dessiné avec les points du globe. Mélangé à l'étape 0, il est résolu à la dernière :
   chaque étape joue deux mouvements et fait pivoter l'ensemble d'un quart de tour. */

type Vec = [number, number, number];
type Move = { axis: 0 | 1 | 2; layer: -1 | 0 | 1; dir: 1 | -1 };
type Sticker = { p: Vec; n: Vec; home: number };

const VIVID = "#F0527D", WHITE = "#FFFFFF";
const PER_STAGE = 2;
const DOTS = [-0.32, -0.16, 0, 0.16, 0.32]; // 5 × 5 points par case
const CAMERA = 11;

/* La solution, dans l'ordre où elle est jouée. */
const SOLUTION: Move[] = [
  { axis: 1, layer: 1, dir: 1 },  { axis: 0, layer: 1, dir: -1 },
  { axis: 2, layer: 1, dir: 1 },  { axis: 1, layer: -1, dir: 1 },
  { axis: 0, layer: -1, dir: 1 }, { axis: 2, layer: -1, dir: -1 },
  { axis: 1, layer: 0, dir: -1 }, { axis: 0, layer: 1, dir: 1 },
  { axis: 2, layer: 1, dir: -1 }, { axis: 1, layer: 1, dir: -1 },
];

function spin([x, y, z]: Vec, axis: number, a: number): Vec {
  const c = Math.cos(a), s = Math.sin(a);
  if (axis === 0) return [x, y * c - z * s, y * s + z * c];
  if (axis === 1) return [x * c + z * s, y, z * c - x * s];
  return [x * c - y * s, x * s + y * c, z];
}
const quarter = (v: Vec, m: Move, sign: number) => spin(v, m.axis, (sign * m.dir * Math.PI) / 2).map(Math.round) as Vec;

/* États successifs : on part du cube résolu et on remonte la solution à l'envers. */
function buildStates() {
  const solved: Sticker[] = [];
  for (let axis = 0; axis < 3; axis++) for (const side of [-1, 1]) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const p: Vec = [0, 0, 0], n: Vec = [0, 0, 0];
    p[axis] = side; n[axis] = side; p[(axis + 1) % 3] = i; p[(axis + 2) % 3] = j;
    solved.push({ p, n, home: axis });
  }
  const states = [solved];
  for (let k = SOLUTION.length - 1; k >= 0; k--) {
    const m = SOLUTION[k];
    states.unshift(states[0].map((s) => (s.p[m.axis] === m.layer ? { ...s, p: quarter(s.p, m, -1), n: quarter(s.n, m, -1) } : s)));
  }
  return states;
}

export default function DotCube({ stage, still, className = "" }: {
  /** 0 = mélangé, 5 = résolu ; les valeurs intermédiaires jouent les mouvements. */
  stage: MotionValue<number>;
  still: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const states = buildStates();
    let W = 0, H = 0, raf = 0, last = 0, time = 0, visible = false;
    let yaw = 0, yawTo = 0, tilt = 0, tiltTo = 0;

    const draw = () => {
      const s = Math.max(0, stage.get());
      const played = Math.min(SOLUTION.length, s * PER_STAGE);
      const k = Math.min(SOLUTION.length - 1, Math.floor(played));
      const move = SOLUTION[k];
      const twist = cubicInOut(played - k) * move.dir * (Math.PI / 2);
      const ry = -0.62 - s * (Math.PI / 2) + 0.09 * Math.sin(time * 0.5) + yaw;
      const rx = 0.46 + 0.04 * Math.sin(time * 0.37) + tilt;
      const view = (v: Vec) => spin(spin(v, 1, ry), 0, rx);
      const unit = Math.min(W, H) / 2 / 2.62;
      const project = (v: Vec): Vec => {
        const f = (unit * CAMERA) / (CAMERA - v[2]);
        return [W / 2 + v[0] * f, H / 2 - v[1] * f, f];
      };

      ctx.clearRect(0, 0, W, H);
      ctx.lineJoin = "round";
      const e: Vec = [0, 0, 0];
      e[move.axis] = 1;
      const eye = view(e)[2] * CAMERA; // position de la caméra le long de l'axe du mouvement
      // Trois tranches convexes, de la plus lointaine à la plus proche
      const slabs = [-1, 0, 1].sort((a, b) => Math.abs(b - eye) - Math.abs(a - eye));
      for (const slab of slabs) {
        const turn = (v: Vec) => view(slab === move.layer ? spin(v, move.axis, twist) : v);
        for (let axis = 0; axis < 3; axis++) for (const side of [-1, 1]) {
          const along = axis === move.axis;
          const b = (axis + 1) % 3, c = (axis + 2) % 3;
          const range = (a: number) => (a === move.axis ? [slab - 0.5, slab + 0.5] : [-1.5, 1.5]);
          const center: Vec = [0, 0, 0], n: Vec = [0, 0, 0];
          n[axis] = side;
          center[axis] = along ? slab + side * 0.5 : side * 1.5;
          if (!along) center[move.axis] = slab;
          const nv = turn(n), cv = turn(center);
          const toEye: Vec = [-cv[0], -cv[1], CAMERA - cv[2]];
          const facing = (nv[0] * toEye[0] + nv[1] * toEye[1] + nv[2] * toEye[2]) / Math.hypot(...toEye);
          if (facing <= 0) continue;

          // Face pleine bleu nuit, éclairée d'en haut à gauche comme le globe
          const light = Math.max(0, nv[0] * -0.45 + nv[1] * 0.7 + nv[2] * 0.45);
          const mix = (from: number, to: number) => Math.round(from + (to - from) * light);
          ctx.fillStyle = ctx.strokeStyle = `rgb(${mix(12, 44)},${mix(20, 60)},${mix(34, 96)})`;
          const [b0, b1] = range(b), [c0, c1] = range(c);
          ctx.beginPath();
          [[b0, c0], [b1, c0], [b1, c1], [b0, c1]].forEach(([vb, vc], i) => {
            const v: Vec = [0, 0, 0];
            v[axis] = center[axis]; v[b] = vb; v[c] = vc;
            const q = project(turn(v));
            if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]);
          });
          ctx.closePath(); ctx.fill();
          ctx.lineWidth = unit * 0.05; ctx.stroke();

          // Cases : seulement sur les faces extérieures du cube
          if (along && slab !== side) continue;
          for (const st of states[k]) {
            if (st.n[axis] !== side || st.p[move.axis] !== slab) continue;
            ctx.fillStyle = st.home === 2 ? VIVID : WHITE;
            ctx.globalAlpha = (st.home === 1 ? 0.34 : 1) * Math.min(1, 0.35 + facing * 1.6);
            ctx.beginPath();
            for (const db of DOTS) for (const dc of DOTS) {
              const v: Vec = [0, 0, 0];
              v[axis] = side * 1.5; v[b] = st.p[b] + db; v[c] = st.p[c] + dc;
              const q = project(turn(v)), r = q[2] * 0.046 * (0.45 + 0.55 * Math.min(1, facing * 1.3));
              ctx.moveTo(q[0] + r, q[1]); ctx.arc(q[0], q[1], r, 0, 7);
            }
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
      }
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = canvas.clientWidth * dpr; H = canvas.clientHeight * dpr;
      if (!W || !H) return;
      canvas.width = W; canvas.height = H;
      draw();
    };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      if (!visible) return;
      time += dt;
      yaw += (yawTo - yaw) * Math.min(1, dt * 4);
      tilt += (tiltTo - tilt) * Math.min(1, dt * 4);
      draw();
    };
    const onMove = (ev: PointerEvent) => {
      if (ev.pointerType !== "mouse") return;
      yawTo = (ev.clientX / window.innerWidth - 0.4) * 0.5;
      tiltTo = (ev.clientY / window.innerHeight - 0.5) * 0.3;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
    io.observe(canvas);
    const off = still ? stage.on("change", draw) : undefined;
    if (!still) {
      raf = requestAnimationFrame(tick);
      window.addEventListener("pointermove", onMove);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect(); off?.();
      window.removeEventListener("pointermove", onMove);
    };
  }, [stage, still]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none block ${className}`} />;
}
