import { motion } from "framer-motion";
import { Check, X, Palette, Cloud, Sliders, Search } from "lucide-react";
import { useState } from "react";
import type { ThemeDef, Unit } from "../types";
import { THEMES } from "../lib/themes";
import LiquidGlass from "./LiquidGlass";

interface Props {
  theme: string;
  onThemeChange: (id: string) => void;
  unit: Unit;
  onUnitChange: (u: Unit) => void;
  city: string;
  onCityChange: (city: string) => void;
  animations: boolean;
  onAnimationsChange: (v: boolean) => void;
  onClose: () => void;
}

export default function Settings({
  theme,
  onThemeChange,
  unit,
  onUnitChange,
  city,
  onCityChange,
  animations,
  onAnimationsChange,
  onClose,
}: Props) {
  const [cityInput, setCityInput] = useState(city);

  return (
    <motion.div
      className="absolute inset-0 z-50 flex items-end justify-center sm:items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="absolute inset-0"
        style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)" }}
        onClick={onClose}
      />
      <motion.div
        className="scroll-area relative z-10 w-full max-w-md overflow-y-auto"
        style={{ maxHeight: "88vh", paddingBottom: `calc(24px + var(--safe-bottom))` }}
        initial={{ y: 60, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 280, damping: 30 }}
      >
        <LiquidGlass className="overflow-hidden p-5" style={{ borderRadius: 32 }}>
          {/* Header */}
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[18px] font-bold">Settings</h2>
            <button
              onClick={onClose}
              className="icon-btn h-9 w-9 text-dim hover:text-[var(--text)]"
              style={{ background: "var(--surface)" }}
              aria-label="Close settings"
            >
              <X size={18} />
            </button>
          </div>

          {/* Section 1: Theme */}
          <Section icon={Palette} title="Theme">
            <div className="grid grid-cols-2 gap-3">
              {THEMES.map((t: ThemeDef) => {
                const active = t.id === theme;
                return (
                  <motion.button
                    key={t.id}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onThemeChange(t.id)}
                    className="glass-pressable glass relative flex flex-col gap-2 rounded-2xl p-3 text-left"
                    style={{
                      borderColor: active ? "var(--accent)" : "var(--surface-border)",
                      boxShadow: active
                        ? "0 0 0 2px var(--accent), var(--surface-shadow)"
                        : "var(--surface-shadow)",
                    }}
                  >
                    <span className="flex -space-x-1.5">
                      {t.swatch.map((c, i) => (
                        <span
                          key={i}
                          className="h-5 w-5 rounded-full ring-2"
                          style={{ background: c, marginLeft: i === 0 ? 0 : -7 }}
                        />
                      ))}
                    </span>
                    <span className="text-[13px] font-semibold">{t.name}</span>
                    {active && (
                      <span className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full" style={{ background: "var(--accent)" }}>
                        <Check size={13} strokeWidth={3} className="text-white" />
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </Section>

          {/* Section 2: Weather */}
          <Section icon={Cloud} title="Weather">
            <Row label="Units">
              <div className="flex gap-1 rounded-xl p-1" style={{ background: "var(--surface)" }}>
                {(["metric", "imperial"] as Unit[]).map((u) => (
                  <button
                    key={u}
                    onClick={() => onUnitChange(u)}
                    className="rounded-lg px-3 py-1.5 text-[13px] font-semibold transition-colors"
                    style={{
                      color: unit === u ? "var(--on-accent)" : "var(--text-dim)",
                      background: unit === u ? "var(--accent)" : "transparent",
                    }}
                  >
                    {u === "metric" ? "°C" : "°F"}
                  </button>
                ))}
              </div>
            </Row>
            <Row label="Default city">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const c = cityInput.trim();
                  if (c) onCityChange(c);
                }}
                className="flex items-center gap-2"
              >
                <input
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value)}
                  className="glass w-32 rounded-xl px-3 py-1.5 text-[13px] font-medium outline-none"
                  placeholder="City"
                />
                <button
                  type="submit"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white"
                  style={{ background: "var(--accent)" }}
                  aria-label="Set city"
                >
                  <Search size={16} strokeWidth={2.4} />
                </button>
              </form>
            </Row>
          </Section>

          {/* Section 3: Appearance */}
          <Section icon={Sliders} title="Appearance">
            <Row label="Animations">
              <button
                onClick={() => onAnimationsChange(!animations)}
                className="relative h-7 w-12 rounded-full transition-colors"
                style={{ background: animations ? "var(--accent)" : "var(--surface-strong)" }}
                aria-label="Toggle animations"
              >
                <motion.span
                  layout
                  className="absolute top-1 h-5 w-5 rounded-full bg-white shadow"
                  style={{ left: animations ? "28px" : "4px" }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              </button>
            </Row>
            <p className="px-1 pt-1 text-[12px] text-faint">
              Material You is the default. Switch anytime — the whole app, icons,
              and glass restyle instantly.
            </p>
          </Section>
        </LiquidGlass>
      </motion.div>
    </motion.div>
  );
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: any;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-5">
      <div className="mb-2 flex items-center gap-2 px-1">
        <Icon size={15} className="text-dim" strokeWidth={2.2} />
        <h3 className="text-[13px] font-semibold tracking-wide text-dim">{title}</h3>
      </div>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="glass flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
      <span className="text-[13px] font-medium">{label}</span>
      {children}
    </div>
  );
}
