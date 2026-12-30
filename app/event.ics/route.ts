import { siteUrl } from "../../lib/site";
import { edition } from "../../lib/db";
import { schedule } from "../../lib/agenda";
function utc(ms: number) {
  return new Date(ms).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}
// Fold by UTF-8 byte count so international characters stay intact.
function summary(title: string) {
  let line = "SUMMARY:",
    out = "";
  for (const char of title.replace(/[,;\\]/g, "\\$&")) {
    if (Buffer.byteLength(line + char) > 75) {
      out += line + "\r\n";
      line = " ";
    }
    line += char;
  }
  return out + line;
}
export async function GET(request: Request) {
  const e = await edition();
  const ids = new URL(request.url).searchParams.getAll("session");
  const selected = schedule(+e.starts).filter((s) => ids.includes(s.id));
  if (ids.length !== selected.length)
    return new Response("Invalid session", { status: 400 });
  const events = ids.length
    ? selected
    : [{ id: "", from: +e.starts, to: +e.ends, title: "CommunityConf 2027" }];
  return new Response(
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//CommunityConf//EN",
      ...events.flatMap((item) => [
        "BEGIN:VEVENT",
        "UID:communityconf-2027" +
          (item.id ? "-" + item.id : "") +
          "@" +
          new URL(siteUrl).hostname,
        "DTSTAMP:" + utc(Date.now()),
        "DTSTART:" + utc(item.from),
        "DTEND:" + utc(item.to),
        summary((item.id ? "CommunityConf · " : "") + item.title),
        "LOCATION:Virtual",
        "URL:" + siteUrl + "/agenda" + (item.id ? "#" + item.id : ""),
        "END:VEVENT",
      ]),
      "END:VCALENDAR",
      "",
    ].join("\r\n"),
    {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": "attachment; filename=communityconf.ics",
      },
    },
  );
}
