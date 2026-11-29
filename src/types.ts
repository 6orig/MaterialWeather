export type Unit = "metric" | "imperial";

export interface LocationInfo {
  name: string;
  region: string;
  country: string;
  lat?: number;
  lon?: number;
  timezone?: string;
}

export interface CurrentWeather {
  temp: number;
  feels: number | null;
  condition: string;
  icon: string;
  text: string;
  humidity: number | null;
  wind: number | null;
  windDir: number | null;
  pressure: number | null;
  visibility: number | null;
  uv: number | null;
  isDay: boolean;
  observedAt: string;
  unit: "m" | "i";
}

export interface DailyForecast {
  date: string;
  max: number;
  min: number;
  icon: string;
  text: string;
  sunrise: string | null;
  sunset: string | null;
  precipitation: number | null;
}

export interface HourlyForecast {
  time: string;
  temp: number;
  icon: string;
  text: string;
  precipitation: number;
  isDay: boolean;
}

export interface WeatherData {
  source: string;
  location: LocationInfo;
  current: CurrentWeather;
  daily: DailyForecast[];
  hourly: HourlyForecast[];
}

export interface ThemeDef {
  id: string;
  name: string;
  description: string;
  swatch: string[];
  liquid: boolean;
}
