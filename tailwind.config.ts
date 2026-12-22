import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./config/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: "#FAF6F0",
          warm: "#F3ECE1",
          card: "#FFFDF9",
        },
        ink: {
          DEFAULT: "#1C1917",
          muted: "#57534E",
          subtle: "#78716C",
        },
        turmeric: {
          DEFAULT: "#D97706",
          dark: "#B45309",
          soft: "#FEF3C7",
        },
        byadagi: {
          DEFAULT: "#881337",
          dark: "#6D0F2C",
          soft: "#FFF1F2",
        },
        leaf: {
          DEFAULT: "#166534",
          dark: "#14532D",
          soft: "#ECFDF5",
        },
        parchment: {
          border: "#E7E0D6",
          strong: "#D6CCC0",
        },
      },
      fontFamily: {
        serif: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        kannada: ["var(--font-kannada)", "var(--font-jakarta)", "sans-serif"],
      },
      boxShadow: {
        editorial: "0 1px 2px rgba(28, 25, 23, 0.04), 0 8px 24px -8px rgba(28, 25, 23, 0.06)",
        drawer: "-12px 0 40px -12px rgba(28, 25, 23, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
