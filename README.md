# Material Weather

A **Material You** weather app with a themes feature, including a high-fidelity
**Liquid Glass** theme that replicates Apple's liquid glass (translucent material,
refraction sheen, specular edges, and a fluid floating bar). Data comes from
**Open-Meteo** — a free, keyless, global weather API. Every surface, icon, and
transition is animated with smooth spring physics.

## Themes

Pick any theme from the floating switcher at the top:

- **Liquid Glass** — Apple's liquid glass. Translucent glass with a moving
  refraction lens, crisp specular top edges, and a **fluid floating bar** whose
  liquid level tracks precipitation. Default.
- **Material You** — Material 3 tonal surfaces with a dynamic accent.
- **Midnight** — deep dark Material with a cool teal accent.
- **Aurora** — light, airy glass with aurora gradients.

## Features

- **Open-Meteo** data (free, no API key): current conditions, 12-hour hourly,
  and 5-day forecast, for any city on Earth.
- City search + metric/imperial toggle.
- Animated **Material You** weather icons for every condition (rotating sun,
  drifting clouds, falling rain, spinning snow, flashing lightning, twinkling
  stars, drifting fog).
- Ambient animated weather scene behind the glass.
- Spring-driven animations everywhere: card entrances, hover lift, animated
  temperature / metric values, animated forecast bars, animated theme picker.
- The **fluid floating bar** bobs with spring physics and waves its liquid.

## Weather data

The app uses **[Open-Meteo](https://open-meteo.com)** — a free, open weather
API that needs **no API key**. It works in the browser and inside the APK with
zero configuration. If a request ever fails (offline, bad city name), the app
gracefully falls back to bundled sample data so it's never empty.

The old AccuWeather integration was removed; Open-Meteo replaced it.

## Install it as an app (PWA)

The app is a fully installable **Progressive Web App** — it ships a web manifest,
a service worker (offline caching), and proper app icons (192/512 + maskable).

- **Android / Chrome:** open the deployed app, tap the menu (⋮) → *Add to Home
  screen* (or *Install app*). It launches fullscreen, standalone, like a native
  app and works offline.
- **Desktop Chrome/Edge:** install from the address-bar install icon.

Regenerate the icons after editing `public/icon.svg`:

```bash
npm run icons
```

## Build a real Android APK (GitHub Actions)

The web app is wrapped with [Capacitor](https://capacitorjs.com), and a
**GitHub Actions workflow** (`.github/workflows/build-apk.yml`) compiles a real
`.apk` on CI — GitHub runners ship with the Android SDK + JDK, so this is the
recommended path (a native build can't run in a plain web sandbox).

**1. Push to the repo** (or run **Actions → "Build Android APK" → Run
workflow** manually). The workflow:

- builds the web app (`npm run build` → `dist/`)
- scaffolds the Capacitor Android project and syncs it
- runs `./gradlew assembleDebug` to compile the APK
- uploads **`material-weather-debug.apk`** as a workflow artifact, and attaches
  it to a **GitHub Release** when run manually

**2. Download the APK.** After the run, open the workflow → **Artifacts** →
download `material-weather-debug.apk` (or the Release assets tab). The debug
APK is installable on any Android device via **Settings → Security → Install
unknown apps**.

**No key needed.** Open-Meteo is keyless, so the APK gets real live weather
data with no secrets or backend — it just works. (If a request fails offline,
it falls back to bundled sample data.)

**Local alternative** (needs Android Studio + JDK):

```bash
npm install
npm run build
npx cap add android
npx cap sync
npx cap open android   # Build → Generate Signed Bundle / APK → APK
```

## Develop

```bash
npm install
npm run dev      # dev server on http://0.0.0.0:5173
npm run build    # type-check + production build
npm run preview  # preview the production build
```

## Stack

React 18 · TypeScript · Vite · Tailwind CSS · Framer Motion · lucide-react
