import { useEffect, useRef, useState } from "react";
import { republicanNominee } from "./markets";
import { chartPaths } from "./chartPaths";
import styles from "./main.module.css";

const duration = 8000;
const categories = ["K-pop", "Movies", "NBA", "NFL", "Soccer", "NHL", "BTC", "Elections"];
const games = [
  null, // K-pop
  null, // Movies
  {
    paths: chartPaths[0],
    teams: ["GS", "DAL"],
    score: "86–82",
    history: [
      { secondsAgo: 42, score: "81\u201380" },
      { secondsAgo: 28, score: "84\u201380" },
      { secondsAgo: 14, score: "84\u201382" },
    ],
    period: "3rd Quarter",
    startSeconds: 4 * 60 + 32,
    plays: [
      "J. Dix defensive rebound",
      "Curry brings the ball up court",
      "Green sets a screen for Curry",
      "Curry misses from deep",
      "Dallas grabs the rebound",
      "Irving drives into the paint",
      "Green blocks the layup",
      "Dallas misses a corner three",
    ],
    chance: 58,
    colors: ["#d59700", "#1363cc"],
    height: 20,
    rows: [49, 135],
    ends: [5, 15],
    masks: ["GoldenState30", "Dallas11"],
    path: "/event/nba-dal-gsw-2026-12-22",
  },
  {
    paths: chartPaths[2],
    teams: ["KC", "PHI"],
    score: "24–21",
    history: [{ secondsAgo: 38, score: "21\u201321" }],
    period: "4th Quarter",
    startSeconds: 8 * 60 + 42,
    plays: [
      "Kansas City picks up a first down",
      "Kansas City runs for four yards",
      "Philadelphia breaks up the pass",
      "Third and six for Kansas City",
      "Mahomes finds Kelce for eight",
      "Philadelphia stops the run",
      "Mahomes scrambles for five",
      "Third and five for Kansas City",
    ],
    chance: 64,
    colors: ["#d52340", "#08747b"],
    height: 32,
    rows: [32, 114],
    ends: [3, 29],
    masks: ["KansasCityChiefsHelmet", "PhiladelphiaEaglesHelmet"],
    path: "/sports",
  },
  {
    paths: chartPaths[3],
    teams: ["BAR", "RMA"],
    score: "2–1",
    history: [{ secondsAgo: 33, score: "1\u20131" }],
    period: "2nd Half",
    startSeconds: 67 * 60 + 24,
    plays: [
      "Corner to Real Madrid \u00b7 To qualify",
      "Barcelona heads the corner clear",
      "Madrid recovers on the wing",
      "Barcelona intercepts the cross",
      "Barcelona breaks down the left",
      "Madrid wins the ball back",
      "Madrid shoots from the edge of the box",
      "Barcelona tips it over the bar",
    ],
    chance: 73,
    colors: ["#b22252", "#7b8497"],
    height: 36,
    rows: [32, 114],
    ends: [0, 36],
    masks: ["BarcelonaJersey", "RealMadridJersey"],
    path: "/sports",
  },
  {
    paths: chartPaths[4],
    teams: ["TOR", "MTL"],
    score: "2–3",
    history: [{ secondsAgo: 26, score: "2\u20132" }],
    period: "3rd Period",
    startSeconds: 12 * 60 + 8,
    plays: [
      "Montreal wins the faceoff",
      "Montreal cycles the puck down low",
      "Toronto blocks a shot",
      "Toronto clears the zone",
      "Toronto breaks in two on one",
      "Montreal saves the wrist shot",
      "Montreal covers the puck",
      "Faceoff in the Montreal zone",
    ],
    chance: 36,
    colors: ["#235dcb", "#d8283d"],
    height: 27,
    rows: [114, 32],
    ends: [27, 0],
    masks: ["TorontoMapleLeafsHelmet", "MontrealCanadiensHelmet"],
    path: "/sports",
  },
];

const binaryMarket = {
  teams: ["Yes", "No"],
  colors: ["#008154", "#cc2842"],
  height: 24,
  rows: [32, 114],
  ends: [12, 12],
  paths: [],
};

