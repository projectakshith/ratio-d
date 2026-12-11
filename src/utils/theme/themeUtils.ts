export type ColorTheme =
  | "el"
  | "asherah"
  | "yhwh"
  | "baal"
  | "anat"
  | "gad"
  | "default"
  | "minimalist-dark"
  | "brutalist"
  | "gojo"
  | "eren"
  | "steve"
  | "israel";

export type UiStyle = "minimalist" | "brutalist";

const RETIRED_COLOR_THEMES = new Set([
  "shapash",
  "lucifer",
  "gabriel",
  "mot",
  "yam",
]);

export function hasRetiredColorTheme(savedTheme: string | null): boolean {
  if (!savedTheme) return false;
  const colorId = savedTheme.replace(/^(minimalist|brutalist)_/, "");
  return RETIRED_COLOR_THEMES.has(colorId);
}

export interface ThemeMeta {
  id: ColorTheme;
  name: string;
  deity: string;
  description: string;
  isDark: boolean;
  swatches: [string, string, string];
}

export const COLOR_THEMES: ThemeMeta[] = [
  {
    id: "el",
    name: "El",
    deity: "Canaanite",
    description: "Golden parchment with amber and antique gold",
    isDark: false,
    swatches: ["#FFF4CF", "#805600", "#754600"],
  },
  {
    id: "asherah",
    name: "Asherah",
    deity: "Canaanite",
    description: "Pale sage with forest and leaf greens",
    isDark: false,
    swatches: ["#EAF3E4", "#285C37", "#24542D"],
  },
  {
    id: "yhwh",
    name: "YHWH",
    deity: "Abstract",
    description: "Sandstone with clay and chestnut browns",
    isDark: false,
    swatches: ["#ECE0D2", "#684A3B", "#623923"],
  },
  {
    id: "baal",
    name: "Baal",
    deity: "Storm God",
    description: "Midnight blue with storm blue and icy lightning",
    isDark: true,
    swatches: ["#101D35", "#83ACEA", "#ACD9FF"],
  },
  {
    id: "anat",
    name: "Anat",
    deity: "War Goddess",
    description: "Deep oxblood with crimson and scarlet",
    isDark: true,
    swatches: ["#2B1016", "#F68998", "#FF9AA6"],
  },
  {
    id: "gad",
    name: "Gad",
    deity: "Fortune God",
    description: "Deep charcoal & muted grays",
    isDark: true,
    swatches: ["#1A1A1A", "#2A2A2A", "#6A6A6A"],
  },
  {
    id: "default",
    name: "Default Light",
    deity: "Classic Minimal",
    description: "Clean grayscale with green highlight",
    isDark: false,
    swatches: ["#F7F7F7", "#555555", "#85a818"],
  },
  {
    id: "minimalist-dark",
    name: "Default Dark",
    deity: "Classic Minimal",
    description: "Pure black with green highlight",
    isDark: true,
    swatches: ["#111111", "#37474F", "#85a818"],
  },
  {
    id: "brutalist",
    name: "Neon Brutalist",
    deity: "Classic Brutal",
    description: "Deep black with neon yellow",
    isDark: true,
    swatches: ["#050505", "#3b82f6", "#ceff1c"],
  },
  {
    id: "gojo",
    name: "Gojo",
    deity: "Six Eyes",
    description: "Deep void with electric teal",
    isDark: true,
    swatches: ["#00001A", "#000033", "#00FFFF"],
  },
  {
    id: "eren",
    name: "Eren",
    deity: "Founding Titan",
    description: "Earthy charcoal with blood red",
    isDark: true,
    swatches: ["#1A1A1A", "#4B3621", "#8B0000"],
  },
  {
    id: "steve",
    name: "Steve",
    deity: "The Miner",
    description: "Minecraft aesthetics with Ghast",
    isDark: false,
    swatches: ["#35801C", "#5D4037", "#F7F7F7"],
  },
  {
    id: "israel",
    name: "Israel",
    deity: "The Coalition",
    description: "Jerusalem stone, tekhelet & gold",
    isDark: true,
    swatches: ["#0A1428", "#0038B8", "#4DA3FF"],
  },
];

export const DARK_COLOR_THEMES = new Set<ColorTheme>([
  "baal",
  "anat",
  "gad",
  "minimalist-dark",
  "brutalist",
  "gojo",
  "eren",
  "israel",
]);

export function parseTheme(fullTheme: string): {
  uiStyle: UiStyle;
  colorTheme: ColorTheme;
  isDark: boolean;
} {
  const parts = fullTheme.split("_");
  const uiStyle: UiStyle =
    parts[0] === "brutalist" ? "brutalist" : "minimalist";
  const colorPart = parts.slice(1).join("_") as ColorTheme;
  const colorTheme: ColorTheme = COLOR_THEMES.some((t) => t.id === colorPart)
    ? colorPart
    : "minimalist-dark";
  return { uiStyle, colorTheme, isDark: DARK_COLOR_THEMES.has(colorTheme) };
}

export function buildTheme(
  uiStyle: UiStyle,
  colorTheme: ColorTheme,
): string {
  return `${uiStyle}_${colorTheme}`;
}

export function migrateTheme(raw: string | null): string {
  if (!raw) return "minimalist_minimalist-dark";
  if (raw === "gad") return buildTheme("minimalist", "gad");
  if (raw === "brutalist") return "brutalist_brutalist";
  if (raw === "minimalist_dark") return "minimalist_minimalist-dark";
  if (raw === "minimalist_light") return "minimalist_default";

  if (raw.includes("_")) {
    const { uiStyle, colorTheme } = parseTheme(raw);
    return buildTheme(uiStyle, colorTheme);
  }

  return "minimalist_minimalist-dark";
}

export function getThemeDisplayName(fullTheme: string): string {
  const { uiStyle, colorTheme } = parseTheme(fullTheme);
  const meta = COLOR_THEMES.find((t) => t.id === colorTheme);
  const styleName = uiStyle === "brutalist" ? "Brutalist" : "Minimalist";
  return meta ? `${meta.name} · ${styleName}` : styleName;
}

export const getThemeColors = () => ({
  success: "var(--theme-highlight)",
  warning: "var(--theme-accent)",
  error: "var(--theme-secondary)",
  info: "var(--theme-primary)",
  background: "var(--theme-bg)",
  foreground: "var(--theme-text)",
  border: "var(--theme-primary)",
  brutalistBg: "var(--theme-bg)",
  brutalistAccent: "var(--theme-highlight)",
  brutalistDanger: "var(--theme-secondary)",
  brutalistExam: "var(--theme-primary)",
  minimalistCardBg: "var(--theme-bg)",
  minimalistCardBorder: "var(--theme-primary)",
  minimalistMutedText:
    "color-mix(in srgb, var(--theme-text) 60%, transparent)",
});
