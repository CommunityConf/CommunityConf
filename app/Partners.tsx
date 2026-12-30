import { ArrowUpRight, Users, Globe2, BookOpen } from "lucide-react";
import { DeckForm } from "./DeckForm";
import { inbox } from "../lib/deck";
import Form from "./Form";
export function Partners({
  available,
  demo,
  closed,
}: {
  available: boolean;
  demo: boolean;
  closed: boolean;
}) {
  return (
    <div className="partners">
      <section className="wrap block">
        <small>COMMUNITYCONF ’27 / PARTNERSHIPS</small>
        <h1>Become a partner</h1>
        <p>
          Bring your developer group, publication or organization to
          CommunityConf. Help us keep a full day of practical learning free for
          community builders around the world.
        </p>
        <div className="actions">
          <a href="#partner" className="btn coral">
            Become a partner <ArrowUpRight />
          </a>
          <a href="#sponsor" className="btn">
            Sponsor us
          </a>
        </div>
        <h2>Why partner with us?</h2>
        <div className="reasons">
          <article>
            <Users />
            <h3>Introduce your community</h3>
            <p>
              Give people who share your mission a way to find you. Approved
              partners can share a short introduction and a link to their
              community.
            </p>
          </article>
          <article>
            <BookOpen />
            <h3>Give members practical ideas</h3>
            <p>
              Curate a path through the <a href="/agenda">agenda</a> for your
              members. Bring a shared challenge to the Community Exchange and
              compare approaches with other groups.
            </p>
          </article>
          <article>
            <Globe2 />
            <h3>Find collaborators</h3>
            <p>
              Meet organizers, developer advocates and ecosystem teams. Start a
              conversation about a joint meetup, a resource or a project that
              serves both communities.
            </p>
          </article>
        </div>
        <div id="partner">
          <h3>How can we work together?</h3>
          <p>
            Community and ecosystem partners can invite members or host a watch
            party. Media and knowledge partners can cover sessions or share
            resources. Technology partners can offer tools or help with
            accessibility.
          </p>
          {closed ? (
            <p>Partnership applications are currently closed.</p>
          ) : available ? (
            <>
              {demo && (
                <small>Local test mode · Please use sample data only</small>
              )}
              <Form kind="partners" />
            </>
          ) : (
            <a
              className="btn"
              href={
                "mailto:" +
                inbox +
                "?subject=CommunityConf%202027%20partnership&body=Organization%3A%20%0AWebsite%3A%20%0AHow%20we%20can%20help%3A%20"
              }
            >
              Email a partnership idea <ArrowUpRight />
            </a>
          )}
        </div>
      </section>
      <section id="sponsor">
        <div className="wrap block sponsorship">
          <div>
            <small>COMMUNITYCONF ’27 / SPONSORSHIP</small>
            <h2>Sponsor us</h2>
            <p>
              Help fund live captions, the virtual platform or facilitated
              networking. Your support keeps attendance free across time zones.
            </p>
            <h3>What sponsors can receive</h3>
            <ul>
              <li>
                <b>Brand visibility.</b> A linked logo on the conference site
                and recognition in event communications.
              </li>
              <li>
                <b>Session recognition.</b> A host acknowledgment around a
                supported track or networking activity.
              </li>
              <li>
                <b>Opt-in conversations.</b> A link to a useful resource or demo
                where attendees can choose to contact your team.
              </li>
              <li>
                <b>Impact report.</b> A post-event summary of aggregate reach
                and participation.
              </li>
            </ul>
            <p>
              We agree on benefits in writing before announcing sponsors.
              Session selection stays independent, and attendee contact lists
              stay private.
            </p>
          </div>
          <DeckForm
            automatic={Boolean(
              process.env.RESEND_API_KEY && process.env.MAIL_FROM,
            )}
          />
        </div>
      </section>
    </div>
  );
}
