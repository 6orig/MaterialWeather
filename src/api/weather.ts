import type { WeatherData, Unit } from "../types";
import { fetchAccuDirect } from "../lib/accu";
import { buildSample } from "../data/sample";

/**
 * Resolve weather data with a graceful fallback chain, so the app works in every
 * context (dev server, preview, deployed site, and the static Capacitor APK):
 *
 *   1. Server proxy  -> /api/weather  (web/dev/preview; key stays server-side)
 *   2. Direct AccuWeather -> only if a build-time VITE_ACCU_KEY is bundled
 *                          (the APK built via GitHub Actions with a secret)
 *   3. Bundled sample data -> always available, so the app never shows nothing
 */
export async function fetchWeather(
  city: string,
  unit: Unit,
  signal?: AbortSignal
): Promise<WeatherData> {
  // 1. Try the server proxy first (best: key hidden, cached server-side).
  try {
    const res = await fetch(
      `/api/weather?city=${encodeURIComponent(city)}&unit=${unit}`,
      { signal }
    );
    if (res.ok) {
      const data = await res.json();
      if (data && !data.error) return data as WeatherData;
    }
  } catch (err: any) {
    if (err?.name === "AbortError") throw err;
    // fall through to direct / sample
  }

  // 2. If a client key was bundled at build time, call AccuWeather directly.
  const key = (import.meta as any).env?.VITE_ACCU_KEY;
  if (key) {
    try {
      return await fetchAccuDirect(city, unit, key, signal);
    } catch (err: any) {
      if (err?.name === "AbortError") throw err;
      // fall through to sample
    }
  }

  // 3. Bundled sample data — always works, so the app is never empty.
  return buildSample(city, unit === "imperial" ? "i" : "m");
}
