/* Illustrations propres à chaque projet, dessinées en SVG à partir de son sujet.
   Le pseudo-aléatoire est déterministe pour que le rendu serveur et client concordent.
   Les classes pv-* animent l'illustration au survol de la carte (voir globals.css). */

const INK = "#0E1726";
const LINE = "#D5DCE5";
const CRITICAL = "#C8372D";
const MODERATE = "#D89A1E";
const LOW = "#2E8B5E";

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/* Annexe A de l'ISO 27001:2022 : 93 mesures en 4 thèmes.
   Le cadre (viewBox) est calculé au plus juste autour du contenu pour qu'il soit centré et occupe l'espace. */
function AuditVisual() {
  const themes = [
    { label: "Organisationnelles", count: 37 },
    { label: "Humaines", count: 8 },
    { label: "Physiques", count: 14 },
    { label: "Technologiques", count: 34 },
  ];
  const rnd = seeded(7);
  const size = 16, gap = 4, rows = 6, spacing = 30;
  const step = size + gap;

  let x0 = 0;
  const layout = themes.map((t) => {
    const cols = Math.ceil(t.count / rows);
    const block = { ...t, cols, x: x0 };
    x0 += cols * step - gap + spacing;
    return block;
  });
  const width = x0 - spacing;
  const gridH = rows * step - gap;
  const height = gridH + 46;

  return (
    <svg
      viewBox={`-6 -6 ${width + 12} ${height + 12}`}
      className="w-full h-full"
      role="img"
      aria-label="Les 93 mesures de l'annexe A de l'ISO 27001, réparties en 4 thèmes"
    >
      {layout.map((t) => (
        <g key={t.label} transform={`translate(${t.x} 0)`}>
          {Array.from({ length: t.count }).map((_, k) => {
            const r = rnd();
            const fill = r > 0.86 ? MODERATE : r > 0.08 ? LOW : CRITICAL;
            return (
              <rect
                key={k}
                className="pv-cell"
                style={{ transitionDelay: `${k * 9}ms` }}
                x={Math.floor(k / rows) * step}
                y={(k % rows) * step}
                width={size}
                height={size}
                rx={3}
                fill={fill}
                opacity={0.85}
              />
            );
          })}
          <text x={0} y={gridH + 22} fontSize={13} fill={INK} opacity={0.6}>{t.label}</text>
          <text x={0} y={gridH + 40} fontSize={14} fill={INK} fontWeight={700}>{t.count}</text>
        </g>
      ))}
    </svg>
  );
}

/* Flux d'alertes SIEM avec deux pics et une mise en quarantaine. */
function SiemVisual() {
  const rnd = seeded(21);
  const bars = Array.from({ length: 44 }, (_, i) => {
    const spike = i === 17 || i === 31;
    return { h: spike ? 92 : 12 + rnd() * 34, spike };
  });
  return (
    <svg viewBox="0 0 320 130" className="w-full h-full" role="img" aria-label="Volume d'alertes SIEM dans le temps, avec deux pics traités par mise en quarantaine">
      <line x1={0} y1={110} x2={320} y2={110} stroke={LINE} />
      {bars.map((b, i) => (
        <rect
          key={i}
          className={b.spike ? "pv-spike" : "pv-bar"}
          style={{ transitionDelay: `${i * 12}ms` }}
          x={i * 7.2}
          y={110 - b.h}
          width={4.5}
          height={b.h}
          rx={1.5}
          fill={b.spike ? CRITICAL : INK}
          opacity={b.spike ? 1 : 0.22}
        />
      ))}
      {[17, 31].map((i) => (
        <g key={i}>
          <line x1={i * 7.2 + 9} y1={14} x2={i * 7.2 + 9} y2={110} stroke={LOW} strokeDasharray="3 3" />
          <circle cx={i * 7.2 + 9} cy={14} r={4} fill={LOW} />
        </g>
      ))}
      <text x={0} y={126} fontSize={10} fill={INK} opacity={0.55}>Alertes</text>
      <text x={320} y={126} fontSize={10} fill={LOW} textAnchor="end">Quarantaine automatique</text>
    </svg>
  );
}

