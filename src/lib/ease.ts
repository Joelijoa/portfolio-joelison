const clamp = (v: number) => Math.min(1, Math.max(0, v));

export const cubicIn = (t: number) => t * t * t;
export const cubicOut = (t: number) => 1 - (1 - t) ** 3;
export const cubicInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
/** Avancement (0 à 1) d'une étape qui commence à `start` et dure `length`. */
export const step = (t: number, start: number, length: number) => clamp((t - start) / length);
