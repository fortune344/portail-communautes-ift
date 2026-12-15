import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0E1A3A",
        ift: { DEFAULT: "#123A8C", dark: "#0C2760", soft: "#E7EEF8" },
        accent: { DEFAULT: "#9F1D2A", soft: "#F8E8EA" },
        paper: "#F6F4EF",
        line: "#E3DDD2",
        muted: "#5C6578",
        ochre: { DEFAULT: "#8A4B08", soft: "#F8EBD8" },
        pine: { DEFAULT: "#1F6B4A", soft: "#E5F4EC" },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-inter)", "ui-sans-serif", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(14,26,58,0.04), 0 12px 32px rgba(14,26,58,0.05)",
      },
    },
  },
  plugins: [],
};

export default config;
