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
        // Palette "rapport d'audit" : papier technique, encre marine, stylo rouge d'auditeur
        paper: "#EBEFF3",
        sheet: "#F7F9FB",
        ink: "#15233C",
        "ink-soft": "#4B5B73",
        rule: "#C5CEDA",
        audit: "#B5301C",
      },
      fontFamily: {
        sans: ["var(--font-plex)", "system-ui", "sans-serif"],
        condensed: ["var(--font-plex-condensed)", "var(--font-plex)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
