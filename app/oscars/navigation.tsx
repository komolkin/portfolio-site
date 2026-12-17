"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { categories, marketUrl } from "./data";
import styles from "./oscars.module.css";

const worm = "https://www.worm.wtf";
const socials = [
  ["X", "https://x.com/wormwtf"],
  ["Discord", "https://discord.gg/wormwtf"],
  ["Telegram", "https://t.me/wormsupportbot"],
];

const categoriesNav = [
  ["Trending", "/"], ["Combos", "/combos"], ["Live", "/live"], ["Leverage", "/leverage"],
  ["Premier League", "/sports/epl"], ["Politics", "/politics"], ["Sports", "/sports"], ["Crypto", "/crypto"],
  ["Tech", "/tech"], ["Finance", "/finance"], ["Culture", "/culture"], ["Weather", "/weather"], ["WTF", "/wtf"],
];

const suggestions = [
  ["Search", "lakers", "search"], ["Create market", "create a market on BTC hitting 150k", "agent"],
  ["Balance", "my balance", "wallet"], ["Claim", "claim my winnings", "gift"],
  ["Close", "close my position", "wallet"], ["Orders", "cancel my orders", "menu"],
  ["Deposit", "deposit 50 usdc on bsc", "down"], ["Withdraw", "withdraw 20", "up"],
] as const;

const icons = {
  search: <><circle cx="11" cy="11" r="8" /><path d="m21 21-4.34-4.34" /></>,
  menu: <path d="M4 5h16M4 12h16M4 19h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  home: <><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></>,
  explore: <><rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" /></>,
  pulse: <><path d="M16.247 7.761a6 6 0 0 1 0 8.478M19.075 4.933a10 10 0 0 1 0 14.134M4.925 19.067a10 10 0 0 1 0-14.134M7.753 16.239a6 6 0 0 1 0-8.478" /><circle cx="12" cy="12" r="2" /></>,
  profile: <><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  wallet: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M15 10h6v4h-6zM17 12h.01" /></>,
  gift: <><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M5 12v8h14v-8M12 8v12M12 8H8.5a2.5 2.5 0 1 1 2.5-2.5L12 8Zm0 0h3.5A2.5 2.5 0 1 0 13 5.5L12 8Z" /></>,
  up: <path d="M12 18V4m-5 5 5-5 5 5M5 21h14" />,
  down: <path d="M12 4v14m-5-5 5 5 5-5M5 21h14" />,
  agent: <path fill="currentColor" stroke="none" d="M22.282 9.821a5.98 5.98 0 0 0-.516-4.91 6.05 6.05 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.99 5.99 0 0 0-3.998 2.9 6.05 6.05 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.05 6.05 0 0 0 6.515 2.9A5.98 5.98 0 0 0 13.26 24a6.06 6.06 0 0 0 5.772-4.206 6 6 0 0 0 3.997-2.9 6.06 6.06 0 0 0-.747-7.073M13.26 22.43a4.47 4.47 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.8.8 0 0 0 .392-.681v-6.737l2.02 1.168a.07.07 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494M3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.77.77 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.061L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646M2.34 7.896a4.5 4.5 0 0 1 2.366-1.973V11.6a.77.77 0 0 0 .388.677l5.815 3.354-2.02 1.168a.08.08 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855-5.833-3.387L15.119 7.2a.08.08 0 0 1 .071 0l4.83 2.791a4.495 4.495 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667m2.01-3.023-.141-.085-4.774-2.782a.78.78 0 0 0-.785 0L9.409 9.23V6.897a.07.07 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135-2.02-1.164a.08.08 0 0 1-.038-.056V6.074a4.5 4.5 0 0 1 7.375-3.453l-.142.08-4.778 2.758a.8.8 0 0 0-.393.681zm1.097-2.365 2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />,
};

function Icon({ name }: { name: keyof typeof icons }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;
}

function CategoryLinks({ compact = false }: { compact?: boolean }) {
  return (compact ? categoriesNav.slice(0, 8) : categoriesNav).map(([label, path]) =>
    <a key={label} href={worm + path} className={label === "Combos" ? styles.combos : label === "Premier League" ? styles.premier : undefined}>{label}</a>);
}

