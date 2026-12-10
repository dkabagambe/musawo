import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // ── Brand palette ─────────────────────────────────────────────
        // Primary: deep teal-navy (sampled from musawo.ug)
        primary: {
          DEFAULT: "#0B6B5D",
          50:  "#E6F4F2",
          100: "#C2E4DE",
          200: "#85C9BA",
          300: "#48AE96",
          400: "#1A9278",
          500: "#0B6B5D",
          600: "#095549",
          700: "#073F36",
          800: "#042A24",
          900: "#021512",
          // Deep teal used for footer, hero boxes, auth panels
          dark: "#07241F",
        },
        // Accent: warm amber
        accent: {
          DEFAULT: "#F2A32E",
          50:  "#FEF7EA",
          100: "#FCE9C1",
          200: "#F9D38A",
          300: "#F6BC52",
          400: "#F4AB38",
          500: "#F2A32E",
          600: "#D88A18",
          700: "#A86B12",
          800: "#784C0D",
          900: "#482D07",
        },
        // Supporting
        success: "#00C47A",
        warning: "#F59E0B",
        danger:  "#EF4444",
        "body-text": "#1F2937",
        muted:       "#4B5563",
        surface:     "#F8FAF9",
        "surface-alt": "#F1F7F5",
        border:      "#E4EAE8",
        "border-dark": "#E5E7EB",
        // Legacy aliases kept so existing pages don't break
        teal: {
          DEFAULT: "#0B6B5D",
        },
        portal: {
          sidebar: "var(--portal-sidebar)",
          page: "var(--portal-page)",
          widget: "var(--portal-widget)",
          "card-border": "var(--portal-card-border)",
          text: "var(--portal-text)",
          muted: "var(--portal-muted)",
        },
      },
      fontFamily: {
        sans:    ["var(--font-geist-sans)", "Inter", "system-ui", "sans-serif"],
        heading: ['"Plus Jakarta Sans"', "var(--font-geist-sans)", "Inter", "system-ui", "sans-serif"],
        body:    ["Inter", "var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono:    ["JetBrains Mono", "Fira Code", "monospace"],
      },
      fontSize: {
        // ST1 design tokens
        h1: ["28px", { lineHeight: "1.2", fontWeight: "700" }],
        h2: ["22px", { lineHeight: "1.3", fontWeight: "700" }],
        h3: ["18px", { lineHeight: "1.4", fontWeight: "600" }],
        "widget-title": ["16px", { lineHeight: "1.5", fontWeight: "700" }],
        "card-title": ["16px", { lineHeight: "1.5", fontWeight: "700" }],
        "table-header": ["12px", { lineHeight: "1.5", fontWeight: "700", letterSpacing: "0.04em" }],
        body: ["15px", { lineHeight: "1.6", fontWeight: "400" }],
        small: ["13px", { lineHeight: "1.5", fontWeight: "500" }],
        button: ["14px", { lineHeight: "1.4", fontWeight: "600" }],
      },
      fontFeatureSettings: {
        tnum: '"tnum"',
      },
      screens: {
        xs:  "375px",   // large phones
        // Tailwind defaults: sm=640 md=768 lg=1024 xl=1280 2xl=1536
        // Extended for wide / ultra-wide / presentation / 4K screens:
        "3xl": "1920px", // Full HD / 1080p monitors, office desktops
        "4xl": "2560px", // 2K / QHD / wide presentations
        "5xl": "3840px", // 4K / UHD displays
      },
      borderRadius: {
        card: "10px",
        control: "8px",
        widget: "8px",
        panel: "6px",
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
      spacing: {
        4.5: "18px",
        18: "72px",
      },
      boxShadow: {
        card: "0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.06)",
        "card-hover": "0 4px 12px 0 rgb(0 0 0 / 0.08), 0 2px 4px -2px rgb(0 0 0 / 0.06)",
        cta: "0 8px 24px -4px rgb(242 163 46 / 0.40)",
        "primary-glow": "0 8px 24px -4px rgb(11 107 93 / 0.35)",
      },
      animation: {
        "fade-up": "fadeUp 0.5s ease-out both",
        "fade-in": "fadeIn 0.4s ease-out both",
        "pulse-slow": "pulse 3s cubic-bezier(0.4,0,0.6,1) infinite",
      },
      keyframes: {
        fadeUp: {
          "0%":   { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        fadeInUp: {
          "0%":   { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
