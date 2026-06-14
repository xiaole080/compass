/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // デッキ（Compass）のトーン。SPEC §13 のデザイントークン暫定値。
      colors: {
        compass: {
          teal: "#0f766e",
          green: "#15803d",
          navy: "#1e3a5f",
        },
      },
    },
  },
  plugins: [],
};
