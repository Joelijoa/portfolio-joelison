"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { contact } from "@/lib/data";
import Block, { Container } from "@/components/ui/Block";
import Waves from "@/components/ui/Waves";

const NEEDS = [
  { id: "audit",       label: "Audit de sécurité",           subject: "Demande d'audit de sécurité" },
  { id: "conformite",  label: "Mise en conformité",          subject: "Projet de mise en conformité (ISO 27001 / DNSSI)" },
  { id: "risques",     label: "Analyse de risques",          subject: "Demande d'analyse de risques" },
  { id: "recrutement", label: "Opportunité professionnelle", subject: "Opportunité professionnelle" },
  { id: "autre",       label: "Autre sujet",                 subject: "Prise de contact" },
];

/* En-tête d'étape numérotée du formulaire. */
function Step({ n, title, done }: { n: string; title: string; done: boolean }) {
  return (
    <legend className="flex items-center gap-3 font-semibold">
      <span
        className={`grid place-items-center w-8 h-8 rounded-full text-sm tabular transition-colors duration-300 ${
          done ? "bg-paper text-accent" : "border border-paper/40 text-paper/80"
        }`}
      >
        {done ? "✓" : n}
      </span>
      {title}
    </legend>
  );
}

export default function Contact() {
  const reduce = useReducedMotion();
  const [need, setNeed]       = useState<string | null>(null);
  const [name, setName]       = useState("");
  const [org, setOrg]         = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied]   = useState(false);

  const current = NEEDS.find((n) => n.id === need);
  const subject = current ? (org ? `${current.subject} — ${org}` : current.subject) : "";

  // Progression : besoin choisi, coordonnées renseignées, message écrit.
  const steps = [!!need, name.trim().length > 1, message.trim().length > 10];
  const completed = steps.filter(Boolean).length;

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return;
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

  const field = "w-full rounded-2xl bg-paper text-ink px-4 py-3.5 outline-none border-2 border-transparent focus:border-ink transition-colors";

  return (
    <Block id="contact" tone="accent" prev="surface" className="relative overflow-hidden">
      {/* Vagues fines qui dérivent sur le fond bordeaux */}
      <Waves color="#FFFFFF" opacity={0.12} />

      <Container className="relative py-24 md:py-32 flex flex-col items-center text-center">
        <motion.h2
          initial={reduce ? false : { opacity: 0, scale: 0.92 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
          className="display text-[clamp(2.75rem,6vw,5rem)]"
        >
          Parlons-en.
        </motion.h2>
        <p className="mt-5 text-lg text-paper/80 max-w-xl">
          Trois étapes, et votre messagerie s&apos;ouvre avec une demande déjà rédigée.
        </p>

        {/* Formulaire en trois étapes, centré */}
        <form onSubmit={send} className="mt-14 w-full max-w-3xl text-left">
          {/* Ligne de progression */}
          <div className="mb-10 flex items-center gap-4">
            <div className="relative h-1 flex-1 rounded-full bg-paper/20 overflow-hidden">
              <motion.div
                className="absolute inset-y-0 left-0 rounded-full bg-paper"
                animate={{ width: `${(completed / steps.length) * 100}%` }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            </div>
            <span className="text-sm text-paper/75 tabular whitespace-nowrap">{completed}/{steps.length} étapes</span>
          </div>

          <fieldset>
            <Step n="01" title="Votre besoin" done={steps[0]} />
            <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {NEEDS.map((n) => (
                <label
                  key={n.id}
                  className={`cursor-pointer rounded-2xl border px-4 py-3.5 font-medium transition-all duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-paper ${
                    need === n.id ? "bg-paper text-accent border-paper -translate-y-0.5 shadow-[0_14px_30px_-18px_rgba(14,23,38,0.6)]" : "border-paper/30 hover:border-paper hover:bg-paper/[0.06]"
                  }`}
                >
                  <input type="radio" name="need" value={n.id} checked={need === n.id} onChange={() => setNeed(n.id)} className="sr-only" />
                  {n.label}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-10">
            <Step n="02" title="Vous" done={steps[1]} />
            <div className="mt-4 grid sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-sm text-paper/75">Votre nom</span>
                <input value={name} onChange={(e) => setName(e.target.value)} className={`${field} mt-1.5`} autoComplete="name" />
              </label>
              <label className="block">
                <span className="text-sm text-paper/75">Organisation (facultatif)</span>
                <input value={org} onChange={(e) => setOrg(e.target.value)} className={`${field} mt-1.5`} autoComplete="organization" />
              </label>
            </div>
          </fieldset>

          <fieldset className="mt-10">
            <Step n="03" title="Votre message" done={steps[2]} />
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              placeholder="Contexte, périmètre, échéance…"
              aria-label="Votre message"
              className={`${field} mt-4 resize-y`}
            />
          </fieldset>

          <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-paper/70 min-h-[1.25rem]">
              {current ? <>Objet : <span className="text-paper">{subject}</span></> : "Choisissez d'abord votre besoin."}
            </p>
            <button
              type="submit"
              disabled={!current}
              className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-paper text-accent px-6 py-3.5 font-semibold transition-all hover:bg-ink hover:text-paper disabled:opacity-40 disabled:pointer-events-none"
            >
              Préparer l&apos;email
              <svg aria-hidden viewBox="0 0 12 12" className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <path d="M3 9 L9 3 M4 3 H9 V8" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </form>

        {/* Coordonnées directes, en bandeau */}
        <div className="mt-20 w-full grid sm:grid-cols-2 lg:grid-cols-4 border-t border-paper/20 text-left">
          <div className="py-6 lg:pr-6">
            <p className="text-sm text-paper/60">Email</p>
            <p className="mt-1 font-semibold [overflow-wrap:anywhere]">{contact.email}</p>
            <button onClick={copyEmail} className="mt-2 text-sm font-semibold underline underline-offset-4 decoration-paper/40 hover:decoration-paper">
              {copied ? "Adresse copiée" : "Copier l'adresse"}
            </button>
          </div>
          {[
            { label: "LinkedIn", value: "joanna-joelison", href: contact.linkedin },
            { label: "GitHub",   value: "Joelijoa",        href: contact.github },
          ].map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group py-6 lg:px-6 lg:border-l border-paper/20 hover:bg-paper/[0.05] transition-colors"
            >
              <p className="text-sm text-paper/60">{l.label}</p>
              <p className="mt-1 font-semibold flex items-center gap-2">
                {l.value}
                <svg aria-hidden viewBox="0 0 12 12" className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <path d="M3 9 L9 3 M4 3 H9 V8" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </p>
            </a>
          ))}
          <div className="py-6 lg:pl-6 lg:border-l border-paper/20">
            <p className="text-sm text-paper/60">Localisation</p>
            <p className="mt-1 font-semibold">{contact.location}</p>
          </div>
        </div>
      </Container>
    </Block>
  );
}