const lisaMarketUrl = "https://beta.melee.markets/market/8hJDbsb3knY8dzhHFsk2WpE2qpiGxthVNUPznTRMnGM2";
const features = new Map([
  ["Movies", {
    ...binaryMarket,
    chance: 71,
    seed: 71,
    url: "https://beta.melee.markets/market/DTrWNHuujHFBnwRyPQjkDBKmPib9p8LKpTQLG945T2gg",
    icon: "/worm-main/Clapperboard.png",
    portrait: "/worm-main/Heat2Portrait.png",
    actionLabels: ["He’s in", "He’s out"],
    question: "Will Leonardo DiCaprio be confirmed for Heat 2?",
    context: "DiCaprio has been linked to Heat 2 for months. With filming pushed to January, will the studio announce the cast by January 7?",
    sources: [
      {
        href: "https://www.thewrap.com/creative-content/movies/heat-2-cast-filming-christian-bale-leonardo-dicaprio-michael-mann/",
        image: "/worm-main/Heat2Cast.jpg",
        label: "TheWrap · Jul 2026",
        title: "DiCaprio and Bale set to star in Heat 2",
      },
      {
        href: "https://www.worldofreel.com/blog/2026/10/22/heat-2-shoot-delayed-to-january",
        image: "/worm-main/Heat2Shoot.jpg",
        label: "World of Reel · Oct 2026",
        title: "Stephen Graham says filming starts in January",
      },
    ],
  }],
  ["K-pop", {
    ...binaryMarket,
    chance: 52,
    seed: 52,
    url: lisaMarketUrl,
    icon: "/worm-main/Microphone.png",
    portrait: "/worm-main/LisaPortrait.png",
    actionLabels: ["It’s dropping", "No drop"],
    question: "Will BLACKPINK’s Lisa release a new song?",
    context: "A new solo track or a guest appearance on another artist’s song counts. Covers, remixes and reissues don’t qualify.",
    sources: [
      {
        href: "https://www.lloud.co/",
        image: "/worm-main/LisaLabel.jpg",
        label: "LLOUD",
        title: "Lisa’s official releases and updates",
      },
      {
        href: lisaMarketUrl,
        image: "/worm-main/LisaMarket.jpg",
        label: "Melee",
        title: "Release window and market rules",
      },
    ],
  }],
]);

const priceFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function marketTick(value: number, random = Math.random) {
  const size = random() < 0.12 ? 4 : 1.6;
  const next = value * 0.91 + (random() * 2 - 1) * size;
  return Math.max(-5, Math.min(5, next));
}

// Build backwards from the quoted odds, with stable history during hydration.
function marketHistory(seed: number, steps: number) {
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const history = [0];
  for (let i = 0; i < steps; i++) {
    history.push(marketTick(history[i], random));
  }
  return history.reverse();
}

const candidates = republicanNominee.outcomes.slice(0, 2);
const electionMarket = {
  ...binaryMarket,
  teams: candidates.map(([name]) => name),
  colors: candidates.map(([, , color]) => color),
  chance: candidates[0][1],
};

