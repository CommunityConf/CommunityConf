"use client";
import { registration } from "../lib/registration";
import AccessibilityMenu from "./AccessibilityMenu";
import { useState, useEffect } from "react";
import { Moon, Sun, Menu, X, ArrowUpRight } from "lucide-react";
export function Nav() {
  const [dark, theme] = useState(false),
    [menu, toggle] = useState(false);
  function change(value: boolean) {
    theme(value);
    document.documentElement.dataset.theme = value ? "dark" : "light";
    try {
      localStorage.setItem("dark", String(value));
    } catch {}
  }
  useEffect(() => {
    try {
      change(localStorage.getItem("dark") === "true");
    } catch {}
  }, []);
  return (
    <header>
      <div className="wrap bar">
        <a className="brand" href="/">
          <img src="/icon.svg" alt="" />
          CommunityConf
        </a>
        <nav className={menu ? "visible" : ""}>
          {["About", "Speakers", "Agenda", "Community", "Partners"].map((x) => (
            <a key={x} href={"/" + x.toLowerCase()}>
              {x}
            </a>
          ))}
          <a className="speakNav" href="/cfp">
            Apply to Speak
          </a>
          <a className="mobileRegister" href={registration}>
            Register for Free ↗
          </a>
        </nav>
        <AccessibilityMenu onOpen={() => toggle(false)} />
        <button aria-label="Toggle theme" onClick={() => change(!dark)}>
          {dark ? <Sun /> : <Moon />}
        </button>
        <a href={registration} className="btn ink">
          <span>
            Register<span className="freeLabel"> for Free</span>
          </span>{" "}
          <ArrowUpRight />
        </a>
        <button
          className="menu"
          aria-label="Navigation"
          aria-expanded={menu}
          onClick={() => toggle(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
export function Clock({ start, end }: { start: number; end: number }) {
  const [now, tick] = useState(0);
  useEffect(() => {
    tick(Date.now());
    const t = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, Math.floor((start - now) / 1000));
  return (
    <div className="clock">
      {now >= start ? (
        <strong>{now < end ? "Conference day" : "Conference ended"}</strong>
      ) : (
        ["Days", "Hours", "Minutes", "Seconds"].map((x, i) => (
          <div key={x}>
            <strong>
              {now
                ? String(
                    Math.floor(s / [86400, 3600, 60, 1][i]) %
                      [10000, 24, 60, 60][i],
                  ).padStart(2, "0")
                : "––"}
            </strong>
            {x}
          </div>
        ))
      )}
    </div>
  );
}
export function Globe() {
  return (
    <div
      aria-hidden
      className="art"
      onPointerMove={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          "--turn",
          ((e.clientX - b.left) / b.width - 0.5) * 14 + "deg",
        );
      }}
      onPointerLeave={(e) =>
        e.currentTarget.style.setProperty("--turn", "0deg")
      }
    >
      <svg
        viewBox="0 0 620 570"
        fill="none"
        stroke="#101320"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <g stroke="currentColor" strokeWidth="1.6">
          <ellipse
            cx="310"
            cy="285"
            rx="310"
            ry="119"
            transform="rotate(-27 310 285)"
          />
          <ellipse
            cx="310"
            cy="285"
            rx="292"
            ry="145"
            transform="rotate(33 310 285)"
            strokeDasharray="7 7"
          />
        </g>
        <image
          href="/globe.svg"
          x="86"
          y="61"
          width="448"
          height="448"
          className="planet"
        />
        <g strokeWidth="2.5">
          <path d="M34 420C80 546 614 253 591 150" stroke="currentColor" />
          <path d="M87 165Q269 13 489 319T480 455" strokeDasharray="6 8" />
          <path d="M114 353Q250 455 426 143" />
          <path d="M187 424Q134 228 385 231T502 384" strokeDasharray="6 8" />
        </g>
        <g fill="#ff7867">
          <circle cx="238" cy="330" r="10" />
          <circle cx="385" cy="231" r="9" />
          <circle cx="55" cy="333" r="8" />
        </g>
        <g fill="#b5f5d1">
          <circle cx="302" cy="169" r="9" />
          <circle cx="545" cy="257" r="9" />
          <circle cx="189" cy="424" r="9" />
        </g>
        <g fill="#fff">
          <circle cx="336" cy="353" r="8" />
          <circle cx="445" cy="268" r="7" />
        </g>
        <g className="float">
          <g transform="translate(139 131) rotate(-16)">
            <path
              fill="#101320"
              transform="translate(2 6)"
              id="flower"
              d="M-22-45Q0-89 22-45Q70-59 52-10Q94 20 44 34Q43 81 0 55Q-43 81-44 34Q-94 20-52-10Q-70-59-22-45Z"
            />
            <use href="#flower" fill="#ff7867" />
            <path
              fill="#ff7867"
              d="M-22-45Q0-89 22-45Q70-59 52-10Q94 20 44 34Q43 81 0 55Q-43 81-44 34Q-94 20-52-10Q-70-59-22-45Z"
            />
            <g fill="#101320">
              <ellipse cx="-13" cy="-7" rx="3.5" ry="11" />
              <ellipse cx="13" cy="-7" rx="3.5" ry="11" />
            </g>
            <path strokeWidth="5" d="M-26 12Q0 48 26 12" />
          </g>
        </g>
        <g transform="translate(473 107) rotate(12)">
          <path
            fill="#101320"
            d="M-64 9a66 48 0 1 1 49 47l-31 18 3-29Q-64 32-64 9Z"
          />
          <path
            fill="#b5f5d1"
            d="M-66 3a66 48 0 1 1 49 47l-31 18 3-29Q-66 26-66 3Z"
          />
          <g fill="#101320">
            <circle cx="-27" r="5" />
            <circle r="5" />
            <circle cx="27" r="5" />
          </g>
        </g>
        <g transform="translate(478 435) rotate(12)">
          <path
            fill="#101320"
            d="M-54-36Q-54-54-34-54H34Q54-54 54-34V34Q54 54 34 54H-34Q-54 54-54 34Z"
          />
          <rect
            x="-57"
            y="-60"
            width="108"
            height="108"
            rx="22"
            fill="#fffaf1"
          />
          <path fill="#ff7867" d="M-3 25C-98-36-18-55-3-22C14-55 88-36-3 25Z" />
        </g>
        <g transform="translate(113 419) rotate(-12)">
          <path fill="#101320" d="M0 0 77 45 46 51 32 84Z" />
          <path fill="#b5f5d1" d="M-2-7 75 38 44 44 30 77Z" />
        </g>
        <path
          fill="currentColor"
          stroke="currentColor"
          d="M345 3Q348 37 380 39Q348 42 345 76Q342 42 310 39Q342 37 345 3M62 208Q65 231 85 233Q65 235 62 258Q59 235 39 233Q59 231 62 208M539 326Q543 358 574 361Q543 364 539 396Q535 364 504 361Q535 358 539 326"
        />
        <path
          stroke="currentColor"
          strokeWidth="5"
          d="M76 67 58 51M96 55 90 32M61 87 39 80"
        />
        <path
          fill="#ff7867"
          d="M245 466Q250 503 284 506Q250 511 245 548Q240 511 206 506Q240 503 245 466Z"
        />
      </svg>
    </div>
  );
}
