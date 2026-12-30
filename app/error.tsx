"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="content">
      <h1>We couldn’t load this page.</h1>
      <button className="btn" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
