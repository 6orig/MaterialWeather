/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "-apple-system",
          "SF Pro Display",
          "SF Pro Text",
          "Helvetica Neue",
          "Inter",
          "system-ui",
          "sans-serif",
        ],
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.75rem",
      },
      boxShadow: {
        glass: "0 8px 40px -8px rgba(0,0,0,0.35)",
        "glass-lg": "0 24px 70px -16px rgba(0,0,0,0.45)",
      },
      animation: {
        "spin-slow": "spin 18s linear infinite",
        "float-soft": "floatSoft 6s ease-in-out infinite",
        "shimmer": "shimmer 3.5s linear infinite",
        "rain": "rain 0.9s linear infinite",
        "snow": "snow 6s linear infinite",
        "drift": "drift 16s ease-in-out infinite",
      },
      keyframes: {
        floatSoft: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        rain: {
          "0%": { transform: "translateY(-10%)" },
          "100%": { transform: "translateY(110%)" },
        },
        snow: {
          "0%": { transform: "translateY(-10%) rotate(0deg)" },
          "100%": { transform: "translateY(110%) rotate(360deg)" },
        },
        drift: {
          "0%,100%": { transform: "translateX(-2%)" },
          "50%": { transform: "translateX(3%)" },
        },
      },
    },
  },
  plugins: [],
};
