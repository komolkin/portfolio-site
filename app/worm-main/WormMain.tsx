"use client";

import { useEffect, useRef, useState } from "react";
import Spotlight from "./Spotlight";
import { Combo, MarketCard } from "./Feed";
import { markets } from "./markets";
import s from "./main.module.css";

const categories = [
  "Trending",
  "Combos",
  "Live",
  "Culture",
  "Politics",
  "Sports",
  "Crypto",
  "Tech",
  "Finance",
  "Weather",
];
const site = "https://www.worm.wtf";
const columns = {
  Product: [
    "Worm Pro",
    "Invest",
    "Markets",
    "Incentive program",
    "API & developers",
  ],
  Company: [
    "About",
    "Worm Research",
    "Blog",
    "Careers",
    "Policy Center",
    "Brand Kit",
  ],
  Help: ["Help Center", "FAQ", "Fee schedule", "Trading hours", "Trust Center"],
};

function links(labels: string[]) {
  return labels.map((label) => (
    <a
      key={label}
      href={
        label.startsWith("API")
          ? "https://docs.worm.wtf"
          : site +
            (label === "Markets"
              ? "/"
              : "/" + label.toLowerCase().replaceAll(" ", "-"))
      }
    >
      {label}
    </a>
  ));
}

// Individual views of the transparent Figma character sheet.
const characterViews = [
  "29 36 260 252",
  "313 41 236 245",
  "573 53 246 223",
  "851 42 234 243",
  "1106 61 268 201",
  "42 312 240 221",
  "301 315 242 223",
  "569 303 247 246",
  "836 299 262 250",
  "1110 322 255 206",
  "32 580 254 222",
  "310 569 231 241",
  "584 579 227 227",
  "831 562 264 257",
  "1127 570 221 238",
  "40 846 234 226",
  "303 839 238 242",
  "574 837 242 242",
  "830 833 263 251",
  "1108 829 265 256",
];

// Anchor points on the letter strokes, grouped to avoid overlapping characters.
const positions = [
  [
    [6, 19],
    [11, 77],
    [16, 29],
    [24, 81],
    [28, 12],
  ],
  [
    [35, 57],
    [41, 12],
    [43, 87],
    [49, 39],
    [56, 76],
    [60, 16],
  ],
  [
    [71, 66],
    [75, 12],
    [83, 83],
    [86, 21],
    [94, 39],
    [95, 78],
  ],
];

function FooterLogo() {
  const logo = useRef<HTMLDivElement>(null);
  const [characters, setCharacters] = useState<
    { view: string; slot: number; x: number; y: number }[]
  >([]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    let visible = false;
    let slot = 0;

    function appear() {
      const group = positions[slot];
      const [x, y] = group[Math.floor(Math.random() * group.length)];
      const current = slot;
      const random = Math.random();
      setCharacters((previous) => {
        const choices = characterViews.filter(
          (view) => !previous.some((item) => item.view === view),
        );
        const view = choices[Math.floor(random * choices.length)];
        return [
          ...previous.filter((item) => item.slot !== current),
          { view, slot: current, x, y },
        ];
      });
      slot = (slot + 1) % positions.length;
    }

    function update() {
      window.clearInterval(timer);
      setCharacters([]);
      if (!visible) return;
      appear();
      if (reduced.matches) appear();
      else timer = window.setInterval(appear, 1800);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(logo.current!);
    reduced.addEventListener("change", update);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
      reduced.removeEventListener("change", update);
    };
  }, []);

  return (
    <div ref={logo} role="img" aria-label="Worm" className={s.wordmark}>
      {characters.map(({ view, x, y }) => (
        <svg
          key={view}
          aria-hidden="true"
          className={s.character}
          style={{ left: x + "%", top: y + "%" }}
          viewBox={view}
          width={view.split(" ")[2]}
          height={view.split(" ")[3]}
        >
          <image href="/worm-main/Characters.png" width="1402" height="1122" />
        </svg>
      ))}
    </div>
  );
}

const appPath = "/worm-app-3";

