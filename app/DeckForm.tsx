"use client";
import { useState } from "react";
import { ArrowUpRight, CheckCircle } from "lucide-react";
import { inbox, message, subject } from "../lib/deck";
import { requestDeck } from "./deck-action";

export function DeckForm({ automatic }: { automatic: boolean }) {
  const [status, set] = useState("ready");
  const manual = !automatic || status === "unavailable";
  if (status === "sent")
    return (
      <div role="status" className="received">
        <CheckCircle size={36} />
        <h3>Request sent</h3>
        <p>
          Our email provider accepted your request. The organizers will follow
          up at the address you provided.
        </p>
      </div>
    );
  return (
    <form
      className="deck"
      method="post"
      onSubmit={async (e) => {
        e.preventDefault();
        if (status === "sending") return;
        const data = new FormData(e.currentTarget);
        if (manual) {
          window.open(
            "mailto:" +
              inbox +
              "?subject=" +
              encodeURIComponent(subject) +
              "&body=" +
              encodeURIComponent(message(data)),
            "_blank",
            "noopener,noreferrer",
          );
          set("draft");
          return;
        }
        set("sending");
        try {
          set(await requestDeck(data));
        } catch {
          set("unavailable");
        }
      }}
    >
      <h3>Request the sponsorship deck</h3>
      <p>
        Tell us about your organization and what you’d like to support. We’ll
        reply with the deck and available options.
      </p>
      <input type="hidden" name="fax" defaultValue="" />
      <label>
        Your name
        <input
          required
          autoComplete="name"
          name="name"
          maxLength={100}
          pattern=".*\S.*"
        />
      </label>
      <label>
        Work email
        <input
          required
          name="email"
          type="email"
          autoComplete="email"
          maxLength={180}
        />
      </label>
      <label>
        Organization
        <input
          required
          name="organization"
          autoComplete="organization"
          maxLength={100}
          pattern=".*\S.*"
        />
      </label>
      <label>
        What would you like to sponsor?
        <textarea
          name="query"
          required
          maxLength={700}
          placeholder="We’d like to support live captions. What options are available?"
        />
      </label>
      <label>
        <input name="consent" type="checkbox" required />I agree to be contacted
        about sponsorship under the{" "}
        <a href="/privacy" target="_blank">
          privacy policy
        </a>
        .
      </label>
      {status === "invalid" && (
        <p role="alert">
          Check your contact details and enter a sponsorship question.
        </p>
      )}
      {status === "limited" && (
        <p role="alert">
          Too many requests. Please wait 10 minutes before trying again.
        </p>
      )}
      {manual && (
        <p role="status">
          {status === "unavailable" ? "We couldn’t confirm delivery. " : ""}
          {status === "draft"
            ? "Send the draft in your email app to finish."
            : "Automatic sending is unavailable. Open the draft and press Send in your email app."}{" "}
          You can also email <a href={"mailto:" + inbox}>{inbox}</a>.
        </p>
      )}
      <button className="btn coral" disabled={status === "sending"}>
        {manual
          ? "Open email draft"
          : status === "sending"
            ? "Sending…"
            : "Request the deck"}
        <ArrowUpRight />
      </button>
    </form>
  );
}
