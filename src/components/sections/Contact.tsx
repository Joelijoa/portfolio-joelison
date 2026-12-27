import { contact, documentMeta, profile } from "@/lib/data";
import { Clause, DOC_GRID } from "@/components/doc/Clause";

const ROWS: { label: string; value: string; href?: string }[] = [
  { label: "Rédigé par",   value: `${profile.name}, consultante GRC junior` },
  { label: "Courriel",     value: contact.email, href: `mailto:${contact.email}` },
  { label: "LinkedIn",     value: "linkedin.com/in/joanna-joelison", href: contact.linkedin },
  { label: "GitHub",       value: "github.com/Joelijoa", href: contact.github },
  { label: "Localisation", value: contact.location },
  { label: "Diffusion",    value: "Libre, ce document peut être partagé" },
];

export default function Contact() {
  return (
    <Clause
      id="contact"
      number="6"
      title="Contact"
      intro="Pour une mission d'audit, un projet de mise en conformité ou une opportunité professionnelle."
    >
      <div className={DOC_GRID}>
        <div className="hidden md:block" />
        <div>
          <a
            href={`mailto:${contact.email}`}
            className="no-print group inline-block font-condensed font-bold text-ink leading-none tracking-tight text-[clamp(1.6rem,5vw,2.75rem)] underline decoration-2 underline-offset-[0.2em] decoration-audit hover:text-audit transition-colors break-all"
          >
            {contact.email}
          </a>

          <table className="mt-10 w-full border-collapse text-left">
            <caption className="text-left text-sm font-semibold text-ink pb-3">
              Contrôle du document
            </caption>
            <tbody>
              {ROWS.map(({ label, value, href }) => (
                <tr key={label} className="border-t border-rule last:border-b">
                  <th scope="row" className="py-3 pr-6 align-top font-normal text-sm text-ink-soft w-32 whitespace-nowrap">
                    {label}
                  </th>
                  <td className="py-3 text-ink break-words">
                    {href ? (
                      <a
                        href={href}
                        target={href.startsWith("http") ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        className="underline decoration-rule underline-offset-4 hover:decoration-ink"
                      >
                        {value}
                      </a>
                    ) : (
                      value
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <footer className={`${DOC_GRID} mt-20 text-sm text-ink-soft`}>
        <div className="hidden md:block" />
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-t-2 border-ink pt-3">
          <span>Fin du rapport {documentMeta.reference}</span>
          <span>&copy; 2026 {profile.name}</span>
        </div>
      </footer>
    </Clause>
  );
}