function AppDownload({ onClick, secondary = false }: {
  onClick: () => void;
  secondary?: boolean;
}) {
  return (
    <button
      type="button"
      className={secondary ? s.contextDownload : s.appAction}
      aria-haspopup="dialog"
      onClick={onClick}
    >
      <svg viewBox="0 0 12 14.4" fill="currentColor" aria-hidden>
        <path
          transform="translate(.508 .612)"
          d="M8.968 6.984C8.968 5.328 10.336 4.536 10.408 4.464C9.616 3.312 8.392 3.168 7.96 3.168C6.952 3.024 5.944 3.744 5.44 3.744C4.936 3.744 4.144 3.168 3.28 3.168C2.2 3.168 1.12 3.816 .544 4.824C-.608 6.84 .256 9.864 1.408 11.52C1.984 12.312 2.632 13.176 3.496 13.176C4.36 13.176 4.648 12.672 5.656 12.672C6.664 12.672 6.952 13.176 7.816 13.176C8.7 13.176 9.245 12.425 9.9 11.5C10.4 10.77 10.76 9.99 10.984 9.288C10.18 8.95 8.968 8.24 8.968 6.984ZM7.312 2.16C7.744 1.584 8.104 .792 7.96 0C7.312 .072 6.52 .432 6.088 1.008C5.656 1.512 5.296 2.304 5.44 3.096C6.16 3.168 6.88 2.736 7.312 2.16Z"
        />
      </svg>
      {secondary ? "Download Worm App" : "Download"}
    </button>
  );
}

const previewStories = [
  { name: "Add prediction", view: characterViews[0], color: "#ffdfb4", x: 61 },
  { name: "Tanya", view: characterViews[4], color: "#9cebd9", x: 151 },
  { name: "Leen", view: characterViews[8], color: "#f49a81", x: 237 },
  { name: "Maya", view: characterViews[5], color: "#c5bafa", x: 323 },
  { name: "Sam", view: characterViews[2], color: "#acdfff", x: 409 },
];

function PreviewStories() {
  return (
    <svg className={s.previewStories} viewBox="0 0 393 126">
      {previewStories.map(({ name, view, color, x }, index) => (
        <g key={name} transform={`translate(${x} 48)`}>
          <circle r="35" fill={color} stroke="black" strokeWidth="2.5" />
          <svg x="-27" y="-27" width="54" height="54" viewBox={view}>
            <image href="/worm-main/Characters.png" width="1402" height="1122" />
          </svg>
          {index === 0 && (
            <g transform="translate(24 24)">
              <circle r="11" stroke="white" fill="black" />
              <path d="M-5 0H5M0-5V5" stroke="white" strokeWidth="1.5" />
            </g>
          )}
          <text y="54" textAnchor="middle" fontSize="12">{name}</text>
        </g>
      ))}
    </svg>
  );
}

