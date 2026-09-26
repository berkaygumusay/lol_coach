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
  await expect(teams.getByText("Senin takımın", { exact: true }).first()).toBeVisible();
  await expect(teams.getByText("Rakip takım", { exact: true }).first()).toBeVisible();
  await expect(teams.locator(".team-player-row .champion-portrait")).toHaveCount(10);
  await expect(page.locator('img[alt="Ejderha görseli"]').first()).toHaveAttribute("src", /raw\.communitydragon\.org/);
  await expect(page.locator("svg.event-glyph")).toHaveCount(0);

  const firstTimelineNote = page.getByRole("button", { name: /Zaman notu/ }).first();
  await expect(firstTimelineNote).toBeVisible();
  await firstTimelineNote.click();
  await expect(page.getByText("Olay ayrıntısı")).toBeVisible();
  await expect(page.getByText("Hedef", { exact: true })).toBeVisible();
  await expect(page.getByText("Olaydaki takım", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Ölümler" }).click();
  await expect(page.getByText("Ölümler")).toBeVisible();
  await page.getByRole("button", { name: "Hedefler" }).click();
  await expect(page.getByRole("group", { name: "Olay filtreleri" }).getByRole("button", { name: /Hedefler/ })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: /Kule · Orta koridor · Dış kule/ }).click();
  await expect(page.getByText("Koridor", { exact: true })).toBeVisible();
  await expect(page.getByText("Orta koridor", { exact: true })).toBeVisible();
  await expect(page.getByText("Kule türü", { exact: true })).toBeVisible();
  await expect(page.getByText("Dış kule", { exact: true })).toBeVisible();
  await expect(page.getByRole("img", { name: "LoL haritası" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Seçili olay konumu" })).toHaveAttribute("style", /left: 33\.333%/);
});

test("timeline details show normalized item metadata and frame context without objective art", async ({ page }) => {
  await page.route("**/api/demo/match/**", async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    body.match.version = "16.18.1";
    body.events = [{
      eventId: "item-purchase-test", timestampSec: 610, type: "other", sourceType: "ITEM_PURCHASED",
      title: "ITEM PURCHASED", itemId: 1056, participantId: "1", sourceOrder: 0, supported: true,
      context: { timestampSec: 600, participants: [{ participantId: "1", values: { laneCs: 22, jungleCs: 0, cs: 22, totalGold: 1400, level: 6 } }] },
    }, {
      eventId: "special-kill-test", timestampSec: 615, type: "other", sourceType: "CHAMPION_SPECIAL_KILL",
      participantId: "1", killerChampionId: "Ahri", victimChampionId: "Ashe", killType: "KILL_MULTI", multiKillLength: 2, sourceOrder: 1, supported: true,
    }, {
      eventId: "ward-test", timestampSec: 618, type: "other", sourceType: "WARD_PLACED", participantId: "1", wardType: "YELLOW_TRINKET", sourceOrder: 2, supported: true,
    }, {
      eventId: "skill-test", timestampSec: 619, type: "other", sourceType: "SKILL_LEVEL_UP", participantId: "1", skillSlot: 3, level: 9, sourceOrder: 3, supported: true,
    }, {
      eventId: "dragon-soul-test", timestampSec: 620, type: "major-objective", sourceType: "DRAGON_SOUL_GIVEN", objectiveType: "DRAGON_SOUL_GIVEN", dragonSoulType: "FIRE", teamId: "blue", sourceOrder: 4, supported: true,
    }, {
      eventId: "safe-unknown-test", timestampSec: 625, type: "other", sourceType: "SAFE_UNKNOWN", title: "SAFE_UNKNOWN", sourceOrder: 5, supported: true,
    }];
    await route.fulfill({ response, json: body });
  });
  await page.goto("/match-review/solo-mid-01?queue=solo&role=mid&design=revolut");

  const purchase = page.getByRole("button", { name: /Eşya satın alındı/ });
  await expect(purchase).toBeVisible();
  await expect(purchase.locator(".event-icon img")).toHaveAttribute("src", /ddragon\.leagueoflegends\.com/);
  await purchase.click();
  await expect(page.getByText("Eşya", { exact: true })).toBeVisible();
  await expect(page.locator(".event-detail").getByRole("img", { name: "Eşya görseli 1056" })).toHaveAttribute("src", /ddragon\.leagueoflegends\.com/);
  await expect(page.getByText("En yakın kare (olay anı veya öncesi) · 10:00")).toBeVisible();
  await expect(page.getByText(/Koridor\/minyon CS 22/)).toBeVisible();
  await expect(page.getByText(/Toplam altın 1\.400/)).toBeVisible();

  const specialKill = page.getByRole("button", { name: /Özel şampiyon olayı/ });
  await specialKill.click();
  await expect(page.getByText("Öldürme türü", { exact: true })).toBeVisible();
  await expect(page.getByText("Çoklu öldürme sayısı", { exact: true })).toBeVisible();
  await expect(page.getByText("Hedef şampiyon", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: /Totem yerleştirildi/ }).click();
  await expect(page.getByText("Totem türü", { exact: true })).toBeVisible();
  await expect(page.getByText("Sarı totem", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: /Yetenek geliştirildi/ }).click();
  await expect(page.getByText("Geliştirilen yetenek yuvası", { exact: true })).toBeVisible();
  await expect(page.getByText("Seviye", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: /Ejder ruhu olayı/ }).click();
  await expect(page.locator(".event-detail").getByText("Ejder ruhu", { exact: true })).toBeVisible();
  await expect(page.locator(".event-detail").getByText("fire", { exact: true })).toBeVisible();

  const unknown = page.getByRole("button", { name: /Diğer zaman çizelgesi olayı/ });
  await expect(unknown).toBeVisible();
  await unknown.click();
  await expect(page.locator(".event-detail").getByText("Güvenli kaynak türü", { exact: true })).toBeVisible();
  await expect(page.locator(".event-detail").getByText("SAFE_UNKNOWN", { exact: true })).toBeVisible();
});

test("match report layers the full scoreboard, objectives, timeline and replay action", async ({ page }) => {
  await page.route("**/data/tr_TR/champion.json", (route) => route.fulfill({ json: { data: {
    Annie: { key: "1", id: "Annie", name: "Annie" },
    Olaf: { key: "2", id: "Olaf", name: "Olaf" },
  } } }));
  await page.route("**/api/demo/match/**", async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    body.match.version = "16.18.1";
    body.teams[0].bans.push({ championId: "99999" });
    body.replay = { state: "observed", data: { url: "https://replay.riotgames.com/TR1_DEMO.rofl" } };
    await route.fulfill({ response, json: body });
  });
  await page.goto("/match-review/solo-mid-01?queue=solo&role=mid&design=revolut");

  await expect(page.getByRole("heading", { level: 1, name: /.+ · (Galibiyet|Mağlubiyet)/ })).toBeVisible();
  await expect(page.getByText("Harita: Sihirdar Vadisi")).toBeVisible();
  await expect(page.getByText("Yama: 16.18.1")).toBeVisible();
  const teams = page.getByRole("region", { name: "Takım karşılaştırması" });
  await expect(teams.locator(".team-player-row .champion-portrait")).toHaveCount(10);
  const scoreboard = page.getByText("Detaylı skor tablosunu aç");
  await scoreboard.click();
  await expect(teams.getByRole("table", { name: "Detaylı skor tablosu" })).toBeVisible();
  await expect(teams.getByText("Altın kazanımı").first()).toBeVisible();
  await expect(teams.getByRole("img", { name: /Eşya görseli/ }).first()).toHaveAttribute("src", /ddragon\.leagueoflegends\.com/);
  await expect(teams.getByRole("img", { name: /Büyü görseli/ }).first()).toBeVisible();
  await expect(teams.getByRole("img", { name: /Büyü görseli/ }).first()).toHaveAttribute("src", /ddragon\.leagueoflegends\.com/);
  await expect(teams.getByRole("img", { name: /Rün görseli/ }).first()).toHaveAttribute("src", /ddragon\.leagueoflegends\.com%2Fcdn%2Fimg%2Fperk-images/);
  await expect(teams.getByText("Hedefler ve yasaklamalar").first()).toBeVisible();
  await expect(teams.getByText("Galibiyet", { exact: true }).first()).toBeVisible();
  const bans = teams.locator(".team-objectives").first();
  await expect(bans.getByText("Annie", { exact: false })).toBeVisible();
  await expect(bans.getByRole("img", { name: "Annie şampiyon görseli" })).toHaveAttribute("aria-label", "Annie şampiyon görseli");
  await expect(bans).toContainText("Bilinmeyen şampiyon (ID 99999)");

  const filters = page.getByRole("group", { name: "Olay filtreleri" });
  await expect(filters.getByRole("button", { name: /Tüm notlar/ })).toHaveAttribute("aria-pressed", "true");
  await filters.getByRole("button", { name: /Ölümler/ }).click();
  await expect(filters.getByRole("button", { name: /Ölümler/ })).toHaveAttribute("aria-pressed", "true");
  await filters.getByRole("button", { name: /Hedefler/ }).click();
  await expect(filters.getByRole("button", { name: /Hedefler/ })).toHaveAttribute("aria-pressed", "true");
  await filters.getByRole("button", { name: /Tüm notlar/ }).click();
  const event = page.getByRole("button", { name: /Zaman notu/ }).first();
  await event.focus();
  await page.keyboard.press("Enter");
  await expect(event).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("img", { name: "LoL haritası" })).toBeVisible();
  await expect(page.getByText("Olay ayrıntısı").first()).toBeVisible();
  await page.screenshot({ path: "/tmp/lol-coach-task2-match-report.png", fullPage: true });

  const replay = page.getByRole("link", { name: "Replay dosyasını indir" });
  await expect(replay).toHaveAttribute("href", "https://replay.riotgames.com/TR1_DEMO.rofl");
  await expect(replay).toHaveAttribute("download");
});

