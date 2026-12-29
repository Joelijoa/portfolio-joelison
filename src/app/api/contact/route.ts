import { contact } from "@/lib/data";
import { bodyOf, checkDraft, subjectOf, type Draft } from "@/lib/contact";

/* Envoi du formulaire de contact par Resend. La clé RESEND_API_KEY vit uniquement dans les variables de Vercel.
   Le destinataire est fixe : cette route ne peut écrire à personne d'autre. */
export const runtime = "nodejs";

const MAX_BYTES = 30_000;
const WINDOW = 10 * 60_000, PER_WINDOW = 5;

// Limite par adresse IP, en mémoire : elle freine les envois répétés, sans être partagée entre les serveurs de Vercel.
const seen = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  if (seen.size > 1000) seen.forEach((t, k) => { if (now - t[t.length - 1] > WINDOW) seen.delete(k); });
  const recent = (seen.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= PER_WINDOW) return true;
  seen.set(ip, [...recent, now]);
  return false;
}

const reply = (status: number, body: object) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

function sameSite(req: Request) {
  const origin = req.headers.get("origin");
  try {
    return !!origin && new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!sameSite(req) || !req.headers.get("content-type")?.startsWith("application/json")) return reply(403, { error: "refuse" });
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES) return reply(413, { error: "taille" });

  let data: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BYTES) return reply(413, { error: "taille" });
    data = JSON.parse(raw);
    if (!data || typeof data !== "object") throw new Error();
  } catch {
    return reply(400, { error: "format" });
  }

  const text = (k: string) => (typeof data[k] === "string" ? (data[k] as string) : "");
  // Champ invisible : seul un robot le remplit. On lui répond comme si tout allait bien.
  if (text("website")) return reply(200, { ok: true });

  const draft: Draft = { need: text("need"), name: text("name"), email: text("email"), org: text("org"), message: text("message") };
  const errors = checkDraft(draft);
  if (Object.keys(errors).length) return reply(400, { error: "champs", errors });

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("contact : RESEND_API_KEY absente");
    return reply(503, { error: "indisponible" });
  }

  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "inconnue";
  if (tooMany(ip)) return reply(429, { error: "limite" });

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM ?? "Portfolio <onboarding@resend.dev>",
        to: [contact.email],
        reply_to: draft.email.trim(),
        subject: subjectOf(draft),
        text: bodyOf(draft), // texte brut : rien de ce qu'écrit le visiteur n'est interprété
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return reply(200, { ok: true });
    const why = await res.json().catch(() => null);
    console.error("contact : refus de Resend", res.status, why?.name); // jamais le contenu du message
  } catch (e) {
    console.error("contact : Resend injoignable", e instanceof Error ? e.name : "");
  }
  return reply(502, { error: "envoi" });
}
