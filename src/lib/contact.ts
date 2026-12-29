/* Règles du formulaire de contact, partagées par la page et le serveur. */
export const NEEDS = [
  { id: "audit",       label: "Audit de sécurité",           subject: "Demande d'audit de sécurité" },
  { id: "conformite",  label: "Mise en conformité",          subject: "Projet de mise en conformité" },
  { id: "risques",     label: "Analyse de risques",          subject: "Demande d'analyse de risques" },
  { id: "recrutement", label: "Opportunité professionnelle", subject: "Opportunité professionnelle" },
  { id: "autre",       label: "Autre sujet",                 subject: "Prise de contact" },
];

export const LIMITS = { name: 100, email: 200, org: 120, message: 5000 };

export type Draft = { need: string; name: string; email: string; org: string; message: string };
export type DraftErrors = Partial<Record<keyof Draft, string>>;

// Volontairement strict : ni espace, ni virgule, ni chevron, pour qu'une seule adresse soit possible.
const EMAIL = /^[^\s@,;:<>()[\]"\\]+@[^\s@,;:<>()[\]"\\.]+(\.[^\s@,;:<>()[\]"\\.]+)*\.[^\s@,;:<>()[\]"\\.\d]{2,}$/;
export const isEmail = (v: string) => v.trim().length <= LIMITS.email && EMAIL.test(v.trim());

export function checkDraft(d: Draft): DraftErrors {
  const e: DraftErrors = {};
  if (!NEEDS.some((n) => n.id === d.need)) e.need = "Choisissez un besoin.";
  if (d.name.trim().length < 2 || d.name.length > LIMITS.name) e.name = "Indiquez votre nom.";
  if (!isEmail(d.email)) e.email = "Indiquez une adresse e-mail valide, pour que je puisse vous répondre.";
  if (d.org.length > LIMITS.org) e.org = "Ce nom est trop long.";
  if (d.message.trim().length < 10) e.message = "Écrivez quelques mots sur votre besoin.";
  else if (d.message.length > LIMITS.message) e.message = `Le message est limité à ${LIMITS.message} caractères.`;
  return e;
}

const oneLine = (v: string) => v.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").trim();

export function subjectOf(d: Draft) {
  const need = NEEDS.find((n) => n.id === d.need);
  if (!need) return "";
  const org = oneLine(d.org);
  return org ? `${need.subject} — ${org}` : need.subject;
}

export function bodyOf(d: Draft) {
  const org = oneLine(d.org);
  return [d.message.trim(), "", `${oneLine(d.name)}${org ? `, ${org}` : ""}`, d.email.trim()].join("\n");
}
