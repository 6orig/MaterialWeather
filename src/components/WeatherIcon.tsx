import { useMemo } from "react";

export type WeatherCondition =
  | "clear"
  | "partly"
  | "cloudy"
  | "overcast"
  | "rain"
  | "showers"
  | "snow"
  | "sleet"
  | "thunder"
  | "fog"
  | "wind"
  | "icy";

/** Map weather icon codes / phrases to a canonical condition. */
export function conditionFromIcon(icon: string, isDay = true): WeatherCondition {
  if (icon && /^\d+$/.test(icon)) {
    const n = Number(icon);
    const map: Record<number, WeatherCondition> = {
      1: "clear", 2: "partly", 3: "cloudy", 4: "overcast", 5: "rain",
      6: "showers", 7: "snow", 8: "sleet", 9: "fog", 10: "thunder",
      11: "thunder", 12: "wind", 13: "snow", 14: "snow", 15: "showers",
      16: "thunder", 17: "icy", 18: "sleet", 19: "snow", 20: "cloudy",
      21: "overcast", 22: "thunder", 23: "rain", 24: "rain", 25: "snow",
      26: "sleet", 27: "snow", 28: "snow", 29: "fog", 30: "fog",
      31: "wind", 32: "snow", 33: "snow",
    };
    if (map[n]) return map[n];
  }
  const t = (icon || "").toLowerCase();
  if (/thunder|storm/.test(t)) return "thunder";
  if (/snow|blizzard/.test(t)) return "snow";
  if (/sleet|ice|freez|frost/.test(t)) return "icy";
  if (/rain|shower/.test(t)) return /heav/.test(t) ? "showers" : "rain";
  if (/fog|mist|haze/.test(t)) return "fog";
  if (/wind/.test(t)) return "wind";
  if (/cloud/.test(t)) return /part/.test(t) ? "partly" : "cloudy";
  return "clear";
}

interface Props {
  icon: string;
  isDay?: boolean;
  size?: number;
  className?: string;
}

/**
 * Material You weather icon — rounded, filled, softly shaded, and alive.
 * Realistic layered clouds, proper teardrop rain, soft-gradient sun/moon,
 * each with its own motion.
 */
