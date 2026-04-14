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
        ink: {
          DEFAULT: "#0f172a",
          muted: "#334155",
          soft: "#64748b",
        },
        sand: {
          DEFAULT: "#f8f6f1",
          deep: "#ebe6dc",
        },
        accent: {
          DEFAULT: "#b45309",
          hover: "#92400e",
          soft: "#fff7ed",
        },
        surface: "#ffffff",
      },
      fontFamily: {
        sans: ["var(--font-heebo)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgb(15 23 42 / 0.06), 0 8px 24px rgb(15 23 42 / 0.06)",
        lift: "0 12px 40px rgb(15 23 42 / 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
