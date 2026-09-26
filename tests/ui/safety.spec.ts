import { expect, test } from "@playwright/test";

test("demo disclosures remain visible and excluded features stay absent", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Demo veriyi aç" }).click();
  await expect(page.getByText("Demo / sentetik veri")).toBeVisible();
  await expect(page.locator("body")).not.toContainText(/AI chat|live coaching|MMR|grade|video analysis/i);
});
