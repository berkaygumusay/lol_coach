import { expect, test } from "@playwright/test";

// Run after Task 8 connects PersonalPanelDesign to the shared renderer.
test("personal panel features a factual finding with evidence and focus actions", async ({ page }) => {
  await page.goto("/?design=revolut");
  await expect(page.locator('[data-design="revolut"]')).toBeVisible();
  await page.getByRole("button", { name: "Demo veriyi aç" }).click();
  const lead = page.getByRole("region", { name: "Öne çıkan gözlem" });
  await expect(lead.locator(".finding-card")).toHaveCount(1);
  await expect(page.locator(".finding-list .finding-card").first()).toBeVisible();
  await expect(page.locator(".coverage-grid")).toBeVisible();
  await expect(lead.getByRole("heading", { level: 3 })).toBeVisible();
  await expect(lead.getByRole("link", { name: "Odak seç" })).toHaveAttribute("href", /design=revolut/);
  await lead.getByRole("button", { name: "Kanıtı göster" }).click();
  await expect(page.getByRole("dialog")).toContainText("Metrik kapsamı");
  await page.getByRole("button", { name: "Kanıtı kapat" }).click();
  await expect(lead.getByRole("button", { name: "Kanıtı göster" })).toBeFocused();
  await lead.getByRole("link", { name: "Odak seç" }).click();
  await expect(page.getByRole("heading", { name: "Odak takibi" })).toBeVisible();
  await page.getByRole("link", { name: /Erken koridor\/minyon CS değerini gözden geçir/ }).click();
  await page.getByRole("button", { name: "Bu odağı takip etmeye başla" }).click();
  await expect(page.getByRole("region", { name: "Dondurulmuş başlangıç bazı" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Bu odağı seçtiğinizden beri" })).toBeVisible();
  const baseline = page.getByRole("region", { name: "Dondurulmuş başlangıç bazı" });
  const baselineText = async () => (await baseline.innerText()).replace(/\s+/g, " ").trim();
  const frozen = await baselineText();
  await page.getByRole("button", { name: "Takibi duraklat" }).click();
  await expect.poll(baselineText).toBe(frozen);
  await page.getByRole("button", { name: "Takibe devam et" }).click();
  await expect.poll(baselineText).toBe(frozen);
  await expect(page.locator(".progress-grid")).toBeVisible();
});

test("personal panel presents both teams and controlled event details", async ({ page }) => {
  await page.goto("/match-review/solo-mid-01?queue=solo&role=mid&design=revolut");
  await expect(page.locator('[data-design="revolut"]')).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: /Galibiyet|Mağlubiyet/ })).toBeVisible();
  await expect(page.locator(".match-summary-strip")).toBeVisible();
  const teams = page.getByRole("region", { name: "Takım karşılaştırması" });
  await expect(teams.getByText("Senin takımın", { exact: true }).first()).toBeVisible();
  await expect(teams.getByText("Rakip takım", { exact: true }).first()).toBeVisible();
  await expect(teams.locator(".team-player-row .champion-portrait")).toHaveCount(10);
  const event = page.getByRole("button", { name: /Zaman notu/ }).first();
  await event.click();
  await expect(event).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".event-detail")).toBeVisible();
  await expect(page.getByText(/Olay ayrıntısı/)).toBeVisible();
  await expect(page.getByRole("img", { name: "LoL haritası" })).toBeVisible();
});

test("game art keeps champion names readable when Data Dragon images fail", async ({ page }) => {
  await page.route("**/_next/image**", (route) => route.fulfill({ status: 404, body: "missing asset" }));
  await page.route("**/api/demo/match/**", async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    body.match.version = "16.18.1";
    await route.fulfill({ response, json: body });
  });
  await page.goto("/match-review/solo-mid-01?queue=solo&role=mid&design=revolut");
  const firstChampion = page.locator(".team-player-row .champion-portrait").first();

  await expect(firstChampion).toContainText("Garen");
  await expect(firstChampion).toHaveAttribute("aria-label", "Garen şampiyon görseli");
});

test("personal panel fits 390px across destinations and expanded detail", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/", "/overview", "/match-review/solo-mid-01", "/progress"]) {
    await page.goto(`${path}?queue=solo&role=mid&design=revolut`);
    await expect(page.locator('[data-design="revolut"]')).toBeVisible();
    await page.getByText(/^Analiz kapsamı/, { exact: false }).first().click();
    await expect(page.getByRole("combobox", { name: "Kuyruk", exact: true })).toBeVisible();
    if (path === "/overview") {
      await page.getByRole("button", { name: "Kanıtı göster" }).first().click();
      await expect(page.getByRole("dialog")).toBeVisible();
    } else if (path.includes("match-review")) {
      await page.getByRole("button", { name: /Zaman notu/ }).first().click();
      await expect(page.getByText(/Olay ayrıntısı/)).toBeVisible();
      await page.getByText("Detaylı skor tablosunu aç").click();
      await expect(page.getByRole("table", { name: "Detaylı skor tablosu" })).toBeVisible();
      await page.locator(".scoreboard-disclosure").scrollIntoViewIfNeeded();
      const firstLabeledCell = page.locator('.scoreboard-scroll td[data-label="Takım"]').first();
      await expect(firstLabeledCell.locator(".scoreboard-mobile-label")).toHaveText("Takım");
      const separation = await firstLabeledCell.evaluate((cell) => {
        const label = cell.querySelector<HTMLElement>(".scoreboard-mobile-label");
        const value = cell.querySelector<HTMLElement>(".scoreboard-mobile-value");
        if (!label || !value || cell.closest("table")?.getAttribute("aria-label") !== "Detaylı skor tablosu") return null;
        const style = getComputedStyle(cell);
        return { display: style.display, gridGap: style.columnGap, labelDisplay: getComputedStyle(label).display, valueDisplay: getComputedStyle(value).display };
      });
      expect(separation).not.toBeNull();
      expect(separation).toMatchObject({ display: "grid", gridGap: "10px", labelDisplay: "block" });
      expect(separation!.valueDisplay).not.toBe("none");
      await expect(firstLabeledCell.locator(".scoreboard-mobile-value")).toBeVisible();
      await expect(page.getByRole("columnheader", { name: "Takım", exact: true })).toHaveAttribute("scope", "col");
      await page.screenshot({ path: "/tmp/lol-coach-task2-mobile.png" });
    } else if (path === "/progress") {
      await expect(page.getByRole("heading", { name: "Odak takibi" })).toBeVisible();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});

test("personal panel is the only design and has no design switcher", async ({ page }) => {
  await page.goto("/?design=revolut");
  await expect(page.locator('[data-design="revolut"]')).toBeVisible();
  await expect(page.getByRole("radio")).toHaveCount(0);
  await page.getByRole("textbox", { name: "Riot ID" }).fill("Mira#TR1");
  await page.getByRole("button", { name: "Demo veriyi aç" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("region", { name: "Öne çıkan gözlem" })).toBeVisible();
  await expect(page).toHaveURL(/design=revolut/);
});

test("personal panel stylesheet has no removed design switcher rules", async () => {
  const { readFileSync } = await import("node:fs");
  const stylesheet = readFileSync(new URL("../../src/components/designs/PersonalPanelDesign.module.css", import.meta.url), "utf8");
  expect(stylesheet).not.toContain("design-switcher");
});
