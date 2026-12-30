"use client";
import { Accessibility, X, Languages, ArrowUpRight } from "lucide-react";
import { usePathname } from "next/navigation";
import { useRef, useEffect, useState } from "react";

const options = {
  large: "Larger text",
  contrast: "High contrast",
  links: "Underline links",
  still: "Reduce motion",
  spacing: "Extra text spacing",
};
type Option = keyof typeof options;
const keys = Object.keys(options) as Option[];
const languages = {
  hi: "हिन्दी · Hindi",
  bn: "বাংলা · Bengali",
  pa: "ਪੰਜਾਬੀ · Punjabi",
  ta: "தமிழ் · Tamil",
  te: "తెలుగు · Telugu",
  mr: "मराठी · Marathi",
  gu: "ગુજરાતી · Gujarati",
  kn: "ಕನ್ನಡ · Kannada",
  ml: "മലയാളം · Malayalam",
  ur: "اردو · Urdu",
  ar: "العربية · Arabic",
  fr: "Français · French",
  es: "Español · Spanish",
  de: "Deutsch · German",
  it: "Italiano · Italian",
  pt: "Português · Portuguese",
  id: "Bahasa Indonesia",
  ja: "日本語 · Japanese",
  ko: "한국어 · Korean",
  "zh-CN": "简体中文 · Chinese",
  tr: "Türkçe · Turkish",
  ru: "Русский · Russian",
  sw: "Kiswahili · Swahili",
  vi: "Tiếng Việt · Vietnamese",
  nl: "Nederlands · Dutch",
};
const key = "cc-accessibility-v1";
function apply(values: Option[]) {
  for (const name of keys)
    document.documentElement.classList.toggle(
      "cc-" + name,
      values.includes(name),
    );
}
export default function AccessibilityMenu({ onOpen }: { onOpen: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const [active, setActive] = useState<Option[]>([]);
  const [language, setLanguage] = useState("hi");
  const [origin, setOrigin] = useState("");
  useEffect(() => {
    setOrigin(window.location.origin);
    try {
      const stored = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(stored)) {
        const flags = keys.filter((k) => stored.includes(k));
        setActive(flags);
        apply(flags);
      }
    } catch {}
  }, []);
  function change(values: Option[]) {
    setActive(values);
    apply(values);
    try {
      localStorage.setItem(key, JSON.stringify(values));
    } catch {}
  }
  const translate =
    "https://translate.google.com/translate?" +
    new URLSearchParams({ sl: "en", tl: language, u: origin + path });
  return (
    <>
      <button
        className="accessTrigger"
        aria-label="Accessibility and language"
        title="Accessibility and language"
        aria-haspopup="dialog"
        onClick={() => {
          onOpen();
          ref.current?.showModal();
        }}
      >
        <Accessibility size={24} />
      </button>
      <dialog
        className="accessPanel"
        ref={ref}
        aria-labelledby="accessTitle"
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close();
        }}
      >
        <div className="accessBody">
          <div className="accessHead">
            <h2 id="accessTitle">Accessibility</h2>
            <button
              aria-label="Close accessibility settings"
              onClick={() => ref.current?.close()}
            >
              <X />
            </button>
          </div>
          {!path.startsWith("/admin") && (
            <div className="translateBox">
              <label htmlFor="language">
                <Languages size={20} /> Google Translate
              </label>
              <select
                id="language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                {Object.entries(languages).map(([code, name]) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ))}
              </select>
              <a href={translate} target="_blank" rel="noopener noreferrer">
                Translate this page <ArrowUpRight size={17} />
              </a>
              <p>Opens a translated copy in a new tab.</p>
            </div>
          )}
          {keys.map((k) => (
            <label className="pref" key={k}>
              {options[k]}
              <input
                type="checkbox"
                role="switch"
                checked={active.includes(k)}
                onChange={(e) =>
                  change(
                    e.target.checked
                      ? [...active, k]
                      : active.filter((v) => v !== k),
                  )
                }
              />
            </label>
          ))}
          <button
            className="resetPrefs"
            onClick={() => {
              change([]);
              setLanguage("hi");
            }}
          >
            Reset preferences
          </button>
        </div>
      </dialog>
    </>
  );
}
