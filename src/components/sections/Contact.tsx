"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { contact } from "@/lib/data";
import Block, { Container } from "@/components/ui/Block";
import Pill from "@/components/ui/Pill";

const NEEDS = [
  { id: "audit",       label: "Audit de sécurité",           subject: "Demande d'audit de sécurité" },
  { id: "conformite",  label: "Mise en conformité",          subject: "Projet de mise en conformité (ISO 27001 / DNSSI)" },
  { id: "risques",     label: "Analyse de risques",          subject: "Demande d'analyse de risques" },
  { id: "recrutement", label: "Opportunité professionnelle", subject: "Opportunité professionnelle" },
  { id: "autre",       label: "Autre sujet",                 subject: "Prise de contact" },
];

export default function Contact() {
  const reduce = useReducedMotion();
  const [need, setNeed]       = useState(NEEDS[0].id);
  const [name, setName]       = useState("");
  const [org, setOrg]         = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied]   = useState(false);

  const current = NEEDS.find((n) => n.id === need)!;
  const subject = org ? `${current.subject} — ${org}` : current.subject;

  const send = (e: React.FormEvent) => {
    e.preventDefault();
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
    <Block id="contact" tone="accent" prev="surface">
      <Container className="py-24 md:py-36">
        <motion.h2
          initial={reduce ? false : { opacity: 0, scale: 0.92 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
          className="display text-center text-[clamp(3.2rem,10vw,8.5rem)]"
        >
          Parlons-en.
        </motion.h2>
        <p className="mt-6 text-center text-lg text-paper/80">
          Précisez votre besoin : votre messagerie s&apos;ouvrira avec une demande déjà rédigée.
        </p>

        <div className="mt-16 md:mt-20 grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-12 lg:gap-16 max-w-6xl mx-auto">
          <form onSubmit={send}>
            <fieldset>
              <legend className="font-semibold">Votre besoin</legend>
              <div className="mt-4 flex flex-wrap gap-2">
                {NEEDS.map((n) => (
                  <label
                    key={n.id}
                    className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-paper ${
                      need === n.id ? "bg-paper text-accent border-paper font-semibold" : "border-paper/40 hover:border-paper"
                    }`}
                  >
                    <input type="radio" name="need" value={n.id} checked={need === n.id} onChange={() => setNeed(n.id)} className="sr-only" />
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
              <Pill type="submit" variant="light">Préparer l&apos;email</Pill>
              <p className="text-sm text-paper/70">Objet : {subject}</p>
            </div>
          </form>

          <div className="flex flex-col">
            <p className="text-sm text-paper/70">Ou directement</p>
            <p className="mt-2 font-bold text-[clamp(1.15rem,1.9vw,1.5rem)] leading-tight [overflow-wrap:anywhere]">{contact.email}</p>
            <button
              onClick={copyEmail}
              className="mt-4 self-start rounded-full border border-paper/40 px-4 py-2 text-sm font-semibold hover:bg-paper hover:text-accent transition-colors"
            >
              {copied ? "Adresse copiée" : "Copier l'adresse"}
            </button>
            <ul className="mt-10 space-y-4">
              {[
                { label: "LinkedIn", value: "linkedin.com/in/joanna-joelison", href: contact.linkedin },
                { label: "GitHub",   value: "github.com/Joelijoa",             href: contact.github },
              ].map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="flex items-baseline justify-between gap-4 border-b border-paper/25 pb-4 hover:opacity-80 transition-opacity">
                    <span className="font-semibold">{l.label}</span>
                    <span className="text-paper/70">{l.value}</span>
                  </a>
                </li>
              ))}
              <li className="flex items-baseline justify-between gap-4 border-b border-paper/25 pb-4">
                <span className="font-semibold">Localisation</span>
                <span className="text-paper/70">{contact.location}</span>
              </li>
            </ul>
          </div>
        </div>
      </Container>
    </Block>
  );
}
