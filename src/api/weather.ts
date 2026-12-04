import type { WeatherData, Unit } from "../types";
import { fetchOpenMeteo } from "../lib/openmeteo";
import { buildSample } from "../data/sample";

/**
 * Resolve weather data using Open-Meteo (free, keyless, global).
 * Falls back to bundled sample data if the network request fails, so the
 * app is never empty — works in the web app, the preview, and the APK
 * without any API key or backend.
 */
export async function fetchWeather(
  city: string,
  unit: Unit,
  signal?: AbortSignal
): Promise<WeatherData> {
  try {
    return await fetchOpenMeteo(city, unit, signal);
  } catch (err: any) {
    if (err?.name === "AbortError") throw err;
    // Network/lookup failure -> still render a great-looking app.
    return buildSample(city, unit === "imperial" ? "i" : "m");
  }
}
