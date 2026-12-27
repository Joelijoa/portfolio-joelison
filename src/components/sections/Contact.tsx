"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { contact } from "@/lib/data";
import { onOpenContact } from "@/lib/focus";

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
        className={`grid place-items-center w-7 h-7 rounded-full text-xs tabular transition-colors duration-300 ${
          done ? "bg-accent text-paper" : "border border-line text-muted"
        }`}
      >
        {done ? "✓" : n}
      </span>
      {title}
    </legend>
  );
}

/* Contenu du panneau : formulaire en trois étapes et coordonnées directes. */
function ContactForm() {
  const [need, setNeed]       = useState<string | null>(null);
  const [name, setName]       = useState("");
  const [org, setOrg]         = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied]   = useState(false);

  const current = NEEDS.find((n) => n.id === need);
  const subject = current ? (org ? `${current.subject} — ${org}` : current.subject) : "";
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

  const field = "w-full rounded-xl bg-surface text-ink px-4 py-3 outline-none border-2 border-transparent focus:border-ink transition-colors";

  return (
    <>
      <h2 className="display text-4xl md:text-5xl">Parlons-en.</h2>
      <p className="mt-3 text-muted">Trois étapes, et votre messagerie s&apos;ouvre avec une demande déjà rédigée.</p>

      {/* Ligne de progression */}
      <div className="mt-8 flex items-center gap-4">
        <div className="relative h-1 flex-1 rounded-full bg-line overflow-hidden">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full bg-accent"
            animate={{ width: `${(completed / steps.length) * 100}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
        <span className="text-sm text-muted tabular whitespace-nowrap">{completed}/{steps.length} étapes</span>
      </div>

      <form onSubmit={send} className="mt-8">
        <fieldset>
          <Step n="01" title="Votre besoin" done={steps[0]} />
          <div className="mt-3 grid sm:grid-cols-2 gap-2">
            {NEEDS.map((n) => (
              <label
                key={n.id}
                className={`cursor-pointer rounded-xl border px-3.5 py-3 text-sm font-medium transition-all duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${
                  need === n.id ? "bg-accent text-paper border-accent" : "border-line hover:border-ink"
                }`}
              >
                <input type="radio" name="need" value={n.id} checked={need === n.id} onChange={() => setNeed(n.id)} className="sr-only" />
                {n.label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-8">
          <Step n="02" title="Vous" done={steps[1]} />
          <div className="mt-3 grid sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-sm text-muted">Votre nom</span>
              <input value={name} onChange={(e) => setName(e.target.value)} className={`${field} mt-1`} autoComplete="name" />
            </label>
            <label className="block">
              <span className="text-sm text-muted">Organisation (facultatif)</span>
              <input value={org} onChange={(e) => setOrg(e.target.value)} className={`${field} mt-1`} autoComplete="organization" />
            </label>
          </div>
        </fieldset>

        <fieldset className="mt-8">
          <Step n="03" title="Votre message" done={steps[2]} />
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            placeholder="Contexte, périmètre, échéance…"
            aria-label="Votre message"
            className={`${field} mt-3 resize-y`}
          />
        </fieldset>

        <p className="mt-5 text-sm text-muted min-h-[1.25rem]">
          {current ? <>Objet : <span className="text-ink">{subject}</span></> : "Choisissez d'abord votre besoin."}
        </p>
        <button
          type="submit"
          disabled={!current}
          className="group mt-3 w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-ink text-paper px-6 py-3.5 font-semibold transition-colors hover:bg-accent disabled:opacity-40 disabled:pointer-events-none"
        >
          Préparer l&apos;email
          <svg aria-hidden viewBox="0 0 12 12" className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            <path d="M3 9 L9 3 M4 3 H9 V8" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </form>

      {/* Coordonnées directes */}
      <div className="mt-10 border-t border-line pt-6 space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <p className="text-sm text-muted">Email</p>
            <p className="font-semibold [overflow-wrap:anywhere]">{contact.email}</p>
          </div>
          <button onClick={copyEmail} className="shrink-0 rounded-full border border-line px-3.5 py-1.5 text-sm font-semibold hover:border-ink transition-colors">
            {copied ? "Copiée" : "Copier"}
          </button>
        </div>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
            <span className="block text-muted">LinkedIn</span>
            <span className="font-semibold">joanna-joelison</span>
          </a>
          <a href={contact.github} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
            <span className="block text-muted">GitHub</span>
            <span className="font-semibold">Joelijoa</span>
          </a>
          <div>
            <span className="block text-muted">Localisation</span>
            <span className="font-semibold">{contact.location}</span>
          </div>
        </div>
      </div>
    </>
  );
}

/* Panneau de contact : glisse depuis la droite, comme les dossiers de projets. */
export default function ContactPanel() {
  const [open, setOpen] = useState(false);

  useEffect(() => onOpenContact(() => setOpen(true)), []);

  // Lien direct vers #contact (partage, ancien lien) : on ouvre le panneau.
  useEffect(() => {
    if (window.location.hash === "#contact") setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    window.dispatchEvent(new Event("lenis:stop"));
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => {
      window.dispatchEvent(new Event("lenis:start"));
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Me contacter"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
            className="absolute right-0 top-0 h-full w-full max-w-[38rem] bg-paper text-ink shadow-[-30px_0_60px_-30px_rgba(14,23,38,0.35)] flex flex-col"
          >
            <div className="flex items-center justify-between px-6 md:px-8 h-16 border-b border-line shrink-0">
              <p className="text-sm text-muted">Contact</p>
              <button
                onClick={() => setOpen(false)}
                className="text-sm font-semibold rounded-full border border-line px-3.5 py-1.5 hover:border-ink"
                autoFocus
              >
                Fermer
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-6 md:px-8 py-8" data-lenis-prevent>
              <ContactForm />
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
