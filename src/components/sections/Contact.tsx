"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Drawer, { drawerItem } from "@/components/ui/Drawer";
import { Envelope, Plane, Signal } from "@/components/sections/ContactVisuals";
import { contact } from "@/lib/data";
import { onOpenContact } from "@/lib/focus";
import { useCalm } from "@/lib/useMedia";

const NEEDS = [
  { id: "audit",       label: "Audit de sécurité",           subject: "Demande d'audit de sécurité" },
  { id: "conformite",  label: "Mise en conformité",          subject: "Projet de mise en conformité" },
  { id: "risques",     label: "Analyse de risques",          subject: "Demande d'analyse de risques" },
  { id: "recrutement", label: "Opportunité professionnelle", subject: "Opportunité professionnelle" },
  { id: "autre",       label: "Autre sujet",                 subject: "Prise de contact" },
];

/* Copie dans le presse-papiers, avec confirmation pendant deux secondes. */
function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied(null);
    }
  };
  return { copied, copy };
}

/* En-tête d'étape numérotée du formulaire. */
function Step({ n, title, done }: { n: number; title: string; done: boolean }) {
  return (
    <legend className="flex items-center gap-3 text-lg font-semibold">
      <span
        className={`grid place-items-center w-7 h-7 rounded-full text-xs font-bold tabular transition-colors duration-300 ${
          done ? "bg-accent text-paper motion-safe:animate-[step-pop_0.45s_ease-out]" : "bg-surface text-muted"
        }`}
      >
        {done ? "✓" : n}
      </span>
      {title}
    </legend>
  );
}

