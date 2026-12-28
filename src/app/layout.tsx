import type { Metadata } from "next";
import { Onest } from "next/font/google";
import "@/styles/globals.css";
import { contact, education, profile, skillGroups } from "@/lib/data";

const TITLE = "Joanna Joelison | Consultante GRC & cybersécurité";
const DESCRIPTION =
  "Joanna Joelison, consultante GRC à Casablanca et ingénieure d'État en cybersécurité : gouvernance, gestion des risques, audit et conformité des systèmes d'information.";
const BASE_URL = "https://portfolio-joelison-efbp.vercel.app";

// Une seule famille, minimaliste : Onest pour les titres comme pour le texte.
const onest = Onest({
  subsets: ["latin"],
  variable: "--font-onest",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: TITLE,
    template: "%s | Joanna Joelison",
  },
  description: DESCRIPTION,
  keywords: [
    "Joanna Joelison",
    "cybersécurité",
    "consultante GRC",
    "GRC",
    "gouvernance risque conformité",
    "ISO 27001",
    "DNSSI",
    "EBIOS RM",
    "audit SSI",
    "conformité SI",
    "sécurité de l'information",
    "SOC",
    "Zero Trust",
    "Casablanca Maroc",
  ],
  authors: [{ name: "Joanna Joelison" }],
  creator: "Joanna Joelison",
  alternates: {
    canonical: BASE_URL,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: BASE_URL,
    siteName: "Joanna Joelison",
    type: "website",
    locale: "fr_MA",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

/* Fiche lue par Google : qui je suis, mon poste, mes diplômes et certificats obtenus. */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: BASE_URL,
  name: TITLE,
  inLanguage: "fr",
  mainEntity: {
    "@type": "Person",
    name: "Joanna Joelison",
    alternateName: [profile.name, "Joelison Joanna"],
    jobTitle: profile.headline,
    worksFor: { "@type": "Organization", name: "DATAPROTECT" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "ISMAGI" },
    description: DESCRIPTION,
    url: BASE_URL,
    email: contact.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Casablanca",
      addressCountry: "MA",
    },
    knowsAbout: skillGroups.map((g) => g.category),
    hasCredential: education
      .filter((e) => e.status === "Obtenu")
      .map((e) => ({
        "@type": "EducationalOccupationalCredential",
        name: e.title,
        credentialCategory: e.verifyUrl ? "certificate" : "degree",
        ...(e.verifyUrl && { url: e.verifyUrl }),
      })),
    sameAs: [contact.linkedin, contact.github],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={onest.variable}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
