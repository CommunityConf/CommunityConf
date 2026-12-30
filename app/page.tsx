import { registration } from "../lib/registration";
import { People, profile } from "./People";
import { siteUrl } from "../lib/site";
import {
  CalendarDays,
  Globe2,
  Ticket,
  ArrowUpRight,
  Mic,
  Plus,
  MoveRight,
} from "lucide-react";
import { Clock, Globe } from "./widgets";
import { edition, open } from "../lib/db";
import { tracks } from "../lib/fields";
export const dynamic = "force-dynamic";
export const metadata = { alternates: { canonical: "/" } };
export default async function Home() {
  const e = await edition(),
    cfp = open(e, "cfp");
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Event",
            name: "CommunityConf 2027",
            startDate: e.starts,
            endDate: e.ends,
            eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
            location: { "@type": "VirtualLocation", url: siteUrl },
            organizer: {
              "@type": "Person",
              name: "Manik",
              url: profile,
              jobTitle: "Chapter Director",
              worksFor: { "@type": "Organization", name: "CMX" },
              image: siteUrl + "/manik.jpg",
            },
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "INR",
              url: registration,
            },
            isAccessibleForFree: true,
          }),
        }}
      />
      <section className="wrap hero">
        <div>
          <a className="badge" href={registration}>
            <span />
            COMMUNITYCONF ’27 · REGISTRATION OPEN
            <ArrowUpRight size={16} />
          </a>
          <h1>
            Connecting the
            <br />
            people who
            <br />
            connect the <em>world.</em>
          </h1>
          <p>
            A global gathering of community builders, developer advocates,
            ecosystem leaders and growth professionals shaping the human side of
            technology.
          </p>
          <div className="facts">
            <span>
              <CalendarDays />
              {e.day}
            </span>
            <span>
              <Globe2 />
              Virtual
            </span>
            <span>
              <Ticket />
              Free
            </span>
          </div>
          <div className="actions">
            <a className="btn coral" href={registration}>
              Get Your Free Pass <ArrowUpRight />
            </a>
            <a className="btn" href="/cfp">
              <Mic /> Apply to Speak
            </a>
          </div>
        </div>
        <Globe />
      </section>
      <section className="strip">
        <div className="wrap">
          <div className="stamp">
            <img src="/icon.svg" alt="" />
            {Date.now() < +e.starts
              ? "Conference starts in"
              : "CommunityConf ’27"}
          </div>
          <Clock start={+e.starts} end={+e.ends} />
          <a href="/event.ics">
            Add to calendar <CalendarDays size={19} />
          </a>
        </div>
      </section>
      <section className="wrap block">
        <small>01 / OUR MANIFESTO</small>
        <h2>Behind every thriving ecosystem is a community.</h2>
        <p>
          Behind every meaningful developer experience is someone who cares.
          Behind every successful product is a network of people who believe in
          it.
        </p>
        <p>
          CommunityConf is a space for those people. The connectors. The
          builders. The advocates. The enablers. The people who bring people
          together.
        </p>
        <a href="/about">
          Our story <MoveRight />
        </a>
      </section>
      <section className="night">
        <div className="wrap block">
          <small>02 / CONFERENCE THEMES</small>
          <h2>Four themes. One gathering.</h2>
          {Object.entries(tracks).map(([name, text], i) => (
            <details key={name}>
              <summary>
                <b>{["✳", "✦", "◉", "✿"][i]}</b>
                {name}
                <Plus />
              </summary>
              <p>{text}.</p>
            </details>
          ))}
        </div>
      </section>
      <section className="wrap block">
        <small>03 / ON STAGE</small>
        <h2>Meet your host.</h2>
        <People />
        <a href="/agenda">
          Explore the proposed agenda <MoveRight />
        </a>
      </section>
      <section className="wrap block closing">
        <small>04 / GET INVOLVED</small>
        <h2>The future of communities is built together.</h2>
        <p>
          Join expert talks, global panels and community-led conversations. Meet
          people across industries and leave with ideas to put into practice.
        </p>
        <div className="actions">
          <a className="btn coral" href={registration}>
            Join CommunityConf 2027 <ArrowUpRight />
          </a>
          <a className="btn" href="/partners">
            Become a Partner
          </a>
          <a href="/partners#sponsor">Sponsor us ↗</a>
          <a href="/cfp">
            {cfp ? "Call for proposals is open" : "Speaker proposals"} ↗
          </a>
        </div>
      </section>
    </>
  );
}