function AppPromo({ onDownload }: { onDownload: () => void }) {
  return (
    <article className={s.download}>
      <div className={s.appCopy}>
        <h2>
          Your next
          <br />
          prediction
          <br />
          starts here
        </h2>
        <AppDownload onClick={onDownload} />
      </div>
      <div className={s.phone} aria-hidden="true">
        <div className={s.screen}>
          <div className={s.status}>
            9:41
            <svg viewBox="0 0 46 12" fill="currentColor">
              <path d="M0 11V8h3v3zm4 0V6h3v5zm4 0V4h3v7zm4 0V1h3v10zM18 4q6-6 12 0l-6 7z" />
              <rect x="33" y="2" width="12" height="8" rx="2" />
            </svg>
          </div>
          <div className={s.appPreview}>
            <img
              src="/worm-main/AppFeed.png"
              width={786}
              height={1600}
              loading="lazy"
              alt=""
            />
            <PreviewStories />
            <svg className={s.previewTabs} viewBox="0 0 353 62" fill="currentColor">
              <rect x="4" y="4" width="69" height="54" rx="27" opacity=".06" />
              <path transform="translate(26.5 19)" d="M11.019 1.959a2 2 0 0 1 2.09.079l7.11 4.74A4 4 0 0 1 22 10.104V19.5a2.5 2.5 0 0 1-2.5 2.5H17a2.5 2.5 0 0 1-2.5-2.5V17a1 1 0 0 0-1-1h-3a1 1 0 0 0-1 1v2.5A2.5 2.5 0 0 1 7 22H4.5A2.5 2.5 0 0 1 2 19.5v-9.395a4 4 0 0 1 1.781-3.328l7.11-4.74z" />
              <g opacity=".65">
                <path transform="translate(95.5 19)" d="M11 2a9 9 0 0 1 7.03 14.616l3.677 3.677.068.076a1 1 0 0 1-1.406 1.406l-.076-.068-3.677-3.677A9 9 0 1 1 11 2m0 2a7 7 0 1 0 0 14 7 7 0 0 0 0-14" />
                <path transform="translate(234.5 19) scale(.917 1)" d="M18 2a4 4 0 0 1 4 4v13.046c0 2.588-3.058 3.962-4.993 2.242L12 16.838l-5.007 4.45C5.058 23.008 2 21.634 2 19.046V6a4 4 0 0 1 4-4zM6 4a2 2 0 0 0-2 2v13.046c0 .863 1.02 1.32 1.664.748l5.007-4.451a2 2 0 0 1 2.658 0l5.007 4.45c.645.574 1.664.116 1.664-.747V6a2 2 0 0 0-2-2z" />
                <path transform="translate(302.5 19)" d="M12 2a6 6 0 0 1 3.932 10.53c1.134.342 2.075.834 2.852 1.428 1.535 1.174 2.34 2.677 2.759 3.974a2.92 2.92 0 0 1-.645 2.93c-.668.723-1.664 1.138-2.71 1.138H5.811c-1.046 0-2.042-.415-2.71-1.139a2.92 2.92 0 0 1-.644-2.93c.418-1.296 1.223-2.799 2.758-3.973.777-.594 1.718-1.086 2.852-1.429A6 6 0 0 1 12 2m0 12c-2.707 0-4.443.684-5.57 1.546-1.132.866-1.742 1.983-2.07 2.999a.92.92 0 0 0 .21.96c.26.281.708.495 1.241.495h12.377c.533 0 .98-.214 1.24-.495.24-.26.333-.58.21-.96-.328-1.016-.937-2.133-2.07-3C16.443 14.685 14.707 14 12 14m0-10a4 4 0 1 0 0 8 4 4 0 0 0 0-8" />
              </g>
              <text x="176.5" y="37" textAnchor="middle" fontSize="16">0</text>
            </svg>
          </div>
        </div>
      </div>
    </article>
  );
}

function Footer() {
  return (
    <footer className={s.footer}>
      <FooterLogo />
      <div className={s.links}>
        <img
          alt="X, Instagram, TikTok, Discord, Reddit"
          src="/worm-main/SocialLinks.svg"
        />
        {Object.entries(columns).map(([name, list]) => (
          <div key={name}>
            <h3>{name}</h3>
            {links(list)}
          </div>
        ))}
        <p className={s.notice}>
          Trading prediction markets involves risk, and leveraged positions can
          lose more than expected through liquidation. Only trade what you can
          afford to lose.
        </p>
      </div>
      <div className={s.legal}>
        <span>© 2026 Worm Inc.</span>
        {links([
          "Privacy",
          "Data Terms of Service",
          "Trading Prohibitions",
          "FAQ for Finance Professionals",
        ])}
      </div>
    </footer>
  );
}

