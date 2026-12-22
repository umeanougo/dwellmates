import { test, expect, type Page } from "@playwright/test";
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
async function persona(page: Page, name: string) {
  await page.goto("/");
  await button(page, "Try demo").click();
  await page.getByRole("dialog").getByText(name, { exact: true }).click();
  await expect(button(page, "Profile")).toBeVisible();
}
test("UI-001 desktop and mobile discovery, filters, savings and explanations", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".card")).toHaveCount(36);
  await button(page, "Roommates").click();
  await expect(page.locator(".card")).toHaveCount(20);
  await button(page, "Filters").click();
  await page
    .getByRole("combobox", { name: "Location", exact: true })
    .selectOption("etobicoke");
  await page.getByRole("button", { name: /Show .* results/ }).click();
  await expect(page.locator(".card")).toHaveCount(4);
  await button(page, "Reset filters").click();
  await page.setViewportSize({ width: 320, height: 700 });
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 320);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await button(page, "Save Maya").click();
  await page.getByRole("dialog").getByText("Alex", { exact: true }).click();
  await button(page, "Roommates").click();
  await button(page, "Save Maya").click();
  await button(page, "Saved").click();
  await expect(button(page, "Unsave Maya")).toBeVisible();
  await page.locator(".cardOpen").filter({ hasText: "Maya" }).click();
  await expect(page.locator(".callout")).toContainText("compatible");
});
test("onboard a new adult with multiple goals, go back and save a preference", async ({
  page,
}) => {
  await page.goto("/");
  await button(page, "Sign in").click();
  await button(page, "Create local account").click();
  await page
    .getByLabel("Email", { exact: true })
    .fill(crypto.randomUUID() + "@example.invalid");
  await page.getByLabel(/Password/).fill(crypto.randomUUID());
  await page.getByRole("checkbox").check();
  await button(page, "Create account").click();
  await button(page, "Find a roommate").click();
  await button(page, "Find a place").click();
  await button(page, "Continue").click();
  await page.getByLabel(/Maximum per person/).fill("1800");
  await page
    .getByLabel("Move-in date", { exact: true })
    .fill(new Date().toISOString().slice(0, 10));
  await page.getByLabel("Preferred locations").selectOption("toronto");
  await button(page, "Continue").click();
  await page.getByLabel("Display name").fill("Casey");
  await button(page, "Back").click();
  await expect(page.getByLabel(/Maximum per person/)).toHaveValue("1800");
  await button(page, "Continue").click();
  await button(page, "Continue").click();
  await page.getByLabel(/Preferred · smoking/).selectOption("Non-smoker");
  await button(page, "Continue").click();
  await button(page, "Save profile").click();
  await expect(page.locator(".fit").first()).toBeVisible();
  const before = await page.locator(".card").count();
  await button(page, "Profile").click();
  await button(page, "Edit profile & preferences").click();
  await button(page, "Continue").click();
  await page.getByLabel(/Maximum per person/).fill("950");
  for (let i = 0; i < 3; i++) await button(page, "Continue").click();
  await button(page, "Save profile").click();
  await expect.poll(() => page.locator(".card").count()).toBeLessThan(before);
});
test("manage multiple listings, including a new draft and publication", async ({
  page,
}) => {
  await persona(page, "Jordan");
  await button(page, "My listings").click();
  await button(page, "Add listing").click();
  await page.getByLabel("Title").fill("Balcony by the park");
  await page
    .getByRole("combobox", { name: "Location", exact: true })
    .selectOption("mimico");
  await page.getByLabel(/Monthly rent/).fill("1400");
  await page.getByLabel("Available from").fill("2027-02-01");
  await button(page, "Save listing").click();
  const row = page
    .locator(".listing")
    .filter({ hasText: "Balcony by the park" });
  await row.getByText("Publish", { exact: true }).click();
  await expect(row).toContainText("Published");
  await row.getByText("Pause", { exact: true }).click();
  await expect(row).toContainText("Paused");
  await row.getByText("Reactivate", { exact: true }).click();
  await row.getByText("Archive", { exact: true }).click();
  await expect(row).toContainText("Archived");
});

