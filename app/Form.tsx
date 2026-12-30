"use client";
import { useState } from "react";
import { forms, interests } from "../lib/fields";
import { submit } from "./actions";
import { ArrowRight, CheckCircle } from "lucide-react";
export default function Form({ kind }: { kind: string }) {
  const steps = Object.entries(forms[kind]);
  const [step, set] = useState(0),
    [busy, wait] = useState(false),
    [err, error] = useState(""),
    [receipt, save] = useState({ id: "", sent: false });
  const last = step === steps.length - 1;
  function move(n: number) {
    error("");
    set(n);
    document.querySelector("#apply")?.scrollIntoView();
  }
  if (receipt.id)
    return (
      <section id="apply" role="status">
        <CheckCircle size={44} />
        <h2>{kind === "register" ? "You’re registered!" : "Thank you!"}</h2>
        <p>
          We received your{" "}
          {
            {
              cfp: "proposal",
              partners: "partnership application",
              register: "registration",
              contact: "message",
              newsletter: "subscription",
            }[kind]
          }
          . Save your reference number.
        </p>
        <code>{receipt.id}</code>
        <p>
          {receipt.sent
            ? "Your confirmation was accepted by our email provider."
            : "Email delivery is unavailable or unconfirmed."}
        </p>
        {kind === "register" && (
          <a className="btn" href="/event.ics">
            Add to calendar
          </a>
        )}
      </section>
    );
  return (
    <form
      id="apply"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        if (
          kind === "register" &&
          step === 2 &&
          !new FormData(form).has("Interests")
        )
          return error("Select at least one interest.");
        if (!last) return move(step + 1);
        if (busy) return;
        const data = new FormData(form);
        wait(true);
        error("");
        try {
          const result = await submit(kind, data);
          if (result.error) error(result.error);
          else {
            save(result);
            document.querySelector("#apply")?.scrollIntoView();
          }
        } catch {
          error("Connection interrupted. Please try again.");
        } finally {
          wait(false);
        }
      }}
    >
      <input type="hidden" name="fax" tabIndex={-1} autoComplete="off" />
      {steps.map(([title, fields], i) => (
        <fieldset hidden={i !== step} key={title}>
          <legend>
            {steps.length > 1 && (
              <small>
                STEP {i + 1} / {steps.length}
              </small>
            )}
            {title}
          </legend>
          {fields.map(([name, type = "text", optional]) => {
            const props = { name, required: i === step && !optional };
            if (type === "multi")
              return (
                <fieldset key={name}>
                  <b>Choose one or more interests</b>
                  {interests.map((x) => (
                    <label key={x}>
                      <input type="checkbox" name={name} value={x} />
                      {x}
                    </label>
                  ))}
                </fieldset>
              );
            if (type === "check")
              return (
                <label key={name}>
                  <input {...props} type="checkbox" />
                  {name}
                  {optional ? " (optional)" : ""}
                </label>
              );
            return (
              <label key={name}>
                {name}
                {optional ? " (optional)" : ""}
                {Array.isArray(type) ? (
                  <select {...props}>
                    <option value="">Select…</option>
                    {type.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                ) : type === "long" ? (
                  <textarea {...props} maxLength={3000} />
                ) : type === "file" ? (
                  <>
                    <small>JPEG, PNG or WebP · up to 750 KB</small>
                    <input
                      {...props}
                      type="file"
                      accept="image/jpeg,image/webp,image/png"
                      onChange={(e) =>
                        e.target.setCustomValidity(
                          (e.target.files?.[0]?.size || 0) > 750000
                            ? "Choose a file under 750 KB."
                            : "",
                        )
                      }
                    />
                  </>
                ) : (
                  <input
                    {...props}
                    type={type}
                    min={0}
                    max={9999999999}
                    maxLength={type === "url" ? 500 : 180}
                  />
                )}
              </label>
            );
          })}
        </fieldset>
      ))}
      {last && (
        <label>
          <input type="checkbox" name="agree" required />I agree to the{" "}
          <a href="/terms" target="_blank">
            terms
          </a>{" "}
          and processing described in the{" "}
          <a href="/privacy" target="_blank">
            privacy policy
          </a>
          .
        </label>
      )}
      {err && <p role="alert">{err}</p>}
      <div className="actions">
        {step > 0 && (
          <button disabled={busy} type="button" onClick={() => move(step - 1)}>
            Back
          </button>
        )}
        <button className="btn" disabled={busy}>
          {busy
            ? "Saving…"
            : !last
              ? "Continue"
              : kind === "register"
                ? "Get Your Free Pass"
                : "Submit"}
          <ArrowRight />
        </button>
      </div>
    </form>
  );
}
