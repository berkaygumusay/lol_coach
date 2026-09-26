import { expect, test } from "@playwright/test";

test("switching designs preserves the overview and does not repeat its analysis request", async ({ page }) => {
  let analysisRequests = 0;
  const analysisUrls: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/api/demo/analysis") {
      analysisRequests += 1;
      analysisUrls.push(request.url());
    }
  });

  await page.goto("/?design=linear");
  await expect(page.getByRole("radio", { name: "Çalışma Alanı" })).toBeChecked();
  await page.getByRole("button", { name: "Demo veriyi aç" }).click();
  await expect(page.getByRole("heading", { name: "Dereceli Solo/Duo · Orta" })).toBeVisible();
  await expect.poll(() => analysisRequests).toBeGreaterThan(0);
  await page.waitForLoadState("networkidle");
  const requestsBeforeSwitch = analysisRequests;

  await page.getByRole("radio", { name: "Kişisel Panel" }).check();
  await expect(page).toHaveURL(/design=revolut/);
  await expect(page.getByRole("heading", { name: "Dereceli Solo/Duo · Orta" })).toBeVisible();
  await expect.poll(() => analysisRequests).toBe(requestsBeforeSwitch);
  expect(analysisUrls.every((value) => !new URL(value).searchParams.has("design"))).toBe(true);
});

test("design can be changed on the landing page before searching", async ({ page }) => {
  await page.goto("/?queue=flex&role=support&champion=Janna&mode=live&riotId=Test%20Name%23TR1&server=EUW1");
  await page.getByRole("radio", { name: "Kişisel Panel" }).check();

  await expect.poll(() => page.evaluate(() => Object.fromEntries(new URLSearchParams(location.search)))).toMatchObject({
    queue: "flex",
    role: "support",
    champion: "Janna",
    mode: "live",
    riotId: "Test Name#TR1",
    server: "EUW1",
    design: "revolut",
  });
});

test("live search keeps the design out of the analysis request", async ({ page }) => {
  let requestedUrl: string | undefined;
  await page.route("**/api/live/analysis**", async (route) => {
    requestedUrl = route.request().url();
    await route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "Safe test fixture unavailable" }) });
  });

  await page.goto("/?queue=flex&role=support&mode=live&riotId=Test%20Name%23TR1&server=TR1&design=revolut");
  await page.getByRole("button", { name: "Analizi başlat" }).click();
  await expect.poll(() => requestedUrl).toBeTruthy();

  const query = new URL(requestedUrl!).searchParams;
  expect(query.get("mode")).toBe("live");
  expect(query.get("queue")).toBe("flex");
  expect(query.get("role")).toBe("support");
  expect(query.get("riotId")).toBe("Test Name#TR1");
  expect(query.has("design")).toBe(false);
  await expect(page.getByText("Safe test fixture unavailable")).toBeVisible();
});

test("keeps the selected design in match, progress, and return links", async ({ page }) => {
  await page.goto("/?design=hybrid");
  await page.getByRole("button", { name: "Demo veriyi aç" }).click();
  await page.getByRole("link", { name: /Maçı incele/ }).first().click();

  await expect(page).toHaveURL(/match-review\/.*design=hybrid/);
  await page.getByRole("link", { name: "İlerleme", exact: true }).click();
  await expect(page).toHaveURL(/progress\?.*design=hybrid/);
  await page.getByRole("radio", { name: "Çalışma Alanı" }).check();
  await expect(page).toHaveURL(/progress\?.*design=linear/);
  await page.getByRole("link", { name: "Genel bakış", exact: true }).click();
  await expect(page).toHaveURL(/overview\?.*design=linear/);
});

test("preserves unrelated query values and the hash when changing design", async ({ page }) => {
  await page.goto("/match-review/solo-mid-01?queue=solo&role=mid&study=baseline&design=linear#event-detail-dragon");
  await expect(page.getByRole("radio", { name: "Çalışma Alanı" })).toBeChecked();
  await page.getByRole("radio", { name: "Rift Hibrit" }).check();

  await expect(page).toHaveURL(/match-review\/solo-mid-01\?.*queue=solo.*role=mid.*study=baseline.*design=hybrid#event-detail-dragon/);
});

test("study links retain a selected champion scope", async ({ page }) => {
  await page.goto("/progress?queue=solo&role=mid&champion=Ahri&design=hybrid");
  const studyLink = page.getByRole("link", { name: /gözden geçir|çalışma kartı/i }).first();

  await expect(studyLink).toBeVisible();
  await expect(studyLink).toHaveAttribute("href", /champion=Ahri/);
});
