import { Partners } from "../Partners";
import Agenda from "../Agenda";
import { People } from "../People";
import { notFound } from "next/navigation";
import { pages } from "../../lib/pages";
import { forms } from "../../lib/fields";
import { edition, open, demo } from "../../lib/db";
import Form from "../Form";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  if (!Object.hasOwn(pages, slug)) return {};
  return {
    title: slug === "cfp" ? "Call for proposals" : pages[slug][0],
    description: pages[slug][1].slice(0, 160),
    alternates: { canonical: "/" + slug },
  };
}
export default async function Page({ params }: Props) {
  const { slug: k } = await params;
  if (!Object.hasOwn(pages, k)) notFound();
  const [title, body] = pages[k],
    e = await edition();
  if (k === "partners")
    return (
      <Partners
        available={open(e, k)}
        demo={demo}
        closed={e.partnerships === false || Date.now() >= +e.ends}
      />
    );
  if (k === "agenda")
    return <Agenda start={+e.starts} end={+e.ends} day={e.day} />;
  if (k === "speakers")
    return (
      <section className="wrap block">
        <small>COMMUNITYCONF ’27 / SPEAKERS</small>
        <h1>{title}</h1>
        <p>{body}</p>
        <People />
        <a href="/agenda">Explore the proposed agenda →</a>
      </section>
    );
  const date = (d: Date) =>
    d.toLocaleDateString("en-US", {
      timeZone: "Asia/Kolkata",
      month: "short",
      day: "numeric",
    });
  const time = (d: Date) =>
    d.toLocaleTimeString("en-US", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      minute: "2-digit",
    });
  const legal = ["terms", "privacy", "code-of-conduct", "faq"].includes(k);
  return (
    <section className="content">
      <small>COMMUNITYCONF ’27 / {k.toUpperCase().replaceAll("-", " ")}</small>
      <h1>{title}</h1>
      <p>{body}</p>
      {["register", "about", "2027", "cfp"].includes(k) && (
        <p>
          <strong>
            {e.day} · {time(e.starts)} – {time(e.ends)} IST · Virtual
          </strong>
        </p>
      )}
      {k === "cfp" && (
        <p>
          Proposals open {date(e.opens)} at {time(e.opens)} and close{" "}
          {date(new Date(+e.closes - 60000))} at{" "}
          {time(new Date(+e.closes - 60000))} IST. Review runs{" "}
          {date(e.review_start)} – {date(e.review_end)}. We plan to announce the
          lineup on {date(e.lineup)}.
        </p>
      )}
      {Object.hasOwn(forms, k) ? (
        e.readOnly ? (
          <p role="status">
            Online submissions are currently unavailable. Please check back
            later.
          </p>
        ) : open(e, k) ? (
          <>
            {demo && (
              <small>Local test mode · Please use sample data only</small>
            )}
            <Form kind={k} />
          </>
        ) : (
          <p>
            Submissions are currently closed.{" "}
            <a href="/newsletter">Get conference updates</a>
          </p>
        )
      ) : (
        <div className="actions">
          {legal ? (
            <a className="btn" href="/contact">
              Contact us
            </a>
          ) : (
            <a className="btn coral" href="/register">
              Get Your Free Pass
            </a>
          )}
        </div>
      )}
    </section>
  );
}
