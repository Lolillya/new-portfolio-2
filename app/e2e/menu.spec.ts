import { expect, test, type Page } from "@playwright/test";
import { NAV, open, raf2, scrollY, scrollToY, settle } from "./helpers";

test.skip(({ viewport }) => (viewport?.width ?? 0) >= 1024, "the menu sheet is below 1024 only");

const button = (page: Page) => page.getByRole("button", { name: "Menu", exact: true });
const dialog = (page: Page) => page.locator("dialog.menu-sheet");
// Focus is "inside" when it is in the dialog, or has left the page for the browser's own UI (body): the page behind a modal dialog is inert, so it can never land on page content.
const inDialog = (page: Page) => page.evaluate(() => !!document.activeElement?.closest("dialog.menu-sheet") || document.activeElement === document.body);
const activeName = (page: Page) => page.evaluate(() => document.activeElement?.getAttribute("href") ?? document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.tagName);

test("open: focus on the first link, Tab stays inside, Esc closes and returns focus to the button", async ({ page }) => {
  await open(page);
  await button(page).click();
  await expect(dialog(page)).toBeVisible();
  expect(await activeName(page)).toBe("#hello");
  expect(await page.evaluate(() => document.activeElement?.classList.contains("menu-link"))).toBe(true);
  // Tab through more stops than the dialog holds (close button, 6 links, CV placeholder is text): focus never leaves it.
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    expect(await inDialog(page), `Tab ${i + 1}`).toBe(true);
  }
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Shift+Tab");
    expect(await inDialog(page), `Shift+Tab ${i + 1}`).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toBeHidden();
  await expect(button(page)).toBeFocused();
});

test("the close button closes it and returns focus to the menu button", async ({ page }) => {
  await open(page);
  await button(page).click();
  await page.getByRole("button", { name: "Close menu" }).click();
  await expect(dialog(page)).toBeHidden();
  await expect(button(page)).toBeFocused();
});

test("a link closes the menu and lands on its section", async ({ page }) => {
  await open(page);
  for (const id of ["about", "experience", "contact"]) {
    await scrollToY(page, 0);
    await button(page).click();
    const from = await scrollY(page);
    await dialog(page).locator(`a[href="#${id}"]`).click();
    await expect(dialog(page)).toBeHidden();
    await settle(page, from);
    const { top, y, max } = await page.evaluate((i) => ({ top: document.getElementById(i)!.getBoundingClientRect().top, y: window.scrollY, max: document.documentElement.scrollHeight - innerHeight }), id);
    if (y >= max - 1) expect(top).toBeGreaterThanOrEqual(NAV - 1); // clamped at the page bottom: the section cannot reach the line
    else expect(Math.abs(top - NAV)).toBeLessThanOrEqual(1);
  }
});

test("the page does not scroll while the menu is open", async ({ page }) => {
  await open(page);
  await scrollToY(page, 600);
  await button(page).click();
  const y = await scrollY(page);
  await page.mouse.move(195, 400);
  await page.mouse.wheel(0, 500);
  await page.keyboard.press("PageDown");
  await page.keyboard.press("End");
  await raf2(page);
  expect(await scrollY(page)).toBe(y);
});

test("Enter on a link: focus follows the anchor and the next Tab does not land in the hero", async ({ page }) => {
  await open(page);
  await button(page).focus();
  await page.keyboard.press("Enter");
  await expect(dialog(page)).toBeVisible();
  // hello -> about
  await page.keyboard.press("Tab");
  expect(await activeName(page)).toBe("#about");
  const from = await scrollY(page);
  await page.keyboard.press("Enter");
  await expect(dialog(page)).toBeHidden();
  await settle(page, from);
  await page.keyboard.press("Tab");
  const where = await page.evaluate(() => {
    const a = document.activeElement!;
    const about = document.getElementById("about")!;
    return {
      inHero: document.getElementById("hello")!.contains(a),
      inOrAfterAbout: about.contains(a) || !!(about.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING),
      el: `${a.tagName}${a.getAttribute("href") ?? ""}`,
    };
  });
  expect(where.inHero, `next Tab landed on ${where.el}`).toBe(false);
  expect(where.inOrAfterAbout, `next Tab landed on ${where.el}`).toBe(true);
});
