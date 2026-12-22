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
  await expect(page.getByText("Güncel koridor/minyon CS medyanı", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Dereceli Solo/Duo · Orta" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Demo veriyi aç" })).toHaveCount(0);

  await page.getByText(/Analiz kapsamı/).click();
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

test("overview keeps Riot profile context compact and shows asset-backed rank and mastery", async ({ page }) => {
  await page.route("**/api/demo/analysis**", async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    body.eligibleMatches = body.eligibleMatches.map((match: { version: string }) => ({ ...match, version: "16.18.1" }));
    body.recentMatches = body.recentMatches.map((match: { version: string }) => ({ ...match, version: "16.18.1" }));
    await route.fulfill({ response, json: body });
  });
  await page.goto("/overview?queue=solo&role=mid&design=revolut");
  const profile = page.getByRole("region", { name: "Oyuncu profili" });

  await expect(profile).toBeVisible();
  await expect(profile.locator(".profile-icon img")).toHaveAttribute("src", /ddragon\.leagueoflegends\.com/);
  await expect(profile).toContainText("Seviye 312");
  await expect(profile).toContainText("Solo/Duo");
  await expect(profile).toContainText("Elmas II");
  await expect(profile).toContainText("En iyi ustalıklar");
  await expect(profile.getByRole("img", { name: /Ahri şampiyon görseli/ })).toBeVisible();
  await expect(profile).not.toContainText(/\b0 puan\b/);
  await page.screenshot({ path: "/tmp/lol-coach-task2-overview.png", fullPage: true });
});

test("profile distinguishes observed-empty rank and mastery lists", async ({ page }) => {
  await page.route("**/api/demo/analysis**", async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    body.profile.ranks.data = [];
    body.profile.masteries.data = [];
    await route.fulfill({ response, json: body });
  });
  await page.goto("/overview?queue=solo&role=mid&design=revolut");
  const profile = page.getByRole("region", { name: "Oyuncu profili" });
  await expect(profile).toContainText("Kayıtlı derece yok.");
  await expect(profile).toContainText("Kayıtlı şampiyon ustalığı yok.");
});

test("profile keeps unavailable rank and mastery endpoints distinct from observed-empty", async ({ page }) => {
  await page.route("**/api/demo/analysis**", async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    body.profile.ranks = { state: "unavailable", reason: "endpoint unavailable" };
    body.profile.masteries = { state: "unavailable", reason: "endpoint unavailable" };
    await route.fulfill({ response, json: body });
  });
  await page.goto("/overview?queue=solo&role=mid&design=revolut");
  const profile = page.getByRole("region", { name: "Oyuncu profili" });
  await expect(profile).toContainText("Derece verisi kullanılamıyor.");
  await expect(profile).toContainText("Şampiyon ustalığı verisi kullanılamıyor.");
  await expect(profile).not.toContainText("Kayıtlı derece yok.");
});

test("profile hides rank queues outside Solo/Duo and Flex", async ({ page }) => {
  await page.route("**/api/demo/analysis**", async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    body.profile.ranks.data.push({ queueType: "RANKED_TFT", tier: "CHALLENGER", rank: "I", leaguePoints: 1, wins: 1, losses: 1 });
    await route.fulfill({ response, json: body });
  });
  await page.goto("/overview?queue=solo&role=mid&design=revolut");
  const profile = page.getByRole("region", { name: "Oyuncu profili" });
  await expect(profile).toContainText("Solo/Duo");
  await expect(profile).not.toContainText("RANKED_TFT");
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

test("evidence opened after a landing search survives a slow route change", async ({ page }) => {
  let analysisRequests = 0;
  page.on("request", (request) => { if (request.url().includes("/api/demo/analysis")) analysisRequests += 1; });
  await page.route(/\/overview\?/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1_000));
    await route.continue();
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Demo veriyi aç" }).click();
  await page.getByRole("region", { name: "Öne çıkan gözlem" }).getByRole("button", { name: "Kanıtı göster" }).click();
  await expect(page).toHaveURL(/\/overview\?/);
  await page.waitForTimeout(1_500);
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(analysisRequests).toBe(1);
});