export default function WeatherIcon({ icon, isDay = true, size = 96, className }: Props) {
  const cond = useMemo(() => conditionFromIcon(icon, isDay), [icon, isDay]);

  const svg = {
    width: size,
    height: size,
    viewBox: "0 0 64 64",
    className,
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
  } as const;

  // Realistic shaded cloud: bright top, soft shaded bottom, highlight arc.
  const cloud = (key: string, x = 0, y = 0, s = 1, tone: "light" | "dark" = "light") => {
    const top = tone === "light" ? "#ffffff" : "#cfd6e6";
    const bot = tone === "light" ? "#d7dcea" : "#aab3c6";
    return (
      <g key={key} className="animate-drift" style={{ transformBox: "view-box", transformOrigin: "center", transform: `translate(${x}px, ${y}px) scale(${s})` }}>
        <defs>
          <linearGradient id={`cg-${key}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={top} />
            <stop offset="1" stopColor={bot} />
          </linearGradient>
        </defs>
        <path
          d="M20 45a11 11 0 0 1 2-21.9A13 13 0 1 1 46 27a9 9 0 0 1-2 12H20z"
          fill={`url(#cg-${key})`}
        />
        <path
          d="M26 31a5 5 0 0 1 0-10"
          stroke="rgba(255,255,255,0.85)"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    );
  };

  // Realistic rounded raindrops.
  const rainDrops = (fill: string, n: number, y0 = 46, y1 = 54) => (
    <g>
      {Array.from({ length: n }).map((_, i) => (
        <path
          key={i}
          className="animate-rain"
          style={{ animationDelay: `${i * 0.18}s` }}
          d={`M${22 + i * 7} ${y0} q 2.4 3 0 6 q -2.4 -3 0 -6 z`}
          fill={fill}
        />
      ))}
    </g>
  );

  const snowFlakes = (fill: string) => (
    <g fill={fill}>
      {[22, 32, 42].map((cx, i) => (
        <circle
          key={cx}
          className="animate-snow"
          style={{ animationDelay: `${i * 0.4}s`, transformBox: "view-box", transformOrigin: `${cx}px 46px` }}
          cx={cx}
          cy="46"
          r="2.6"
        />
      ))}
    </g>
  );

  switch (cond) {
    case "clear":
      if (isDay) {
        return (
          <svg {...svg}>
            <defs>
              <radialGradient id="sun" cx="0.5" cy="0.42" r="0.6">
                <stop offset="0" stopColor="#fff6d8" />
                <stop offset="0.6" stopColor="#ffd86b" />
                <stop offset="1" stopColor="#ffb73d" />
              </radialGradient>
            </defs>
            <g className="animate-spin-slow" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
              <g stroke="#ffce5c" strokeWidth="3.4" strokeLinecap="round">
                {Array.from({ length: 8 }).map((_, i) => (
                  <line key={i} x1="32" y1="5" x2="32" y2="13" transform={`rotate(${i * 45} 32 32)`} />
                ))}
              </g>
            </g>
            <circle cx="32" cy="32" r="13.5" fill="url(#sun)" />
          </svg>
        );
      }
      return (
        <svg {...svg}>
          <defs>
            <linearGradient id="moon" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f4f6ff" />
              <stop offset="1" stopColor="#c4cae0" />
            </linearGradient>
          </defs>
          <path d="M42 11a21 21 0 1 0 11 33A21 21 0 0 0 42 11z" fill="url(#moon)" />
          <circle cx="47" cy="19" r="1.6" fill="#fff" className="twinkle" />
          <circle cx="53" cy="29" r="1.1" fill="#fff" className="twinkle" style={{ animationDelay: "0.6s" }} />
        </svg>
      );

    case "partly":
      return (
        <svg {...svg}>
          <defs>
            <radialGradient id="sun2" cx="0.5" cy="0.42" r="0.6">
              <stop offset="0" stopColor="#fff6d8" />
              <stop offset="0.6" stopColor="#ffd86b" />
              <stop offset="1" stopColor="#ffb73d" />
            </radialGradient>
          </defs>
          <g className="animate-spin-slow" style={{ transformBox: "fill-box", transformOrigin: "25px 23px" }}>
            <g stroke="#ffce5c" strokeWidth="2.8" strokeLinecap="round">
              {Array.from({ length: 8 }).map((_, i) => (
                <line key={i} x1="25" y1="4" x2="25" y2="9" transform={`rotate(${i * 45} 25 23)`} />
              ))}
            </g>
          </g>
          <circle cx="25" cy="23" r="9.5" fill="url(#sun2)" />
          {cloud("pc", 9, 13, 0.95)}
        </svg>
      );

    case "cloudy":
      return (
        <svg {...svg}>
          {cloud("back", -2, 2, 0.82, "dark")}
          {cloud("front", 4, -6, 0.92)}
        </svg>
      );

    case "overcast":
      return (
        <svg {...svg}>
          <g style={{ opacity: 0.6 }}>{cloud("bk", 2, -4, 0.9, "dark")}</g>
          {cloud("fr", -2, 6, 1)}
        </svg>
      );

    case "rain":
      return (
        <svg {...svg}>
          {cloud("rn", 0, -4, 1)}
          {rainDrops("#7fb4ff", 3)}
        </svg>
      );

    case "showers":
      return (
        <svg {...svg}>
          <g style={{ opacity: 0.55 }}>{cloud("bk", -2, -6, 0.9, "dark")}</g>
          {cloud("rn", 2, 2, 0.95)}
          {rainDrops("#6aa6ff", 4, 48, 56)}
        </svg>
      );

    case "snow":
      return (
        <svg {...svg}>
          {cloud("sn", 0, -4, 1)}
          {snowFlakes("#dce8ff")}
        </svg>
      );

    case "sleet":
      return (
        <svg {...svg}>
          {cloud("sl", 0, -4, 1)}
          {rainDrops("#7fb4ff", 2, 46, 53)}
          {snowFlakes("#dce8ff")}
        </svg>
      );

    case "thunder":
      return (
        <svg {...svg}>
          <defs>
            <linearGradient id="bolt" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff3a8" />
              <stop offset="1" stopColor="#ffb43d" />
            </linearGradient>
          </defs>
          {cloud("th", 0, -4, 1)}
          <path className="flash" d="M33 43l-9 13h6l-2 8 11-15h-6l4-6z" fill="url(#bolt)" />
        </svg>
      );

    case "fog":
      return (
        <svg {...svg}>
          <g stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" opacity="0.85">
            <line className="animate-float-soft" style={{ animationDelay: "0s" }} x1="13" y1="22" x2="51" y2="22" />
            <line className="animate-float-soft" style={{ animationDelay: "0.5s" }} x1="11" y1="32" x2="53" y2="32" />
            <line className="animate-float-soft" style={{ animationDelay: "1s" }} x1="15" y1="42" x2="49" y2="42" />
            <line className="animate-float-soft" style={{ animationDelay: "1.5s" }} x1="19" y1="52" x2="45" y2="52" />
          </g>
        </svg>
      );

    case "wind":
      return (
        <svg {...svg}>
          <g stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" fill="none" opacity="0.85">
            <path className="animate-float-soft" style={{ animationDelay: "0s" }} d="M12 24h22a6 6 0 1 0-6-6" />
            <path className="animate-float-soft" style={{ animationDelay: "0.4s" }} d="M12 36h28a7 7 0 1 1-7 7" />
            <path className="animate-float-soft" style={{ animationDelay: "0.8s" }} d="M12 48h16a5 5 0 1 0-5-5" />
          </g>
        </svg>
      );

    case "icy":
      return (
        <svg {...svg}>
          {cloud("ic", 0, -4, 1)}
          <g stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
            <line className="animate-spin-slow" style={{ transformBox: "fill-box", transformOrigin: "32px 48px" }} x1="32" y1="42" x2="32" y2="54" />
            <line className="animate-spin-slow" style={{ transformBox: "fill-box", transformOrigin: "32px 48px", animationDirection: "reverse" }} x1="26" y1="44" x2="38" y2="52" />
          </g>
        </svg>
      );

    default:
      return (
        <svg {...svg}>
          <circle cx="32" cy="32" r="16" fill="currentColor" />
        </svg>
      );
  }
}
