import type { Config } from "tailwindcss";

/**
 * Reclaim design system — Tailwind theme (owned by the designer agent).
 *
 * Every semantic color maps to a CSS variable defined in `app/globals.css`
 * (`:root` for light, `.dark` for dark) using the `rgb(var(--x) / <alpha-value>)`
 * pattern, so opacity modifiers like `bg-brand-600/20` keep working and both
 * themes swap automatically via the `.dark` class on `<html>`.
 *
 * The brand scale itself is theme-independent (it IS the brand identity).
 * Full documentation: docs/DESIGN.md
 */

/** Map a CSS variable holding an `R G B` triplet to a Tailwind color. */
const v = (name: string) => `rgb(var(${name}) / <alpha-value>)`;

const brand = {
  50: v("--brand-50"),
  100: v("--brand-100"),
  200: v("--brand-200"),
  300: v("--brand-300"),
  400: v("--brand-400"),
  500: v("--brand-500"),
  600: v("--brand-600"),
  700: v("--brand-700"),
  800: v("--brand-800"),
  900: v("--brand-900"),
  950: v("--brand-950"),
};

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          ...brand,
          DEFAULT: v("--brand-600"),
          contrast: v("--brand-contrast"),
        },
        background: v("--background"),
        foreground: v("--foreground"),
        card: {
          DEFAULT: v("--card"),
          foreground: v("--card-foreground"),
        },
        muted: {
          DEFAULT: v("--muted"),
          foreground: v("--muted-foreground"),
        },
        border: v("--border"),
        destructive: {
          DEFAULT: v("--destructive"),
          foreground: v("--destructive-foreground"),
        },
        ring: v("--ring"),
      },
      // Default `border-*` / `ring-*` colors resolve to our tokens so plain
      // `border`, `ring-2`, `ring-offset-2` are already on-brand.
      borderColor: { DEFAULT: v("--border") },
      ringColor: { DEFAULT: v("--ring") },
      ringOffsetColor: { DEFAULT: v("--background") },
      ringOpacity: { DEFAULT: "1" },

      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "Noto Sans",
          "sans-serif",
          "Apple Color Emoji",
          "Segoe UI Emoji",
          "Segoe UI Symbol",
          "Noto Color Emoji",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "Liberation Mono",
          "monospace",
        ],
      },
      fontSize: {
        xs: ["0.75rem", { lineHeight: "1rem" }],
        sm: ["0.875rem", { lineHeight: "1.25rem" }],
        base: ["1rem", { lineHeight: "1.5rem" }],
        lg: ["1.125rem", { lineHeight: "1.75rem" }],
        xl: ["1.25rem", { lineHeight: "1.75rem" }],
        "2xl": ["1.5rem", { lineHeight: "2rem" }],
        "3xl": ["1.875rem", { lineHeight: "2.25rem" }],
        "4xl": ["2.25rem", { lineHeight: "2.5rem" }],
      },

      borderRadius: {
        none: "0",
        sm: "0.375rem",
        DEFAULT: "0.5rem",
        md: "0.625rem",
        lg: "0.75rem",
        xl: "1rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
        full: "9999px",
      },

      boxShadow: {
        soft: "0 1px 2px 0 rgb(20 14 40 / 0.06)",
        card: "0 1px 2px 0 rgb(20 14 40 / 0.05), 0 8px 24px -12px rgb(20 14 40 / 0.12)",
        pop: "0 12px 32px -8px rgb(20 14 40 / 0.28)",
      },

      maxWidth: {
        shell: "76rem", // 1216px — 3-column app shell
        feed: "37.5rem", // 600px — main column
      },

      zIndex: {
        base: "0",
        raised: "10",
        sticky: "20",
        overlay: "30",
        modal: "40",
        popover: "50",
        toast: "60",
        tooltip: "70",
      },

      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.22, 1, 0.36, 1)",
        "back-out": "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },

      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "slide-down": {
          from: { opacity: "0", transform: "translateY(-10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        pop: {
          "0%": { opacity: "0", transform: "scale(0.92)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        shimmer: {
          from: { backgroundPosition: "200% 0" },
          to: { backgroundPosition: "-200% 0" },
        },
        "heart-burst": {
          "0%": { transform: "scale(1)" },
          "30%": { transform: "scale(1.45)" },
          "55%": { transform: "scale(0.9)" },
          "100%": { transform: "scale(1)" },
        },
      },
      animation: {
        "fade-in": "fade-in 150ms ease-out both",
        "slide-up": "slide-up 200ms cubic-bezier(0.22, 1, 0.36, 1) both",
        "slide-down": "slide-down 200ms cubic-bezier(0.22, 1, 0.36, 1) both",
        pop: "pop 180ms cubic-bezier(0.34, 1.56, 0.64, 1) both",
        shimmer: "shimmer 1.6s linear infinite",
        "heart-burst": "heart-burst 350ms cubic-bezier(0.36, 0.66, 0.4, 1) both",
      },

      container: {
        center: true,
        padding: { DEFAULT: "1rem", sm: "1.5rem" },
        screens: { sm: "640px", md: "768px", lg: "1024px", xl: "1200px" },
      },
    },
  },
  plugins: [],
};

export default config;
