import { expect, test } from "@playwright/test";

test("demo player can inspect scoped overview evidence", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("League Coach V1");
  await expect(page.getByRole("heading", { name: "Maçlarını daha net gör." })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Riot ID" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Son maçların" })).toHaveCount(0);

  await page.getByText(/Analiz kapsamı/).click();
  await expect(page.getByRole("textbox", { name: "Şampiyon \(opsiyonel\)" })).toBeVisible();

  await page.getByRole("button", { name: "Demo veriyi aç" }).click();
  await expect(page.getByText("Demo / sentetik veri")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Dereceli Solo/Duo · Orta" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Dereceli Solo/Duo · Orta" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Demo veriyi aç" })).toHaveCount(0);

  await page.getByLabel("Rol").selectOption("support");
  await expect(page.getByRole("heading", { name: "Dereceli Solo/Duo · Destek" })).toBeVisible();
  await expect(page).toHaveURL(/role=support/);
  await expect(page.getByText("Güncel pencere", { exact: true })).toBeVisible();

  await page.getByLabel("Rol").selectOption("mid");
  await expect(page.getByRole("heading", { name: "Dereceli Solo/Duo · Orta" })).toBeVisible();

  await page.getByRole("button", { name: "Kanıtı göster" }).first().click();
  await expect(page.getByText("Kanıt", { exact: true })).toBeVisible();
  await expect(page.getByText("Metrik kapsamı")).toBeVisible();
  await expect(page.getByRole("button", { name: "Kanıtı kapat" })).toBeFocused();
  await page.getByRole("button", { name: "Kanıtı kapat" }).click();
  await expect(page.getByRole("button", { name: "Kanıtı göster" }).first()).toBeFocused();
});

test("switching design keeps the selected evidence open", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Demo veriyi aç" }).click();
  await page.getByRole("button", { name: "Kanıtı göster" }).first().click();
  await expect(page.getByText("Metrik kapsamı")).toBeVisible();

  await page.getByRole("radio", { name: "Kişisel Panel" }).check();

  await expect(page).toHaveURL(/design=revolut/);
  await expect(page.getByText("Metrik kapsamı")).toBeVisible();
});

test("match review uses readable objective labels", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Demo veriyi aç" }).click();
  await page.getByRole("link", { name: /Maçı incele/ }).first().click();

  await expect(page.getByRole("heading", { name: "Zaman notları" })).toBeVisible();
  await expect(page.getByText("Ejderha").first()).toBeVisible();
  await expect(page.getByText(/Takım dragon aldı/i)).toHaveCount(0);
  await expect(page.getByText("Önceki maçları göster")).toBeVisible();
  await expect(page.getByText(/solo-mid-/)).toHaveCount(0);
});

test("accepts spaces in the Riot ID game name", async ({ page }) => {
  await page.goto("/");

  const riotId = page.getByRole("textbox", { name: "Riot ID" });
  await riotId.fill("a treni#şehid");

  expect(await riotId.evaluate((element) => (element as HTMLInputElement).checkValidity())).toBe(true);
});
