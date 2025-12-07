export const CARD_THEMES = [
  {
    id: "rainbow",
    name: "Rainbow",
    cardBg: "bg-gradient-to-br from-purple-500/40 to-pink-500/40",
    accentBg: "bg-white/95",
    buttonGradient: "from-purple-200 to-pink-300",
    buttonText: "text-purple-900",
    preview: ["#8b5cf6", "#ec4899", "#f472b6"]
  },
  {
    id: "lavender",
    name: "Lavender",
    cardBg: "bg-gradient-to-br from-violet-500/40 to-purple-400/40",
    accentBg: "bg-violet-50/95",
    buttonGradient: "from-violet-200 to-purple-300",
    buttonText: "text-violet-900",
    preview: ["#8b5cf6", "#a78bfa", "#c4b5fd"]
  },
  {
    id: "ocean",
    name: "Ocean",
    cardBg: "bg-gradient-to-br from-cyan-500/40 to-blue-500/40",
    accentBg: "bg-cyan-50/95",
    buttonGradient: "from-cyan-200 to-blue-300",
    buttonText: "text-cyan-900",
    preview: ["#06b6d4", "#3b82f6", "#60a5fa"]
  },
  {
    id: "sunset",
    name: "Sunset",
    cardBg: "bg-gradient-to-br from-orange-500/40 to-rose-400/40",
    accentBg: "bg-orange-50/95",
    buttonGradient: "from-orange-200 to-rose-300",
    buttonText: "text-orange-900",
    preview: ["#f97316", "#fb7185", "#f43f5e"]
  },
  {
    id: "forest",
    name: "Forest",
    cardBg: "bg-gradient-to-br from-emerald-500/40 to-green-500/40",
    accentBg: "bg-emerald-50/95",
    buttonGradient: "from-emerald-200 to-green-300",
    buttonText: "text-emerald-900",
    preview: ["#10b981", "#22c55e", "#4ade80"]
  },
  {
    id: "berry",
    name: "Berry",
    cardBg: "bg-gradient-to-br from-fuchsia-500/40 to-pink-500/40",
    accentBg: "bg-fuchsia-50/95",
    buttonGradient: "from-fuchsia-200 to-pink-300",
    buttonText: "text-fuchsia-900",
    preview: ["#d946ef", "#ec4899", "#f472b6"]
  }
];

export type CardTheme = typeof CARD_THEMES[number];

export function getStoredTheme(pageKey: string): string {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(`${pageKey}-card-theme`) || 'rainbow';
  }
  return 'rainbow';
}

export function loadStoredTheme(pageKey: string): string {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(`${pageKey}-card-theme`) || 'rainbow';
  }
  return 'rainbow';
}

export function setStoredTheme(pageKey: string, themeId: string): void {
  localStorage.setItem(`${pageKey}-card-theme`, themeId);
}

export function getThemeById(themeId: string): CardTheme {
  return CARD_THEMES.find(t => t.id === themeId) || CARD_THEMES[0];
}
