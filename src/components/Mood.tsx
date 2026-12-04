import { motion } from "framer-motion";
import type { WeatherData } from "../types";
import { conditionFromIcon, type WeatherCondition } from "./WeatherIcon";
import LiquidGlass from "./LiquidGlass";
import WeatherIcon from "./WeatherIcon";

interface Props {
  data: WeatherData;
}

interface MoodDef {
  title: string;
  desc: string;
  icon: string;
  isDay: boolean;
  glow: string;
}

function moodFor(cond: WeatherCondition, isDay: boolean, temp: number): MoodDef {
  if (cond === "thunder")
    return { title: "Dramatic", desc: "Energy crackling through the air.", icon: "10", isDay, glow: "rgba(160,120,255,0.5)" };
  if (cond === "rain" || cond === "showers")
    return { title: "Cozy", desc: "Perfect for slow, quiet moments.", icon: "5", isDay, glow: "rgba(90,160,255,0.5)" };
  if (cond === "snow")
    return { title: "Serene", desc: "Still, soft, and peaceful.", icon: "7", isDay, glow: "rgba(180,220,255,0.5)" };
  if (cond === "fog")
    return { title: "Mysterious", desc: "Everything feels calm and hidden.", icon: "9", isDay, glow: "rgba(150,160,190,0.5)" };
  if (cond === "wind")
    return { title: "Energized", desc: "Moving, alive, wide awake.", icon: "12", isDay, glow: "rgba(120,220,180,0.5)" };
  if (cond === "clear")
    return isDay
      ? { title: "Bright", desc: "Clear skies and good energy.", icon: "1", isDay, glow: "rgba(255,200,90,0.55)" }
      : { title: "Calm", desc: "Quiet, starlit, at ease.", icon: "1", isDay: false, glow: "rgba(120,150,255,0.5)" };
  if (cond === "sleet" || cond === "icy")
    return { title: "Bracing", desc: "Cool, crisp, and sharp.", icon: "8", isDay, glow: "rgba(140,200,255,0.5)" };
  // cloudy / partly / overcast
  return temp > 22
    ? { title: "Breezy", desc: "Comfortable and easygoing.", icon: "3", isDay, glow: "rgba(150,180,255,0.5)" }
    : { title: "Contemplative", desc: "Thoughtful and steady.", icon: "3", isDay, glow: "rgba(150,170,220,0.5)" };
}

export default function Mood({ data }: Props) {
  const cond = conditionFromIcon(data.current.icon, data.current.isDay);
  const mood = moodFor(cond, data.current.isDay, data.current.temp);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 240, damping: 24, delay: 0.3 }}
    >
      <LiquidGlass className="glass-pressable relative overflow-hidden p-5" style={{ borderRadius: 28 }}>
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full blur-3xl"
          style={{ background: mood.glow }}
        />
        <div className="flex items-center gap-4">
          <motion.div
            initial={{ scale: 0.6, rotate: -10, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 16, delay: 0.35 }}
            className="relative grid h-20 w-20 shrink-0 place-items-center"
          >
            <div
              className="absolute inset-0 rounded-3xl blur-2xl"
              style={{ background: mood.glow, opacity: 0.6 }}
            />
            <WeatherIcon
              icon={mood.icon}
              isDay={mood.isDay}
              size={76}
              className="relative text-white"
            />
          </motion.div>
          <div className="min-w-0">
            <div className="text-[12px] font-semibold uppercase tracking-wider text-faint">
              Current mood
            </div>
            <div className="text-[24px] font-bold leading-tight">{mood.title}</div>
            <div className="text-[13px] text-dim">{mood.desc}</div>
          </div>
        </div>
      </LiquidGlass>
    </motion.div>
  );
}
