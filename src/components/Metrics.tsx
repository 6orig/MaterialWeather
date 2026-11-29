import { motion, AnimatePresence } from "framer-motion";
import { Droplet, Wind, Gauge, Sun, Eye, Thermometer } from "lucide-react";
import type { WeatherData } from "../types";
import LiquidGlass from "./LiquidGlass";

interface Props {
  data: WeatherData;
}

export default function Metrics({ data }: Props) {
  const c = data.current;
  const isImp = c.unit === "i";

  const items = [
    { icon: Droplet, label: "Humidity", value: c.humidity != null ? `${c.humidity}%` : "—", sub: "Humidity" },
    {
      icon: Wind,
      label: "Wind",
      value: c.wind != null ? `${c.wind} ${isImp ? "mph" : "km/h"}` : "—",
      sub: "Wind speed",
    },
    { icon: Gauge, label: "Pressure", value: c.pressure != null ? `${c.pressure} ${isImp ? "in" : "hPa"}` : "—", sub: "Pressure" },
    { icon: Sun, label: "UV index", value: c.uv != null ? `${c.uv}` : "—", sub: uvLabel(c.uv) },
    {
      icon: Eye,
      label: "Visibility",
      value: c.visibility != null ? `${c.visibility} ${isImp ? "mi" : "km"}` : "—",
      sub: "Visibility",
    },
    {
      icon: Thermometer,
      label: "Feels like",
      value: `${Math.round(c.feels ?? c.temp)}${isImp ? "°" : "°"}`,
      sub: "Apparent temp",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {items.map((it, i) => (
        <motion.div
          key={it.label}
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 240, damping: 22, delay: 0.1 + i * 0.05 }}
          whileHover={{ y: -3 }}
          className="glass-pressable glass relative overflow-hidden rounded-3xl p-4"
        >
          <div className="flex items-center gap-2">
            <it.icon size={18} className="text-dim" strokeWidth={2.2} />
            <span className="text-[12px] font-medium text-dim">{it.label}</span>
          </div>
          <AnimatePresence mode="popLayout">
            <motion.div
              key={it.value}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ type: "spring", stiffness: 400, damping: 26 }}
              className="mt-2 text-[22px] font-semibold"
            >
              {it.value}
            </motion.div>
          </AnimatePresence>
          <div className="mt-0.5 text-[11px] text-faint">{it.sub}</div>
        </motion.div>
      ))}
    </div>
  );
}

function uvLabel(uv: number | null) {
  if (uv == null) return "UV";
  if (uv <= 2) return "Low";
  if (uv <= 5) return "Moderate";
  if (uv <= 7) return "High";
  if (uv <= 10) return "Very high";
  return "Extreme";
}
