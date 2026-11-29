import type { ThemeDef } from "../types";

export const THEMES: ThemeDef[] = [
  {
    id: "material-you",
    name: "Material You",
    description: "Material 3 tonal surfaces with dynamic color.",
    swatch: ["#7c5cff", "#4cc9f0", "#1b1630"],
    liquid: false,
  },
  {
    id: "liquid-glass",
    name: "Liquid Glass",
    description: "Apple's liquid glass — refraction, specular edges, fluid bar.",
    swatch: ["#5ec8ff", "#a78bfa", "#05070f"],
    liquid: true,
  },
  {
    id: "midnight",
    name: "Midnight",
    description: "Deep dark Material with a cool teal accent.",
    swatch: ["#38e0d8", "#6aa9ff", "#05070d"],
    liquid: false,
  },
  {
    id: "aurora",
    name: "Aurora",
    description: "Light, airy glass with aurora gradients.",
    swatch: ["#6a5cff", "#ff8ac2", "#dfe9ff"],
    liquid: true,
  },
];

export const DEFAULT_THEME = "liquid-glass";

export function getTheme(id: string): ThemeDef {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}
