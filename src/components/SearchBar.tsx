import { motion } from "framer-motion";
import { Search, MapPin } from "lucide-react";
import { useState } from "react";
import type { Unit } from "../types";
import LiquidGlass from "./LiquidGlass";

interface Props {
  onSearch: (city: string) => void;
  unit: Unit;
  onUnitChange: (u: Unit) => void;
  loading?: boolean;
}

export default function SearchBar({ onSearch, unit, onUnitChange, loading }: Props) {
  const [value, setValue] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const city = value.trim();
    if (city) {
      onSearch(city);
      setValue("");
    } else {
      onSearch("Baghdad");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 24, delay: 0.05 }}
      className="absolute right-3 top-[calc(12px+var(--safe-top))] z-30"
    >
      <form onSubmit={submit} className="flex items-center gap-1.5">
        <LiquidGlass
          className="glass flex items-center gap-2 px-3 py-2"
          style={{ borderRadius: 20, minWidth: 220 }}
        >
          <MapPin size={15} className="shrink-0 text-dim" />
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Search city"
            className="w-full bg-transparent text-[13px] font-medium outline-none placeholder:text-faint"
            spellCheck={false}
            autoComplete="off"
          />
        </LiquidGlass>
        <LiquidGlass
          className="glass grid h-9 w-[64px] place-items-center rounded-2xl"
          style={{ borderRadius: 20 }}
        >
          <div className="flex items-center gap-0.5 text-[12px] font-semibold">
            <button
              type="button"
              onClick={() => onUnitChange("metric")}
              className="rounded-md px-2 py-0.5 transition-colors"
              style={{ color: unit === "metric" ? "var(--accent)" : "var(--text-dim)" }}
            >
              °C
            </button>
            <button
              type="button"
              onClick={() => onUnitChange("imperial")}
              className="rounded-md px-2 py-0.5 transition-colors"
              style={{ color: unit === "imperial" ? "var(--accent)" : "var(--text-dim)" }}
            >
              °F
            </button>
          </div>
        </LiquidGlass>
        <motion.button
          type="submit"
          whileTap={{ scale: 0.9 }}
          className="grid h-9 w-9 place-items-center rounded-2xl text-white"
          style={{
            background: "linear-gradient(150deg, var(--accent), var(--accent-2))",
            boxShadow: "0 6px 18px -6px var(--accent)",
          }}
          aria-label="Search"
        >
          <Search size={17} strokeWidth={2.4} />
        </motion.button>
      </form>
      {loading && (
        <div className="mt-1.5 px-2 text-[11px] text-faint">Loading…</div>
      )}
    </motion.div>
  );
}
