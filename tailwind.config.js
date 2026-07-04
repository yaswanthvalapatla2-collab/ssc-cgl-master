/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Bricolage Grotesque Variable'", "system-ui", "sans-serif"],
        body: ["'Instrument Sans Variable'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono Variable'", "ui-monospace", "monospace"],
      },
      colors: {
        ink: {
          950: "#070B16",
          900: "#0A0F1E",
          800: "#101729",
          700: "#1A2338",
          600: "#28324B",
        },
        lamp: { 300: "#FFD08A", 400: "#FFB454", 500: "#F79A2E", 600: "#E07F0F" },
        leaf: { 300: "#86EFAC", 400: "#4ADE80", 500: "#22C55E", 600: "#16A34A" },
        iris: { 300: "#B4B5FA", 400: "#8B8CF6", 500: "#6D6EE8" },
      },
      boxShadow: {
        glass: "0 8px 32px rgba(2,6,23,0.35)",
        glow: "0 0 24px rgba(255,180,84,0.25)",
      },
      borderRadius: { xl2: "1.25rem" },
    },
  },
  plugins: [],
};
