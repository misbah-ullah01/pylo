import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import path from "node:path";

const SCREENS = [
  { name: "design-kit", route: "/" },
  { name: "world-map", route: "/map" },
  { name: "lesson", route: "/lesson/sample" },
  { name: "playground", route: "/studio" },
  { name: "parent-dashboard", route: "/parent" },
] as const;

const VIEWPORTS = [
  { name: "360x800", width: 360, height: 800 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "1366x768", width: 1366, height: 768 },
  { name: "1920x1080", width: 1920, height: 1080 },
] as const;

const THEMES = ["light", "dark"] as const;

const SCREENSHOT_DIR = path.join(
  process.cwd(),
  "test-results",
  "phase1-screenshots",
);

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
});

for (const theme of THEMES) {
  for (const screen of SCREENS) {
    test(`${screen.name} (${theme}): WCAG 2.2 AA, touch targets >=44px, and zero overflow across all 4 viewports`, async ({
      page,
    }) => {
      await page.addInitScript((t) => {
        window.localStorage.setItem("pylo-theme", t);
      }, theme);

      for (const vp of VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(screen.route, { waitUntil: "networkidle" });

        // Confirm theme attribute applied
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

        // 1. No horizontal scrolling
        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        expect(
          overflow.scrollWidth,
          `${screen.name} ${theme} @ ${vp.name} has horizontal overflow (${overflow.scrollWidth} > ${overflow.innerWidth})`,
        ).toBeLessThanOrEqual(overflow.innerWidth);

        // 2. Touch targets >= 44px on all visible interactive controls
        const smallTargets = await page.evaluate(() => {
          const selectors = "button, a[href], [role='tab']";
          const els = Array.from(document.querySelectorAll<HTMLElement>(selectors));
          const bad: { text: string; width: number; height: number }[] = [];
          for (const el of els) {
            const style = window.getComputedStyle(el);
            if (
              style.display === "none" ||
              style.visibility === "hidden" ||
              style.opacity === "0"
            ) {
              continue;
            }
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            if (rect.height < 43.5 || rect.width < 43.5) {
              bad.push({
                text: (el.innerText || el.getAttribute("aria-label") || el.tagName).trim(),
                width: Math.round(rect.width),
                height: Math.round(rect.height),
              });
            }
          }
          return bad;
        });
        expect(
          smallTargets,
          `${screen.name} ${theme} @ ${vp.name} has touch targets smaller than 44px`,
        ).toEqual([]);

        // 3. Axe WCAG 2.2 AA check (run on phone 360x800 and desktop 1366x768)
        if (vp.name === "360x800" || vp.name === "1366x768") {
          const axeResults = await new AxeBuilder({ page })
            .withTags([
              "wcag2a",
              "wcag2aa",
              "wcag21a",
              "wcag21aa",
              "wcag22a",
              "wcag22aa",
            ])
            .analyze();
          expect(
            axeResults.violations,
            `${screen.name} ${theme} @ ${vp.name} axe violations`,
          ).toEqual([]);
        }

        // 4. Capture screenshot for visual review
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `${screen.name}-${theme}-${vp.name}.png`),
          fullPage: true,
        });
      }
    });
  }
}

test("interactive components: Dialog, Tabs, ThemeToggle work via UI", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/", { waitUntil: "networkidle" });

  // Welcome Dialog opens automatically for logged-out visitors, closes with Escape, and re-opens via Preview Dialog
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByRole("button", { name: "Preview Dialog" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();

  // Switch Tabs
  await page.getByRole("tab", { name: "Buttons & Stars" }).click();
  await expect(page.getByRole("button", { name: "Primary Action" })).toBeVisible();

  // Toggle theme
  const html = page.locator("html");
  const before = await html.getAttribute("data-theme");
  await page.getByRole("button", { name: /Switch to (dark|light) theme/i }).click();
  const after = await html.getAttribute("data-theme");
  expect(after).not.toBe(before);
});
