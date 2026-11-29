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

/** Map AccuWeather icon codes / phrases to a canonical condition. */
export function conditionFromIcon(icon: string, isDay = true): WeatherCondition {
  if (icon && /^\d+$/.test(icon)) {
    const n = Number(icon);
    const map: Record<number, WeatherCondition> = {
      1: "clear",
      2: "partly",
      3: "cloudy",
      4: "overcast",
      5: "rain",
      6: "showers",
      7: "snow",
      8: "sleet",
      9: "fog",
      10: "thunder",
      11: "thunder",
      12: "wind",
      13: "snow",
      14: "snow",
      15: "showers",
      16: "thunder",
      17: "icy",
      18: "sleet",
      19: "snow",
      20: "cloudy",
      21: "overcast",
      22: "thunder",
      23: "rain",
      24: "rain",
      25: "snow",
      26: "sleet",
      27: "snow",
      28: "snow",
      29: "fog",
      30: "fog",
      31: "wind",
      32: "snow",
      33: "snow",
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
  if (/clear|sunny/.test(t)) return isDay ? "clear" : "clear";
  return "clear";
}

interface Props {
  icon: string;
  isDay?: boolean;
  size?: number;
  className?: string;
}

/**
 * Material You weather icon — rounded, filled, and alive.
 * Every condition ships with its own motion: rotating sun, drifting clouds,
 * falling rain, spinning snow, flashing lightning, twinkling stars.
 */
export default function WeatherIcon({ icon, isDay = true, size = 96, className }: Props) {
  const cond = useMemo(() => conditionFromIcon(icon, isDay), [icon, isDay]);

  const common = {
    width: size,
    height: size,
    viewBox: "0 0 64 64",
    className,
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
  } as const;

  const cloud = (id: string, x = 0, y = 0, s = 1, fill: string = "currentColor") => (
    <g
      key={id}
      className="animate-drift"
      style={{ transformBox: "view-box", transformOrigin: "center", transform: `translate(${x}px, ${y}px) scale(${s})` }}
    >
      <path
        d="M20 44a11 11 0 0 1 2-21.9A13 13 0 1 1 46 26a9 9 0 0 1-2 12H20z"
        fill={fill}
      />
    </g>
  );

  const rainDrops = (fill: string) => (
    <g stroke={fill} strokeWidth="3" strokeLinecap="round">
      <line className="animate-rain" style={{ animationDelay: "0s" }} x1="24" y1="46" x2="22" y2="54" />
      <line className="animate-rain" style={{ animationDelay: "0.25s" }} x1="32" y1="46" x2="30" y2="54" />
      <line className="animate-rain" style={{ animationDelay: "0.5s" }} x1="40" y1="46" x2="38" y2="54" />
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
          r="2.4"
        />
      ))}
    </g>
  );

  switch (cond) {
    case "clear":
      if (isDay) {
        return (
          <svg {...common}>
            <g className="animate-spin-slow" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
              <g stroke="currentColor" strokeWidth="3.4" strokeLinecap="round">
                {Array.from({ length: 8 }).map((_, i) => (
                  <line
                    key={i}
                    x1="32"
                    y1="6"
                    x2="32"
                    y2="14"
                    transform={`rotate(${i * 45} 32 32)`}
                  />
                ))}
              </g>
            </g>
            <circle cx="32" cy="32" r="13" fill="currentColor" />
          </svg>
        );
      }
      return (
        <svg {...common}>
          <path
            d="M41 12a21 21 0 1 0 11 32A21 21 0 0 0 41 12z"
            fill="currentColor"
          />
          <circle cx="46" cy="20" r="1.6" fill="currentColor" className="twinkle" />
          <circle cx="52" cy="30" r="1.1" fill="currentColor" className="twinkle" style={{ animationDelay: "0.6s" }} />
        </svg>
      );

    case "partly":
      if (isDay) {
        return (
          <svg {...common}>
            <g className="animate-spin-slow" style={{ transformBox: "fill-box", transformOrigin: "26px 24px" }}>
              <g stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                {Array.from({ length: 8 }).map((_, i) => (
                  <line key={i} x1="26" y1="4" x2="26" y2="10" transform={`rotate(${i * 45} 26 24)`} />
                ))}
              </g>
            </g>
            <circle cx="26" cy="24" r="10" fill="currentColor" />
            {cloud("c", 8, 14, 0.92)}
          </svg>
        );
      }
      return (
        <svg {...common}>
          <path d="M34 14a16 16 0 1 0 8 24A16 16 0 0 0 34 14z" fill="currentColor" />
          {cloud("c", 4, 12, 0.95)}
        </svg>
      );

    case "cloudy":
      return (
        <svg {...common}>
          {cloud("back", -2, 2, 0.8, "currentColor")}
          <g style={{ opacity: 0.55 }}>{cloud("mid", 6, -8, 0.85)}</g>
        </svg>
      );

    case "overcast":
      return (
        <svg {...common}>
          <g style={{ opacity: 0.5 }}>{cloud("back", 2, -4, 0.9)}</g>
          {cloud("front", -2, 6, 1)}
        </svg>
      );

    case "rain":
      return (
        <svg {...common}>
          {cloud("c", 0, -4, 1)}
          {rainDrops("currentColor")}
        </svg>
      );

    case "showers":
      return (
        <svg {...common}>
          <g style={{ opacity: 0.55 }}>{cloud("back", -2, -6, 0.9)}</g>
          {cloud("c", 2, 2, 0.95)}
          <g stroke="currentColor" strokeWidth="3" strokeLinecap="round">
            <line className="animate-rain" style={{ animationDelay: "0s" }} x1="22" y1="48" x2="20" y2="56" />
            <line className="animate-rain" style={{ animationDelay: "0.15s" }} x1="30" y1="48" x2="28" y2="56" />
            <line className="animate-rain" style={{ animationDelay: "0.3s" }} x1="38" y1="48" x2="36" y2="56" />
            <line className="animate-rain" style={{ animationDelay: "0.45s" }} x1="46" y1="48" x2="44" y2="56" />
          </g>
        </svg>
      );

    case "snow":
      return (
        <svg {...common}>
          {cloud("c", 0, -4, 1)}
          {snowFlakes("currentColor")}
        </svg>
      );

    case "sleet":
      return (
        <svg {...common}>
          {cloud("c", 0, -4, 1)}
          {rainDrops("currentColor")}
          {snowFlakes("currentColor")}
        </svg>
      );

    case "thunder":
      return (
        <svg {...common}>
          {cloud("c", 0, -4, 1)}
          <path
            className="flash"
            d="M33 44l-9 13h6l-2 8 11-15h-6l4-6z"
            fill="currentColor"
          />
        </svg>
      );

    case "fog":
      return (
        <svg {...common}>
          <g stroke="currentColor" strokeWidth="3.4" strokeLinecap="round">
            <line className="animate-float-soft" style={{ animationDelay: "0s" }} x1="14" y1="22" x2="50" y2="22" />
            <line className="animate-float-soft" style={{ animationDelay: "0.5s" }} x1="12" y1="32" x2="52" y2="32" />
            <line className="animate-float-soft" style={{ animationDelay: "1s" }} x1="16" y1="42" x2="48" y2="42" />
            <line className="animate-float-soft" style={{ animationDelay: "1.5s" }} x1="20" y1="52" x2="44" y2="52" />
          </g>
        </svg>
      );

    case "wind":
      return (
        <svg {...common}>
          <g stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" fill="none">
            <path className="animate-float-soft" style={{ animationDelay: "0s" }} d="M12 24h22a6 6 0 1 0-6-6" />
            <path className="animate-float-soft" style={{ animationDelay: "0.4s" }} d="M12 36h28a7 7 0 1 1-7 7" />
            <path className="animate-float-soft" style={{ animationDelay: "0.8s" }} d="M12 48h16a5 5 0 1 0-5-5" />
          </g>
        </svg>
      );

    case "icy":
      return (
        <svg {...common}>
          {cloud("c", 0, -4, 1)}
          <g stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
            <line className="animate-spin-slow" style={{ transformBox: "fill-box", transformOrigin: "32px 48px" }} x1="32" y1="42" x2="32" y2="54" />
            <line className="animate-spin-slow" style={{ transformBox: "fill-box", transformOrigin: "32px 48px", animationDirection: "reverse" }} x1="26" y1="44" x2="38" y2="52" />
          </g>
        </svg>
      );

    default:
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="16" fill="currentColor" />
        </svg>
      );
  }
}
