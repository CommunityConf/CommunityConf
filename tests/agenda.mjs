import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const [width, timezoneId] of [
    [1440, "America/New_York"],
    [375, "Asia/Tokyo"],
    [768, "Asia/Kolkata"],
  ]) {
    const p = await b.newPage({
      baseURL: process.argv[2] || "http://localhost:3500",
      viewport: { width, height: 900 },
      timezoneId,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto("/agenda");
    await p.waitForFunction(
      (t) => document.querySelector(".zone select")?.value === t,
      timezoneId,
    );
    assert.equal(await p.locator(".slot").count(), 16);
    assert.equal(await p.locator(".track").count(), 3);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (width === 1440)
      assert.match(await p.locator(".slotTime").first().innerText(), /5:30 AM/);
    if (width === 375)
      assert.match(await p.locator(".slotTime").last().innerText(), /Feb 1/);
    await p.screenshot({ path: "/tmp/agenda" + width + ".png" });
    await p.locator(".zone select").selectOption("Asia/Kolkata");
    assert.match(await p.locator(".slotTime").first().innerText(), /4:00 PM/);
    await p.locator("#opening button").click();
    await p.getByRole("button", { name: "DevRel", exact: true }).click();
    assert.equal(await p.locator(".slot").count(), 5);
    await p.locator("#exchange button").click();
    await p.reload();
    await p.getByRole("button", { name: "Saved (2)" }).click();
    assert.equal(await p.locator(".slot").count(), 2);
    const saved = await p.locator(".savehint a").getAttribute("href");
    const ics = await (await p.request.get(saved)).text();
    assert.equal(ics.match(/BEGIN:VEVENT/g).length, 2);
    assert(
      ics.includes("DTSTART:20270131T103000Z") &&
        ics.includes("DTEND:20270131T151500Z"),
    );
    const single = await (
      await p.request.get("/event.ics?session=exchange")
    ).text();
    assert(
      single
        .replaceAll("\r\n ", "")
        .includes("Give Something\\, Ask Something"),
    );
    assert(single.split("\r\n").every((s) => Buffer.byteLength(s) <= 75));
    assert.equal(
      (await p.request.get("/event.ics?session=unknown")).status(),
      400,
    );
    for (const path of ["/", "/speakers"]) {
      await p.goto(path);
      assert.equal(
        await p.locator(".person").first().getAttribute("href"),
        "https://www.linkedin.com/in/mrmanik/",
      );
      assert.equal(await p.locator(".invite").getAttribute("href"), "/cfp");
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    assert.deepEqual(
      await p
        .locator(".socials a")
        .evaluateAll((els) => els.map((el) => el.getAttribute("href"))),
      [
        "https://x.com/joincommunityco",
        "https://www.linkedin.com/company/communityconf2027",
        "https://www.instagram.com/joincommunityconf/",
        "mailto:joincommunityconf@gmail.com",
      ],
    );
    assert.deepEqual(errors, []);
    console.log(width, timezoneId, "passed");
    await p.close();
  }
} finally {
  await b.close();
}
