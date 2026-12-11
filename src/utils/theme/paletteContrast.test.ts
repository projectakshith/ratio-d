import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COLOR_THEMES } from "./themeUtils";

const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8");
const paletteIds = new Set(["el", "asherah", "yhwh", "baal", "anat", "gad"]);
const palettes = COLOR_THEMES.filter(({ id }) => paletteIds.has(id));

function rgb(hex: string) {
  return [1, 3, 5].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16) / 255);
}

function mix(foreground: number[], background: number[], opacity: number) {
  return foreground.map((channel, index) => channel * opacity + background[index] * (1 - opacity));
}

function luminance(color: number[]) {
  const weights = [0.2126, 0.7152, 0.0722];
  return color.reduce((sum, channel, index) => {
    const linear = channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    return sum + weights[index] * linear;
  }, 0);
}

function contrast(a: number[], b: number[]) {
  const first = luminance(a);
  const second = luminance(b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

describe("updated web palettes", () => {
  it.each(palettes)("$name matches its swatches and meets the tested AA contrast thresholds", ({ id, swatches }) => {
    const block = css.match(new RegExp(`\\[data-theme="${id}"\\]\\s*\\{([^}]+)\\}`))?.[1];
    expect(block, `CSS block for ${id}`).toBeDefined();
    function token(name: string, fallback?: string): string {
      const value = block?.match(new RegExp(`--theme-${name}:\\s*([^;]+);`))?.[1];
      if (!value && fallback) return token(fallback);
      if (!value) throw new Error(`Missing ${name} color for ${id}`);
      const reference = value.match(/^var\(--theme-([a-z-]+)\)$/)?.[1];
      return reference ? token(reference) : value;
    }

    expect(["bg", "primary", "highlight"].map((name) => token(name))).toEqual(swatches);
    if (id === "gad") {
      expect(["primary", "secondary", "accent", "bg", "text", "highlight"].map((name) => token(name)))
        .toEqual(["#2A2A2A", "#FF4D4D", "#6A6A6A", "#1A1A1A", "#AAAAAA", "#6A6A6A"]);
    }
    const background = rgb(token("bg"));
    const text = rgb(token("text"));
    const highlight = rgb(token("highlight"));
    const surfaces = {
      base: background,
      surface: mix(text, background, 0.06),
      card: mix(text, background, 0.08),
    };

    for (const [name, surface] of Object.entries(surfaces)) {
      expect(contrast(text, surface), `text on ${name}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(mix(text, surface, 0.8), surface), `muted text on ${name}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(rgb(token("focus-color", "highlight")), surface), `focus outline on ${name}`).toBeGreaterThanOrEqual(3);
      for (const role of ["highlight", "secondary", "warning"]) {
        const color = rgb(token(role));
        const statusText = role === "highlight" ? "accent-text" : `${role}-text`;
        expect(contrast(rgb(token(statusText, role)), mix(color, surface, 0.18)), `${role} on ${name} with a status tint`)
          .toBeGreaterThanOrEqual(4.5);
      }
      for (const role of ["primary", "accent"]) {
        expect(contrast(rgb(token(`${role}-text`, role)), surface), `${role} text on ${name}`).toBeGreaterThanOrEqual(4.5);
      }
    }
    expect(contrast(rgb(token("on-highlight", "bg")), highlight), "text on a solid highlight").toBeGreaterThanOrEqual(4.5);
  });
});