type Panel = "search" | "menu" | "categories" | "login" | "agent";
type Theme = "light" | "dark" | "system";

export type MarketSearch = {
  label: string;
  markets: { title: string; href: string; keywords: string }[];
};

const oscarsSearch: MarketSearch = {
  label: "Oscars 2027",
  markets: categories.map(({ title, slug, winId, winners }) => ({
    title,
    href: marketUrl(slug, winId),
    keywords: winners.map(([name, , film]) => `${name} ${film ?? ""}`).join(" "),
  })),
};

export function Header({ search = oscarsSearch }: { search?: MarketSearch }) {
  const [panel, setPanel] = useState<Panel>();
  const [compact, setCompact] = useState(false);
  const [query, setQuery] = useState("");
  const [hint, setHint] = useState(0);
  const [theme, setTheme] = useState<Theme>("system");
  const [loginMethod, setLoginMethod] = useState("");
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const scroller = document.getElementById("oscars-scroll");
    if (!scroller) return;
    const updateScroll = () => setCompact(scroller.scrollTop > 56);
    updateScroll();
    scroller.addEventListener("scroll", updateScroll, { passive: true });
    const timer = window.setInterval(() => setHint((current) => (current + 1) % suggestions.length), 3600);
    return () => {
      scroller.removeEventListener("scroll", updateScroll);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPanel(undefined);
      if (event.key === "/" && !event.metaKey && !event.ctrlKey && !(event.target instanceof HTMLElement &&
        (event.target.matches("input,textarea,select") || event.target.isContentEditable))) {
        event.preventDefault();
        setQuery("");
        setPanel("search");
      }
    };
    const closeMenu = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) {
        setPanel((current) => current === "menu" || current === "categories" ? undefined : current);
      }
    };
    document.addEventListener("keydown", shortcut);
    document.addEventListener("pointerdown", closeMenu);
    return () => {
      document.removeEventListener("keydown", shortcut);
      document.removeEventListener("pointerdown", closeMenu);
    };
  }, []);

  useEffect(() => {
    const scroller = document.getElementById("oscars-scroll");
    if (scroller) scroller.dataset.theme = theme;
  }, [theme]);

  function open(next: Panel) {
    if (next === "search") setQuery("");
    if (next === "login") setLoginMethod("");
    setPanel((current) => current === next ? undefined : next);
  }

  const searchResults = search.markets.filter(({ title, keywords }) =>
    `${search.label} ${title} ${keywords}`.toLowerCase().includes(query.trim().toLowerCase()));

  function searchButton(extra: string) {
    return <button type="button" className={`${styles.headerButton} ${extra}`} aria-label="Search markets or type an action" onClick={() => open("search")}>
      <Icon name="search" /><span>Try {suggestions[hint][1]}</span><kbd>/</kbd>
    </button>;
  }

  return (
    <>
      <header ref={header} className={`${styles.header} ${compact ? styles.compact : ""}`}>
        <div className={styles.headerInner}>
          <div className={styles.leftNav}>
            <a href={worm} aria-label="Worm home"><Image src="/oscars/worm-logo.png" alt="" width={34} height={25} unoptimized /></a>
            <nav aria-label="Worm">
              <a href={worm}>Markets</a><a href={worm + "/social"}>Social</a>
            </nav>
          </div>
          {searchButton(styles.search)}
          <nav className={styles.inlineCategories} aria-label="Categories">
            <CategoryLinks compact />
            <button type="button" aria-label="More categories" aria-expanded={panel === "categories"} onClick={() => open("categories")}><Icon name="more" /></button>
          </nav>
          <div className={styles.headerActions}>
            {searchButton(styles.compactSearch)}
            <button type="button" className={styles.headerButton} aria-label="Connect Worm to your AI agent" onClick={() => open("agent")}><span>Worm in</span><Icon name="agent" /></button>
            <button type="button" className={`${styles.headerButton} ${styles.loginButton}`} onClick={() => open("login")}>Log In</button>
            <button type="button" className={`${styles.headerButton} ${styles.iconButton}`} aria-label="Open menu" aria-expanded={panel === "menu"} onClick={() => open("menu")}><Icon name="menu" /></button>
          </div>
          {panel === "menu" && <div className={styles.menuPanel}>
            <button type="button" onClick={() => open("login")}><Icon name="gift" />Invite &amp; Earn</button>
            <div className={styles.themeRow}><span>☼ &nbsp; Theme</span>
              <div aria-label="Theme">
                {(["light", "dark", "system"] as const).map((value, index) => <button type="button" key={value} aria-label={`${value} theme`} aria-pressed={theme === value} onClick={() => setTheme(value)}>{["☼", "☾", "◐"][index]}</button>)}
              </div>
            </div>
            <div className={styles.menuLinks}><a href="https://docs.worm.wtf">Docs</a><SocialLinks /></div>
          </div>}
          {panel === "categories" && <nav className={`${styles.menuPanel} ${styles.categoryMenu}`} aria-label="More categories">
            {categoriesNav.slice(8).map(([label, path]) => <a href={worm + path} key={label}>{label}</a>)}
          </nav>}
        </div>
        <nav className={styles.categoryBar} aria-label="Categories"><CategoryLinks /></nav>
      </header>

      <nav className={styles.bottomNav} aria-label="Mobile navigation">
        <a href={worm} className={styles.homeNav}><Icon name="home" />Home</a>
        <a href={worm + "/search"}><Icon name="explore" />Explore</a>
        <button type="button" onClick={() => open("login")}><span className={styles.positionCount}>0</span>Positions</button>
        <a href={worm + "/pulse"}><Icon name="pulse" />Pulse</a>
        <button type="button" onClick={() => open("login")}><Icon name="profile" />Profile</button>
      </nav>

      {panel === "search" && <Overlay label="Search markets" kind="searchDialog" close={() => setPanel(undefined)}>
        <label className={styles.searchField}><Icon name="search" />
          <input autoFocus aria-label="Search markets or type an action" placeholder={`Try ${suggestions[hint][1]}`} value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <div className={styles.searchList}>
          {!query.trim() ? <>
            <p>What can I do for you?</p>
            {suggestions.map(([label, prompt, icon]) => <button type="button" key={label} onClick={() => label === "Search" ? setQuery(prompt) : open("login")}>
              <span className={styles.suggestionIcon}><Icon name={icon} /></span><strong>{label}</strong><small>{prompt}</small>
            </button>)}
          </> : <>
            <p>Markets</p>
            {searchResults.map(({ title, href }) => <a href={href} key={href}>{search.label} · {title} <span aria-hidden="true">→</span></a>)}
            {searchResults.length === 0 && <p>No matching markets</p>}
          </>}
        </div>
      </Overlay>}

      {panel === "login" && <Overlay label="Sign in to start trading" kind="loginDialog" close={() => setPanel(undefined)}>
        <Image src="/oscars/worm-logo.png" alt="" width={62} height={46} unoptimized />
        <h2>Sign in to start trading</h2><p>New here? Join in a few seconds.</p>
        <div className={styles.signInOptions}>
          <button type="button" onClick={() => setLoginMethod("Google")}><b>G</b> Continue with Google</button>
          <button type="button" onClick={() => setLoginMethod("email")}><b>@</b> Continue with email</button>
          <div><button type="button" onClick={() => setLoginMethod("Socials")}><Icon name="profile" /> Socials</button>
            <button type="button" onClick={() => setLoginMethod("Wallets")}><Icon name="wallet" /> Wallets</button></div>
        </div>
        {loginMethod && <p role="status">Continue with {loginMethod} on <a href={worm}>Worm ↗</a></p>}
      </Overlay>}

      {panel === "agent" && <Overlay label="Connect Worm to your AI agent" kind="agentDialog" close={() => setPanel(undefined)}>
        <AgentSetup />
      </Overlay>}
    </>
  );
}

