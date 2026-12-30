import { ArrowUpRight, Mic } from "lucide-react";
export const profile = "https://www.linkedin.com/in/mrmanik/";
export function People() {
  return (
    <div className="people">
      <a
        className="person"
        href={profile}
        target="_blank"
        rel="noopener noreferrer"
      >
        <img
          className="portrait"
          src="/manik.jpg"
          width="800"
          height="800"
          loading="lazy"
          alt="Manik"
        />
        <div>
          <small>HOST &amp; ORGANIZER</small>
          <h3>Manik</h3>
          <div className="designation">Chapter Director, CMX</div>
          <span>
            Connect on LinkedIn <ArrowUpRight size={18} />
          </span>
        </div>
      </a>
      <a className="person invite" href="/cfp">
        <span className="portrait">
          <Mic size={54} strokeWidth={1.6} />
        </span>
        <div>
          <small>SPEAKER</small>
          <h3>This could be you</h3>
          <span>
            Apply to speak <ArrowUpRight size={18} />
          </span>
        </div>
      </a>
    </div>
  );
}
