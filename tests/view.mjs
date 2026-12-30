import { chromium } from "playwright-core";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const page = await browser.newPage();
for (const width of [1440, 390, 1024]) {
  await page.setViewportSize({ width, height: 940 });
  await page.goto("http://localhost:" + (process.env.TEST_PORT || 3000), {
    waitUntil: "networkidle",
  });
  await page.waitForFunction(
    () => !document.querySelector(".clock").innerText.includes("––"),
  );
  await page.screenshot({ path: "/tmp/" + width + ".png" });
}
await browser.close();
