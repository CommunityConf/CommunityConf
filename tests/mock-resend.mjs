// Load only via node --import for a local Next.js test server.
import assert from "node:assert/strict";
assert.equal(process.env.RESEND_API_KEY, "local-test-only");
assert.equal(process.env.MAIL_FROM, "sender@example.test");
const native = globalThis.fetch;
globalThis.fetch = async (input, options) => {
  const url = typeof input === "string" ? input : input.url || String(input);
  if (!url.includes("resend.com")) return native(input, options);
  assert.equal(url, "https://api.resend.com/emails");
  const mail = JSON.parse(options.body);
  assert.equal(mail.to, "joincommunityconf@gmail.com");
  assert.equal(mail.reply_to, "contact@example.test");
  assert.equal(mail.from, "sender@example.test");
  assert.match(mail.subject, /sponsorship deck/);
  assert.match(mail.text, /Sample Organization/);
  assert.match(mail.text, /Sample Contact/);
  assert.match(mail.text, /captions/);
  if (mail.text.includes("failure"))
    return Response.json({ error: "mock rejection" }, { status: 400 });
  return Response.json({ id: "mock-success" });
};
