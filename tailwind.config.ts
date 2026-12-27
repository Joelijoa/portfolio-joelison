import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Fond blanc, encre bleu nuit, couleurs fonctionnelles d'une carte des risques
        paper: "#FFFFFF",
        surface: "#F3F5F8",
        // Gris moyen clair pour les sections à fond plus marqué (Formation)
        mist: "#DDE2E9",
        line: "#E1E6ED",
        ink: "#0E1726",
        muted: "#5A6A82",
        critical: "#C8372D",
        high: "#D9692A",
        moderate: "#D89A1E",
        low: "#2E8B5E",
        // Accent de marque (bordeaux) : états "maîtrisé", sélection, liens actifs
        accent: "#9E1F45",
      },
      fontFamily: {
        sans: ["var(--font-onest)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
