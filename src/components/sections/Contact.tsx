"use client";

import { useState } from "react";
import { contact, profile } from "@/lib/data";
import Section from "@/components/ui/Section";

const NEEDS = [
  { id: "audit",       label: "Audit de sécurité",     subject: "Demande d'audit de sécurité" },
  { id: "conformite",  label: "Mise en conformité",    subject: "Projet de mise en conformité (ISO 27001 / DNSSI)" },
  { id: "risques",     label: "Analyse de risques",    subject: "Demande d'analyse de risques" },
  { id: "recrutement", label: "Opportunité professionnelle", subject: "Opportunité professionnelle" },
  { id: "autre",       label: "Autre sujet",           subject: "Prise de contact" },
];

export default function Contact() {
  const [need, setNeed]       = useState(NEEDS[0].id);
  const [name, setName]       = useState("");
  const [org, setOrg]         = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied]   = useState(false);

  const current = NEEDS.find((n) => n.id === need)!;

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = org ? `${current.subject} — ${org}` : current.subject;
    const body = [
      "Bonjour Joanna,",
      "",
      message || "[Décrivez votre besoin]",
      "",
      name ? `${name}${org ? `, ${org}` : ""}` : "",
    ].join("\n");
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const field = "w-full rounded-xl border border-line bg-paper px-4 py-3 outline-none focus:border-ink transition-colors";

  return (
    <Section
      id="contact"
      title="Contact"
      intro="Précisez votre besoin : votre messagerie s'ouvrira avec une demande déjà structurée."
    >
      <div className="grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-10 lg:gap-16">
        <form onSubmit={send} className="rounded-3xl bg-surface p-6 md:p-8">
          <fieldset>
            <legend className="font-semibold">Votre besoin</legend>
            <div className="mt-4 flex flex-wrap gap-2">
              {NEEDS.map((n) => (
                <label
                  key={n.id}
                  className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-high ${
                    need === n.id ? "bg-ink text-paper border-ink" : "bg-paper border-line hover:border-ink"
                  }`}
                >
                  <input
                    type="radio"
                    name="need"
                    value={n.id}
                    checked={need === n.id}
                    onChange={() => setNeed(n.id)}
                    className="sr-only"
                  />
                  {n.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-6 grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-sm font-medium">Votre nom</span>
              <input value={name} onChange={(e) => setName(e.target.value)} className={`${field} mt-1.5`} autoComplete="name" />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Organisation</span>
              <input value={org} onChange={(e) => setOrg(e.target.value)} className={`${field} mt-1.5`} autoComplete="organization" />
            </label>
          </div>
          <label className="block mt-4">
            <span className="text-sm font-medium">Message</span>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              placeholder="Contexte, périmètre, échéance…"
              className={`${field} mt-1.5 resize-y`}
            />
          </label>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button type="submit" className="rounded-full bg-ink text-paper px-6 py-3 font-semibold hover:bg-accent transition-colors">
              Préparer l&apos;email
            </button>
            <p className="text-sm text-muted">Objet : {org ? `${current.subject} — ${org}` : current.subject}</p>
          </div>
        </form>

        <div className="flex flex-col">
          <p className="text-sm text-muted">Ou directement</p>
          <p className="mt-2 font-bold text-[clamp(1.15rem,1.9vw,1.5rem)] leading-tight [overflow-wrap:anywhere]">{contact.email}</p>
          <button
            onClick={copyEmail}
            className="mt-4 self-start rounded-full border border-line px-4 py-2 text-sm font-semibold hover:border-ink transition-colors"
          >
            {copied ? "Adresse copiée" : "Copier l'adresse"}
          </button>

          <ul className="mt-10 space-y-4">
            <li>
              <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-baseline justify-between gap-4 border-b border-line pb-4 hover:text-accent transition-colors">
                <span className="font-semibold">LinkedIn</span>
                <span className="text-muted">linkedin.com/in/joanna-joelison</span>
              </a>
            </li>
            <li>
              <a href={contact.github} target="_blank" rel="noopener noreferrer" className="flex items-baseline justify-between gap-4 border-b border-line pb-4 hover:text-accent transition-colors">
                <span className="font-semibold">GitHub</span>
                <span className="text-muted">github.com/Joelijoa</span>
              </a>
            </li>
            <li className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
              <span className="font-semibold">Localisation</span>
              <span className="text-muted">{contact.location}</span>
            </li>
          </ul>
        </div>
      </div>

      <footer className="mt-24 pt-6 border-t border-line flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm text-muted">
        <span>&copy; 2026 {profile.name}</span>
        <span>{profile.headline}, {profile.location}</span>
      </footer>
    </Section>
  );
}
