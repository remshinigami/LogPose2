import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ocean: {
          DEFAULT: "#1E90FF",
          light: "#4DA6FF",
          dark: "#0066CC",
        },
        tangerine: {
          DEFAULT: "#FF8C00",
          light: "#FFB340",
          dark: "#CC7000",
        },
        straw: {
          DEFAULT: "#FFD700",
          light: "#FFE066",
          dark: "#CCAC00",
        },
        danger: {
          DEFAULT: "#FF4500",
          light: "#FF6B33",
          dark: "#CC3600",
        },
        clay: {
          DEFAULT: "#F8F9FA",
          dark: "#E8EBEF",
        },
      },
      borderRadius: {
        "clay-sm": "16px",
        "clay-md": "24px",
        "clay-lg": "32px",
        "clay-xl": "40px",
      },
      boxShadow: {
        clay: "inset 2px 2px 4px rgba(255,255,255,0.5), inset -2px -2px 4px rgba(0,0,0,0.05), 4px 4px 8px rgba(0,0,0,0.1), -4px -4px 8px rgba(255,255,255,0.8)",
        "clay-pressed": "inset 4px 4px 8px rgba(0,0,0,0.1), inset -2px -2px 4px rgba(255,255,255,0.5)",
        "clay-deep": "inset 4px 4px 8px rgba(0,0,0,0.15), inset -4px -4px 8px rgba(255,255,255,0.5), 8px 8px 16px rgba(0,0,0,0.12), -8px -8px 16px rgba(255,255,255,0.9)",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Space Grotesk", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;