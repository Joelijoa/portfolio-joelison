import { skillGroups } from "@/lib/data";
import { Clause, DOC_GRID } from "@/components/doc/Clause";

const ref = (i: number) => `A.${i + 1}`;

export default function Skills() {
  return (
    <Clause
      id="skills"
      number="3"
      title="Déclaration d'applicabilité"
      intro="Comme dans une SoA ISO 27001 : chaque domaine de compétence est déclaré applicable et justifié par les missions où il a été mis en œuvre."
    >
      <div className={DOC_GRID}>
        <div className="hidden md:block" />

        {/* Desktop : tableau SoA */}
        <div className="hidden md:block xl:col-span-2 overflow-x-auto">
          <table className="w-full min-w-[46rem] border-collapse text-left text-[0.9375rem]">
            <thead>
              <tr className="border-y-2 border-ink text-sm">
                <th scope="col" className="py-3 pr-4 font-semibold w-14">Réf.</th>
                <th scope="col" className="py-3 pr-6 font-semibold w-[30%]">Domaine</th>
                <th scope="col" className="py-3 pr-6 font-semibold">Mesures mises en œuvre</th>
                <th scope="col" className="py-3 pr-6 font-semibold w-24">Applicable</th>
                <th scope="col" className="py-3 font-semibold w-[18%]">Justification</th>
              </tr>
            </thead>
            <tbody>
              {skillGroups.map((g, i) => (
                <tr key={g.category} className="border-b border-rule align-top">
                  <td className="py-5 pr-4 font-condensed font-semibold text-audit">{ref(i)}</td>
                  <th scope="row" className="py-5 pr-6 font-normal">
                    <span className="block font-semibold text-ink leading-snug">{g.category}</span>
                    <span className="block mt-1.5 text-sm text-ink-soft leading-relaxed">
                      {g.skills.join(", ")}
                    </span>
                  </th>
                  <td className="py-5 pr-6">
                    <ul className="space-y-2">
                      {g.practice.map((line) => (
                        <li key={line} className="leading-snug text-ink">{line}</li>
                      ))}
                    </ul>
                  </td>
                  <td className="py-5 pr-6 text-ink">
                    <span aria-hidden className="mr-1">✓</span>Oui
                  </td>
                  <td className="py-5 text-sm text-ink-soft leading-relaxed">
                    {g.appliedIn.join(", ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile : une fiche par domaine */}
        <div className="md:hidden border-t-2 border-ink">
          {skillGroups.map((g, i) => (
            <div key={g.category} className="py-6 border-b border-rule">
              <div className="flex items-baseline gap-3">
                <span className="font-condensed font-semibold text-audit">{ref(i)}</span>
                <h3 className="font-semibold text-ink leading-snug">{g.category}</h3>
              </div>
              <ul className="mt-3 space-y-1.5">
                {g.practice.map((line) => (
                  <li key={line} className="leading-snug text-ink">{line}</li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-ink-soft leading-relaxed">{g.skills.join(", ")}</p>
              <p className="mt-3 text-sm">
                <span className="font-medium text-ink">Applicable</span>
                <span className="text-ink-soft"> — mis en œuvre : {g.appliedIn.join(", ")}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </Clause>
  );
}
