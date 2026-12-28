/* Outils de dessin communs aux illustrations en points (cartes de risques et projets). */
export const VIVID = "#F0527D", WHITE = "#FFFFFF", CARD = "#18243C";
export const GOLDEN = Math.PI * (3 - Math.sqrt(5));

type Align = "left" | "center" | "right";
export type Pen = {
  ctx: CanvasRenderingContext2D;
  dot: (x: number, y: number, r: number, color?: string, alpha?: number) => void;
  /** Trace les points en attente, groupés par couleur : un seul remplissage par groupe. */
  flush: () => void;
  text: (s: string, x: number, y: number, color?: string, alpha?: number, align?: Align) => void;
  check: (x: number, y: number, size: number) => void;
};

/** `size` donne la taille des textes, relue à chaque tracé ; `base` la couleur par défaut (blanc sur fond sombre). */
export function createPen(ctx: CanvasRenderingContext2D, size: () => number, base = WHITE): Pen {
  const font = getComputedStyle(document.body).fontFamily;
  const batches = new Map<string, { color: string; alpha: number; dots: number[] }>();
  return {
    ctx,
    dot: (x, y, r, color = base, alpha = 1) => {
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
    text: (s, x, y, color = base, alpha = 1, align = "left") => {
      if (alpha <= 0) return;
      ctx.globalAlpha = alpha; ctx.fillStyle = color;
      ctx.font = `600 ${size()}px ${font}`; ctx.textAlign = align; ctx.textBaseline = "middle";
      ctx.fillText(s, x, y);
      ctx.globalAlpha = 1;
    },
    check: (x, y, s) => {
      ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
      ctx.strokeStyle = CARD; ctx.lineWidth = s * 0.2;
      ctx.beginPath(); ctx.moveTo(x - s * 0.42, y); ctx.lineTo(x - s * 0.1, y + s * 0.34); ctx.lineTo(x + s * 0.46, y - s * 0.34); ctx.stroke();
    },
  };
}
