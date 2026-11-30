import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Settings as SettingsIcon } from "lucide-react";
import type { WeatherData, Unit } from "./types";
import { fetchWeather } from "./api/weather";
import { DEFAULT_THEME } from "./lib/themes";
import Scene from "./components/Scene";
import CurrentWeather from "./components/CurrentWeather";
import Metrics from "./components/Metrics";
import HourlyForecast from "./components/HourlyForecast";
import DailyForecast from "./components/DailyForecast";
import Mood from "./components/Mood";
import FluidBar from "./components/FluidBar";
import ThemeSwitcher from "./components/ThemeSwitcher";
import SearchBar from "./components/SearchBar";
import Settings from "./components/Settings";

const LS = {
  theme: "mw.theme",
  unit: "mw.unit",
  city: "mw.city",
  animations: "mw.animations",
};

function readLS(key: string, fallback: string) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}
function writeLS(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

export default function App() {
  const [theme, setTheme] = useState(() => readLS(LS.theme, DEFAULT_THEME));
  const [unit, setUnit] = useState<Unit>(() =>
    readLS(LS.unit, "metric") === "imperial" ? "imperial" : "metric"
  );
  const [city, setCity] = useState(() => readLS(LS.city, "Baghdad"));
  const [animations, setAnimations] = useState(() => readLS(LS.animations, "on") !== "off");
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setLoading(true);
    setError(null);
    fetchWeather(city, unit, ctrl.signal)
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((e: any) => {
        if (e?.name === "AbortError") return;
        setError(e?.message || "Could not load weather");
        setLoading(false);
      });
    return () => ctrl.abort();
  }, [city, unit]);

  useEffect(() => writeLS(LS.theme, theme), [theme]);
  useEffect(() => writeLS(LS.unit, unit), [unit]);
  useEffect(() => writeLS(LS.city, city), [city]);
  useEffect(() => writeLS(LS.animations, animations ? "on" : "off"), [animations]);

  const handleSearch = useCallback((c: string) => setCity(c), []);

  const precip =
    data?.daily?.[0]?.precipitation ?? data?.current?.humidity ?? 10;

  return (
    <div
      className={`relative h-full w-full overflow-hidden ${animations ? "" : "anim-off"}`}
      data-theme={theme}
      style={{ background: "var(--bg-0)", color: "var(--text)" }}
    >
      <Scene icon={data?.current?.icon ?? "1"} isDay={data?.current?.isDay ?? true} />

      {/* Top controls */}
      <motion.button
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        onClick={() => setSettingsOpen(true)}
        className="icon-btn absolute left-3 top-[calc(12px+var(--safe-top))] z-30 h-10 w-10"
        style={{ background: "var(--surface)", border: "1px solid var(--surface-border)" }}
        aria-label="Settings"
      >
        <SettingsIcon size={20} className="text-dim" />
      </motion.button>

      <ThemeSwitcher current={theme} onChange={setTheme} />
      <SearchBar
        onSearch={handleSearch}
        unit={unit}
        onUnitChange={setUnit}
        loading={loading}
      />

      {/* Content */}
      <main
        className="scroll-area relative z-10 h-full w-full overflow-y-auto"
        style={{ paddingTop: "calc(76px + var(--safe-top))" }}
      >
        <div className="mx-auto flex max-w-md flex-col gap-4 px-4 pb-[150px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${city}-${unit}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ type: "spring", stiffness: 240, damping: 28 }}
              className="flex flex-col gap-4"
            >
              {error ? (
                <ErrorCard message={error} onRetry={() => setCity(city)} />
              ) : data ? (
                <>
                  <CurrentWeather data={data} />
                  <Metrics data={data} />
                  <HourlyForecast data={data} />
                  <DailyForecast data={data} />
                  <Mood data={data} />
                </>
              ) : null}
            </motion.div>
          </AnimatePresence>

          {loading && !data && <LoadingDots />}
        </div>
      </main>

      {/* Floating weather bar */}
      <AnimatePresence>
        {data && (
          <FluidBar
            precip={precip}
            temp={data.current.temp}
            condition={data.current.text}
          />
        )}
      </AnimatePresence>

      {/* Settings */}
      <AnimatePresence>
        {settingsOpen && (
          <Settings
            theme={theme}
            onThemeChange={setTheme}
            unit={unit}
            onUnitChange={setUnit}
            city={city}
            onCityChange={handleSearch}
            animations={animations}
            onAnimationsChange={setAnimations}
            onClose={() => setSettingsOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function ErrorCard({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="glass rounded-3xl p-6 text-center">
      <p className="text-sm text-dim">{message}</p>
      <button
        onClick={onRetry}
        className="mt-3 rounded-full px-4 py-1.5 text-[13px] font-semibold text-white"
        style={{ background: "var(--accent)" }}
      >
        Retry
      </button>
    </div>
  );
}

function LoadingDots() {
  return (
    <div className="flex items-center justify-center py-20 text-dim">
      <span className="inline-flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-2 w-2 rounded-full"
            style={{ background: "var(--accent)" }}
            animate={{ y: [0, -8, 0], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
      </span>
    </div>
  );
}
