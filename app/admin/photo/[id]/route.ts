import { admin } from "../../access";
import { sql, year } from "../../../../lib/db";
import { z } from "zod";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!(await admin()) || !z.uuid().safeParse(id).success)
    return new Response(null, { status: 404 });
  const [r] =
    await sql`select photo from conf.entries where id=${id} and edition=${year}`;
  if (!r?.photo) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(r.photo), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "private, no-store",
    },
  });
}