test("match report labels missing fields unavailable and shows replay unavailable state", async ({ page }) => {
  await page.route("**/api/demo/match/**", async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    body.match.participant.stats = {};
    body.match.participants = body.match.participants.map((player: { stats: Record<string, number | undefined> }) => ({ ...player, stats: {} }));
    body.replay = { state: "unavailable", reason: "Riot replay is unavailable for this match." };
    await route.fulfill({ response, json: body });
  });
  await page.goto("/match-review/solo-mid-01?queue=solo&role=mid&design=revolut");
  await expect(page.getByText("K / Ö / A: Kullanılamıyor")).toBeVisible();
  await page.getByText("Detaylı skor tablosunu aç").click();
  const scoreboard = page.getByRole("table", { name: "Detaylı skor tablosu" });
  await expect(scoreboard.locator('td[data-label="Koridor CS"] .scoreboard-mobile-value').first()).toHaveText("Kullanılamıyor");
  await expect(scoreboard.locator('td[data-label="Şampiyon hasarı"] .scoreboard-mobile-value').first()).toHaveText("Kullanılamıyor");
  await expect(page.getByText("Replay bu maç için kullanılamıyor.")).toBeVisible();
  await expect(page.getByRole("link", { name: /Replay dosyasını indir/ })).toHaveCount(0);
});

test("match review exposes champion attribution in death details", async ({ page }) => {
  await page.goto("/match-review/solo-mid-01?queue=solo&role=mid");
  const deathNote = page.getByRole("button", { name: /Zaman notu .*: Ölüm/ }).first();
  await expect(deathNote).toBeVisible();
  await deathNote.click();
  await expect(page.getByText("Katil şampiyon", { exact: true })).toBeVisible();
  await expect(page.getByText("Kurban şampiyon", { exact: true })).toBeVisible();
});
