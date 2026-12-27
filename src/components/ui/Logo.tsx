/* Logo « Maillon » : deux arcs imbriqués.
   - variant "badge" : version d'origine, sur fond bleu nuit arrondi (favicon, usages isolés) ;
   - sans fond : les couleurs des arcs s'adaptent au fond de la section qu'il survole. */
export type LogoTone = "paper" | "surface" | "mist" | "accent" | "ink";

const ARCS: Record<LogoTone, [string, string]> = {
  paper:   ["#9D1F45", "#0E1726"],
  surface: ["#9D1F45", "#0E1726"],
  mist:    ["#9D1F45", "#0E1726"],
  accent:  ["#FFFFFF", "#0E1726"],
  ink:     ["#C23A63", "#FFFFFF"],
};

export default function Logo({
  className = "w-9 h-9",
  tone = "paper",
  badge = false,
}: {
  className?: string;
  tone?: LogoTone;
  badge?: boolean;
}) {
  const [first, second] = badge ? ["#9D1F45", "#FFFFFF"] : ARCS[tone];
  return (
    <svg viewBox={badge ? "0 0 512 512" : "84 84 344 344"} className={className} role="img" aria-label="Maillon, logo de Joanna Joelison">
      {badge && <rect width="512" height="512" rx="120" fill="#0E1726" />}
      <path className="transition-[fill] duration-300" fill={first} d="M184 302V210A117 117 0 0 1 418 210V256H364V210A63 63 0 0 0 238 210V302A27 27 0 0 1 184 302Z" />
      <path className="transition-[fill] duration-300" fill={second} d="M328 210V302A117 117 0 0 1 94 302V256H148V302A63 63 0 0 0 274 302V210A27 27 0 0 1 328 210Z" />
    </svg>
  );
}
