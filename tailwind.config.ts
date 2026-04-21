import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#14161a",
        muted: "#5d6675",
        line: "#d8dde6",
        canvas: "#f5f7fa",
        limebrand: "#4f7d31",
        amberbrand: "#a86418",
        amybrand: "#a23b5f",
        finalbrand: "#19776b"
      },
      boxShadow: {
        soft: "0 12px 32px rgba(20, 22, 26, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