function Overlay({ label, kind, close, children }: { label: string; kind: "searchDialog" | "loginDialog" | "agentDialog"; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  function dismiss() {
    dialog.current?.close();
    close();
  }
  return <dialog ref={dialog} aria-label={label} className={`${styles.dialog} ${styles[kind]}`}
    onCancel={(event) => { event.preventDefault(); dismiss(); }}
    onClick={(event) => {
      if (event.target !== event.currentTarget) return;
      const { x, y, width, height } = event.currentTarget.getBoundingClientRect();
      if (event.clientX < x || event.clientX > x + width || event.clientY < y || event.clientY > y + height) dismiss();
    }}>
    <button className={styles.dialogClose} type="button" aria-label="Close" onClick={dismiss}><Icon name="close" /></button>
    {children}
  </dialog>;
}

const agentSetup = [
  { name: "ChatGPT", url: "https://chatgpt.com/plugins", destination: "ChatGPT Plugins", first: "Go to Plugins on chatgpt.com", second: "Click Add custom MCP server.", third: "Set the name to Worm, add the server URL, and choose OAuth for authentication." },
  { name: "Claude", url: "https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Worm&connectorUrl=https%3A%2F%2Fmcp.worm.wtf%2Fmcp", destination: "Claude Settings", first: "Click below to open Claude", second: "The Worm connector should be pre-filled. Tap Add.", third: "In Customize → Connectors, add a custom connector named Worm and use the server URL below." },
  { name: "Grok", url: "https://grok.com/connectors", destination: "Grok Connectors", first: "Go to Connectors on grok.com", second: "Click New Connector → Custom.", third: "Set the name to Worm and add the server URL below." },
];

function AgentSetup() {
  const [selected, setSelected] = useState(0);
  const [copied, setCopied] = useState(false);
  const agent = agentSetup[selected];
  const serverUrl = "https://mcp.worm.wtf/mcp";
  return <>
    <h2>Connect Worm to your AI agent</h2>
    <div role="tablist" aria-label="AI agent" className={styles.agentTabs}>
      {agentSetup.map(({ name }, index) => <button key={name} type="button" id={`oscars-agent-${index}`}
        role="tab" aria-selected={selected === index} aria-controls="oscars-agent-panel" tabIndex={selected === index ? 0 : -1}
        onClick={() => setSelected(index)} onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          const next = (index + (event.key === "ArrowRight" ? 1 : -1) + agentSetup.length) % agentSetup.length;
          setSelected(next);
          document.getElementById(`oscars-agent-${next}`)?.focus();
        }}>{index === 0 && <Icon name="agent" />}{name}</button>)}
    </div>
    <div role="tabpanel" id="oscars-agent-panel" aria-labelledby={`oscars-agent-${selected}`}>
      <p className={styles.agentIntro}>Worm gives your AI agent access to prediction markets, so the smartest models can trade alongside you</p>
      <a className={styles.agentDemo} href={worm + "/oscars"} target="_blank" rel="noreferrer">Watch the setup video on Worm ↗</a>
      <h3>How to set up</h3>
      <ol className={styles.agentSteps}>
        <li><p>{agent.first}</p><a href={agent.url}>Open {agent.destination} ↗</a></li>
        <li>{agent.second}</li>
        <li><p>{agent.third}</p><button type="button" onClick={async () => {
          try { await navigator.clipboard.writeText(serverUrl); setCopied(true); }
          catch { setCopied(false); }
        }}>{copied ? "Copied" : serverUrl}</button></li>
        <li>Complete the OAuth authorization if prompted.</li>
      </ol>
    </div>
  </>;
}

