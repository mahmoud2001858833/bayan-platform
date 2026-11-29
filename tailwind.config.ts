import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Cairo'", "'Tajawal'", "'Noto Sans Arabic'", "sans-serif"],
        serif: ["'Amiri'", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
