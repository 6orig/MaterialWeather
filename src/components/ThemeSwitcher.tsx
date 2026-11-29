import { motion } from "framer-motion";
import type { ThemeDef } from "../types";
import { THEMES } from "../lib/themes";
import LiquidGlass from "./LiquidGlass";

interface Props {
  current: string;
  onChange: (id: string) => void;
  themes?: ThemeDef[];
}

/** Floating glass segmented control to switch themes. */
export default function ThemeSwitcher({ current, onChange, themes = THEMES }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className="absolute left-1/2 top-[calc(12px+var(--safe-top))] z-30 -translate-x-1/2"
    >
      <LiquidGlass className="flex items-center gap-1 p-1.5" style={{ borderRadius: 22 }}>
        {themes.map((t) => {
          const active = t.id === current;
          return (
            <motion.button
              key={t.id}
              onClick={() => onChange(t.id)}
              whileTap={{ scale: 0.94 }}
              className="relative flex items-center gap-2 rounded-xl px-3 py-2"
            >
              {active && (
                <motion.span
                  layoutId="theme-pill"
                  className="absolute inset-0 rounded-xl"
                  style={{
                    background:
                      "linear-gradient(150deg, rgba(255,255,255,0.35), rgba(255,255,255,0.12))",
                    border: "1px solid var(--surface-border)",
                    boxShadow: "inset 0 1px 0 var(--surface-highlight)",
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <span className="relative flex -space-x-1.5">
                {t.swatch.map((c, i) => (
                  <span
                    key={i}
                    className="h-3.5 w-3.5 rounded-full ring-2"
                    style={{
                      background: c,
                      boxShadow: "0 1px 2px rgba(0,0,0,0.3)",
                      marginLeft: i === 0 ? 0 : -6,
                    }}
                  />
                ))}
              </span>
              <span
                className="relative text-[12px] font-semibold"
                style={{ color: active ? "var(--text)" : "var(--text-dim)" }}
              >
                {t.name}
              </span>
            </motion.button>
          );
        })}
      </LiquidGlass>
    </motion.div>
  );
}
