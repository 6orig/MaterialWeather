import { motion } from "framer-motion";
import type { WeatherData } from "../types";
import LiquidGlass from "./LiquidGlass";
import WeatherIcon from "./WeatherIcon";

interface Props {
  data: WeatherData;
}

export default function DailyForecast({ data }: Props) {
  const unit = data.current.unit === "i" ? "°" : "°";
  const allMax = Math.max(...data.daily.map((d) => d.max));
  const allMin = Math.min(...data.daily.map((d) => d.min));
  const range = Math.max(1, allMax - allMin);

  return (
    <LiquidGlass className="p-4" style={{ borderRadius: 28 }}>
      <h2 className="mb-3 px-1 text-[13px] font-semibold tracking-wide text-dim">
        5-day forecast
      </h2>
      <div className="flex flex-col">
        {data.daily.map((d, i) => {
          const day = new Date(d.date).toLocaleDateString([], {
            weekday: "short",
          });
          const leftPct = ((d.min - allMin) / range) * 100;
          const widthPct = ((d.max - d.min) / range) * 100;
          return (
            <motion.div
              key={d.date}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 240, damping: 24, delay: i * 0.06 }}
              className="glass-pressable glass flex items-center gap-3 rounded-2xl p-3"
            >
              <div className="w-12 shrink-0 text-[13px] font-semibold">{day}</div>
              <WeatherIcon
                icon={d.icon}
                isDay
                size={38}
                className="shrink-0 text-white"
              />
              <div className="w-24 shrink-0 text-[12px] text-dim">{d.text}</div>

              <div className="relative flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold">{Math.round(d.min)}{unit}</span>
                  <span className="text-[13px] font-bold">{Math.round(d.max)}{unit}</span>
                </div>
                <div className="relative mt-1.5 h-1.5 rounded-full bg-black/20">
                  <motion.div
                    className="absolute h-full rounded-full"
                    style={{
                      left: `${leftPct}%`,
                      width: `${Math.max(widthPct, 8)}%`,
                      background:
                        "linear-gradient(90deg, var(--accent-2), var(--accent))",
                    }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 24, delay: 0.1 + i * 0.06 }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </LiquidGlass>
  );
}
