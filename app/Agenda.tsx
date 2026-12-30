"use client";
import { useEffect, useState } from "react";
import {
  Bookmark,
  CalendarPlus,
  Globe2,
  MessagesSquare,
  ChartColumn,
  Handshake,
  Users,
} from "lucide-react";
import { blocks, experiences, india, schedule } from "../lib/agenda";
const key = "communityconf-2027-saved";
const icons = [Users, Handshake, MessagesSquare, ChartColumn];
export default function Agenda({
  start,
  end,
  day,
}: {
  start: number;
  end: number;
  day: string;
}) {
  const all = schedule(start);
  const [local, setLocal] = useState(india);
  const [ist, setIst] = useState(false);
  const [track, setTrack] = useState(-1);
  const [only, setOnly] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [temporary, setTemporary] = useState(false);
  useEffect(() => {
    setLocal(Intl.DateTimeFormat().resolvedOptions().timeZone || india);
    try {
      const data = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(data))
        setSaved(
          schedule(start)
            .filter((item) => data.includes(item.id))
            .map((item) => item.id),
        );
    } catch {
      setTemporary(true);
    }
  }, [start]);
  function toggle(id: string) {
    const next = saved.includes(id)
      ? saved.filter((x) => x !== id)
      : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      setTemporary(true);
    }
  }
  const zone = ist ? india : local;
  const time = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  const date = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    month: "short",
    day: "numeric",
  });
  const indiaDay = new Intl.DateTimeFormat("en-US", {
    timeZone: india,
    month: "short",
    day: "numeric",
  }).format(start);
  function range(from: number, to: number) {
    const a = date.format(from),
      b = date.format(to);
    return (
      (date.format(start) !== date.format(end) ||
      date.format(start) !== indiaDay
        ? a + " · "
        : "") +
      time.format(from) +
      " – " +
      (a !== b ? b + " · " : "") +
      time.format(to)
    );
  }
  const visible = all.filter(
    (s) =>
      (track === -1 || track === s.track) && (!only || saved.includes(s.id)),
  );
  const indiaTime = new Intl.DateTimeFormat("en-US", {
    timeZone: india,
    hour: "numeric",
    minute: "2-digit",
  });
  return (
    <div className="wrap program">
      <small>COMMUNITYCONF ’27 / PROPOSED AGENDA</small>
      <h1>
        Seven hours. Global perspectives.
        <br />
        <em>Meaningful connections.</em>
      </h1>
      <p className="when">
        {day} · {indiaTime.format(start)} – {indiaTime.format(end)} IST ·
        Virtual
      </p>
      <p>
        Explore the intersection of Community, Developer Relations and
        Go-to-Market through practical conversations, real-world case studies,
        thought-provoking panels and interactive networking experiences.
      </p>
      <p>
        Join for a session that interests you or stay for the entire experience.
        You’re in control of your conference journey.
      </p>
      <div className="totals">
        {[
          "18 industry speakers planned",
          "8 expert talks",
          "1 closing keynote",
          "3 panels",
          "2 networking sessions",
        ].map((x) => (
          <span key={x}>{x}</span>
        ))}
      </div>
      <h2>Conference agenda</h2>
      <p>
        <strong>Speakers to be announced.</strong> Our agenda is being shaped by
        the community itself. The complete speaker lineup and session details
        will be announced soon. All times and topics are provisional.
      </p>
      <div className="zone">
        <Globe2 size={20} />
        <label>
          Show times in{" "}
          <select
            value={ist ? india : local}
            onChange={(ev) => setIst(ev.target.value === india)}
          >
            {local !== india && (
              <option value={local}>
                Local · {local.replaceAll("_", " ")}
              </option>
            )}
            <option value={india}>India · IST</option>
          </select>
        </label>
        <a href="/event.ics">
          <CalendarPlus size={18} /> Add conference to calendar
        </a>
      </div>
      <div className="pills" role="group" aria-label="Filter by track">
        {["All tracks", ...blocks.map((b) => b.short)].map((name, i) => (
          <button
            key={name}
            aria-pressed={track === i - 1}
            onClick={() => setTrack(i - 1)}
          >
            {name}
          </button>
        ))}
        <button aria-pressed={only} onClick={() => setOnly(!only)}>
          <Bookmark size={17} /> Saved ({saved.length})
        </button>
      </div>
      <div className="savehint" role="status">
        {visible.length} sessions ·{" "}
        {temporary
          ? "Saved for this visit only"
          : "Bookmarks saved in this browser"}
        {saved.length > 0 && (
          <a
            href={"/event.ics?" + saved.map((id) => "session=" + id).join("&")}
          >
            Add all saved sessions to calendar
          </a>
        )}
      </div>
      {!visible.length && (
        <p>
          No saved sessions in this view.{" "}
          <button
            className="reset"
            onClick={() => {
              setTrack(-1);
              setOnly(false);
            }}
          >
            Show all sessions
          </button>
        </p>
      )}
      {blocks.map((b, i) => {
        const rows = visible.filter((s) => s.track === i),
          full = all.filter((s) => s.track === i);
        if (!rows.length) return null;
        return (
          <section key={b.short} className={"track t" + i}>
            <div className="ribbon">
              <span aria-hidden>{b.symbol}</span>
              <h3>
                0{i + 1} · {b.name}
              </h3>
              <strong>{range(full[0].from, full[full.length - 1].to)}</strong>
            </div>
            {rows.map((s) => {
              const active = saved.includes(s.id);
              return (
                <article id={s.id} key={s.id} className="slot">
                  <div className="slotTime">
                    {range(s.from, s.to)}
                    <span>{s.minutes} min</span>
                  </div>
                  <div>
                    <small>{s.format.toUpperCase()}</small>
                    <h4>{s.title}</h4>
                    {s.experience !== undefined && (
                      <p>{experiences[s.experience][1]}</p>
                    )}
                  </div>
                  <div className="tools">
                    <button
                      aria-label={"Bookmark " + s.title}
                      title={active ? "Remove bookmark" : "Bookmark session"}
                      aria-pressed={active}
                      onClick={() => toggle(s.id)}
                    >
                      <Bookmark
                        size={20}
                        fill={active ? "currentColor" : "none"}
                      />
                    </button>
                    <a
                      href={"/event.ics?session=" + s.id}
                      title="Add session to calendar"
                      aria-label={"Add " + s.title + " to calendar"}
                    >
                      <CalendarPlus size={20} />
                    </a>
                  </div>
                </article>
              );
            })}
          </section>
        );
      })}
      <section className="extras">
        <h2>Interactive experiences</h2>
        <div className="experienceGrid">
          {experiences.map(([title, copy], i) => {
            const session = all.find((s) => s.experience === i);
            const Icon = icons[i];
            return (
              <article key={title}>
                <Icon size={30} />
                <h3>{title}</h3>
                <strong>
                  {session
                    ? range(session.from, session.to)
                    : "Throughout the conference"}
                </strong>
                <p>{copy}</p>
              </article>
            );
          })}
        </div>
      </section>
      <details>
        <summary>How sessions work</summary>
        <p>
          <b>Expert talks · 25 minutes</b>
          <br />
          18 minutes for the talk, 5 for questions and 2 for the transition.
        </p>
        <p>
          <b>Panels · 45 minutes</b>
          <br />
          30 minutes of discussion, 10 for audience questions and 5 for
          introductions and transitions.
        </p>
        <p>
          <b>Networking · 15 minutes</b>
          <br />
          Facilitated conversations with fellow attendees.
        </p>
        <p>
          <b>Opening and closing · 15 minutes each</b>
          <br />
          Start with introductions and an icebreaker. Wrap up with reflections,
          acknowledgements and next steps.
        </p>
      </details>
      <details>
        <summary>Planned speaker lineup</summary>
        <p>
          We’re planning for 18 industry speakers, plus hosts and moderators.
          Three talks cover community building, three cover developer relations
          and two cover growth. One speaker will give the closing keynote, and
          each of the three panels will bring together three panelists.
        </p>
      </details>
      <a className="btn coral" href="/cfp">
        Apply to Speak ↗
      </a>
    </div>
  );
}
