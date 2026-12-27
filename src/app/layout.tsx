import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Sans_Condensed } from "next/font/google";
import "@/styles/globals.css";
import { contact } from "@/lib/data";

const BASE_URL = "https://portfolio-joelison-efbp.vercel.app";

const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-plex",
  display: "swap",
});

const plexCondensed = IBM_Plex_Sans_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-plex-condensed",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Joelison Joanna Voninjohary | Consultante GRC & Sécurité de l'information",
    template: "%s | Joelison Joanna",
  },
  description:
    "Portfolio de Joanna Joelison Voninjohary, consultante GRC junior chez DATAPROTECT et ingénieure d'État en cybersécurité basée à Rabat, Maroc. Gouvernance, risques et conformité SI : ISO 27001, DNSSI, EBIOS RM, audit SSI.",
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
    "Rabat Maroc",
  ],
  authors: [{ name: "Joelison Joanna Voninjohary" }],
  creator: "Joelison Joanna Voninjohary",
  alternates: {
    canonical: BASE_URL,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    title: "Joelison Joanna Voninjohary | Consultante GRC & Sécurité de l'information",
    description:
      "Gouvernance, risques et conformité SI — ISO 27001, DNSSI, EBIOS RM, audit SSI.",
    url: BASE_URL,
    siteName: "Joelison Joanna | Portfolio",
    type: "website",
    locale: "fr_MA",
  },
  twitter: {
    card: "summary_large_image",
    title: "Joelison Joanna Voninjohary | Consultante GRC",
    description:
      "Gouvernance, risques et conformité SI — ISO 27001, DNSSI, EBIOS RM, audit SSI.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Joelison Joanna Voninjohary",
  jobTitle: "Consultante GRC Junior",
  worksFor: { "@type": "Organization", name: "DATAPROTECT" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "ISMAGI" },
  description:
    "Consultante GRC junior — sécurité de l'information, conformité SI, audit et référentiels normatifs (ISO 27001, DNSSI, EBIOS RM).",
  url: BASE_URL,
  email: contact.email,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Rabat",
    addressCountry: "MA",
  },
  sameAs: [contact.linkedin, contact.github],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${plex.variable} ${plexCondensed.variable}`}>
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
