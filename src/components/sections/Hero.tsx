"use client";

import { motion, useReducedMotion } from "framer-motion";
import { contact, documentMeta, profile } from "@/lib/data";
import { Clause, DOC_GRID, MarginNote } from "@/components/doc/Clause";

const CONTROL_FIELDS: [string, string][] = [
  ["Référence",      documentMeta.reference],
  ["Version",        documentMeta.version],
  ["Date",           documentMeta.date],
  ["Classification", documentMeta.classification],
];

const KEY_FACTS: [string, string][] = [
  ["Poste actuel",  profile.currentRole],
  ["Domaine",       "Gouvernance, risques et conformité des SI"],
  ["Référentiels",  "ISO 27001, DNSSI, EBIOS RM, NIST SP 800-207"],
  ["Formation",     `${profile.degree} (ISMAGI, 2026)`],
  ["Localisation",  profile.location],
];

function Stamp() {
  const reduce = useReducedMotion();
  return (
    <motion.div
      aria-label="Tampon : conforme"
      initial={reduce ? false : { opacity: 0, scale: 1.8, rotate: -2 }}
      animate={{ opacity: 0.92, scale: 1, rotate: -9 }}
      transition={{ delay: 0.7, duration: 0.28, ease: [0.2, 0.9, 0.3, 1.2] }}
      className="stamp inline-flex flex-col items-center px-5 py-3 md:px-7 md:py-4 select-none"
    >
      <span className="font-condensed font-bold uppercase tracking-[0.12em] leading-none text-[1.75rem] md:text-[2.6rem]">
        Conforme
      </span>
      <span className="mt-1.5 font-condensed font-semibold text-[0.7rem] md:text-xs tracking-wide">
        ISO 27001 / DNSSI
      </span>
      <span className="font-condensed font-medium text-[0.7rem] md:text-xs">
        {documentMeta.date}
      </span>
    </motion.div>
  );
}

export default function Hero() {
  return (
    <>
      {/* ── Page de garde ── */}
      <div id="hero" className="pt-24 md:pt-28 pb-16 md:pb-24">
        {/* Bloc de contrôle documentaire */}
        <dl className="grid grid-cols-2 md:grid-cols-4 border border-rule text-sm">
          {CONTROL_FIELDS.map(([label, value], i) => (
            <div
              key={label}
              className={`px-4 py-3 border-rule ${i % 2 === 1 ? "border-l" : ""} ${i >= 2 ? "border-t md:border-t-0" : ""} ${i === 2 ? "md:border-l" : ""}`}
            >
              <dt className="text-ink-soft text-xs">{label}</dt>
              <dd className="font-medium text-ink mt-0.5">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="relative mt-16 md:mt-24">
          <p className="text-ink-soft text-base md:text-lg">
            Rapport d&apos;évaluation du profil professionnel de
          </p>
          <h1 className="mt-3 font-condensed font-bold text-ink tracking-[-0.02em] leading-[0.88] text-[clamp(3.4rem,11.5vw,9.75rem)]">
            Joelison Joanna
            <br />
            Voninjohary
          </h1>
          <p className="mt-8 max-w-[34rem] text-lg md:text-xl leading-snug text-ink">
            Consultante GRC junior, spécialisée en sécurité de l&apos;information
            et en conformité des systèmes d&apos;information.
          </p>

          <div className="mt-10 md:mt-0 md:absolute md:right-2 md:bottom-2 lg:right-8">
            <Stamp />
          </div>
        </div>
      </div>

      {/* ── §1 Synthèse ── */}
      <Clause id="synthese" number="1" title="Synthèse">
        <div className={DOC_GRID}>
          <div className="hidden md:block" />
          <div>
            <p className="text-xl md:text-[1.375rem] leading-[1.5] text-ink">
              {profile.pitch}
            </p>

            <dl className="mt-10 border-t border-rule">
              {KEY_FACTS.map(([label, value]) => (
                <div key={label} className="grid grid-cols-1 sm:grid-cols-[9rem_1fr] gap-x-6 gap-y-0.5 py-3 border-b border-rule">
                  <dt className="text-ink-soft text-sm">{label}</dt>
                  <dd className="text-ink">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="no-print mt-10 flex flex-wrap gap-3">
              <a
                href="#contact"
                className="bg-ink text-sheet px-5 py-3 font-medium hover:bg-audit transition-colors"
              >
                Me contacter
              </a>
              <a
                href={contact.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-ink px-5 py-3 font-medium hover:bg-ink hover:text-sheet transition-colors"
              >
                Voir mon profil LinkedIn
              </a>
            </div>
          </div>
          <MarginNote>
            En poste chez DATAPROTECT depuis septembre 2026, après six mois de stage
            de fin d&apos;études au sein de son pôle GRC.
          </MarginNote>
        </div>
      </Clause>
    </>
  );
}
