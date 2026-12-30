import { registration } from "../../lib/registration";
import { inbox } from "../../lib/deck";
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
    title: pages[slug][0],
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
      {["about", "2027", "cfp"].includes(k) && (
        <p>
          <strong>
            {e.day} · {time(e.starts)} – {time(e.ends)} IST · Virtual
          </strong>
        </p>
      )}
      {k === "faq" && (
        <a className="btn coral" href={registration}>
          Register on CMX ↗
        </a>
      )}
      {k === "cfp" && (
        <>
          <h2>What to pitch</h2>
          <p>
            Bring a case study on building a community, supporting developers or
            growing a product. Propose a 25-minute expert session including
            Q&amp;A, join a 45-minute panel or suggest a 10-minute lightning
            talk if space allows.
          </p>
          <p>
            Explore the <a href="/agenda">proposed agenda</a> for themes. Choose
            your own title and include three things attendees can take away.
          </p>
          <h2>Send your proposal</h2>
          {Date.now() < +e.closes ? (
            <>
              <p>
                Submit by {date(new Date(+e.closes - 60000))} at{" "}
                {time(new Date(+e.closes - 60000))} IST. We’ll review proposals{" "}
                {date(e.review_start)} – {date(e.review_end)} and plan to
                announce the lineup on {date(e.lineup)}.
              </p>
              {!open(e, k) && (
                <>
                  <p>
                    Email your name, organization, short bio, session title,
                    format, abstract and three takeaways to{" "}
                    <a href={"mailto:" + inbox}>{inbox}</a>.
                  </p>
                  <a
                    className="btn coral"
                    href={
                      "mailto:" +
                      inbox +
                      "?subject=" +
                      encodeURIComponent(
                        "CommunityConf 2027 speaker proposal",
                      ) +
                      "&body=" +
                      encodeURIComponent(
                        "Name and organization: \nShort bio: \nSession title: \nFormat: \nAbstract: \nThree takeaways: \n1. \n2. \n3. ",
                      )
                    }
                  >
                    Email my proposal ↗
                  </a>
                </>
              )}
            </>
          ) : (
            <p>Speaker applications are closed for this edition.</p>
          )}
          <p>
            Attending the conference?{" "}
            <a href={registration}>Register for free on CMX ↗</a>
          </p>
        </>
      )}
      {k === "cfp" && !open(e, k) ? null : Object.hasOwn(forms, k) ? (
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
            <a className="btn coral" href={registration}>
              Get Your Free Pass
            </a>
          )}
        </div>
      )}
    </section>
  );
}
