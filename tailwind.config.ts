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
        industrial: {
          950: "#090d14",
          900: "#0f1523",
          850: "#141c2e",
          800: "#1a243a",
          700: "#273654",
          600: "#3d5075",
          500: "#60759f",
          400: "#8ca0c5",
          300: "#bccae3",
          200: "#e0e7f4",
          100: "#f0f4fa",
          50: "#f8fafd",
        },
        terracotta: {
          50: "#fdf8f6",
          100: "#f9ede8",
          200: "#f4dbd2",
          300: "#ebbeaf",
          400: "#de9782",
          500: "#d2694b", // confident accent
          600: "#be4e30",
          700: "#9e3e26",
          800: "#813623",
          900: "#6c3021",
        },
        paper: {
          50: "#fbfaf8",
          100: "#f6f3ed",
          200: "#ede8dd",
          300: "#ded5c3",
          400: "#c7bba4",
        },
        sage: {
          400: "#98b7a6",
          500: "#769f8c",
          600: "#58806f",
        }
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["JetBrains Mono", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
