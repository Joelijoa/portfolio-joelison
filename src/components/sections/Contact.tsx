import { contact, profile } from "@/lib/data";
import Section from "@/components/ui/Section";

const LINKS = [
  { label: "LinkedIn", value: "linkedin.com/in/joanna-joelison", href: contact.linkedin },
  { label: "GitHub",   value: "github.com/Joelijoa",             href: contact.github },
];

export default function Contact() {
  return (
    <Section
      id="contact"
      title="Contact"
      intro="Une mission d'audit, un projet de mise en conformité ou une opportunité ? Écrivez-moi."
    >
      <a
        href={`mailto:${contact.email}`}
        className="wide inline-block font-bold leading-tight text-[clamp(1.4rem,4.2vw,3rem)] underline decoration-2 underline-offset-[0.25em] decoration-low hover:text-low transition-colors break-all"
      >
        {contact.email}
      </a>

      <ul className="mt-12 grid sm:grid-cols-3 gap-6 border-t border-line pt-8">
        {LINKS.map(({ label, value, href }) => (
          <li key={label}>
            <p className="text-sm text-haze">{label}</p>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block underline underline-offset-4 decoration-line hover:decoration-mist"
            >
              {value}
            </a>
          </li>
        ))}
        <li>
          <p className="text-sm text-haze">Localisation</p>
          <p className="mt-1">{contact.location}</p>
        </li>
      </ul>

      <footer className="mt-24 pt-6 border-t border-line flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm text-haze">
        <span>&copy; 2026 {profile.name}</span>
        <span>{profile.headline}, {profile.location}</span>
      </footer>
    </Section>
  );
}
