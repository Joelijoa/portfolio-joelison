"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Drawer, { drawerItem } from "@/components/ui/Drawer";
import { Envelope, Plane, Signal } from "@/components/sections/ContactVisuals";
import { contact } from "@/lib/data";
import { onOpenContact } from "@/lib/focus";
import { LIMITS, NEEDS, bodyOf, checkDraft, isEmail, subjectOf, type Draft, type DraftErrors } from "@/lib/contact";
import { useCalm } from "@/lib/useMedia";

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

/* Message sous un champ mal rempli. */
function FieldError({ id, text }: { id: string; text?: string }) {
  return text ? <span id={id} role="alert" className="mt-1.5 block text-sm font-semibold text-critical">{text}</span> : null;
}

const EMPTY: Draft = { need: "", name: "", email: "", org: "", message: "" };

/* Panneau de contact : coordonnées directes, puis formulaire en trois étapes, envoyé par le serveur. */
function ContactDrawer({ onClose }: { onClose: () => void }) {
  const [draft, setDraft]   = useState<Draft>(EMPTY);
  const [website, setWebsite] = useState(""); // piège à robots, invisible
  const [errors, setErrors] = useState<DraftErrors>({});
  const [state, setState]   = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const { copied, copy } = useCopy();
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const calm = useCalm();
  useEffect(() => {
    if (state === "sent" || state === "failed") resultRef.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "end" });
  }, [state, calm]);

  const set = (key: keyof Draft) => (value: string) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const subject = subjectOf(draft);
  const steps = [!!draft.need, draft.name.trim().length > 1 && isEmail(draft.email), draft.message.trim().length >= 10];
  const completed = steps.filter(Boolean).length;
  const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyOf(draft))}`;

  // Le premier champ à corriger vient à l'écran et prend le focus
  const show = (found: DraftErrors) => {
    setErrors(found);
    const first = (["need", "name", "email", "org", "message"] as const).find((k) => found[k]);
    const el = formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`);
    el?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
    el?.focus({ preventScroll: true });
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    const found = checkDraft(draft);
    if (Object.keys(found).length) return show(found);
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, website }),
        signal: AbortSignal.timeout(15_000),
      });
      if (res.ok) return setState("sent");
      const answer = await res.json().catch(() => null);
      if (answer?.errors) { setState("idle"); return show(answer.errors); }
      setState("failed");
    } catch {
      setState("failed");
    }
  };

  const field = "mt-1.5 w-full rounded-xl bg-surface text-ink text-base px-4 py-3 outline-none border-2 border-transparent focus:border-ink focus:bg-paper aria-[invalid=true]:border-critical transition-colors";
  const small = "inline-flex items-center rounded-full border border-ink/20 bg-paper px-4 py-2 font-semibold hover:border-ink transition-colors";
  const direct = "inline-flex items-center rounded-full border border-paper/35 px-4 py-2 text-sm font-semibold hover:bg-paper hover:text-accent transition-colors";

  const header = (
    <motion.div variants={drawerItem} className="relative overflow-hidden bg-accent text-paper px-6 md:px-9 py-9 short:py-7">
      <Signal />
      {/* Au-dessus du titre sur téléphone, à droite du texte ailleurs */}
      <Envelope steps={steps} className="relative tiny:hidden mx-auto -mt-4 mb-2 w-44 h-40 sm:absolute sm:m-0 sm:right-6 sm:bottom-3 sm:w-[12.5rem] sm:h-[12rem]" />
      <h2 className="relative display text-[clamp(2.25rem,11vw,3rem)] md:text-6xl short:text-5xl">Parlons-en.</h2>
      <p className="relative mt-3 text-paper/85 max-w-md sm:max-w-[22rem] leading-snug">
        Écrivez-moi directement, ou remplissez les trois étapes : votre message arrive dans ma boîte mail.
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
        <p className="mt-1.5 truncate text-sm text-muted">{state === "sent" ? "Message envoyé" : subject || `${completed}/3 étapes`}</p>
      </div>
      {state !== "sent" && (
        <button
          type="submit"
          form="contact-form"
          aria-disabled={state === "sending"}
          className={`group shrink-0 inline-flex items-center gap-2.5 rounded-full bg-ink text-paper px-6 py-3 text-sm font-semibold transition-colors ${state === "sending" ? "opacity-60 cursor-wait" : "hover:bg-accent"}`}
        >
          {state === "sending" ? "Envoi en cours…" : "Envoyer"}
          <svg aria-hidden viewBox="0 0 12 12" className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            <path d="M3 9 L9 3 M4 3 H9 V8" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
    </div>
  );

  return (
    <Drawer label="Me contacter" bar="Me contacter" onClose={onClose} header={header} footer={footer}>
      {state !== "sent" && <form id="contact-form" ref={formRef} onSubmit={send} noValidate>
        <motion.fieldset variants={drawerItem} className="mt-8">
          <Step n={1} title="Votre besoin" done={steps[0]} />
          <div className="mt-4 flex flex-wrap gap-2">
            {NEEDS.map((n) => (
              <label
                key={n.id}
                className={`relative cursor-pointer rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
                  draft.need === n.id ? "bg-accent text-paper border-accent" : errors.need ? "border-critical" : "border-ink/20 hover:border-ink"
                }`}
              >
                <input type="radio" name="need" value={n.id} checked={draft.need === n.id} onChange={() => set("need")(n.id)} className="sr-only" />
                {n.label}
              </label>
            ))}
          </div>
          <FieldError id="err-need" text={errors.need} />
        </motion.fieldset>

        <motion.fieldset variants={drawerItem} className="mt-9">
          <Step n={2} title="Vous" done={steps[1]} />
          <div className="mt-4 grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-sm font-medium">Nom</span>
              <input name="name" value={draft.name} onChange={(e) => set("name")(e.target.value)} maxLength={LIMITS.name} aria-invalid={!!errors.name} aria-describedby={errors.name ? "err-name" : undefined} className={field} autoComplete="name" />
              <FieldError id="err-name" text={errors.name} />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Votre e-mail</span>
              <input name="email" type="email" inputMode="email" value={draft.email} onChange={(e) => set("email")(e.target.value)} maxLength={LIMITS.email} aria-invalid={!!errors.email} aria-describedby={errors.email ? "err-email" : undefined} className={field} autoComplete="email" />
              <FieldError id="err-email" text={errors.email} />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-sm font-medium">Organisation <span className="text-muted font-normal">(facultatif)</span></span>
              <input name="org" value={draft.org} onChange={(e) => set("org")(e.target.value)} maxLength={LIMITS.org} aria-invalid={!!errors.org} aria-describedby={errors.org ? "err-org" : undefined} className={field} autoComplete="organization" />
              <FieldError id="err-org" text={errors.org} />
            </label>
          </div>
        </motion.fieldset>

        <motion.fieldset variants={drawerItem} className="mt-9">
          <Step n={3} title="Votre message" done={steps[2]} />
          <textarea
            name="message"
            value={draft.message}
            onChange={(e) => set("message")(e.target.value)}
            maxLength={LIMITS.message}
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? "err-message" : undefined}
            rows={5}
            placeholder="Contexte, périmètre, échéance…"
            aria-label="Votre message"
            className={`${field} mt-4 resize-y`}
          />
          <FieldError id="err-message" text={errors.message} />
          <p className="mt-3 text-sm text-muted">Votre adresse sert uniquement à vous répondre. Le message m&apos;est transmis par Resend, un service d&apos;envoi d&apos;e-mails.</p>
        </motion.fieldset>
        <input name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      </form>}

      {state === "sent" && (
        <div ref={resultRef} role="status" className="mt-8 overflow-hidden rounded-2xl bg-surface p-6">
          <Plane className="-mx-6 -mt-6 mb-4 w-[calc(100%+3rem)] h-28" />
          <p className="display text-2xl">Message envoyé.</p>
          <p className="mt-2 text-ink/80">Merci {draft.name.trim()}. Je vous répondrai à <span className="font-semibold text-ink [overflow-wrap:anywhere]">{draft.email.trim()}</span>.</p>
          <p className="mt-1 text-sm text-muted">Une faute dans l&apos;adresse&nbsp;? Corrigez-la et renvoyez votre message.</p>
          <button onClick={() => setState("idle")} className={`${small} mt-4 text-sm`}>Modifier et renvoyer</button>
        </div>
      )}

      {/* Secours : aucun message n'est perdu si l'envoi échoue */}
      {state === "failed" && (
        <div ref={resultRef} role="alert" className="mt-6 rounded-2xl bg-surface p-5 text-sm">
          <p className="font-semibold">Le message n&apos;est pas parti.</p>
          <p className="mt-1 text-muted">Il est toujours là : réessayez, ou envoyez-le depuis votre messagerie à <span className="text-ink [overflow-wrap:anywhere]">{contact.email}</span></p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href={mailto} className={small}>Ouvrir ma messagerie</a>
            <button onClick={() => copy("message", `${subject}\n\n${bodyOf(draft)}`)} className={small}>
              {copied === "message" ? "Message copié ✓" : "Copier le message"}
            </button>
          </div>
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
