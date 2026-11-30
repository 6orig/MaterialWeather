import { motion } from "framer-motion";
import { THEMES } from "../lib/themes";
import LiquidGlass from "./LiquidGlass";

interface Props {
  current: string;
  onChange: (id: string) => void;
}

/** Compact floating theme switcher — swatch chips, horizontally scrollable. */
export default function ThemeSwitcher({ current, onChange }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className="absolute left-1/2 top-[calc(12px+var(--safe-top))] z-30 -translate-x-1/2"
    >
      <LiquidGlass
        className="scroll-area flex items-center gap-1.5 overflow-x-auto p-1.5"
        style={{ borderRadius: 22, maxWidth: "78vw" }}
      >
        {THEMES.map((t) => {
          const active = t.id === current;
          return (
            <motion.button
              key={t.id}
              onClick={() => onChange(t.id)}
              whileTap={{ scale: 0.9 }}
              title={t.name}
              className="relative grid shrink-0 place-items-center rounded-lg p-1.5"
              style={{
                border: active ? "1px solid var(--accent)" : "1px solid transparent",
                boxShadow: active ? "0 0 0 2px var(--accent)" : "none",
              }}
            >
              <span className="flex -space-x-1.5">
                {t.swatch.map((c, i) => (
                  <span
                    key={i}
                    className="h-3.5 w-3.5 rounded-full ring-1.5"
                    style={{ background: c, marginLeft: i === 0 ? 0 : -5 }}
                  />
                ))}
              </span>
            </motion.button>
          );
        })}
      </LiquidGlass>
    </motion.div>
  );
}
