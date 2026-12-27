import { education, languages } from "@/lib/data";
import type { Education as EducationItem } from "@/lib/data";
import Block, { Container, Kicker } from "@/components/ui/Block";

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
    <Block id="education" tone="surface" prev="paper">
      <Container className="py-24 md:py-32">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <Kicker>Formation</Kicker>
            <h2 className="mt-4 display text-[clamp(3rem,8vw,7rem)]">Les bases<br />et la suite.</h2>
          </div>
          <p className="text-muted max-w-xs md:text-right">
            Un socle d&apos;ingénieure, complété par une formation continue centrée sur la conformité.
          </p>
        </div>

        <div className="mt-16 grid md:grid-cols-2 gap-8 md:gap-10 max-w-5xl mx-auto">
          {education.map((item, i) => (
            <article
              key={item.id}
              className={`rounded-[2rem] bg-paper p-8 md:p-10 shadow-[0_30px_60px_-35px_rgba(14,23,38,0.4)] transition-transform duration-500 hover:rotate-0 ${
                i % 2 === 0 ? "md:-rotate-2" : "md:rotate-2 md:mt-10"
              }`}
            >
              {item.progress !== undefined ? <ProgressRing value={item.progress} /> : <Seal item={item} />}
              <p className={`mt-8 text-sm font-semibold ${item.status === "En cours" ? "text-moderate" : "text-accent"}`}>
                {item.status}, {item.period}
              </p>
              <h3 className="mt-2 display text-3xl md:text-4xl">{item.title}</h3>
              <p className="mt-3 text-ink/85">{item.specialty}</p>
              <p className="text-muted">{item.school}</p>
            </article>
          ))}
        </div>

        <div className="mt-16 flex flex-wrap justify-center items-baseline gap-x-10 gap-y-3">
          <p className="font-semibold">Langues</p>
          {languages.map(([lang, lvl]) => (
            <p key={lang}>
              {lang} <span className="text-muted">{lvl}</span>
            </p>
          ))}
        </div>
      </Container>
    </Block>
  );
}
