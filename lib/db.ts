import postgres from "postgres";
import { headers } from "next/headers";
import { createHmac } from "node:crypto";
export const demo = process.env.LOCAL_DEMO === "true" && !process.env.VERCEL;
export const sql = postgres(
  process.env.DATABASE_URL || "postgres://localhost:55432/postgres",
  {
    max: 3,
    prepare: false,
    connect_timeout: 4,
    idle_timeout: 15,
    ssl: demo ? false : "verify-full",
  },
);
export const year = 2027;
// Keep the announced schedule readable until the hosted database is provisioned.
const announced = {
  day: "Sunday, January 31, 2027",
  starts: new Date("2027-01-31T16:00:00+05:30"),
  ends: new Date("2027-01-31T23:00:00+05:30"),
  opens: new Date("2027-01-01T00:00:00+05:30"),
  closes: new Date("2027-01-16T00:00:00+05:30"),
  review_start: new Date("2027-01-16"),
  review_end: new Date("2027-01-18"),
  lineup: new Date("2027-01-20"),
  readOnly: true,
};
export async function edition(): Promise<postgres.Row> {
  if (!process.env.DATABASE_URL) return announced;

  const [e] =
    await sql`select *, to_char(starts at time zone 'Asia/Kolkata','FMDay, FMMonth DD, YYYY') as day from conf.editions where year=${year}`;
  if (!e) throw new Error("Conference edition missing. Check the migration.");
  return { ...e, readOnly: !process.env.SESSION_SECRET };
}
export function open(e: postgres.Row, k: string) {
  if (e.readOnly) return false;
  if (k === "cfp") return Date.now() >= +e.opens && Date.now() < +e.closes;
  if (k === "partners" || k === "register")
    return (
      (k === "partners" ? e.partnerships : e.registration) &&
      Date.now() < +e.ends
    );
  return true;
}
export async function allowed(scope: string) {
  const h = await headers();
  const ip = process.env.VERCEL ? h.get("x-forwarded-for") : h.get("x-real-ip");
  const key = createHmac("sha256", process.env.SESSION_SECRET!)
    .update(scope + (ip || "local"))
    .digest("hex");
  await sql`delete from conf.limits where expires<now()`;
  const [row] =
    await sql`insert into conf.limits values(${key},1,now()+interval '10 minutes') on conflict(bucket) do update set hits=conf.limits.hits+1 returning hits`;
  return row.hits <= 12;
}
