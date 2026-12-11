import { expect, test, type Page } from "@playwright/test";

async function openWithSavedTheme(page: Page, savedTheme: string) {
  await page.addInitScript((theme) => {
    if (!sessionStorage.getItem("theme-fixture-seeded")) {
      localStorage.setItem("ratiod_theme", theme);
      sessionStorage.setItem("theme-fixture-seeded", "true");
    }
  }, savedTheme);
  await page.goto("/about");
}

test("shows all replacements and persists keyboard selection with the saved layout", async ({ page }) => {
  await openWithSavedTheme(page, "brutalist_mot");
  const dialog = page.getByRole("dialog", { name: "Choose an updated theme" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("listitem")).toHaveCount(6);
  for (const name of ["El", "Asherah", "YHWH", "Baal", "Anat", "Gad"]) {
    await expect(dialog.getByRole("button", { name: new RegExp(`^${name}\\b`) })).toBeVisible();
  }

  const gad = dialog.getByRole("button", { name: /^Gad\b/ });
  await gad.focus();
  await page.keyboard.press("Enter");
  await expect(dialog).toHaveCount(0);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "gad");
  expect(await page.evaluate(() => localStorage.getItem("ratiod_theme"))).toBe("brutalist_gad");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "gad");
  await expect(dialog).toHaveCount(0);
});

for (const method of ["Escape", "Choose later"] as const) {
  test(`${method} dismisses without replacing the saved palette`, async ({ page }) => {
    await openWithSavedTheme(page, "minimalist_lucifer");
    const dialog = page.getByRole("dialog", { name: "Choose an updated theme" });
    await expect(dialog).toBeVisible();
    if (method === "Escape") await page.keyboard.press("Escape");
    else await dialog.getByRole("button", { name: method }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "minimalist-dark");
    expect(await page.evaluate(() => localStorage.getItem("ratiod_theme"))).toBe("minimalist_lucifer");
    await page.reload();
    await expect(dialog).toBeVisible();
  });
}

test("keeps an existing Gad selection without opening the dialog", async ({ page }) => {
  await openWithSavedTheme(page, "brutalist_gad");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "gad");
  await expect(page.getByRole("dialog", { name: "Choose an updated theme" })).toHaveCount(0);
});

test("falls back when theme storage cannot be read", async ({ page }) => {
  await page.addInitScript(() => {
    const getItem = Storage.prototype.getItem;
    Storage.prototype.getItem = function (key) {
      if (key === "ratiod_theme") throw new DOMException("Storage is unavailable", "SecurityError");
      return getItem.call(this, key);
    };
  });
  await page.goto("/about");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "minimalist-dark");
  await expect(page.getByRole("dialog", { name: "Choose an updated theme" })).toHaveCount(0);
});

test("applies the chosen palette when storage cannot be written", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ratiod_theme", "brutalist_yam");
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "ratiod_theme") throw new DOMException("Storage is full", "QuotaExceededError");
      setItem.call(this, key, value);
    };
  });
  await page.goto("/about");
  const dialog = page.getByRole("dialog", { name: "Choose an updated theme" });
  await dialog.getByRole("button", { name: /^Baal\b/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "baal");
  await expect(dialog).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("ratiod_theme"))).toBe("brutalist_yam");
});

test("renders Gad’s original fill with a readable label and keyboard outline", async ({ page }) => {
  await openWithSavedTheme(page, "minimalist_gad");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "gad");
  await page.evaluate(() => {
    const button = document.createElement("button");
    button.textContent = "Gad contrast sample";
    button.className = "bg-theme-highlight text-theme-bg";
    button.style.cssText = "position: fixed; top: 0; left: 0; z-index: 99999;";
    document.body.append(button);
  });
  const button = page.getByRole("button", { name: "Gad contrast sample" });
  await expect(button).toHaveCSS("background-color", "rgb(106, 106, 106)");
  await expect(button).toHaveCSS("color", "rgb(255, 255, 255)");
  await page.keyboard.press("Tab");
  await button.focus();
  await expect(button).toHaveCSS("outline-color", "rgb(196, 196, 196)");
  await expect(button).toHaveCSS("outline-width", "2px");
});
