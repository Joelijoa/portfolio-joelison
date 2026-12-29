import next from "eslint-config-next/core-web-vitals";

const config = [
  { ignores: [".next/**", ".next-verify/**", "next-env.d.ts"] },
  ...next,
  // Règles du compilateur React, que ce projet n'utilise pas
  { rules: { "react-hooks/set-state-in-effect": "off", "react-hooks/refs": "off" } },
];
export default config;
