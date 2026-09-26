import { expect, test } from "@playwright/test";
import type { AnalysisViewModel, MatchReviewViewModel } from "../../src/domain/analysis";

test("Rift Hibrit overview displays the four supplied metrics and observation counts", async ({ page }) => {
  const response = page.waitForResponse((response) => new URL(response.url()).pathname === "/api/demo/analysis" && response.ok());
  await page.goto("/overview?queue=solo&role=mid&design=hybrid");
  const { metrics } = await (await response).json() as AnalysisViewModel;
  const comparison = page.getByRole("region", { name: "Metrik karşılaştırması", exact: true });
  await expect(comparison).toBeVisible();
  const rows = comparison.locator("dl > div");
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(0)).toContainText(`Güncel farm medyanı`);
  await expect(rows.nth(0).locator("dd")).toHaveText(`${metrics.farm.current.value === undefined ? "Kullanılamıyor" : `${metrics.farm.current.value} CS`}${metrics.farm.current.count} geçerli değer`);
  await expect(rows.nth(1)).toContainText("Önceki farm medyanı");
  await expect(rows.nth(1).locator("dd")).toHaveText(`${metrics.farm.previous.value === undefined ? "Kullanılamıyor" : `${metrics.farm.previous.value} CS`}${metrics.farm.previous.count} geçerli değer`);
  await expect(rows.nth(2).locator("dd")).toHaveText(`${metrics.earlyDeath.currentValid ? `${metrics.earlyDeath.currentCount} / ${metrics.earlyDeath.currentValid}` : "Kullanılamıyor"}Güncel: ölüm kaydedilen / geçerli maç`);
  await expect(rows.nth(3).locator("dd")).toHaveText(`${metrics.earlyDeath.previousValid ? `${metrics.earlyDeath.previousCount} / ${metrics.earlyDeath.previousValid}` : "Kullanılamıyor"}Önceki: ölüm kaydedilen / geçerli maç`);
});

// Run after Task 8 wires the shared renderer.
test("Rift Hibrit preserves evidence, match coordinates and the progress model at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?design=hybrid");
  const root = page.locator('[data-design="hybrid"]');
  const noOverflow = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await expect(root).toBeVisible();
  await expect(page.getByRole("radio", { name: "Rift Hibrit" })).toBeChecked();
  await noOverflow();
  await page.getByRole("button", { name: "Demo veriyi aç" }).click();
  await expect(root.getByRole("heading", { name: "Önemli gözlemler" })).toBeVisible();
  await page.getByRole("button", { name: "Kanıtı göster" }).first().click();
  await expect(page.getByRole("dialog")).toContainText("Metrik kapsamı");
  await noOverflow();
  await page.getByRole("button", { name: "Kanıtı kapat" }).click();
  await page.getByRole("link", { name: /Maçı incele/ }).first().click();
  await expect(root).toBeVisible();
  await expect(page).toHaveURL(/design=hybrid/);
  await expect(root.getByRole("heading", { level: 1 })).toContainText(/Galibiyet|Mağlubiyet/);
  const teams = page.getByRole("region", { name: "Takım karşılaştırması" });
  await expect(teams.getByText("Senin takımın", { exact: true })).toBeVisible();
  await expect(teams.getByText("Rakip takım", { exact: true })).toBeVisible();
  await expect(teams.locator(".team-player-row")).toHaveCount(10);
  await page.getByRole("button", { name: /Zaman notu .*Kule · Orta koridor · Dış kule/ }).click();
  await expect(page.getByRole("img", { name: "LoL haritası" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Seçili olay konumu" })).toHaveAttribute("style", /left: 33\.333%/);
  await expect(page.getByText("Dış kule", { exact: true })).toBeVisible();
  await noOverflow();
  await page.getByRole("link", { name: "İlerleme", exact: true }).click();
  await page.getByRole("link", { name: /Erken farmını gözden geçir/ }).click();
  await expect(root).toBeVisible();
  await page.getByRole("button", { name: "Bu odağı takip etmeye başla" }).click();
  await expect(page.getByText("Takip aktif", { exact: true })).toBeVisible();
  const baseline = page.getByTestId("hybrid-baseline");
  const frozenText = await baseline.innerText();
  await expect(page.getByTestId("hybrid-since-start")).toContainText("0 uygun maç");
  await expect(page.getByTestId("hybrid-since-start")).toContainText("Yeterli veri yok");
  await page.getByRole("button", { name: "Takibi duraklat" }).click();
  await expect(page.getByText("Takip duraklatıldı", { exact: true })).toBeVisible();
  await expect(baseline).toHaveText(frozenText);
  await page.getByRole("button", { name: "Takibe devam et" }).click();
  await expect(page.getByText("Takip aktif", { exact: true })).toBeVisible();
  await noOverflow();
  await page.getByRole("button", { name: "Yerel odak geçmişini sıfırla" }).click();
  await expect(page.getByText("Aktif bir odak yok.", { exact: false })).toBeVisible();
});

test("Rift Hibrit shows early farm sample time in minutes", async ({ page }) => {
  const response = page.waitForResponse((response) => new URL(response.url()).pathname === "/api/demo/match/solo-mid-01" && response.ok());
  await page.goto("/match-review/solo-mid-01?queue=solo&role=mid&design=hybrid");
  const review = await (await response).json() as MatchReviewViewModel;
  expect(review.farm.sampleTimeSec).toBeDefined();
  const minute = Math.floor(review.farm.sampleTimeSec! / 60);
  await expect(page.locator(".match-summary-strip")).toContainText(`${minute}. dakika örneği`);
  await expect(page.getByText(`${minute}. dakikada ${review.farm.value} CS.`, { exact: true })).toBeVisible();
});
