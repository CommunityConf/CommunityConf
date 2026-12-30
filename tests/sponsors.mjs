import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const mode of ["manual", "automatic", "failure"]) {
    const p = await b.newPage({
      viewport: { width: mode === "manual" ? 375 : 1280, height: 900 },
    });
    p.setDefaultTimeout(8000);
    await p.goto(
      "http://localhost:" +
        (Number(process.env.SPONSOR_TEST_PORT || 3600) +
          (mode === "manual" ? 0 : 1)) +
        "/partners#sponsor",
    );
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await p.locator(".deck [name=name]").fill("Sample Contact");
    await p.locator(".deck [name=email]").fill("contact@example.test");
    await p.locator(".deck [name=organization]").fill("Sample Organization");
    await p.locator(".deck [name=query]").fill("Support captions " + mode);
    await p.locator(".deck [name=consent]").check();
    if (mode === "manual") {
      await p.getByText("Open email draft").waitFor();
      assert.equal(
        await p.locator('.deck a[href^="mailto"]').getAttribute("href"),
        "mailto:joincommunityconf@gmail.com",
      );
      await p.locator(".deck button").click();
      await p.getByText("Send the draft", { exact: false }).waitFor();
      assert.equal(
        await p.locator(".deck [name=query]").inputValue(),
        "Support captions manual",
      );
    } else {
      await p.locator(".deck button").click();
      if (mode === "automatic") await p.locator(".received").waitFor();
      else await p.getByText("Open email draft").waitFor();
    }
    console.log(mode, "passed");
    await p.close();
  }
} finally {
  await b.close();
}
