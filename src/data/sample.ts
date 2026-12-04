import type { WeatherData } from "../types";

/** Deterministic pseudo-random based on a string seed. */
function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number) {
  let x = seed || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
}

const CONDITIONS = [
  { icon: "1", text: "Sunny", day: true },
  { icon: "2", text: "Partly cloudy", day: true },
  { icon: "3", text: "Cloudy", day: true },
  { icon: "4", text: "Overcast", day: true },
  { icon: "5", text: "Light rain", day: true },
  { icon: "6", text: "Showers", day: true },
  { icon: "7", text: "Snow", day: true },
  { icon: "10", text: "Thunderstorms", day: true },
  { icon: "9", text: "Fog", day: true },
  { icon: "12", text: "Windy", day: true },
];

function pickCond(r: () => number) {
  return CONDITIONS[Math.floor(r() * CONDITIONS.length)];
}

export function buildSample(city: string, u: "m" | "i"): WeatherData {
  const seed = hashSeed(city.toLowerCase() || "baghdad");
  const r = rng(seed);
  const isMetric = u === "m";

  // Base temperature varies by a simple latitude-ish bias + seed.
  const baseTempC = 8 + r() * 24;
  const temp = isMetric ? baseTempC : baseTempC * 9 / 5 + 32;

  const cond = pickCond(r);
  const isDay = r() > 0.25;
  const humidity = Math.round(40 + r() * 55);
  const wind = isMetric
    ? Math.round((4 + r() * 28) * 10) / 10
    : Math.round((4 + r() * 28) * 1.6 * 10) / 10;
  const pressure = isMetric ? Math.round(1000 + r() * 30) : Math.round(29.5 + r() * 1.2);
  const visibility = isMetric
    ? Math.round((3 + r() * 17) * 10) / 10
    : Math.round((3 + r() * 17) * 0.62 * 10) / 10;
  const uv = Math.round(r() * 11);

  const now = new Date();

  const hourly = Array.from({ length: 12 }).map((_, i) => {
    const hr = new Date(now.getTime() + i * 3600_000);
    const hc = pickCond(r);
    return {
      time: hr.toISOString(),
      temp: Math.round((temp + Math.sin((i / 12) * Math.PI) * 4) * 10) / 10,
      icon: hc.icon,
      text: hc.text,
      precipitation: Math.round(
        r() * ((Number(cond.icon) >= 5 && Number(cond.icon) <= 6) || cond.icon === "10" ? 40 : 12)
      ),
      isDay: hr.getHours() >= 6 && hr.getHours() < 19,
    };
  });

  const daily = Array.from({ length: 5 }).map((_, i) => {
    const d = new Date(now.getTime() + i * 86400_000);
    const dc = pickCond(r);
    return {
      date: d.toISOString(),
      max: Math.round((temp + 3 - i * 0.6 + r() * 4) * 10) / 10,
      min: Math.round((temp - 5 - i * 0.4 + r() * 3) * 10) / 10,
      icon: dc.icon,
      text: dc.text,
      sunrise: new Date(d.getTime() + 21600_000).toISOString(),
      sunset: new Date(d.getTime() + 37800_000).toISOString(),
      precipitation: Math.round(r() * ((Number(dc.icon) >= 5 && Number(dc.icon) <= 6) ? 70 : 25)),
    };
  });

  return {
    source: "sample",
    location: {
      name: city.trim() || "Baghdad",
      region: "Baghdad",
      country: "IQ",
      timezone: "Asia/Baghdad",
    },
    current: {
      temp: Math.round(temp * 10) / 10,
      feels: Math.round((temp + (r() - 0.5) * 4) * 10) / 10,
      condition: cond.text,
      icon: cond.icon,
      text: cond.text,
      humidity,
      wind,
      windDir: Math.round(r() * 360),
      pressure,
      visibility,
      uv,
      isDay,
      observedAt: now.toISOString(),
      unit: u,
    },
    daily,
    hourly,
  };
}
