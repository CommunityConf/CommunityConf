import { siteUrl } from "../../lib/site";
import { edition } from "../../lib/db";
export async function GET() {
  const e = await edition();
  const utc = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  return new Response(
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//CommunityConf//EN",
      "BEGIN:VEVENT",
      "UID:communityconf-2027@" + new URL(siteUrl).hostname,
      "DTSTAMP:" + utc(new Date()),
      "DTSTART:" + utc(e.starts),
      "DTEND:" + utc(e.ends),
      "SUMMARY:CommunityConf 2027",
      "LOCATION:Virtual",
      "END:VEVENT",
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
