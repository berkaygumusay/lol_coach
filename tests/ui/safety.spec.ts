import { expect, test } from "@playwright/test";

test("demo disclosures remain visible and excluded features stay absent", async ({ page }) => {
  await page.goto("/");
  const overviewResponsePromise = page.waitForResponse((response) => response.url().includes("/api/demo/analysis"));
  await page.getByRole("button", { name: "Demo veriyi aç" }).click();
  const overviewResponse = await overviewResponsePromise;
  const overview = await overviewResponse.json();
  const overviewJson = JSON.stringify(overview);
  expect(overview.eligibleMatches[0]).not.toHaveProperty("participants");
  expect(overview.eligibleMatches[0].events.every((event: { type: string }) => event.type === "player-death")).toBe(true);
  expect(overviewJson).not.toContain("RIOT_API_KEY");
  expect(overviewJson).not.toContain("rawRiotPayload");
  await expect(page.getByText("Demo / sentetik veri")).toBeVisible();

  const detailResponsePromise = page.waitForResponse((response) => response.url().includes("/api/demo/match/"));
  await page.getByRole("link", { name: /Maçı incele/ }).first().click();
  const detailResponse = await detailResponsePromise;
  const detail = await detailResponse.json();
  const detailJson = JSON.stringify(detail);
  expect(detail.match.participants).toHaveLength(10);
  expect(detail.teams).toHaveLength(2);
  expect(detailJson).not.toContain("RIOT_API_KEY");
  expect(detailJson).not.toContain("rawRiotPayload");
  await expect(page.locator("body")).not.toContainText(/AI chat|live coaching|MMR|grade|video analysis/i);
});
