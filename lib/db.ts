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
export async function edition() {
  const [e] =
    await sql`select *, to_char(starts at time zone 'Asia/Kolkata','FMDay, FMMonth DD, YYYY') as day from conf.editions where year=${year}`;
  return e;
}
export function open(e: postgres.Row, k: string) {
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
