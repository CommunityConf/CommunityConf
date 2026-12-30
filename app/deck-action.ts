"use server";
import { headers } from "next/headers";
import { z } from "zod";
import { allowed } from "../lib/db";
import { inbox, subject, message } from "../lib/deck";

const requests = new Map<string, { expires: number; count: number }>();
async function rateLimit() {
  if (process.env.DATABASE_URL && process.env.SESSION_SECRET)
    return allowed("deck");
  // Best-effort per-instance throttle when operating without Postgres.
  const h = await headers();
  const ip =
    (process.env.VERCEL ? h.get("x-forwarded-for") : h.get("x-real-ip")) ||
    "local";
  const now = Date.now();
  for (const [address, entry] of requests)
    if (entry.expires <= now) requests.delete(address);
  const entry = requests.get(ip) || { expires: now + 600000, count: 0 };
  if (requests.size >= 2000 || entry.count >= 5) return false;
  entry.count++;
  requests.set(ip, entry);
  return true;
}
const line = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[^\r\n\0]+$/);
const schema = z.object({
  name: line,
  organization: line,
  email: z.email().max(180),
  query: z.string().trim().min(1).max(700),
  consent: z.literal("on"),
  fax: z.literal(""),
});
export async function requestDeck(data: FormData) {
  const result = schema.safeParse(Object.fromEntries(data));
  if (!result.success) return "invalid";
  const { RESEND_API_KEY, MAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !MAIL_FROM) return "unavailable";
  try {
    if (!(await rateLimit())) return "limited";
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: MAIL_FROM,
        to: inbox,
        subject,
        reply_to: result.data.email,
        text: message(data),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok && (await res.json()).id) return "sent";
  } catch {}
  return "unavailable";
}
