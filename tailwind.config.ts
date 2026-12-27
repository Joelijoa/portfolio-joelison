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
        // Bleu nuit de salle de pilotage + couleurs fonctionnelles d'une carte des risques
        night: "#0E1726",
        deep: "#15223A",
        line: "#263552",
        mist: "#E7ECF3",
        haze: "#8C9BB3",
        critical: "#D2453A",
        high: "#E07B39",
        moderate: "#E6A23C",
        low: "#3FA672",
      },
      fontFamily: {
        sans: ["var(--font-archivo)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
