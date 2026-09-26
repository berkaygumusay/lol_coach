import { expect, test, type Page } from "@playwright/test";

async function expectNoOverflow(page: Page) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
}

// Run after Task 8 connects the shared renderer to the isolated designs.
test("workbench preserves evidence, team events, and focus in its compact mobile layout", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?design=linear");
  const root = page.locator('[data-design="linear"]');
  await expect(root).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Çalışma alanı menüsü" })).toBeVisible();
  await expect(root.getByRole("heading", { name: "Maçlarını daha net gör." })).toBeVisible();
  await expectNoOverflow(page);
  await page.getByRole("button", { name: "Demo veriyi aç" }).click();
  await expect(root.locator('[data-workbench="context"]')).toBeVisible();
  await expect(root.locator('[data-workbench="findings"]')).toBeVisible();
  await page.getByRole("button", { name: "Kanıtı göster" }).first().click();
  await expect(root.getByRole("dialog")).toBeVisible();
  await expect(root.getByText("Metrik kapsamı", { exact: true })).toBeVisible();
  await expectNoOverflow(page);
  await page.getByRole("button", { name: "Kanıtı kapat" }).click();
  await page.getByRole("link", { name: /Maçı incele/ }).first().click();
  await expect(page).toHaveURL(/design=linear/);
  const teams = root.getByRole("region", { name: "Takım karşılaştırması" });
  await expect(teams.getByText("Senin takımın", { exact: true })).toBeVisible();
  await expect(teams.getByText("Rakip takım", { exact: true })).toBeVisible();
  const note = root.getByRole("button", { name: /Zaman notu/ }).first();
  await note.click();
  await expect(note).toHaveAttribute("aria-expanded", "true");
  await expect(root.locator(".event-detail")).toBeVisible();
  await expect(root.getByRole("img", { name: "LoL haritası", exact: true })).toBeVisible();
  await expectNoOverflow(page);
  await root.getByRole("link", { name: "İlerleme", exact: true }).click();
  await expect(root.getByRole("heading", { name: "Hareketli pencere" })).toBeVisible();
  await root.getByRole("link", { name: /Erken farmını gözden geçir/ }).click();
  await root.getByRole("button", { name: "Bu odağı takip etmeye başla" }).click();
  await expect(root.locator('[data-workbench="baseline"]')).toContainText("Başlangıç bazı");
  await expect(root.getByText("Takip aktif", { exact: true })).toBeVisible();
  await expectNoOverflow(page);
});

test("workbench has a separate desktop rail and context bar", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/overview?queue=solo&role=mid&design=linear");
  const rail = page.locator('[data-workbench="rail"]');
  const context = page.locator('[data-workbench="context"]');
  await expect(page.locator('[data-workbench="findings"]')).toBeVisible();
  const railBox = await rail.boundingBox();
  const contextBox = await context.boundingBox();
  expect(railBox).not.toBeNull();
  expect(contextBox).not.toBeNull();
  expect(railBox!.width).toBeLessThan(200);
  expect(contextBox!.x).toBeGreaterThanOrEqual(railBox!.x + railBox!.width);
  await expectNoOverflow(page);
});
