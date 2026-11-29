import { motion } from "framer-motion";
import type { WeatherData } from "../types";
import LiquidGlass from "./LiquidGlass";
import WeatherIcon from "./WeatherIcon";

interface Props {
  data: WeatherData;
}

export default function HourlyForecast({ data }: Props) {
  const unit = data.current.unit === "i" ? "°" : "°";

  return (
    <LiquidGlass className="p-4" style={{ borderRadius: 28 }}>
      <div className="mb-3 flex items-center justify-between px-1">
        <h2 className="text-[13px] font-semibold tracking-wide text-dim">
          Next 12 hours
        </h2>
      </div>
      <div className="scroll-area flex gap-3 overflow-x-auto pb-1">
        {data.hourly.map((h, i) => {
          const label = new Date(h.time).toLocaleTimeString([], {
            hour: "numeric",
          });
          return (
            <motion.div
              key={h.time + i}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 24, delay: i * 0.04 }}
              className="glass-pressable glass flex w-[78px] shrink-0 flex-col items-center gap-2 rounded-3xl p-3"
            >
              <span className="text-[12px] font-medium text-dim">{label}</span>
              <WeatherIcon icon={h.icon} isDay={h.isDay} size={42} className="text-white" />
              <span className="text-[16px] font-semibold">{Math.round(h.temp)}{unit}</span>
            </motion.div>
          );
        })}
      </div>
    </LiquidGlass>
  );
}
