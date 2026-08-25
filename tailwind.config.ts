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
        warm: {
          50: "#FAF9F5",
          100: "#F5F3ED",
          200: "#EAE6DB",
          300: "#DCD6C8",
          400: "#BFB7A3",
          500: "#9C927D",
          600: "#7A715E",
          700: "#5E5646",
          800: "#443E32",
          900: "#2B271F",
        },
        accent: {
          DEFAULT: "#E06D53",
          hover: "#CC5A40",
          light: "#FDF2EF",
        },
      },
    },
  },
  plugins: [],
};
export default config;
