import { expect, test } from "@playwright/test";

test("match review exposes supported event filters", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Demo veriyi aç" }).click();
  await page.getByRole("link", { name: "Maçı incele" }).first().click();

  await expect(page.getByRole("heading", { level: 1, name: /Galibiyet|Mağlubiyet/ })).toBeVisible();
  await expect(page.getByText("Maçın akışını dakikalar üzerinden takip et.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Zaman notları" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Maç sonucu görseli" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Maç süresi görseli" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Skor görseli" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Erken oyun görseli" })).toBeVisible();
  const teams = page.getByRole("region", { name: "Takım karşılaştırması" });
  await expect(teams.getByRole("heading", { name: "Takımlar" })).toBeVisible();
  await expect(teams.getByText("Senin takımın", { exact: true })).toBeVisible();
  await expect(teams.getByText("Rakip takım", { exact: true })).toBeVisible();
  await expect(teams.getByRole("img", { name: /şampiyon görseli/ })).toHaveCount(10);
  await expect(page.locator('img[alt="Ejderha görseli"]').first()).toHaveAttribute("src", /raw\.communitydragon\.org/);
  await expect(page.locator("svg.event-glyph")).toHaveCount(0);

  const firstTimelineNote = page.getByRole("button", { name: /Zaman notu/ }).first();
  await expect(firstTimelineNote).toBeVisible();
  await firstTimelineNote.click();
  await expect(page.getByText("Olay ayrıntısı")).toBeVisible();
  await expect(page.getByText("Hedef", { exact: true })).toBeVisible();
  await expect(page.getByText("Alan takım", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Ölümler" }).click();
  await expect(page.getByText("Ölümler")).toBeVisible();
  await page.getByRole("button", { name: "Hedefler" }).click();
  await expect(page.getByText("Hedefler")).toBeVisible();
  await page.getByRole("button", { name: /Kule · Orta koridor · Dış kule/ }).click();
  await expect(page.getByText("Koridor", { exact: true })).toBeVisible();
  await expect(page.getByText("Orta koridor", { exact: true })).toBeVisible();
  await expect(page.getByText("Kule türü", { exact: true })).toBeVisible();
  await expect(page.getByText("Dış kule", { exact: true })).toBeVisible();
  await expect(page.getByRole("img", { name: "LoL haritası" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Seçili olay konumu" })).toHaveAttribute("style", /left: 33\.333%/);
});

test("match review exposes champion attribution in death details", async ({ page }) => {
  await page.goto("/match-review/solo-mid-01?queue=solo&role=mid");
  const deathNote = page.getByRole("button", { name: /Zaman notu .*: Ölüm/ }).first();
  await expect(deathNote).toBeVisible();
  await deathNote.click();
  await expect(page.getByText("Katil şampiyon", { exact: true })).toBeVisible();
  await expect(page.getByText("Kurban şampiyon", { exact: true })).toBeVisible();
});

test("switching design keeps the selected timeline detail open", async ({ page }) => {
  await page.goto("/match-review/solo-mid-01?queue=solo&role=mid");
  const note = page.getByRole("button", { name: /Zaman notu/ }).first();
  await note.click();
  await expect(page.getByText("Olay ayrıntısı")).toBeVisible();

  await page.getByRole("radio", { name: "Çalışma Alanı" }).check();

  await expect(page).toHaveURL(/design=linear/);
  await expect(note).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText("Olay ayrıntısı")).toBeVisible();
});
