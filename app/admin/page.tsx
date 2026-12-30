import { revalidatePath } from "next/cache";
import { admin, login, logout } from "./access";
import { sql, edition, year } from "../../lib/db";
import { statuses, forms } from "../../lib/fields";
import { redirect } from "next/navigation";
import { z } from "zod";
export const metadata = {
  title: "Organizer access",
  robots: { index: false, follow: false },
};
const dates = [
  "starts",
  "ends",
  "opens",
  "closes",
  "review_start",
  "review_end",
  "lineup",
];
async function change(f: FormData) {
  "use server";
  if (!(await admin())) redirect("/admin");
  const id = z.uuid().parse(f.get("id"));
  const status = z.enum(statuses).parse(f.get("status"));
  await sql.begin(async (tx) => {
    if (f.get("delete") === "on" && f.get("confirm") === id) {
      await tx`delete from conf.entries where id=${id} and edition=${year}`;
      await tx`insert into conf.audit(actor,action,target) values(${process.env.ADMIN_EMAIL!},'Deleted',${id})`;
    } else {
      await tx`update conf.entries set status=${status} where id=${id} and edition=${year}`;
      await tx`insert into conf.audit(actor,action,target) values(${process.env.ADMIN_EMAIL!},${status},${id})`;
    }
  });
  revalidatePath("/admin");
}
async function settings(f: FormData) {
  "use server";
  if (!(await admin())) redirect("/admin");
  const times = dates.map((k) => String(f.get(k)));
  const [start, end, from, to] = times
    .slice(0, 4)
    .map((d) => new Date(d + ":00+05:30"));
  const platform = String(f.get("platform")).slice(0, 120);
  if (!(
    from < to &&
    to <= start &&
    start < end &&
    times[4] <= times[5] &&
    times[5] <= times[6]
  ))
    redirect("/admin?error=dates");
  await sql.begin(async (tx) => {
    await tx`update conf.editions set starts=${start},ends=${end},opens=${from},closes=${to},review_start=${times[4]},review_end=${times[5]},lineup=${times[6]},platform=${platform},partnerships=${f.has("partnerships")} where year=${year}`;
    await tx`insert into conf.audit(actor,action,target) values(${process.env.ADMIN_EMAIL!},'Updated settings',${String(year)})`;
  });
  redirect("/admin?saved=1");
}
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const params = await searchParams;
  if (!(await admin()))
    return (
      <section className="content">
        <h1>Organizer sign-in</h1>
        <form action={login}>
          <label>
            Invited email
            <input required name="email" type="email" />
          </label>
          <label>
            Access key
            <input required name="key" type="password" />
          </label>
          {params.error && (
            <p role="alert">Sign-in failed or rate limit reached.</p>
          )}
          <button className="btn">Sign in</button>
        </form>
      </section>
    );
  const e = await edition(),
    kind = Object.hasOwn(forms, params.kind) ? params.kind : "register";
  const page = Math.max(0, Math.min(10000, parseInt(params.page) || 0));
  const q = String(params.q || "").slice(0, 150);
  const counts =
    await sql`select kind,count(*) from conf.entries where edition=${year} group by kind`;
  const rows =
    await sql`select id,email,details,status,created,mail,photo is not null as image from conf.entries where edition=${year} and kind=${kind} and (email ilike ${"%" + q + "%"} or details::text ilike ${"%" + q + "%"} or id::text=${q}) order by created desc limit 21 offset ${page * 20}`;
  const link = "?kind=" + kind + "&q=" + encodeURIComponent(q) + "&page=";
  return (
    <section className="content">
      <form action={logout}>
        <button className="btn">Sign out</button>
      </form>
      <h1>Organizer desk</h1>
      {params.error && <p role="alert">Check the order of the dates.</p>}
      {params.saved && <p>Settings saved.</p>}
      <details>
        <summary>Event settings</summary>
        <form action={settings}>
          <p>All times in IST. The CFP closing time is exclusive.</p>
          {dates.map((k, i) => (
            <label key={k}>
              {
                [
                  "Event start",
                  "Event end",
                  "CFP opens",
                  "CFP closes",
                  "Review starts",
                  "Review ends",
                  "Lineup announcement",
                ][i]
              }
              <input
                required
                type={i < 4 ? "datetime-local" : "date"}
                name={k}
                defaultValue={new Date(+e[k] + 19800000)
                  .toISOString()
                  .slice(0, i < 4 ? 16 : 10)}
              />
            </label>
          ))}
          <label>
            Event platform
            <input name="platform" defaultValue={e.platform} />
          </label>
          <p>
            New attendee registrations are managed on CMX. Registration counts
            here cover only earlier local records.
          </p>
          <label>
            <input
              type="checkbox"
              name="partnerships"
              defaultChecked={e.partnerships}
            />
            Enable partnerships
          </label>
          <button className="btn">Save settings</button>
        </form>
      </details>
      <div className="links">
        {Object.keys(forms).map((k) => (
          <a
            key={k}
            aria-current={k === kind ? "page" : undefined}
            href={"?kind=" + k}
          >
            {k} ({counts.find((x) => x.kind === k)?.count || 0})
          </a>
        ))}
      </div>
      <form>
        <input type="hidden" name="kind" value={kind} />
        <label>
          Search {kind} records
          <input name="q" defaultValue={q} />
        </label>
        <button className="btn">Search</button>
      </form>
      {!rows.length && <p>No matching records.</p>}
      {rows.slice(0, 20).map((r) => (
        <details key={r.id}>
          <summary>
            {r.email} · {r.status}
          </summary>
          <p>
            {r.id} · {r.created.toISOString()} · Email: {r.mail}
          </p>
          <a href={"mailto:" + encodeURIComponent(r.email)}>
            Contact applicant
          </a>
          {r.image && (
            <p>
              <a href={"/admin/photo/" + r.id}>View private photograph</a>
            </p>
          )}
          <dl>
            {Object.entries(r.details).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{String(v)}</dd>
              </div>
            ))}
          </dl>
          <form action={change}>
            <input type="hidden" name="id" value={r.id} />
            <label>
              Status
              <select name="status" defaultValue={r.status}>
                {statuses.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              <input name="delete" type="checkbox" />
              Delete permanently after verifying ownership
            </label>
            <label>
              For deletion only, enter the complete reference ID
              <input name="confirm" />
            </label>
            <button className="btn">Save changes</button>
          </form>
        </details>
      ))}
      {page > 0 && <a href={link + (page - 1)}>Previous </a>}
      {rows.length > 20 && <a href={link + (page + 1)}>Next</a>}
    </section>
  );
}
