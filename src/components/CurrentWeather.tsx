import { motion, AnimatePresence } from "framer-motion";
import { MapPin } from "lucide-react";
import type { WeatherData } from "../types";
import LiquidGlass from "./LiquidGlass";
import WeatherIcon from "./WeatherIcon";

interface Props {
  data: WeatherData;
}

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { type: "spring" as const, stiffness: 240, damping: 26 },
};

export default function CurrentWeather({ data }: Props) {
  const { current, location } = data;
  const unit = current.unit === "i" ? "°F" : "°C";

  return (
    <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.05 }}>
      <LiquidGlass
        className="glass-pressable relative overflow-hidden p-6 sm:p-8"
        style={{ borderRadius: "32px" }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-dim">
              <MapPin size={15} className="shrink-0" />
              <span className="truncate text-[13px] font-medium">
                {location.name}, {location.country}
              </span>
            </div>
            <div className="mt-1 text-[13px] text-faint">{localTime(location.timezone)}</div>

            <div className="mt-4 flex items-end gap-1">
              <AnimatedTemp value={Math.round(current.temp)} unit={unit} />
            </div>

            <div className="mt-1 text-[15px] font-medium">{current.text}</div>
            <div className="mt-1 text-[13px] text-dim">
              Feels like {Math.round(current.feels ?? current.temp)}
              {unit}
            </div>

            <div className="mt-4 flex gap-2">
              <Pill label="Hi">
                {Math.round(Math.max(...data.daily.map((d) => d.max)))}
                {unit}
              </Pill>
              <Pill label="Lo">
                {Math.round(Math.min(...data.daily.map((d) => d.min)))}
                {unit}
              </Pill>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.6, rotate: -12 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 16, delay: 0.15 }}
            className="shrink-0"
          >
            <WeatherIcon
              icon={current.icon}
              isDay={current.isDay}
              size={120}
              className="text-white drop-shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
            />
          </motion.div>
        </div>

        {/* soft inner glow that ties the hero together */}
        <div
          className="pointer-events-none absolute -bottom-20 -right-10 h-48 w-48 rounded-full blur-3xl"
          style={{ background: "var(--bg-glow)", opacity: 0.5 }}
        />
      </LiquidGlass>
    </motion.div>
  );
}

function AnimatedTemp({ value, unit }: { value: number; unit: string }) {
  return (
    <motion.div
      key={value}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className="flex items-baseline"
    >
      <span className="text-[72px] font-extralight leading-none tracking-tight">
        {value}
      </span>
      <span className="text-[30px] font-light">{unit}</span>
    </motion.div>
  );
}

function Pill({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="glass flex items-center gap-1.5 rounded-full px-3 py-1.5">
      <span className="text-[11px] text-faint">{label}</span>
      <span className="text-[13px] font-semibold">{children}</span>
    </div>
  );
}

function localTime(tz?: string) {
  try {
    return new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: tz || undefined,
    });
  } catch {
    return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
}
