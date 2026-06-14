import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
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

export default config;
