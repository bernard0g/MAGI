import type { Config } from "tailwindcss";

// NOTE: In Tailwind v4, most theme config has moved to CSS @theme in globals.css.
// This file is kept for any optional plugin configuration.
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./types/**/*.{ts,tsx}",
  ],
};

export default config;
