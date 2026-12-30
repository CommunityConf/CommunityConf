import assert from "node:assert/strict";

const base = process.argv[2] || "http://localhost:3400";
for (const [path, expected] of [
  ["/", "Connecting the"],
  ["/register", "Get your free pass"],
  ["/robots.txt", "Sitemap:"],
  ["/sitemap.xml", "/register</loc>"],
  ["/event.ics", "BEGIN:VCALENDAR"],
]) {
  const res = await fetch(new URL(path, base), {
    signal: AbortSignal.timeout(15000),
  });
  assert.equal(res.status, 200, path);
  const body = await res.text();
  assert.ok(body.includes(expected), path);
  if (process.env.EXPECT_READ_ONLY && path === "/register") {
    assert.ok(body.includes("Online submissions are currently unavailable"));
    assert.ok(!body.includes('id="apply"'));
  }
  console.log(path, res.status);
}
