"use server";
import { forms, interests } from "../lib/fields";
import { allowed, edition, open, sql, year } from "../lib/db";
import sharp from "sharp";
import { z } from "zod";
export async function submit(kind: string, f: FormData) {
  const error = (error: string) => ({ error, id: "", sent: false });
  try {
    if (kind === "register")
      return error("Please register on the CMX event page.");
    if (!Object.hasOwn(forms, kind) || f.get("fax") || f.get("agree") !== "on")
      return error("Please check the required fields and consent.");
    if (!(await allowed(kind)))
      return error("Too many attempts. Please try again in 10 minutes.");
    const e = await edition();
    if (!open(e, kind)) return error("Submissions are closed.");
    const data: Record<string, string | string[] | boolean> = {};
    let photo: Buffer | null = null;
    for (const [key, type, optional] of Object.values(forms[kind]).flat()) {
      const raw = f.get(key);
      const value = typeof raw === "string" ? raw.trim() : "";
      const invalid = () => error("Please check “" + key + "”.");
      if (type === "file") {
        if (optional && (!raw || (raw instanceof File && !raw.size))) continue;
        if (!(raw instanceof File) || !raw.size || raw.size > 750000)
          return invalid();
        try {
          const img = sharp(Buffer.from(await raw.arrayBuffer()), {
            limitInputPixels: 20000000,
          });
          if (!["jpeg", "png", "webp"].includes((await img.metadata()).format))
            return invalid();
          photo = await img
            .rotate()
            .resize(640, 640, { fit: "inside", withoutEnlargement: true })
            .jpeg()
            .toBuffer();
        } catch {
          return invalid();
        }
      } else if (type === "multi") {
        const choices = f.getAll(key).map(String);
        if (
          !choices.length ||
          choices.length > interests.length ||
          choices.some((v) => !interests.includes(v))
        )
          return invalid();
        data[key] = choices;
      } else if (type === "check") {
        if (!optional && raw !== "on") return invalid();
        data[key] = raw === "on";
      } else {
        if (optional && !value) continue;
        if (
          !value ||
          value.length >
            (type === "long" ? 3000 : type === "url" ? 500 : 180) ||
          value.includes("\0") ||
          (Array.isArray(type) && !type.includes(value)) ||
          (type === "email" && !z.email().safeParse(value).success) ||
          (type === "url" &&
            !z.url({ protocol: /^https?$/ }).safeParse(value).success) ||
          (type === "number" && !/^\d{1,10}$/.test(value))
        )
          return invalid();
        data[key] = value;
      }
    }
    const email = String(data.Email).toLowerCase();
    delete data.Email;
    data["Privacy and terms accepted"] = true;
    const [row] =
      await sql`insert into conf.entries(edition,kind,email,details,photo) values(${year},${kind},${email},${sql.json(data)},${photo}) on conflict do nothing returning id`;
    if (!row)
      return error(
        "This email is already registered. Contact us if you need help.",
      );
    let sent = false;
    if (process.env.RESEND_API_KEY && process.env.MAIL_FROM) {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: "Bearer " + process.env.RESEND_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: process.env.MAIL_FROM,
            to: email,
            subject:
              "CommunityConf " +
              year +
              " · " +
              (kind === "register"
                ? "Registration confirmed"
                : "Submission received"),
            text:
              "Thank you for your " +
              {
                register: "registration",
                cfp: "speaker proposal",
                partners: "partnership application",
                newsletter: "newsletter signup",
                contact: "message",
              }[kind] +
              ". Your reference is " +
              row.id +
              ". Conference date: " +
              e.day +
              ".",
          }),
          signal: AbortSignal.timeout(5000),
        });
        sent = res.ok;
      } catch {}
      await sql`update conf.entries set mail=${sent ? "Accepted by provider" : "Delivery unconfirmed"} where id=${row.id}`.catch(
        () => {},
      );
    }
    return { error: "", id: String(row.id), sent };
  } catch {
    return error(
      "We couldn’t confirm your submission. Try again or contact the organizers.",
    );
  }
}
