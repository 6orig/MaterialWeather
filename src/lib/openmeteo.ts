import type { WeatherData, Unit } from "../types";

/**
 * Open-Meteo provider — free, keyless, global weather data.
 * No API key required, so it works in the web app, the preview, and the
 * Capacitor APK out of the box.
 */

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

function wmoToIcon(code: number, _isDay = true): string {
  switch (code) {
    case 0:
      return "1";
    case 1:
      return "1";
    case 2:
      return "2";
    case 3:
      return "4";
    case 45:
    case 48:
      return "9";
    case 51:
    case 53:
    case 55:
      return "5";
    case 56:
    case 57:
      return "8";
    case 61:
      return "5";
    case 63:
      return "6";
    case 65:
      return "6";
    case 66:
    case 67:
      return "8";
    case 71:
    case 73:
    case 75:
      return "7";
    case 77:
      return "7";
    case 80:
      return "5";
    case 81:
      return "6";
    case 82:
      return "6";
    case 85:
    case 86:
      return "7";
    case 95:
      return "10";
    case 96:
    case 99:
      return "10";
    default:
      return "3";
  }
}

function wmoText(code: number): string {
  if (code === 0) return "Clear sky";
  if (code === 1) return "Mainly clear";
  if (code === 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if (code === 45 || code === 48) return "Foggy";
  if (code >= 51 && code <= 57) return "Drizzle";
  if (code >= 61 && code <= 67) return code >= 63 ? "Heavy rain" : "Light rain";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 80 && code <= 82) return "Rain showers";
  if (code === 85 || code === 86) return "Snow showers";
  if (code >= 95) return "Thunderstorms";
  return "Cloudy";
}

async function getJson(url: string, signal?: AbortSignal) {
  const res = await fetch(url, { signal, headers: { "Accept-Encoding": "gzip, deflate" } });
  if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
  return res.json();
}

async function geocode(city: string, signal?: AbortSignal) {
  const url = `${GEO_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const data = await getJson(url, signal);
  const r = data.results?.[0];
  if (!r) throw new Error(`No location found for "${city}"`);
  return { lat: r.latitude, lon: r.longitude, name: r.name, region: r.admin1 || "", country: r.country || "" };
}

export async function fetchOpenMeteo(
  city: string,
  unit: Unit,
  signal?: AbortSignal
): Promise<WeatherData> {
  const imp = unit === "imperial";
  const tempUnit = imp ? "fahrenheit" : "celsius";
  const windUnit = imp ? "mph" : "kmh";

  const geo = await geocode(city, signal);

  const params = new URLSearchParams({
    latitude: String(geo.lat),
    longitude: String(geo.lon),
    timezone: "auto",
    forecast_days: "5",
    temperature_unit: tempUnit,
    wind_speed_unit: windUnit,
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "is_day",
      "weather_code",
      "wind_speed_10m",
      "wind_direction_10m",
      "pressure_msl",
      "visibility",
      "uv_index",
    ].join(","),
    hourly: ["temperature_2m", "weather_code", "precipitation_probability", "is_day"].join(","),
    daily: [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "sunrise",
      "sunset",
      "precipitation_probability_max",
    ].join(","),
  });

  const f = await getJson(`${FORECAST_URL}?${params.toString()}`, signal);
  const c = f.current || {};
  const isDay = (c.is_day ?? 1) === 1;
  const code = c.weather_code ?? 0;

  const hourly = (f.hourly || {}).time || [];
  const hTemp = (f.hourly || {}).temperature_2m || [];
  const hCode = (f.hourly || {}).weather_code || [];
  const hPrecip = (f.hourly || {}).precipitation_probability || [];
  const hDay = (f.hourly || {}).is_day || [];

  const dTime = (f.daily || {}).time || [];
  const dMax = (f.daily || {}).temperature_2m_max || [];
  const dMin = (f.daily || {}).temperature_2m_min || [];
  const dCode = (f.daily || {}).weather_code || [];
  const dRise = (f.daily || {}).sunrise || [];
  const dSet = (f.daily || {}).sunset || [];
  const dPrecip = (f.daily || {}).precipitation_probability_max || [];

  return {
    source: "open-meteo",
    location: {
      name: geo.name,
      region: geo.region,
      country: geo.country,
      lat: geo.lat,
      lon: geo.lon,
      timezone: f.timezone || "auto",
    },
    current: {
      temp: round1(c.temperature_2m ?? 0),
      feels: round1(c.apparent_temperature ?? c.temperature_2m ?? 0),
      condition: wmoText(code),
      icon: wmoToIcon(code, isDay),
      text: wmoText(code),
      humidity: c.relative_humidity_2m ?? null,
      wind: round1(c.wind_speed_10m ?? 0),
      windDir: c.wind_direction_10m ?? null,
      pressure: imp ? Math.round((c.pressure_msl ?? 1013) * 0.02953) : Math.round(c.pressure_msl ?? 1013),
      visibility: imp
        ? round1((c.visibility ?? 10000) * 0.000621371)
        : round1((c.visibility ?? 10000) / 1000),
      uv: c.uv_index ?? null,
      isDay,
      observedAt: c.time ? new Date(c.time).toISOString() : new Date().toISOString(),
      unit: imp ? "i" : "m",
    },
    daily: dTime.slice(0, 5).map((date: string, i: number) => ({
      date,
      max: round1(dMax[i] ?? 0),
      min: round1(dMin[i] ?? 0),
      icon: wmoToIcon(dCode[i] ?? 0, true),
      text: wmoText(dCode[i] ?? 0),
      sunrise: dRise[i] ?? null,
      sunset: dSet[i] ?? null,
      precipitation: dPrecip[i] ?? null,
    })),
    hourly: hourly.slice(0, 12).map((time: string, i: number) => ({
      time,
      temp: round1(hTemp[i] ?? 0),
      icon: wmoToIcon(hCode[i] ?? 0, (hDay[i] ?? 1) === 1),
      text: wmoText(hCode[i] ?? 0),
      precipitation: hPrecip[i] ?? 0,
      isDay: (hDay[i] ?? 1) === 1,
    })),
  };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
