import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      screens: {
        // Ordinateur (souris ou pavé tactile) : animations complètes. Téléphone et tablette : version empilée
        pin: { raw: "(min-width: 768px) and (min-height: 400px) and (hover: hover) and (pointer: fine)" },
        // Écran assez haut pour empiler des cartes plein écran
        deck: { raw: "(min-height: 540px), ((min-width: 768px) and (min-height: 400px) and (hover: hover) and (pointer: fine))" },
        // Très petit téléphone tenu droit : cartes de risques resserrées
        // Assez de place pour les trois étapes des cartes de risques
        roomy: { raw: "(min-width: 1024px), (min-width: 640px) and (min-height: 900px)" },
        tiny: { raw: "(max-width: 639px) and (max-height: 640px)" },
        // Écran peu haut (portable, téléphone à l'horizontale) : espacements resserrés
        short: { raw: "(min-width: 640px) and (max-height: 799px)" },
      },
      colors: {
        // Fond blanc, encre bleu nuit, couleurs fonctionnelles d'une carte des risques
        paper: "#FFFFFF",
        surface: "#F3F5F8",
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