test("two sessions connect, exchange messages, deny outsiders and block", async ({
  page,
  browser,
}) => {
  await persona(page, "Alex");
  await button(page, "Roommates").click();
  await page.locator(".cardOpen").filter({ hasText: "Maya" }).click();
  await button(page, "Request connection").click();
  await expect(page.locator(".toast")).toContainText("requested");
  const maya = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await persona(maya, "Maya");
  await button(maya, "Matches").click();
  await button(maya, "Accept").click();
  await button(maya, "Message").click();
  await maya
    .getByLabel("Message", { exact: true })
    .fill("Would Saturday work?");
  await button(maya, "Send message").click();
  await expect(maya.locator(".bubble")).toHaveCount(1);
  await button(page, "Messages").click();
  const row = page.locator(".connection").filter({ hasText: "Maya" });
  await row.getByText("Message", { exact: true }).click();
  await expect(page.locator(".history")).toContainText("Would Saturday work?");
  await page.getByLabel("Message", { exact: true }).fill("Yes, around noon.");
  await button(page, "Send message").click();
  await expect(maya.locator(".history")).toContainText("Yes, around noon.");
  await page.screenshot({ path: "test-results/chat.png" });
  const state = await (await page.request.get("/api/state")).json();
  const id = state.threads.find((t: { name: string }) => t.name === "Maya").id;
  const endpoint = "/api/conversations/" + id;
  expect((await page.request.get(endpoint)).status()).toBe(200);
  const other = await browser.newPage();
  await persona(other, "Jordan");
  expect((await other.request.get(endpoint)).status()).toBe(403);
  await button(maya, "Block").click();
  await button(maya, "Confirm block").click();
  await expect(maya.locator(".toast")).toContainText("Blocked");
  expect((await page.request.get(endpoint)).status()).toBe(403);
  await maya.close();
  await other.close();
});
test("developer page and API require an authorized local session", async ({
  page,
}) => {
  await persona(page, "Alex");
  expect((await page.request.get("/api/developer")).status()).toBe(403);
  expect((await page.request.get("/developer")).status()).toBe(403);
  await button(page, "Profile").click();
  await button(page, "Switch demo profile").click();
  await page.getByRole("dialog").getByText("Dev", { exact: true }).click();
  await expect(page.locator(".account")).toContainText("Dev");
  await button(page, "Profile").click();
  await page.getByRole("link", { name: "Developer dashboard" }).click();
  await expect(
    page.getByRole("heading", { name: "Developer dashboard" }),
  ).toBeVisible();
  await button(page, "Process batch & retry").click();
  await page.screenshot({ path: "test-results/dashboard.png" });
  await page.getByLabel("Filter events").fill("PropertyPublished");
  await expect(page.locator("tbody tr").first()).toContainText(
    "PropertyPublished",
  );
  await expect(page.locator("body")).not.toContainText("Would Saturday work?");
});
test("upload validation, photo privacy, invalid origins and anonymous operations", async ({
  page,
  browser,
  baseURL,
}) => {
  const origin = { Origin: baseURL! };
  const anonymous = await browser.newPage();
  expect(
    (
      await anonymous.request.post("/api/state", {
        headers: origin,
        data: { op: "save", id: "h0" },
      })
    ).status(),
  ).toBe(401);
  expect(
    (
      await anonymous.request.post("/api/state", {
        headers: { Origin: "https://other.invalid" },
        data: { op: "persona", id: "developer" },
      })
    ).status(),
  ).toBe(403);
  await persona(page, "Jordan");
  expect(
    (
      await page.request.post("/api/photos", {
        headers: origin,
        data: Buffer.from("invalid"),
      })
    ).status(),
  ).toBe(400);
  const image = await page.request.get("/images/home0.webp");
  const valid = await page.request.post("/api/photos", {
    headers: origin,
    data: await image.body(),
  });
  expect(valid.status()).toBe(200);
  const photo = (await valid.json()).url;
  expect((await anonymous.request.get(photo)).status()).toBe(403);
  expect((await page.request.get(photo)).headers()["content-type"]).toBe(
    "image/webp",
  );
  await anonymous.close();
});
