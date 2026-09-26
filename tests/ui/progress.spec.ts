import { expect, test } from "@playwright/test";

test("explicit focus selection starts, pauses, and resets local tracking", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.getByRole("button", { name: "Demo veriyi aç" }).click();
  await page.getByRole("link", { name: "İlerleme", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Odak takibi" })).toBeVisible();

  await page.getByRole("link", { name: /Erken farmını gözden geçir/ }).click();
  await expect(page.getByText("Hazırlanmış çalışma kartı", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Bu odağı takip etmeye başla" }).click();
  await expect(page.getByText("Takip aktif")).toBeVisible();

  await page.getByRole("button", { name: "Takibi duraklat" }).click();
  await expect(page.getByText("Takip duraklatıldı")).toBeVisible();
  await page.getByRole("button", { name: "Yerel odak geçmişini sıfırla" }).click();
  await expect(page.getByText("Aktif bir odak yok.")).toBeVisible();
});

test("switching design keeps focus tracking state", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.getByRole("button", { name: "Demo veriyi aç" }).click();
  await page.getByRole("link", { name: "İlerleme", exact: true }).click();
  await page.getByRole("link", { name: /Erken farmını gözden geçir/ }).click();
  await page.getByRole("button", { name: "Bu odağı takip etmeye başla" }).click();
  await expect(page.getByText("Takip aktif")).toBeVisible();

  await page.getByRole("radio", { name: "Rift Hibrit" }).check();

  await expect(page).toHaveURL(/design=hybrid/);
  await expect(page.getByText("Takip aktif")).toBeVisible();
});
