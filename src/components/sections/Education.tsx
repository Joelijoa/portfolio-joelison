import { education, languages } from "@/lib/data";
import Section from "@/components/ui/Section";

export default function Education() {
  return (
    <Section id="education" title="Formation">
      <div className="grid md:grid-cols-2 gap-5">
        {education.map((item) => (
          <article key={item.id} className="rounded-2xl border border-line p-6 md:p-8">
            <p className="text-sm text-haze tabular">
              {item.period}
              {item.status === "En cours" ? (
                <span className="text-moderate">, en cours</span>
              ) : (
                <span className="text-low">, obtenu</span>
              )}
            </p>
            <h3 className="mt-2 text-xl md:text-2xl font-semibold leading-tight">{item.title}</h3>
            <p className="mt-1 text-mist/90">{item.specialty}</p>
            <p className="text-haze">{item.school}</p>

            {item.progress !== undefined && (
              <div className="mt-6">
                <div
                  role="progressbar"
                  aria-valuenow={item.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Progression de la formation"
                  className="h-1.5 rounded-full bg-line overflow-hidden"
                >
                  <div className="h-full rounded-full bg-moderate" style={{ width: `${item.progress}%` }} />
                </div>
                <p className="mt-2 text-sm text-haze tabular">{item.progress} % réalisés</p>
              </div>
            )}
          </article>
        ))}
      </div>

      <p className="mt-8 text-haze">
        Langues :{" "}
        {languages.map(([lang, lvl], i) => (
          <span key={lang}>
            <span className="text-mist">{lang}</span> ({lvl}){i < languages.length - 1 ? ", " : ""}
          </span>
        ))}
      </p>
    </Section>
  );
}