const socialIcons = [
  ["0 0 512 512", "M389.2 48h70.6L305.6 224.2 487 464H345L233.7 318.6 106.5 464H35.8L200.7 275.5 26.8 48H172.4L272.9 180.9 389.2 48zM364.4 421.8h39.1L151.1 88h-42L364.4 421.8z"],
  ["0 0 640 512", "M524.531,69.836a1.5,1.5,0,0,0-.764-.7A485.065,485.065,0,0,0,404.081,32.03a1.816,1.816,0,0,0-1.923.91,337.461,337.461,0,0,0-14.9,30.6,447.848,447.848,0,0,0-134.426,0,309.541,309.541,0,0,0-15.135-30.6,1.89,1.89,0,0,0-1.924-.91A483.689,483.689,0,0,0,116.085,69.137a1.712,1.712,0,0,0-.788.676C39.068,183.651,18.186,294.69,28.43,404.354a2.016,2.016,0,0,0,.765,1.375A487.666,487.666,0,0,0,176.02,479.918a1.9,1.9,0,0,0,2.063-.676A348.2,348.2,0,0,0,208.12,430.4a1.86,1.86,0,0,0-1.019-2.588,321.173,321.173,0,0,1-45.868-21.853,1.885,1.885,0,0,1-.185-3.126c3.082-2.309,6.166-4.711,9.109-7.137a1.819,1.819,0,0,1,1.9-.256c96.229,43.917,200.41,43.917,295.5,0a1.812,1.812,0,0,1,1.924.233c2.944,2.426,6.027,4.851,9.132,7.16a1.884,1.884,0,0,1-.162,3.126,301.407,301.407,0,0,1-45.89,21.83,1.875,1.875,0,0,0-1,2.611,391.055,391.055,0,0,0,30.014,48.815,1.864,1.864,0,0,0,2.063.7A486.048,486.048,0,0,0,610.7,405.729a1.882,1.882,0,0,0,.765-1.352C623.729,277.594,590.933,167.465,524.531,69.836ZM222.491,337.58c-28.972,0-52.844-26.587-52.844-59.239S193.056,219.1,222.491,219.1c29.665,0,53.306,26.82,52.843,59.239C275.334,310.993,251.924,337.58,222.491,337.58Zm195.38,0c-28.971,0-52.843-26.587-52.843-59.239S388.437,219.1,417.871,219.1c29.667,0,53.307,26.82,52.844,59.239C470.715,310.993,447.538,337.58,417.871,337.58Z"],
  ["0 0 496 512", "M248,8C111.033,8,0,119.033,0,256S111.033,504,248,504,496,392.967,496,256,384.967,8,248,8ZM362.952,176.66c-3.732,39.215-19.881,134.378-28.1,178.3-3.476,18.584-10.322,24.816-16.948,25.425-14.4,1.326-25.338-9.517-39.287-18.661-21.827-14.308-34.158-23.215-55.346-37.177-24.485-16.135-8.612-25,5.342-39.5,3.652-3.793,67.107-61.51,68.335-66.746.153-.655.3-3.1-1.154-4.384s-3.59-.849-5.135-.5q-3.283.746-104.608,69.142-14.845,10.194-26.894,9.934c-8.855-.191-25.888-5.006-38.551-9.123-15.531-5.048-27.875-7.717-26.8-16.291q.84-6.7,18.45-13.7,108.446-47.248,144.628-62.3c68.872-28.647,83.183-33.623,92.511-33.789,2.052-.034,6.639.474,9.61,2.885a10.452,10.452,0,0,1,3.53,6.716A43.765,43.765,0,0,1,362.952,176.66Z"],
];

function SocialLinks() {
  return <div className={styles.socials}>{socials.map(([name, url], index) => (
    <a key={name} href={url} aria-label={name}>
      <svg viewBox={socialIcons[index][0]} fill="currentColor" aria-hidden="true"><path d={socialIcons[index][1]} /></svg>
    </a>
  ))}</div>;
}

export function Footer() {
  return <footer className={styles.footer}>
    <nav aria-label="Footer">
      <div><p>Learn</p><a href={worm + "/learn/leveraged-prediction-markets"}>What is a leveraged prediction market?</a>
        <a href={worm + "/learn/liquidation"}>How liquidation works</a><a href="https://docs.worm.wtf">Docs</a></div>
      <div><p>Compare</p><a href={worm + "/compare/polymarket"}>Worm vs Polymarket</a><a href={worm + "/compare/kalshi"}>Worm vs Kalshi</a></div>
    </nav>
    <div className={styles.footerEnd}>
      <Image className={styles.footerMark} src="/oscars/worm-outline.svg" alt="Worm" width={38} height={28} unoptimized />
      <p>Trading prediction markets involves risk, and leveraged positions can lose more than expected through liquidation. Only trade what you can afford to lose.</p>
      <SocialLinks />
    </div>
  </footer>;
}
