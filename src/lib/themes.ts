import type { ThemeDef } from "../types";

export const THEMES: ThemeDef[] = [
  {
    id: "material-you",
    name: "Material You",
    description: "Full Material 3 — tonal surfaces, dynamic color.",
    swatch: ["#8b6bff", "#4cc9f0", "#1a1330"],
    liquid: false,
  },
  {
    id: "apple",
    name: "Apple",
    description: "Liquid glass — refraction, reflection, chromatic aberration.",
    swatch: ["#5ec8ff", "#b78bfa", "#03060f"],
    liquid: true,
  },
  {
    id: "nothing",
    name: "Nothing",
    description: "Nothing Phones — black, red accent, dot glyphs.",
    swatch: ["#ff2d3d", "#ff7a45", "#000000"],
    liquid: true,
  },
  {
    id: "one-ui",
    name: "One UI",
    description: "Samsung One UI — clean, blue, rounded.",
    swatch: ["#3b82f6", "#a78bfa", "#0c0f1a"],
    liquid: false,
  },
  {
    id: "microsoft",
    name: "Microsoft",
    description: "Fluent design — acrylic, Segoe blue.",
    swatch: ["#60cdff", "#0078d4", "#0b0f14"],
    liquid: true,
  },
];

export const DEFAULT_THEME = "material-you";

export function getTheme(id: string): ThemeDef {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}
