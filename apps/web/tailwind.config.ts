import type { Config } from "tailwindcss";

/**
 * PLACEHOLDER — owned by the designer agent.
 * The designer replaces this file with the full Reclaim design-system theme
 * (colors mapped to CSS variables, typography, radius, shadows, animations).
 * The frontend agent must use the resulting tokens and must NOT edit this file.
 */
const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
