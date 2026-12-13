import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
      },
      colors: {
        navy: {
          950: "#050F20",
          900: "#08172E",
          850: "#0B1E3B",
          800: "#0E264A",
          700: "#173766",
        },
        kenz: {
          navy950: "#070E1C",
          navy900: "#0B1426",
          navy850: "#101C35",
          navy800: "#16264A",
          gold: "#C6A15B",
          "gold-light": "#D9BC80",
          "gold-dark": "#A8843F",
          cream: "#F5F2EA",
          lime: "#C2FF47",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        card: "0 14px 38px -8px rgba(8, 23, 46, 0.12), 0 4px 12px -4px rgba(8, 23, 46, 0.06)",
        executive:
          "0 20px 50px -14px rgba(7, 14, 28, 0.18), 0 4px 14px -4px rgba(7, 14, 28, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;

