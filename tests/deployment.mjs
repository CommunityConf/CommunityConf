import assert from "node:assert/strict";

const base = process.argv[2] || "http://localhost:3400";
for (const [path, expected] of [
  ["/", "Connecting the"],
  ["/cfp", "Apply to Speak"],
  ["/robots.txt", "Sitemap:"],
  ["/sitemap.xml", "/cfp</loc>"],
  ["/event.ics", "BEGIN:VCALENDAR"],
]) {
  const res = await fetch(new URL(path, base), {
    signal: AbortSignal.timeout(15000),
  });
  assert.equal(res.status, 200, path);
  const body = await res.text();
  assert.ok(body.includes(expected), path);
  console.log(path, res.status);
}
const redirect = await fetch(new URL("/register", base), {
  redirect: "manual",
});
assert.equal(redirect.status, 307);
assert.equal(
  redirect.headers.get("location"),
  "https://events.cmxhub.com/events/details/cmx-mohali-presents-communityconf/",
);