/* Panneau de contact : coordonnées directes, puis formulaire en trois étapes qui prépare l'e-mail. */
function ContactDrawer({ onClose }: { onClose: () => void }) {
  const [need, setNeed]       = useState<string | null>(null);
  const [name, setName]       = useState("");
  const [org, setOrg]         = useState("");
  const [message, setMessage] = useState("");
  const [missing, setMissing] = useState(false); // envoi demandé sans avoir choisi de besoin
  const [sent, setSent]       = useState(false);
  const { copied, copy } = useCopy();
  const needRef = useRef<HTMLFieldSetElement>(null);
  const sentRef = useRef<HTMLDivElement>(null);
  const calm = useCalm();
  useEffect(() => {
    if (sent) sentRef.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "end" });
  }, [sent, calm]);

  const current = NEEDS.find((n) => n.id === need);
  const subject = current ? (org ? `${current.subject} — ${org}` : current.subject) : "";
  const steps = [!!need, name.trim().length > 1, message.trim().length > 10];
  const completed = steps.filter(Boolean).length;
  const body = [
    "Bonjour Joanna,",
    "",
    message || "[Décrivez votre besoin]",
    "",
    name ? `${name}${org ? `, ${org}` : ""}` : "",
  ].join("\n");

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) {
      setMissing(true);
      needRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      needRef.current?.querySelector("input")?.focus({ preventScroll: true });
      return;
    }
    setSent(true);
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const field = "mt-1.5 w-full rounded-xl bg-surface text-ink text-base px-4 py-3 outline-none border-2 border-transparent focus:border-ink focus:bg-paper transition-colors";
  const direct = "inline-flex items-center rounded-full border border-paper/35 px-4 py-2 text-sm font-semibold hover:bg-paper hover:text-accent transition-colors";

  const header = (
    <motion.div variants={drawerItem} className="relative overflow-hidden bg-accent text-paper px-6 md:px-9 py-9 short:py-7">
      <Signal />
      {/* Au-dessus du titre sur téléphone, à droite du texte ailleurs */}
      <Envelope steps={steps} className="relative tiny:hidden mx-auto -mt-4 mb-2 w-44 h-40 sm:absolute sm:m-0 sm:right-6 sm:bottom-3 sm:w-[12.5rem] sm:h-[12rem]" />
      <h2 className="relative display text-[clamp(2.25rem,11vw,3rem)] md:text-6xl short:text-5xl">Parlons-en.</h2>
      <p className="relative mt-3 text-paper/85 max-w-md sm:max-w-[22rem] leading-snug">
        Écrivez-moi directement, ou remplissez les trois étapes : votre messagerie s&apos;ouvrira avec un message déjà rédigé.
      </p>
      <div className="relative mt-6 flex flex-wrap gap-2 sm:max-w-[23rem]">
        <button onClick={() => copy("email", contact.email)} className={direct} aria-live="polite">
          {copied === "email" ? "Adresse copiée ✓" : "Copier mon e-mail"}
        </button>
        <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className={direct}>LinkedIn</a>
        <a href={contact.github} target="_blank" rel="noopener noreferrer" className={direct}>GitHub</a>
      </div>
    </motion.div>
  );

  /* Avancement et bouton d'envoi, toujours visibles */
  const footer = (
    <div className="flex items-center justify-between gap-4 px-6 md:px-9 py-3">
      <div className="min-w-0">
        <div className="flex gap-1.5" role="img" aria-label={`${completed} étapes sur ${steps.length}`}>
          {steps.map((done, i) => (
            // Une rangée de points par étape, qui s'allume de gauche à droite
            <span key={i} className="flex gap-[3px] pr-1">
              {[0, 1, 2, 3, 4].map((d) => (
                <span
                  key={d}
                  style={{ transitionDelay: `${d * 60}ms` }}
                  className={`w-1.5 h-1.5 rounded-full transition-[background-color,transform] duration-300 ${done ? "bg-accent" : "bg-ink/20 scale-[0.7]"}`}
                />
              ))}
            </span>
          ))}
        </div>
        <p className="mt-1.5 truncate text-sm text-muted">{current ? subject : `${completed}/3 étapes`}</p>
      </div>
      <button
        type="submit"
        form="contact-form"
        className="group shrink-0 inline-flex items-center gap-2.5 rounded-full bg-ink text-paper px-6 py-3 text-sm font-semibold hover:bg-accent transition-colors"
      >
        Préparer l&apos;e-mail
        <svg aria-hidden viewBox="0 0 12 12" className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          <path d="M3 9 L9 3 M4 3 H9 V8" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );

  return (
    <Drawer label="Me contacter" bar="Me contacter" onClose={onClose} header={header} footer={footer}>
      <form id="contact-form" onSubmit={send}>
        <motion.fieldset ref={needRef} variants={drawerItem} className="mt-8">
          <Step n={1} title="Votre besoin" done={steps[0]} />
          <div className="mt-4 flex flex-wrap gap-2">
            {NEEDS.map((n) => (
              <label
                key={n.id}
                className={`relative cursor-pointer rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
                  need === n.id ? "bg-accent text-paper border-accent" : missing && !need ? "border-critical" : "border-ink/20 hover:border-ink"
                }`}
              >
                <input type="radio" name="need" value={n.id} checked={need === n.id} onChange={() => setNeed(n.id)} className="sr-only" />
                {n.label}
              </label>
            ))}
          </div>
          {missing && !need && <p role="alert" className="mt-3 text-sm font-semibold text-critical">Choisissez un besoin pour préparer l&apos;e-mail.</p>}
        </motion.fieldset>

        <motion.fieldset variants={drawerItem} className="mt-9">
          <Step n={2} title="Vous" done={steps[1]} />
          <div className="mt-4 grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-sm font-medium">Nom</span>
              <input value={name} onChange={(e) => setName(e.target.value)} className={field} autoComplete="name" />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Organisation <span className="text-muted font-normal">(facultatif)</span></span>
              <input value={org} onChange={(e) => setOrg(e.target.value)} className={field} autoComplete="organization" />
            </label>
          </div>
        </motion.fieldset>

        <motion.fieldset variants={drawerItem} className="mt-9">
          <Step n={3} title="Votre message" done={steps[2]} />
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={5}
            placeholder="Contexte, périmètre, échéance…"
            aria-label="Votre message"
            className={`${field} mt-4 resize-y`}
          />
        </motion.fieldset>
      </form>

      {/* Secours si aucune messagerie n'est configurée sur l'appareil */}
      {sent && (
        <div ref={sentRef} role="status" className="mt-6 overflow-hidden rounded-2xl bg-surface p-5 text-sm">
          <Plane className="-mx-5 -mt-5 mb-3 w-[calc(100%+2.5rem)] h-28" />
          <p className="font-semibold">Votre messagerie ne s&apos;est pas ouverte&nbsp;?</p>
          <p className="mt-1 text-muted">Copiez le message et envoyez-le à <span className="text-ink [overflow-wrap:anywhere]">{contact.email}</span></p>
          <button onClick={() => copy("message", `${subject}\n\n${body}`)} className="mt-3 rounded-full border border-ink/20 bg-paper px-4 py-2 font-semibold hover:border-ink transition-colors">
            {copied === "message" ? "Message copié ✓" : "Copier le message"}
          </button>
        </div>
      )}
    </Drawer>
  );
}

/* Le panneau glisse depuis la droite, comme les dossiers de projets. */
export default function ContactPanel() {
  const [open, setOpen] = useState(false);

  useEffect(() => onOpenContact(() => setOpen(true)), []);

  // Lien direct vers #contact (partage, ancien lien) : on ouvre le panneau.
  useEffect(() => {
    if (window.location.hash === "#contact") setOpen(true);
  }, []);

  return <AnimatePresence>{open && <ContactDrawer onClose={() => setOpen(false)} />}</AnimatePresence>;
}
