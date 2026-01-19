import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0f2e1b",
        foreground: "#f4f7f2",
        primary: {
          DEFAULT: "#1a4d2e",
          light: "#2a6e45",
        },
        accent: {
          DEFAULT: "#d4af37",
          glow: "#ffe680",
        },
        surface: "#f4f7f2", // Tambahkan ini agar layout.tsx tidak putih
      },
    },
  },
  plugins: [],
};
export default config;
