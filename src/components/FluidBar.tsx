import { motion } from "framer-motion";
import { Droplets } from "lucide-react";
import LiquidGlass from "./LiquidGlass";

interface Props {
  /** Precipitation probability 0..100 */
  precip: number;
  label?: string;
  width?: number;
}

/**
 * The fluid floating bar: a thick piece of liquid glass that floats with a
 * springy bob, filled with an animated liquid whose level tracks precipitation.
 * Two layered waves move at different speeds to mimic a real liquid surface,
 * with a specular sheen across the top of the liquid.
 */
export default function FluidBar({
  precip,
  label = "Precipitation",
  width = 300,
}: Props) {
  const pct = Math.max(0, Math.min(100, precip));
  const height = 84;
  // Liquid surface y position (from top). More precip -> higher fill.
  const surfaceY = height - (pct / 100) * (height - 10) - 6;

  return (
    <motion.div
      initial={{ y: 80, opacity: 0, scale: 0.9 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 220, damping: 18, mass: 0.7 }}
      className="absolute left-1/2 z-20 -translate-x-1/2"
      style={{ bottom: `calc(${16}px + var(--safe-bottom))` }}
    >
      {/* gentle continuous float */}
      <motion.div
        animate={{ y: [0, -7, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <LiquidGlass
          className="relative overflow-hidden"
          style={{ width, height, borderRadius: 36 }}
        >
          {/* Liquid fill */}
          <div
            className="absolute inset-x-0 bottom-0 overflow-hidden"
            style={{ height, borderRadius: 36 }}
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: surfaceY,
                height: height - surfaceY + 8,
              }}
            >
              {/* back wave */}
              <svg
                className="absolute inset-0 w-full h-full"
                viewBox="0 0 300 100"
                preserveAspectRatio="none"
                style={{ animation: "waveMove 5s linear infinite" }}
                aria-hidden
              >
                <path
                  d="M0 40 Q 37.5 20 75 40 T 150 40 T 225 40 T 300 40 V100 H0 Z"
                  fill="var(--accent)"
                  opacity="0.5"
                />
              </svg>
              {/* front wave */}
              <svg
                className="absolute inset-0 w-full h-full"
                viewBox="0 0 300 100"
                preserveAspectRatio="none"
                style={{ animation: "waveMove 3.4s linear infinite" }}
                aria-hidden
              >
                <path
                  d="M0 50 Q 37.5 32 75 50 T 150 50 T 225 50 T 300 50 V100 H0 Z"
                  fill="var(--accent)"
                  opacity="0.92"
                />
              </svg>
              {/* specular sheen on the liquid surface */}
              <div
                className="absolute"
                style={{
                  top: surfaceY - 2,
                  left: 0,
                  right: 0,
                  height: 10,
                  background:
                    "linear-gradient(180deg, rgba(255,255,255,0.55), rgba(255,255,255,0))",
                }}
              />
            </div>
          </div>

          {/* Content over the liquid */}
          <div className="relative z-10 flex h-full items-center justify-between px-6">
            <div className="flex items-center gap-2 text-white drop-shadow-sm">
              <Droplets size={20} strokeWidth={2.4} />
              <span className="text-[13px] font-semibold tracking-wide opacity-95">
                {label}
              </span>
            </div>
            <motion.span
              key={Math.round(pct)}
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 24 }}
              className="text-[22px] font-bold text-white drop-shadow"
            >
              {Math.round(pct)}%
            </motion.span>
          </div>

          {/* glass top highlight */}
          <div
            className="absolute inset-x-0 top-0"
            style={{
              height: 1,
              background:
                "linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent)",
            }}
          />
        </LiquidGlass>
      </motion.div>
    </motion.div>
  );
}
