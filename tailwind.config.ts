import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        brand: {
          50: "#f0f5ff",
          100: "#e0ebff",
          200: "#c7d7fe",
          300: "#a4bcfd",
          400: "#7c98fb",
          500: "#6366f1", // primary indigo accent
          600: "#4f46e5",
          700: "#4338ca",
          800: "#3730a3",
          900: "#312e81",
          950: "#1e1b4b",
        },
        dark: {
          50: "#f6f6f7",
          100: "#e1e2e5",
          200: "#c3c5cb",
          300: "#9ea1ab",
          400: "#767985",
          500: "#5c5e6a",
          600: "#474953",
          700: "#363840",
          800: "#181920",
          850: "#121319",
          900: "#0d0e12",
          950: "#08080a",
        },
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
      },
      keyframes: {
        glow: {
          "0%": { boxShadow: "0 0 15px rgba(99, 102, 241, 0.2)" },
          "100%": { boxShadow: "0 0 25px rgba(99, 102, 241, 0.5)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
