import { describe, expect, it } from "vitest";
import {
  buildTheme,
  COLOR_THEMES,
  getThemeDisplayName,
  hasRetiredColorTheme,
  migrateTheme,
  parseTheme,
} from "./themeUtils";

const layouts = ["minimalist", "brutalist"] as const;
const retiredIds = ["shapash", "lucifer", "gabriel", "mot", "yam"];

describe("web theme catalog", () => {
  it("lists the six updated palettes in picker order", () => {
    expect(COLOR_THEMES.slice(0, 6).map(({ name }) => name)).toEqual([
      "El", "Asherah", "YHWH", "Baal", "Anat", "Gad",
    ]);
    expect(new Set(COLOR_THEMES.map(({ id }) => id)).size).toBe(COLOR_THEMES.length);
  });

  for (const layout of layouts) {
    it.each(COLOR_THEMES)(`round-trips $name with the ${layout} layout`, ({ id, name, isDark }) => {
      const saved = buildTheme(layout, id);
      expect(migrateTheme(saved)).toBe(saved);
      expect(parseTheme(saved)).toEqual({ uiStyle: layout, colorTheme: id, isDark });
      expect(hasRetiredColorTheme(saved)).toBe(false);
      expect(getThemeDisplayName(saved)).toBe(`${name} · ${layout === "minimalist" ? "Minimalist" : "Brutalist"}`);
    });
  }
});

describe("saved web themes", () => {
  it.each(retiredIds)("recognizes retired %s in every supported storage form", (id) => {
    expect(hasRetiredColorTheme(id)).toBe(true);
    for (const layout of layouts) {
      expect(hasRetiredColorTheme(`${layout}_${id}`)).toBe(true);
      expect(migrateTheme(`${layout}_${id}`)).toBe(`${layout}_minimalist-dark`);
    }
  });

  it.each([
    [null, "minimalist_minimalist-dark"],
    ["", "minimalist_minimalist-dark"],
    ["unknown", "minimalist_minimalist-dark"],
    ["brutalist_", "brutalist_minimalist-dark"],
    ["minimalist_GAD", "minimalist_minimalist-dark"],
    ["brutalist", "brutalist_brutalist"],
    ["minimalist_dark", "minimalist_minimalist-dark"],
    ["minimalist_light", "minimalist_default"],
    ["gad", "minimalist_gad"],
  ])("migrates %j without prompting", (saved, expected) => {
    expect(migrateTheme(saved)).toBe(expected);
    expect(hasRetiredColorTheme(saved)).toBe(false);
  });
});