function MarketChart({
  index,
  gameSeconds,
  onInspect,
}: {
  index: number;
  gameSeconds: number;
  onInspect: (age: number | null) => void;
}) {
  const game = games[index];
  const feature = features.get(categories[index]);
  const election = categories[index] === "Elections";
  const market = election ? electionMarket : feature ?? game;
  const historyPaths = market?.paths ?? chartPaths[5];
  const width = market ? 474 : 642;
  const height = market?.height ?? 150;
  const generated = election || !!feature;
  const step = generated ? 6 : market ? 12 : 18;
  const tickMs = generated ? 650 : 1400;
  // Binary markets share one trace. Each nominee has independent odds.
  const [histories] = useState(() => {
    if (election) return [31, 232].map(seed => marketHistory(seed, width / step));
    return [feature ? marketHistory(feature.seed, width / step) : [0]];
  });
  const [live, setTrace] = useState(() => ({
    series: histories.map(history => generated ? [...history, 0] : history),
    progress: 0,
  }));

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const traces = histories.map(history => [...history]);
    let frame: number;
    let start = performance.now();
    let last = start;
    function nextTarget(value: number) {
      if (generated) return marketTick(value);
      if (Math.abs(value) >= 3) return value - Math.sign(value);
      return value + (Math.random() < 0.5 ? -1 : 1);
    }
    const targets = traces.map(() => nextTarget(0));

    function animate(now: number) {
      frame = requestAnimationFrame(animate);
      if (now - last < 32) return;
      last = now;
      const progress = Math.min(1, (now - start) / tickMs);
      const t = game ? Math.min(1, progress * 2) : progress;
      const series = traces.map((samples, i) => {
        const current = samples[samples.length - 1];
        const value = current + (targets[i] - current) * t * t * (3 - 2 * t);
        return [...samples, value];
      });
      setTrace({ series, progress });
      if (progress === 1) {
        start = now;
        traces.forEach((samples, i) => {
          samples.push(targets[i]);
          if (samples.length > Math.ceil(width / step) + 2) samples.shift();
          targets[i] = nextTarget(targets[i]);
        });
      }
    }

    function updateMotion() {
      cancelAnimationFrame(frame);
      if (!reduced.matches) frame = requestAnimationFrame(animate);
    }
    updateMotion();
    reduced.addEventListener("change", updateMotion);
    return () => {
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", updateMotion);
    };
  }, [generated, game, histories, step, tickMs, width]);

  const [snapshot, setSnapshot] = useState<{
    trace: typeof live;
    seconds: number;
    time: number;
  } | null>(null);
  const [position, setPosition] = useState(1);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const { series, progress } = snapshot?.trace ?? live;
  const shift = (Math.max(0, series[0].length - 2) + progress) * step;

  function secondsAgo(fraction: number) {
    return Math.round(((1 - fraction) * width * tickMs) / (step * 1000));
  }

  function inspect(fraction: number) {
    if (!snapshot) {
      setSnapshot({ trace: live, seconds: gameSeconds, time: Date.now() });
    }
    const next = Math.max(0, Math.min(1, fraction));
    setPosition(next);
    onInspect(secondsAgo(next));
  }

  function pointer(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    inspect((event.clientX - rect.left) / rect.width);
  }

  function dismiss() {
    setSnapshot(null);
    onInspect(null);
  }

  const age = secondsAgo(position);
  const seconds = (snapshot?.seconds ?? 0) - age;

  function sampleY(i: number) {
    const path = paths.current[i];
    if (!snapshot || !path) return market?.ends[i] ?? 12;
    const x = position * width + shift + 1.25;
    let low = 0;
    let high = path.getTotalLength();
    // Time increases monotonically along both the curved and stepped paths.
    for (let j = 0; j < 14; j++) {
      const mid = (low + high) / 2;
      if (path.getPointAtLength(mid).x < x) low = mid;
      else high = mid;
    }
    return path.getPointAtLength(high).y - 1.25;
  }

  const timestamp = snapshot
    ? new Date(snapshot.time - age * 1000).toLocaleTimeString("en-US", {
        hour12: false,
      })
    : "";
  const readout = game
    ? gameTime(game.startSeconds, seconds, categories[index] === "Soccer")
    : market
      ? timestamp
      : timestamp + " · " + priceFormat.format(86412.5 + ((12 - sampleY(0)) * 1.25) / 4);

  function line(i: number) {
    const samples = series[i] ?? series[0];
    const latest = samples[samples.length - 1];
    const team = market?.teams[i];
    const color = market?.colors[i] ?? "#008154";
    const end = market?.ends[i] ?? 12;
    const y = (value: number) => end + value * (i && !election ? 4 : -4);
    const chance = market ? market.chance + Math.round(latest) : 0;
    const odds = election
      ? Math.round((candidates[i][1] + latest * 0.4) * 10) / 10
      : i ? 100 - chance : chance;
    const label = market
      ? odds + "%"
      : priceFormat.format(86412.5 + latest * 1.25);
    const extension = samples
      .map((value, j) => {
        const x = j === samples.length - 1 ? width + shift : width + j * step;
        const command = j === 0 && shift >= width ? "M" : "L";
        return command + (x + 1.25) + " " + (y(value) + 1.25);
      })
      .join(" ");

    return (
      <div
        key={team ?? "BTC"}
        className={styles.series}
        style={{ top: market?.rows[i] ?? 0, color }}
      >
        <svg
          aria-hidden="true"
          width="100%"
          height={height + 40}
          viewBox={"0 -20 " + width + " " + (height + 40)}
          preserveAspectRatio="none"
        >
          {!market && (
            <line
              x1={0}
              x2={width}
              y1={y(latest)}
              y2={y(latest)}
              stroke="var(--track)"
              strokeDasharray="4 4"
            />
          )}
          <path
            ref={(node) => {
              paths.current[i] = node;
            }}
            transform={`translate(${-shift - 1.25} -1.25)`}
            d={(shift < width ? historyPaths[i] : "") + extension}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {snapshot && (
          <i
            className={styles.crossDot}
            style={{ left: position * 100 + "%", top: sampleY(i) }}
          />
        )}
        <div className={styles.point} style={{ top: y(latest) }}>
          <span
            aria-label={(team ?? "Bitcoin") + " " + label}
            style={
              market
                ? {
                    background: color,
                    color: team === "GS" ? "black" : "white",
                  }
                : undefined
            }
          >
            {label}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={market ? styles.chart : styles.price}
      data-inspecting={!!snapshot}
    >
      {line(0)}
      {market && line(1)}
      <div
        className={styles.scrubber}
        role="slider"
        tabIndex={0}
        aria-label={
          game
            ? "Simulated score history"
            : market
              ? "Simulated " + categories[index] + " market probabilities"
              : "Simulated Bitcoin price history"
        }
        aria-valuenow={Math.round(position * 100)}
        aria-valuetext={readout ?? "Latest"}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) inspect(1);
        }}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          pointer(event);
        }}
        onPointerMove={pointer}
        onPointerLeave={dismiss}
        onPointerCancel={dismiss}
        onPointerUp={(event) => {
          if (event.pointerType !== "mouse") dismiss();
        }}
        onBlur={dismiss}
        onKeyDown={(event) => {
          if (event.key === "Escape") return dismiss();
          if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key))
            return;
          event.preventDefault();
          if (event.key === "Home") inspect(0);
          else if (event.key === "End") inspect(1);
          else
            inspect(
              (snapshot ? position : 1) +
                ((event.key === "ArrowLeft" ? -1 : 1) * step) / (width * 1.4),
            );
        }}
      >
        {snapshot && (
          <>
            <div
              className={styles.guide}
              style={{ left: position * 100 + "%" }}
            />
            <div
              className={styles.readout}
              style={{
                left: position * 100 + "%",
                translate: market ? "-50% -100%" : -position * 100 + "% -100%",
              }}
            >
              {readout}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ElectionSpotlight({ children }: { children: React.ReactNode }) {
  const { title, path } = republicanNominee;
  const href = "https://www.worm.wtf" + path;
  return (
    <>
      <img className={styles.candidate} src="/worm-main/VancePortrait.png" alt="J.D. Vance" />
      <img className={styles.candidate} src="/worm-main/RubioPortrait.png" alt="Marco Rubio" />
      <div className={styles.electionHeading}>
        Elections
        <h2><a href={href}>{title}</a></h2>
      </div>
      {children}
      <div className={styles.actions}>
        {candidates.map(([name, , color]) => (
          <a key={name} href={href} aria-label={name} style={{ background: color, color: "white" }}>
            {name.split(" ").pop()}
          </a>
        ))}
        <a href={href}>+69 more</a>
      </div>
    </>
  );
}

export function Chevron({ back = false }: { back?: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden
      style={{ transform: back ? "rotate(180deg)" : undefined }}
    >
      <path
        d="M6 3.5 10.5 8 6 12.5"
        stroke="currentColor"
        fill="none"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function gameTime(start: number, elapsed: number, soccer: boolean) {
  // Loop each simulated period when its clock reaches the end.
  const length = soccer ? 90 * 60 - start : start;
  const offset = elapsed % (length + 1);
  const seconds = soccer ? start + offset : start - offset;
  return [Math.floor(seconds / 60), seconds % 60]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

export default function Spotlight({ children }: { children: React.ReactNode }) {
  const [gameSeconds, setGameSeconds] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const timer = window.setInterval(() => {
      setGameSeconds(Math.floor((performance.now() - start) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const [index, setIndex] = useState(0);
  const [selectedAge, setSelectedAge] = useState<number | null>(null);
  const inspecting = selectedAge !== null;
  const [paused, setPaused] = useState(false);
  const [hoveringContext, setHoveringContext] = useState(false);
  const [focusedContext, setFocusedContext] = useState(false);
  const readingContext = hoveringContext || focusedContext;
  const elapsed = useRef(0);
  const fill = useRef<HTMLDivElement>(null);
  const [playIndexes, setPlayIndexes] = useState(() => games.map(() => 0));
  const game = games[index];
  const selectedScore = game?.history.find(
    (play) => selectedAge !== null && selectedAge >= play.secondsAgo,
  )?.score;
  const [left, right] = (selectedScore ?? game?.score)?.split("–") ?? [];
  const category = categories[index];
  const feature = features.get(category);
  const market = feature ?? game;
  const href = feature
    ? feature.url
    : "https://www.worm.wtf" + (game?.path ?? "/updown/btc-5m");
  const activeTab = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const tab = activeTab.current;
    const strip = tab?.parentElement;
    if (!tab || !strip) return;

    function revealTab() {
      if (!tab || !strip || strip.scrollWidth <= strip.clientWidth) return;
      const left = tab.offsetLeft;
      const right = left + tab.offsetWidth;
      if (
        left >= strip.scrollLeft &&
        right <= strip.scrollLeft + strip.clientWidth
      )
        return;
      strip.scrollTo({
        left: left - (strip.clientWidth - tab.offsetWidth) / 2,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    }

    revealTab();
    window.addEventListener("resize", revealTab);
    return () => window.removeEventListener("resize", revealTab);
  }, [index]);

  // Keep the play sequence for each matchup when switching categories.
  useEffect(() => {
    if (!game) return;
    const timer = window.setInterval(() => {
      setPlayIndexes((current) =>
        current.map((play, i) =>
          i === index ? (play + 1) % game.plays.length : play,
        ),
      );
    }, 3500);
    return () => window.clearInterval(timer);
  }, [game, index]);

  function select(next: number) {
    elapsed.current = 0;
    if (fill.current) fill.current.style.transform = "scaleX(0)";
    if (next !== index) {
      setSelectedAge(null);
      setHoveringContext(false);
      setFocusedContext(false);
    }
    setIndex(next);
  }

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
  }, []);

  useEffect(() => {
    if (paused || inspecting || readingContext) return;
    let previous = performance.now();
    let frame: number;

    function tick(now: number) {
      elapsed.current += Math.max(0, now - previous);
      previous = now;
      if (elapsed.current >= duration) {
        select((index + 1) % categories.length);
        return;
      }
      if (fill.current) {
        fill.current.style.transform =
          "scaleX(" + elapsed.current / duration + ")";
      }
      frame = requestAnimationFrame(tick);
    }

    function visibility() {
      cancelAnimationFrame(frame);
      if (!document.hidden) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [index, paused, inspecting, readingContext]);

  const chart = (
    <MarketChart index={index} gameSeconds={gameSeconds} onInspect={setSelectedAge} />
  );

  return (
    <section aria-label="Spotlight" className={styles.spotlight}>
      <div key={category} className={styles.stage} data-sport={category} data-feature={feature ? "" : undefined}>
        {category === "Elections" ? (
          <ElectionSpotlight>{chart}</ElectionSpotlight>
        ) : (
          <>
            {feature ? (
              <>
                <img
                  className={styles.featurePortrait}
                  src={feature.portrait}
                  alt=""
                />
                <div className={styles.featureHeading}>
                  <div className={styles.featureMeta}>
                    {category} ·
                    <img className={styles.viral} src="/worm-main/Viral.png" alt="Viral" />
                  </div>
                  <h2><a href={href}>{feature.question}</a></h2>
                </div>
              </>
            ) : game ? (
              <>
                {game.masks.map((mask, i) => (
                  <div key={mask} className={styles.side}>
                    <div
                      style={{ maskImage: "url(/worm-main/" + mask + ".svg)" }}
                    />
                  </div>
                ))}
                <div className={styles.scoreboard}>
                  <span className={styles.live} title="Simulated game clock">
                    {game.period}
                    <span aria-hidden="true"> · </span>
                    {gameTime(
                      game.startSeconds,
                      gameSeconds,
                      category === "Soccer",
                    )}
                  </span>
                  <h2
                    aria-label={
                      game.teams[0] +
                      " " +
                      left +
                      " to " +
                      game.teams[1] +
                      " " +
                      right
                    }
                  >
                    {left}
                    <i />
                    {right}
                  </h2>
                  <p key={playIndexes[index]} title="Simulated commentary">
                    {game.plays[playIndexes[index]].split(" ").map((word, i) => (
                      <span
                        key={i}
                        className={styles.commentaryWord}
                        style={{ animationDelay: i * 120 + "ms" }}
                      >
                        {i > 0 ? " " : ""}
                        {word}
                      </span>
                    ))}
                  </p>
                </div>
              </>
            ) : (
              <div className={styles.crypto}>
                Crypto · 5 min<h2>Will Bitcoin be up or down?</h2>
                <span>
                  <img src="/worm-main/Icon.svg" alt="" />
                  0.06% above
                </span>
              </div>
            )}
            {chart}
            <div className={styles.actions}>
              {(market?.teams ?? ["Up 64%", "Down 36%"]).map((label, i) => (
                <a
                  key={label}
                  aria-label={feature ? feature.actionLabels[i] + " — " + label : undefined}
                  style={{
                    background: market?.colors[i] ?? (i ? "#cc2842" : "#008154"),
                    color: label === "GS" ? "black" : "white",
                  }}
                  href={href}
                >
                  {feature?.actionLabels[i] ?? label}
                </a>
              ))}
            </div>
          </>
        )}
      </div>
      <div className={styles.selector}>
        <button
          aria-label="Previous spotlight"
          onClick={() =>
            select((index + categories.length - 1) % categories.length)
          }
        >
          <Chevron back />
        </button>
        <div className={styles.tabs}>
          <div
            className={styles.indicator}
            aria-hidden="true"
            style={{
              width:
                "max(var(--tab-min, 0px), " + 100 / categories.length + "%)",
              transform: "translateX(" + index * 100 + "%)",
            }}
          >
            <div ref={fill} />
          </div>
          {categories.map((name, i) => (
            <button
              key={name}
              ref={index === i ? activeTab : null}
              data-category={name}
              aria-pressed={index === i}
              onClick={() => select(i)}
            >
              <span>
                <img
                  alt=""
                  src={
                    features.get(name)?.icon ??
                    (name === "Elections"
                      ? "/worm-main/" + republicanNominee.icon + ".png"
                      : name === "NHL"
                      ? "/worm-app-3/categories/sports/hockey.webp"
                      : "/worm-main/" + name[0] + name.slice(1).toLowerCase() + "Artwork.png")
                  }
                />
              </span>
              {name}
            </button>
          ))}
        </div>
        <button
          aria-label="Next spotlight"
          onClick={() => select((index + 1) % categories.length)}
        >
          <Chevron />
        </button>
        <button
          className={styles.timer}
          aria-label={paused ? "Play spotlight" : "Pause spotlight"}
          onClick={() => setPaused(!paused)}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden
          >
            {paused ? (
              <path d="M4 2 14 8 4 14Z" />
            ) : (
              <path d="M3 2h3.5v12H3zm6.5 0H13v12H9.5z" />
            )}
          </svg>
        </button>
      </div>
      {feature && (
        <aside
          className={styles.featureContext}
          aria-label="Market context"
          onMouseEnter={() => setHoveringContext(true)}
          onMouseLeave={() => setHoveringContext(false)}
          onFocus={() => setFocusedContext(true)}
          onBlur={() => setFocusedContext(false)}
          onTouchStart={() => setPaused(true)}
        >
          <h3>Context</h3>
          <p>{feature.context}</p>
          {feature.sources.map(({ href, image, label, title }) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer">
              <img src={image} alt="" />
              <span>
                <small>{label}</small>
                {title}
              </span>
            </a>
          ))}
          {children}
        </aside>
      )}
    </section>
  );
}