export default function WormMain() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [qrSrc, setQrSrc] = useState("");

  function showCode() {
    const url = new URL(appPath, window.location.origin);
    setQrSrc(
      `https://api.qrserver.com/v1/create-qr-code/?size=600x600&qzone=4&data=${encodeURIComponent(url.href)}`,
    );
    dialog.current?.showModal();
  }

  const [compact, setCompact] = useState(false);
  const [dark, setDark] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Trending");
  const input = useRef<HTMLInputElement>(null);
  const main = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (e.key === "/" && document.activeElement !== input.current) {
        e.preventDefault();
        input.current?.focus();
      }
      if (e.key === "Escape") {
        menu.current?.removeAttribute("open");
        if (!input.current?.value) input.current?.blur();
      }
    }
    function close(e: MouseEvent) {
      if (!menu.current?.contains(e.target as Node))
        menu.current?.removeAttribute("open");
    }
    document.addEventListener("keydown", shortcut);
    document.addEventListener("click", close);
    return () => {
      document.removeEventListener("keydown", shortcut);
      document.removeEventListener("click", close);
    };
  }, []);

  function navigate(name: string) {
    setCategory(name);
    setQuery("");
    main.current?.scrollTo(0, 0);
  }
  const term = query.trim().toLowerCase();
  const trending = category === "Trending";
  const results = markets.filter(
    (m) =>
      (trending ||
        m.category === category ||
        (category === "Sports" && m.time)) &&
      [m.title, ...m.outcomes.map((o) => o[0]), ...m.actions]
        .join(" ")
        .toLowerCase()
        .includes(term),
  );
  const combo =
    (trending || category === "Combos") &&
    "nba combo magic mavericks suns lakers".includes(term);
  const featured = trending && !term;
  return (
    <div
      ref={main}
      className={s.page}
      data-dark={dark}
      onScroll={(event) => setCompact(event.currentTarget.scrollTop > 48)}
    >
      <header className={s.header} data-compact={compact}>
        <div className={s.toolbar}>
          <button
            className={s.logo}
            aria-label="Worm home"
            onClick={() => navigate("Trending")}
          />
          <label className={s.search}>
            <img alt="" src="/worm-main/Search.svg" />
            <input
              ref={input}
              tabIndex={compact ? -1 : 0}
              aria-label="Search"
              type="search"
              placeholder="Search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                main.current?.scrollTo(0, 0);
              }}
            />
            {!query && <kbd>/</kbd>}
          </label>
          <div className={s.account}>
            {compact && (
              <button
                className={s.searchButton}
                aria-label="Search markets"
                onClick={() => input.current?.focus()}
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.333"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <circle cx="7.333" cy="7.333" r="5.333" />
                  <path d="M11.107 11.107 14 14" />
                </svg>
              </button>
            )}
            <a href={site}>Log In</a>
            <details ref={menu}>
              <summary aria-label="Menu">
                <img src="/worm-main/Menu.svg" alt="" />
              </summary>
              <div>
                <button
                  onClick={() => {
                    setDark(!dark);
                    menu.current?.removeAttribute("open");
                  }}
                >
                  {dark ? "Light" : "Dark"} theme
                </button>
                <a href="https://docs.worm.wtf">Help center</a>
              </div>
            </details>
          </div>
        </div>
        <nav aria-label="Market categories">
          {categories.map((name) =>
            ["Live", "Culture", "Weather"].includes(name) ? (
              <a key={name} href={site + "/" + name.toLowerCase()}>
                {name}
              </a>
            ) : (
              <button
                key={name}
                aria-pressed={name === category}
                onClick={() => navigate(name)}
              >
                {name}
                {name === "Combos" && <small>NEW</small>}
              </button>
            ),
          )}
        </nav>
      </header>
      <main className={s.body}>
        {featured && (
          <Spotlight>
            <AppDownload secondary onClick={showCode} />
          </Spotlight>
        )}
        <section
          aria-label="Markets"
          className={s.grid}
          data-featured={featured}
        >
          {results.map((m) => (
            <MarketCard market={m} key={m.path} />
          ))}
          {featured ? <AppPromo onDownload={showCode} /> : combo && <Combo />}
        </section>
        {!results.length && !combo && (
          <p className={s.empty}>
            No matching markets.{" "}
            <button onClick={() => navigate("Trending")}>
              View all markets
            </button>
          </p>
        )}
        <Footer />
      </main>
      <dialog
        ref={dialog}
        className={s.qrDialog}
        aria-labelledby="app-qr-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
              <path
                d="M3 3l10 10M13 3 3 13"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </button>
          <h2 id="app-qr-title">Get the Worm app</h2>
          <p>Scan with your phone’s camera</p>
          {qrSrc && (
            <img
              src={qrSrc}
              width={240}
              height={240}
              referrerPolicy="no-referrer"
              alt="QR code for the Worm app"
            />
          )}
          <a href={appPath}>Open app ↗</a>
        </div>
      </dialog>
    </div>
  );
}