/* Extrait de mémoire avec octets marqués comme indicateurs de compromission. */
function DfirVisual() {
  const rnd = seeded(42);
  const rows = 5, cols = 10;
  const hex = () => Math.floor(rnd() * 256).toString(16).padStart(2, "0").toUpperCase();
  const iocs = new Set(["1-3", "1-4", "1-5", "3-6", "3-7", "4-1"]);
  return (
    <svg viewBox="0 0 320 130" className="w-full h-full" role="img" aria-label="Extrait de mémoire vive avec des indicateurs de compromission surlignés">
      {Array.from({ length: rows }).map((_, r) => (
        <g key={r}>
          <text x={0} y={18 + r * 23} fontSize={10} fill={INK} opacity={0.4} fontFamily="monospace">
            {`0x${(0x7ff0 + r * 16).toString(16)}`}
          </text>
          {Array.from({ length: cols }).map((_, c) => {
            const ioc = iocs.has(`${r}-${c}`);
            const x = 62 + c * 25.5;
            return (
              <g key={c}>
                {ioc && <rect className="pv-ioc" style={{ animationDelay: `${c * 90}ms` }} x={x - 3} y={5 + r * 23} width={22} height={17} rx={3} fill={MODERATE} opacity={0.25} />}
                <text x={x} y={18 + r * 23} fontSize={11} fontFamily="monospace" fill={ioc ? "#8A5A00" : INK} opacity={ioc ? 1 : 0.55} fontWeight={ioc ? 700 : 400}>
                  {hex()}
                </text>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

/* Chemin d'attaque du test d'intrusion. */
function PentestVisual() {
  const steps = ["Reconnaissance", "SMB 445", "MS17-010", "SYSTEM"];
  return (
    <svg viewBox="0 0 320 130" className="w-full h-full" role="img" aria-label="Chemin d'attaque : reconnaissance, port SMB, exploitation MS17-010, privilèges SYSTEM">
      {steps.map((s, i) => {
        const x = 46 + i * 76;
        const last = i === steps.length - 1;
        return (
          <g key={s}>
            {i > 0 && (
              <line className="pv-path" style={{ animationDelay: `${(i - 1) * 250}ms` }} x1={x - 76 + 14} y1={56} x2={x - 14} y2={56} stroke={INK} strokeOpacity={0.35} strokeWidth={2} markerEnd="url(#arrow)" />
            )}
            <circle className={last ? "pv-target" : undefined} cx={x} cy={56} r={last ? 14 : 10} fill={last ? CRITICAL : "#FFFFFF"} stroke={last ? CRITICAL : INK} strokeWidth={2} />
            <text x={x} y={96} fontSize={11} textAnchor="middle" fill={INK} fontWeight={last ? 700 : 500}>{s}</text>
          </g>
        );
      })}
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill={INK} fillOpacity={0.5} />
        </marker>
      </defs>
    </svg>
  );
}

/* Paquets réseau inspectés, dont un signalé par l'IDS. */
function IdsVisual() {
  const rnd = seeded(5);
  return (
    <svg viewBox="0 0 320 130" className="w-full h-full" role="img" aria-label="Flux de paquets réseau inspectés, avec un paquet suspect signalé">
      {[0, 1, 2].map((lane) => {
        const y = 28 + lane * 34;
        return (
          <g key={lane}>
            <line x1={0} y1={y} x2={320} y2={y} stroke={LINE} />
            <g className="pv-lane" style={{ transitionDelay: `${lane * 80}ms` }}>
            {Array.from({ length: 9 }).map((_, k) => {
              const x = 8 + k * 34 + rnd() * 14;
              const flagged = lane === 1 && k === 5;
              return flagged ? (
                <g key={k}>
                  <circle cx={x + 9} cy={y} r={15} fill="none" stroke={CRITICAL} strokeWidth={2} />
                  <rect x={x} y={y - 5} width={18} height={10} rx={2} fill={CRITICAL} />
                </g>
              ) : (
                <rect key={k} x={x} y={y - 4} width={14} height={8} rx={2} fill={INK} opacity={0.25} />
              );
            })}
            </g>
          </g>
        );
      })}
      <text x={320} y={126} fontSize={10} fill={CRITICAL} textAnchor="end">Signature détectée</text>
    </svg>
  );
}

const VISUALS: Record<string, () => JSX.Element> = {
  "audit-ssi-iso27001": AuditVisual,
  "siem-monitoring":    SiemVisual,
  "forensics-dfir":     DfirVisual,
  "pentest-ms17-010":   PentestVisual,
  "ids-system":         IdsVisual,
};

export default function ProjectVisual({ id }: { id: string }) {
  const Visual = VISUALS[id];
  return Visual ? <Visual /> : null;
}
