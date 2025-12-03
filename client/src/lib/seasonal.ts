export type Season = "spring" | "summer" | "autumn" | "winter";

export function getCurrentSeason(): Season {
  const month = new Date().getMonth();
  
  if (month >= 2 && month <= 4) return "spring";
  if (month >= 5 && month <= 7) return "summer";
  if (month >= 8 && month <= 10) return "autumn";
  return "winter";
}

export interface SeasonalTheme {
  name: Season;
  primaryGradient: { from: string; to: string };
  accentColor: string;
  particleColor: string;
  ambientLight1: string;
  ambientLight2: string;
}

export const seasonalThemes: Record<Season, SeasonalTheme> = {
  spring: {
    name: "spring",
    primaryGradient: { from: "#fce7f3", to: "#fbcfe8" },
    accentColor: "#ec4899",
    particleColor: "#fda4af",
    ambientLight1: "rgba(251, 207, 232, 0.4)",
    ambientLight2: "rgba(249, 168, 212, 0.4)",
  },
  summer: {
    name: "summer",
    primaryGradient: { from: "#fef9c3", to: "#fde047" },
    accentColor: "#eab308",
    particleColor: "#fcd34d",
    ambientLight1: "rgba(254, 240, 138, 0.4)",
    ambientLight2: "rgba(253, 224, 71, 0.4)",
  },
  autumn: {
    name: "autumn",
    primaryGradient: { from: "#fed7aa", to: "#fdba74" },
    accentColor: "#ea580c",
    particleColor: "#fb923c",
    ambientLight1: "rgba(254, 215, 170, 0.4)",
    ambientLight2: "rgba(251, 146, 60, 0.4)",
  },
  winter: {
    name: "winter",
    primaryGradient: { from: "#e0f2fe", to: "#bae6fd" },
    accentColor: "#0ea5e9",
    particleColor: "#7dd3fc",
    ambientLight1: "rgba(186, 230, 253, 0.4)",
    ambientLight2: "rgba(125, 211, 252, 0.4)",
  },
};

export function getSeasonalTheme(): SeasonalTheme {
  return seasonalThemes[getCurrentSeason()];
}
