import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import postgres from "postgres";
import sharp from "sharp";
process.loadEnvFile(".env.local");
assert.equal(process.env.LOCAL_DEMO, "true");
assert.equal(new URL(process.env.DATABASE_URL).host, "127.0.0.1:55432");
const sql = postgres(process.env.DATABASE_URL);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const url = "http://localhost:" + (process.env.TEST_PORT || 3000);
const p = await browser.newPage({ baseURL: url });
p.setDefaultTimeout(15000);
p.on("pageerror", (err) => console.error(err.message.slice(0, 220)));
const email = crypto.randomUUID() + "@example.test";
const [old] = await sql`select opens from conf.editions where year=2027`;
const image = await sharp("public/icon.svg").png().toBuffer();
async function fill(kind, duplicate = false) {
  await p.goto("/" + kind);
  const form = p.locator("#apply");
  await form.waitFor();
  for (let step = 0; step < 4; step++) {
    const fields = await form
      .locator("input:visible,select:visible,textarea:visible")
      .all();
    for (const el of fields) {
      const type = await el.evaluate((n) => n.type);
      assert.notEqual(await el.getAttribute("name"), "fax");
      if (type === "file")
        await el.setInputFiles({
          name: "test.png",
          mimeType: "image/png",
          buffer: image,
        });
      else if (type === "checkbox") await el.check();
      else if (type === "select-one") await el.selectOption({ index: 1 });
      else
        await el.fill(
          { email, number: "4", url: "https://example.com" }[type] ||
            "Sample user",
        );
    }
    const btn = form.locator("button").last();
    const more = (await btn.innerText()).includes("Continue");
    await btn.click();
    if (!more) break;
    await form.getByText("STEP " + (step + 2), { exact: false }).waitFor();
  }
  await p
    .locator(duplicate ? '#apply [role="alert"]' : "#apply code")
    .first()
    .waitFor();
  if (duplicate)
    assert.match(
      await p.locator('#apply [role="alert"]').first().innerText(),
      /already registered/,
    );
  else
    assert.match(await p.locator("#apply code").innerText(), /^[0-9a-f-]{36}$/);
  console.log(kind, duplicate ? "duplicate handled" : "saved");
}
try {
  await sql`update conf.editions set opens=now()-interval '1 day' where year=2027`;
  for (const width of [390, 768, 1440]) {
    await p.setViewportSize({ width, height: 900 });
    await p.goto("/");
    await p.waitForFunction(() =>
      /\d/.test(document.querySelector(".clock").innerText),
    );
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await p.getByLabel("Toggle theme").click();
  }
  const links = await p
    .locator('a[href^="/"]')
    .evaluateAll((els) => els.map((el) => el.href));
  for (const link of new Set(links))
    assert.equal((await p.request.get(link)).status(), 200, link);
  assert.match(
    await (await p.request.get("/event.ics")).text(),
    /DTSTART:20270131T103000Z/,
  );
  console.log("layouts, clock, links and calendar passed");
  assert.equal(
    (await p.request.get("/register", { maxRedirects: 0 })).status(),
    307,
  );
  await fill("cfp");
  await fill("partners");
  const rows = await sql`select * from conf.entries where email=${email}`;
  assert.equal(rows.length, 2);
  const photo = "/admin/photo/" + rows.find((r) => r.kind === "cfp").id;
  assert.equal((await p.request.get(photo)).status(), 404);
  await p.goto("/admin");
  assert(!(await p.content()).includes(email));
  await p.fill("[name=email]", process.env.ADMIN_EMAIL);
  await p.fill("[name=key]", process.env.ADMIN_KEY);
  await p.getByText("Sign in", { exact: true }).click();
  await p.getByRole("heading", { name: "Organizer desk" }).waitFor();
  for (const r of rows) {
    await p.goto("/admin?kind=" + r.kind + "&q=" + email);
    await p.locator("summary").filter({ hasText: email }).click();
    await p.selectOption("[name=status]", "Under review");
    await p.getByText("Save changes").click();
    await p.locator("summary").filter({ hasText: "Under review" }).waitFor();
  }
  assert.equal((await p.request.get(photo)).status(), 200);
  await p.getByText("Sign out").click();
  await p.getByRole("heading", { name: "Organizer sign-in" }).waitFor();
  assert.equal((await p.request.get(photo)).status(), 404);
  console.log("admin, status and photo access passed");
} catch (err) {
  console.log(p.url(), (await p.locator("body").innerText()).slice(-650));
  throw err;
} finally {
  await sql`update conf.editions set opens=${old.opens} where year=2027`;
  await sql`delete from conf.entries where email=${email}`;
  await sql.end();
  await browser.close();
}
