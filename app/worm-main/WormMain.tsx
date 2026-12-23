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
  "Politics",
  "Sports",
  "Crypto",
  "Tech",
  "Finance",
  "Culture",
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

function Footer() {
  const [qrSrc, setQrSrc] = useState("");

  useEffect(() => {
    const url = new URL(appPath, window.location.origin);
    setQrSrc(
      `https://api.qrserver.com/v1/create-qr-code/?size=432x432&qzone=4&data=${encodeURIComponent(url.href)}`,
    );
  }, []);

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
        <a className={s.download} href={appPath} aria-label="Get the Worm app">
          <div className={s.appCode}>
            {qrSrc && (
              <img
                src={qrSrc}
                width={132}
                height={132}
                loading="lazy"
                referrerPolicy="no-referrer"
                alt="Scan to open the Worm app"
              />
            )}
          </div>
          <span className={s.appAction}>
            Get the app
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M3.5 12.5 12 4M4.5 4H12v7.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </a>
      </div>
      <p className={s.notice}>
        Trading prediction markets involves risk, and leveraged positions can
        lose more than expected through liquidation. Only trade what you can
        afford to lose.
      </p>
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
        {featured && <Spotlight />}
        <section
          aria-label="Markets"
          className={s.grid}
          data-featured={featured}
        >
          {results.map((m) => (
            <MarketCard market={m} key={m.path} />
          ))}
          {combo && <Combo />}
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
    </div>
  );
}
