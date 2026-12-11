import { expect, test, type Page } from "@playwright/test";

type Viewport = readonly [width: number, height: number];
const iphone: Viewport[] = [
  [320, 568], [375, 667], [375, 812], [390, 844], [393, 852], [402, 874],
  [414, 896], [428, 926], [430, 932], [440, 956], [667, 375], [852, 393],
];
const ipad: Viewport[] = [
  [744, 1133], [768, 1024], [810, 1080], [820, 1180], [834, 1112],
  [834, 1194], [1024, 1366], [1024, 768], [1133, 744], [1180, 820],
  [1194, 834], [1366, 1024],
];
const desktop: Viewport[] = [
  [1280, 800], [1440, 900], [1470, 956], [1512, 982], [1728, 1117],
  [1920, 1080], [1920, 1200], [2560, 1440],
];
const routes = ["dashboard", "timetable", "calendar"] as const;

async function prepareApp(page: Page, layout: "minimalist" | "brutalist", palette = "el") {
  await page.context().addCookies([
    { name: "ratio_session", value: "viewport-fixture", domain: "127.0.0.1", path: "/" },
  ]);
  await page.addInitScript((savedTheme) => {
    localStorage.setItem("ratiod_theme", savedTheme);
    for (const key of [
      "ratiod_onboarded",
      "ratiod_seen_portal_feature_v1",
      "ratiod_seen_theme_feature_v9",
      "ratiod_feedback_seen",
      "ratiod_community_seen",
    ]) localStorage.setItem(key, "true");
  }, `${layout}_${palette}`);
}

test.describe("Apple-size and WUXGA layout matrix", () => {
  for (const [name, sizes, layout] of [
    ["iPhone", iphone, "minimalist"],
    ["iPad and layout breakpoint", [...ipad, [767, 900], [768, 900]], "brutalist"],
    ["Mac and WUXGA", desktop, "minimalist"],
  ] as const) {
    for (const route of routes) {
      test(`${route} fits ${name} viewports`, async ({ page }) => {
        await prepareApp(page, layout);
        const [firstWidth, firstHeight] = sizes[0];
        await page.setViewportSize({ width: firstWidth, height: firstHeight });
        await page.goto(`/${route}`);
        for (const [width, height] of sizes) {
          await test.step(`${width}×${height}`, async () => {
            await page.setViewportSize({ width, height });
            const shell = page.locator(`[data-app-layout="${width < 768 ? layout : "desktop"}"]`);
            await expect(shell).toBeVisible();
            const view = shell.locator(`[data-academic-page="${route}"]`);
            await expect(view).toBeVisible();
            const bounds = await view.boundingBox();
            expect(bounds).not.toBeNull();
            expect(bounds!.x).toBeGreaterThanOrEqual(-1);
            expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width + 1);
            expect(bounds!.width).toBeGreaterThan(0);
            expect(bounds!.height).toBeGreaterThan(0);
          });
        }
      });
    }
  }

  test("all replacement palettes remain reachable on a compact iPhone viewport", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.addInitScript(() => localStorage.setItem("ratiod_theme", "minimalist_mot"));
    await page.goto("/about");
    const dialog = page.getByRole("dialog", { name: "Choose an updated theme" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("listitem")).toHaveCount(6);
    const lastOption = dialog.getByRole("button", { name: /^Gad\b/ });
    await lastOption.scrollIntoViewIfNeeded();
    await expect(lastOption).toBeInViewport();
    await lastOption.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "gad");
  });

  test("Steve calendar keeps background effects visible through migrated surfaces", async ({ page }) => {
    await prepareApp(page, "minimalist", "steve");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/calendar");
    const calendar = page.locator('[data-academic-page="calendar"]');
    await expect(calendar).toBeVisible();
    await expect(calendar).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  });

  test("mess emoji load Noto Color Emoji even under the Steve font override", async ({ page }) => {
    await prepareApp(page, "minimalist", "steve");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/mess");
    const clock = page.locator("span[data-emoji]").filter({ hasText: "⏰" }).first();
    await expect(clock).toBeVisible();
    await expect(clock).toHaveAttribute("aria-hidden", "true");
    await expect(clock).toHaveCSS("font-family", /^"?Noto Color Emoji/);
    const loaded = await clock.evaluate(async (element) => {
      const faces = await document.fonts.load('400 16px "Noto Color Emoji"', element.textContent ?? "");
      return faces.some((face) => face.status === "loaded" && face.family.includes("Noto Color Emoji"));
    });
    expect(loaded).toBe(true);
  });
});
