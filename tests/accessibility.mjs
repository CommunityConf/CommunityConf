import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const baseURL = process.argv[2] || "http://localhost:3780";
const event =
  "https://events.cmxhub.com/events/details/cmx-mohali-presents-communityconf/";
try {
  const p = await b.newPage({ baseURL });
  p.setDefaultTimeout(7000);
  const errors = [];
  p.on("pageerror", (err) => errors.push(err.message));
  const res = await p.request.get("/register?source=old", { maxRedirects: 0 });
  assert.equal(res.status(), 307);
  assert.equal(res.headers().location, event);
  for (const width of [1440, 1280, 1051, 768, 390, 320]) {
    await p.setViewportSize({ width, height: 900 });
    await p.goto("/?test=private");
    await p.waitForFunction(
      () =>
        document.querySelector(".clock").innerText.includes("DAYS") ||
        /\d/.test(document.querySelector(".clock").innerText),
    );
    const fits = async () => {
      const result = await p.evaluate(() => [
        innerWidth,
        document.documentElement.scrollWidth,
      ]);
      assert(result[1] <= result[0], p.url() + result);
    };
    await fits();
    const img = p.locator(".person img");
    await img.scrollIntoViewIfNeeded();
    await p.waitForFunction(
      () => document.querySelector(".person img").naturalWidth > 0,
    );
    assert.equal(
      await p.locator(".designation").innerText(),
      "Chapter Director, CMX",
    );
    assert.equal(await p.locator(".hero .coral").getAttribute("href"), event);
    await p.evaluate(() => scrollTo(0, 0));
    if (width <= 1050)
      await p.getByLabel("Navigation", { exact: true }).click();
    assert(await p.locator(".speakNav").isVisible());
    await p.locator(".accessTrigger").click();
    const dialog = p.getByRole("dialog");
    await dialog.waitFor();
    await dialog.locator("select").selectOption("es");
    const google = new URL(await dialog.locator("a").getAttribute("href"));
    assert.equal(google.hostname, "translate.google.com");
    assert.equal(google.searchParams.get("u"), baseURL + "/");
    assert.equal(google.searchParams.get("tl"), "es");
    if (width === 390 || width === 1440)
      await p.screenshot({ path: "/tmp/access" + width + ".png" });
    for (const control of await dialog.getByRole("switch").all())
      await control.check();
    await p.keyboard.press("Escape");
    assert(
      await p
        .locator(".accessTrigger")
        .evaluate((el) => document.activeElement === el),
    );
    await fits();
    await p.goto("/cfp");
    await p.waitForSelector("html.cc-large");
    await fits();
    assert.equal(await p.locator("h1").innerText(), "Apply to Speak");
    assert.equal(
      await p
        .locator('main a[href^="https://events.cmxhub.com"]')
        .first()
        .getAttribute("href"),
      event,
    );
    await p.getByLabel("Toggle theme").click();
    await p.locator(".accessTrigger").click();
    assert.equal(await dialog.locator("input:checked").count(), 5);
    await dialog.getByText("Reset preferences").click();
    assert.equal(await dialog.locator("input:checked").count(), 0);
    await dialog.getByLabel("Close accessibility settings").click();
    console.log(width, "passed");
  }
  await p.goto("/admin");
  await p.locator(".accessTrigger").click();
  assert.equal(await p.locator("dialog a").count(), 0);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
