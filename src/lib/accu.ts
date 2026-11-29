import type { WeatherData, Unit } from "../types";

const BASE = "https://api.accuweather.com";

function unitCode(unit: Unit): "m" | "i" {
  return unit === "imperial" ? "i" : "m";
}

async function getJson(path: string, key: string, signal?: AbortSignal) {
  const res = await fetch(`${BASE}${path}`, {
    signal,
    headers: { "Accept-Encoding": "gzip, deflate" },
  });
  if (!res.ok) throw new Error(`AccuWeather ${res.status} for ${path}`);
  return res.json();
}

/** Normalize AccuWeather API responses into our WeatherData shape. */
export function normalizeAccu(
  cur: any,
  daily: any,
  hourly: any,
  place: any,
  u: "m" | "i"
): WeatherData {
  const c = cur.CurrentConditions?.[0] || {};
  return {
    source: "accuweather",
    location: {
      name: place.LocalizedName || place.AdministrativeArea || "Weather",
      region: place.AdministrativeArea || "",
      country: place.Country?.LocalizedName || "",
      lat: place.GeoPosition?.Latitude,
      lon: place.GeoPosition?.Longitude,
      timezone: place.TimeZone || "",
    },
    current: {
      temp: c.Temperature?.Imperial ?? c.Temperature?.Metric ?? 0,
      feels: c.RealFeelTemperature?.Imperial ?? c.RealFeelTemperature?.Metric ?? null,
      condition: c.WeatherText || "—",
      icon: c.WeatherIcon?.Icon ?? c.WeatherIcon?.IconPhrase ?? "01d",
      text: c.WeatherIcon?.IconPhrase || c.WeatherText || "—",
      humidity: c.RelativeHumidity ?? null,
      wind: c.Wind?.Speed?.Imperial ?? c.Wind?.Speed?.Metric ?? null,
      windDir: c.Wind?.Direction?.Degrees ?? null,
      pressure: c.Pressure?.Imperial ?? c.Pressure?.Metric ?? null,
      visibility: c.Visibility?.Imperial ?? c.Visibility?.Metric ?? null,
      uv: c.UVIndex ?? null,
      isDay: c.IsDay ?? true,
      observedAt: c.LocalObservationDateTime || new Date().toISOString(),
      unit: u,
    },
    daily: (daily.DailyForecasts || []).slice(0, 5).map((d: any) => ({
      date: d.Date,
      max: d.Temperature?.Maximum ?? 0,
      min: d.Temperature?.Minimum ?? 0,
      icon: d.Day?.Icon ?? "01d",
      text: d.Day?.Phrase || d.ShortPhrase || "—",
      sunrise: d.Sun?.Rise ?? null,
      sunset: d.Sun?.Set ?? null,
      precipitation: d.Day?.PrecipitationProbability ?? null,
    })),
    hourly: (hourly.HourlyForecasts || []).slice(0, 12).map((h: any) => ({
      time: h.DateTime,
      temp: h.Temperature?.Value ?? 0,
      icon: h.Icon ?? "01d",
      text: h.ShortPhrase || h.Phrase || "—",
      precipitation: h.Precipitation?.Value ?? 0,
      isDay: h.IsDay ?? true,
    })),
  };
}

/**
 * Call AccuWeather directly from the client. Used by static builds (e.g. the
 * Capacitor APK) where there is no server proxy. The key is provided at build
 * time via the VITE_ACCU_KEY env var (injected from a CI secret), so it never
 * lives in the repository.
 */
export async function fetchAccuDirect(
  city: string,
  unit: Unit,
  key: string,
  signal?: AbortSignal
): Promise<WeatherData> {
  const u = unitCode(unit);

  const loc = await getJson(
    `/locations/v1/cities/search?q=${encodeURIComponent(city)}&apikey=${key}&language=en-us`,
    key,
    signal
  );
  const place = Array.isArray(loc) && loc[0] ? loc[0] : null;
  if (!place) throw new Error(`No AccuWeather location for "${city}"`);
  const locKey = place.Key;

  const [cur, daily, hourly] = await Promise.all([
    getJson(`/v3/currents/${locKey}?apikey=${key}&language=en-us&details=true`, key, signal),
    getJson(`/v3/forecasts/daily/5day/${locKey}?apikey=${key}&language=en-us&details=true`, key, signal),
    getJson(`/v3/forecasts/hourly/12hour/${locKey}?apikey=${key}&language=en-us&details=false`, key, signal),
  ]);

  return normalizeAccu(cur, daily, hourly, place, u);
}
