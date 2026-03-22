/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
      colors: {
        dark: {
          900: "#0a0a0f",
          800: "#0f1117",
          700: "#13151f",
          600: "#1a1d2e",
          500: "#1e2130",
          400: "#2a2f45",
        },
        brand: {
          DEFAULT: "#7c6ff7",
          light: "#9d93f9",
          dark: "#5a4fe0",
        },
      },
    },
  },
  plugins: [],
};