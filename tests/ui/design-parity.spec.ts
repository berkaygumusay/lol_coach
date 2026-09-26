import { expect, test } from "@playwright/test";

const designs = ["linear", "revolut", "hybrid"] as const;

test("all designs expose the same demo coverage, match roster, timeline, and focus data", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const snapshots: Array<{ coverage: string[]; finding: string[]; matchStats: string[]; champion: string; roster: string; eventCount: number; timeline: string; focus: string; progressValues: string[] }> = [];

  for (const design of designs) {
    await page.goto(`/overview?queue=solo&role=mid&design=${design}`);
    const root = page.locator(`[data-design="${design}"]`);
    await expect(root).toBeVisible();
    await expect(root.locator(".coverage-grid")).toBeVisible();
    const coverage = await root.locator(".coverage-item").evaluateAll((items) => items.slice(0, 2).map((item) => item.textContent?.replace(/\s+/g, " ").trim() ?? ""));
    const leadFinding = root.locator(".finding-list .finding-card").first();
    const findings = [
      await leadFinding.locator("h3").innerText(),
      ...(await leadFinding.locator("p").allInnerTexts()).filter((text) => !text.startsWith("Gözlemlenen karşılaştırma")),
    ].map((text) => text.replace(/\s+/g, " ").trim());
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    await root.getByRole("link", { name: /Maçı incele/ }).first().click();
    const review = page.locator(`[data-design="${design}"]`);
    await expect(review.getByRole("region", { name: "Takım karşılaştırması" })).toBeVisible();
    const roster = (await review.locator(".team-comparison").innerText()).replace(/\s+/g, " ").trim();
    const summaryText = (await review.locator(".match-summary-strip").innerText()).replace(/\s+/g, " ").trim();
    const matchStats = summaryText.match(/Galibiyet|Mağlubiyet|\d+ dk|\d+ \/ \d+ \/ \d+|\d+(?:\.\d+)? CS/g) ?? [];
    const champion = await review.getByRole("heading", { level: 1 }).innerText();
    const eventCount = await review.getByRole("button", { name: /Zaman notu/ }).count();
    const note = review.getByRole("button", { name: /Zaman notu/ }).first();
    await note.click();
    const timeline = (await review.locator(".event-detail").innerText()).replace(/\s+/g, " ").trim();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    await review.getByRole("link", { name: "İlerleme", exact: true }).click();
    const progress = page.locator(`[data-design="${design}"]`);
    await expect(progress.getByRole("heading", { name: "Odak takibi" })).toBeVisible();
    const focus = (await progress.locator(".focus-panel").innerText()).replace(/\s+/g, " ").trim();
    const progressText = (await progress.innerText()).replace(/\s+/g, " ").trim();
    const progressValues = Array.from(progressText.matchAll(/(\d+(?:\.\d+)? CS) \((\d+) geçerli değer\)/g), (match) => `${match[1]} (${match[2]} geçerli değer)`);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    snapshots.push({ coverage, finding: findings, matchStats, champion, roster, eventCount, timeline, focus, progressValues });
  }

  expect(snapshots[1]).toEqual(snapshots[0]);
  expect(snapshots[2]).toEqual(snapshots[0]);
});

test("design radio can be changed by keyboard and layouts fit common widths", async ({ page }) => {
  await page.goto("/overview?queue=solo&role=mid&design=hybrid");
  await expect(page.locator('[data-design="hybrid"]')).toBeVisible();
  await page.locator('input[name="design-variant"]:checked').focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator('input[name="design-variant"]:checked')).toHaveValue("revolut");
  await expect(page).toHaveURL(/design=revolut/);

  for (const design of designs) {
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/overview?queue=solo&role=mid&design=${design}`);
      await expect(page.locator(`[data-design="${design}"] .coverage-grid`)).toBeVisible();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    }
  }
});

test("each design explains when the selected scope has no recent matches", async ({ page }) => {
  await page.route("**/api/demo/analysis**", async (route) => {
    const response = await route.fetch();
    const analysis = await response.json() as { recentMatches: unknown[] };
    await route.fulfill({ response, json: { ...analysis, recentMatches: [] } });
  });

  for (const design of designs) {
    await page.goto(`/overview?queue=solo&role=mid&design=${design}`);
    await expect(page.locator(`[data-design="${design}"]`).getByText(/Bu kapsamda uygun maç bulunamadı/)).toBeVisible();
  }
});

test("match review is marked as the current navigation page in every design", async ({ page }) => {
  for (const design of designs) {
    await page.goto(`/match-review/solo-mid-01?queue=solo&role=mid&design=${design}`);
    const currentPage = page.locator(`[data-design="${design}"] nav [aria-current="page"]`);
    await expect(currentPage).toHaveText("Maç incelemesi");
  }
});
