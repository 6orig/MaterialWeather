import { conditionFromIcon, type WeatherCondition } from "./WeatherIcon";

interface Props {
  icon: string;
  isDay: boolean;
}

/** Animated ambient background that matches the current weather. */
export default function Scene({ icon, isDay }: Props) {
  const cond = conditionFromIcon(icon, isDay) as WeatherCondition;

  return (
    <div className="scene" aria-hidden>
      <div className="scene-grad" />
      <div className="scene-glow" />

      {/* Sun rays for clear / partly cloudy day */}
      {cond === "clear" && isDay && <SunRays />}
      {cond === "partly" && isDay && <SunRays soft />}

      {/* Drifting clouds */}
      {["cloudy", "overcast", "rain", "showers", "snow", "sleet", "thunder"].includes(cond) && (
        <>
          <Cloud x="-10%" y="8%" scale={0.8} delay={0} />
          <Cloud x="55%" y="22%" scale={0.6} delay={3} />
          <Cloud x="30%" y="-6%" scale={0.5} delay={6} />
        </>
      )}

      {/* Falling precipitation */}
      {(cond === "rain" || cond === "showers" || cond === "thunder") && <Rain heavy={cond !== "rain"} />}
      {cond === "snow" && <Snow />}
      {cond === "sleet" && (
        <>
          <Rain />
          <Snow />
        </>
      )}

      {/* Fog bands */}
      {cond === "fog" && (
        <div className="absolute inset-0">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="absolute left-[-10%] right-[-10%] h-24 rounded-full blur-2xl"
              style={{
                bottom: `${15 + i * 18}%`,
                background: "var(--bg-glow)",
                opacity: 0.22,
                animation: `drift ${14 + i * 4}s ease-in-out ${i * 1.2}s infinite`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SunRays({ soft = false }: { soft?: boolean }) {
  return (
    <div
      className="absolute left-1/2 top-[-12%] -translate-x-1/2"
      style={{
        width: "90vw",
        height: "90vw",
        maxWidth: 900,
        maxHeight: 900,
        background: `conic-gradient(from 0deg, transparent 0deg, ${soft ? "rgba(255,224,150,0.16)" : "rgba(255,224,150,0.28)"} 8deg, transparent 20deg)`,
        maskImage: "radial-gradient(circle, black 18%, transparent 60%)",
        WebkitMaskImage: "radial-gradient(circle, black 18%, transparent 60%)",
        animation: "spin 60s linear infinite",
        opacity: 0.7,
      }}
    />
  );
}

function Cloud({ x, y, scale, delay }: { x: string; y: string; scale: number; delay: number }) {
  return (
    <div
      className="absolute rounded-[50%] blur-[2px]"
      style={{
        left: x,
        top: y,
        width: `${240 * scale}px`,
        height: `${120 * scale}px`,
        background: "radial-gradient(closest-side, rgba(255,255,255,0.18), rgba(255,255,255,0.04))",
        animation: `drift ${18 + delay}s ease-in-out ${delay}s infinite`,
      }}
    />
  );
}

function Rain({ heavy = false }: { heavy?: boolean }) {
  const drops = heavy ? 60 : 36;
  return (
    <div className="absolute inset-0">
      {Array.from({ length: drops }).map((_, i) => (
        <span
          key={i}
          className="absolute block w-px bg-white/40 rounded-full"
          style={{
            left: `${(i * 53) % 100}%`,
            top: "-10%",
            height: heavy ? `${10 + (i % 4) * 5}px` : `${8 + (i % 3) * 4}px`,
            animation: `rain ${0.7 + (i % 5) * 0.12}s linear ${i * 0.05}s infinite`,
            opacity: 0.5,
          }}
        />
      ))}
    </div>
  );
}

function Snow() {
  const flakes = 40;
  return (
    <div className="absolute inset-0">
      {Array.from({ length: flakes }).map((_, i) => (
        <span
          key={i}
          className="absolute block rounded-full bg-white/80"
          style={{
            left: `${(i * 37) % 100}%`,
            top: "-5%",
            width: `${3 + (i % 3)}px`,
            height: `${3 + (i % 3)}px`,
            animation: `snow ${6 + (i % 5)}s linear ${i * 0.12}s infinite`,
            opacity: 0.7,
          }}
        />
      ))}
    </div>
  );
}
