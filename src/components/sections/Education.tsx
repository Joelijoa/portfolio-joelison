import { education, languages } from "@/lib/data";
import type { Education as EducationItem } from "@/lib/data";
import Section from "@/components/ui/Section";

/* Sceau circulaire du diplôme, texte disposé sur le pourtour. */
function Seal({ item }: { item: EducationItem }) {
  const ring = `${item.title} · ${item.school} · ${item.period} · `;
  return (
    <svg viewBox="0 0 200 200" className="w-40 h-40 md:w-48 md:h-48 shrink-0" role="img" aria-label={`${item.title}, ${item.school}, ${item.period}`}>
      <defs>
        <path id="seal-ring" d="M 100 100 m -78 0 a 78 78 0 1 1 156 0 a 78 78 0 1 1 -156 0" />
      </defs>
      <circle cx={100} cy={100} r={96} fill="none" stroke="#0E1726" strokeWidth={1.5} />
      <circle cx={100} cy={100} r={64} fill="none" stroke="#0E1726" strokeWidth={1} strokeDasharray="2 3" />
      <text fontSize={11.5} fontWeight={600} letterSpacing={1.2} fill="#0E1726">
        <textPath href="#seal-ring" textLength={485} lengthAdjust="spacing">{ring.toUpperCase()}</textPath>
      </text>
      <text x={100} y={92} textAnchor="middle" fontSize={30} fontWeight={800} fill="#9E1F45" style={{ fontStretch: "125%" }}>
        {item.period}
      </text>
      <text x={100} y={116} textAnchor="middle" fontSize={10.5} fill="#5A6A82">Ingénieure</text>
      <text x={100} y={130} textAnchor="middle" fontSize={10.5} fill="#5A6A82">d&apos;État</text>
    </svg>
  );
}

/* Anneau de progression d'une formation en cours. */
function ProgressRing({ value }: { value: number }) {
  const r = 70;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 180 180" className="w-40 h-40 md:w-48 md:h-48 shrink-0" role="img" aria-label={`Progression : ${value} %`}>
      <circle cx={90} cy={90} r={r} fill="none" stroke="#E1E6ED" strokeWidth={12} />
      <circle
        cx={90}
        cy={90}
        r={r}
        fill="none"
        stroke="#D89A1E"
        strokeWidth={12}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value / 100)}
        transform="rotate(-90 90 90)"
      />
      <text x={90} y={96} textAnchor="middle" fontSize={34} fontWeight={800} fill="#0E1726" style={{ fontStretch: "125%" }}>
        {value}%
      </text>
      <text x={90} y={118} textAnchor="middle" fontSize={11} fill="#5A6A82">réalisés</text>
    </svg>
  );
}

export default function Education() {
  return (
    <Section id="education" title="Formation" layout="split" intro="Un socle d'ingénieure, complété par une formation continue centrée sur la conformité.">
      <div className="grid lg:grid-cols-2 border-t-2 border-ink lg:divide-x divide-line">
        {education.map((item) => (
          <article key={item.id} className="py-10 lg:px-10 first:lg:pl-0 last:lg:pr-0 border-b lg:border-b-0 border-line flex flex-col sm:flex-row sm:items-center gap-6 md:gap-10">
            {item.progress !== undefined ? <ProgressRing value={item.progress} /> : <Seal item={item} />}
            <div>
              <p className={`text-sm font-semibold ${item.status === "En cours" ? "text-moderate" : "text-accent"}`}>
                {item.status}
              </p>
              <h3 className="mt-1.5 text-xl md:text-2xl font-semibold leading-tight">{item.title}</h3>
              <p className="mt-2 text-ink/85">{item.specialty}</p>
              <p className="text-muted">{item.school}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="pt-8 lg:border-t border-line flex flex-wrap items-baseline gap-x-10 gap-y-3">
        <p className="font-semibold">Langues</p>
        {languages.map(([lang, lvl]) => (
          <p key={lang}>
            {lang} <span className="text-muted">{lvl}</span>
          </p>
        ))}
      </div>
    </Section>
  );
}
