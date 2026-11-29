import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { normalizeAccu } from "./src/lib/accu";

// Middleware that proxies AccuWeather requests.
// Keeps the API key server-side: the browser only ever calls our own
// relative `/api/weather` endpoint. If no ACCUEWEATHER_KEY is present,
// the middleware returns rich bundled sample data so the app is fully
// usable. Attached to both the dev and preview servers.
function accuWeatherProxy() {
  // Read the key from the server environment only (never exposed to the browser).
  const KEY = (globalThis as any).process?.env?.ACCUEWEATHER_KEY || "";
  const BASE = "http://api.accuweather.com";

  async function fetchAccu(path: string) {
    const url = `${BASE}${path}`;
    const res = await fetch(url, {
      headers: { "Accept-Encoding": "gzip, deflate" },
    });
    if (!res.ok) throw new Error(`AccuWeather ${res.status} for ${path}`);
    return res.json();
  }

  async function handleWeather(req: any, res: any, next: any) {
    const url = new URL(req.url || "", "http://localhost");
    if (!url.pathname.startsWith("/api/weather")) return next();

    try {
      const city = decodeURIComponent(url.searchParams.get("city") || "Baghdad");
      const requested = (url.searchParams.get("unit") || "metric").toLowerCase();
      const u = requested === "imperial" ? "i" : "m";

      if (!KEY) {
        // No key configured -> serve curated sample data.
        const sample = await import("./src/data/sample.ts");
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-cache");
        return res.end(JSON.stringify(sample.buildSample(city, u)));
      }

      // 1. Resolve city -> location key
      const loc = await fetchAccu(
        `/locations/v1/cities/search?q=${encodeURIComponent(city)}&apikey=${KEY}&language=en-us`
      );
      const place = Array.isArray(loc) && loc[0] ? loc[0] : null;
      if (!place) throw new Error(`No AccuWeather location for "${city}"`);
      const locKey = place.Key;

      // 2. Current conditions + daily + hourly in parallel
      const [cur, daily, hourly] = await Promise.all([
        fetchAccu(`/v3/currents/${locKey}?apikey=${KEY}&language=en-us&details=true`),
        fetchAccu(`/v3/forecasts/daily/5day/${locKey}?apikey=${KEY}&language=en-us&details=true`),
        fetchAccu(`/v3/forecasts/hourly/12hour/${locKey}?apikey=${KEY}&language=en-us&details=false`),
      ]);

      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache");
      return res.end(JSON.stringify(normalizeAccu(cur, daily, hourly, place, u)));
    } catch (err: any) {
      res.statusCode = 502;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      return res.end(
        JSON.stringify({
          error: "AccuWeather request failed. " + (err?.message || ""),
          source: "accuweather",
        })
      );
    }
  }

  return {
    name: "accuweather-proxy",
    configureServer(server: any) {
      server.middlewares.use(handleWeather);
    },
    configurePreviewServer(server: any) {
      server.middlewares.use(handleWeather);
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    accuWeatherProxy(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/apple-touch-icon-180.png", "icons/favicon-32.png"],
      manifest: {
        name: "Material Weather",
        short_name: "Weather",
        description: "Material You weather with a Liquid Glass theme and AccuWeather data.",
        theme_color: "#0b1020",
        background_color: "#05070f",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        scope: "/",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "/icons/icon-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,ico,woff2}"],
        navigateFallback: "/index.html",
      },
    }),
  ],
  server: { host: "0.0.0.0", port: 5173, allowedHosts: true },
  preview: { host: "0.0.0.0", port: 4173, allowedHosts: true },
});
