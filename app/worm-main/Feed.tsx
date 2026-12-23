import { useState } from "react";
import { Market } from "./markets";
import { Chevron } from "./Spotlight";
import s from "./main.module.css";

function icon(name: string) {
  return <img alt="" src={"/worm-main/" + name + ".png"} />;
}

export function MarketCard({ market }: { market: Market }) {
  const { title, icon: image, photo, outcomes, actions, time, detail } = market;
  const bitcoin = !outcomes.length;
  return (
    <a
      className={s.card}
      data-photo={photo}
      href={"https://www.worm.wtf" + market.path}
    >
      {photo && (
        <>
          <img
            className={s.backdrop}
            alt=""
            src={"/worm-main/" + photo + ".png"}
          />
          <div className={s.shade} />
        </>
      )}
      {time ? (
        <div className={s.league}>
          {icon(image)}
          <strong>{title}</strong>
          {time}
          <span>{detail}</span>
        </div>
      ) : (
        <div className={s.headline}>
          {icon(image)}
          {bitcoin ? (
            <>
              <small>5m</small>
              <h3>{title}</h3>
              <span className={s.clock}>00:00</span>
            </>
          ) : (
            <div>
              <h3>{title}</h3>
              <span>
                {["Monthly", "Weekly"].includes(detail) && (
                  <img alt="" src="/worm-main/Repeat.svg" />
                )}
                {detail}
              </span>
            </div>
          )}
        </div>
      )}
      {photo && (
        <div className={s.versus}>
          {icon(outcomes[0][3]!)} vs {icon(outcomes[1][3]!)}
        </div>
      )}
      {bitcoin && (
        <div className={s.mini}>
          $45,051.82
          <div>
            <img alt="" src="/worm-main/Vector.svg" />
            <img alt="" src="/worm-main/Vector1.svg" />
          </div>
        </div>
      )}
      <div className={s.results}>
        {outcomes.map(([name, value, color, logo]) => (
          <div key={name}>
            {logo && icon(logo)}
            <div>
              <div className={s.stat}>
                <span>{name}</span>
                <b>{value}%</b>
              </div>
              <div className={s.bar}>
                <i style={{ width: value + "%", background: color }} />
                <i />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className={s.pills}>
        {actions.map((label, i) => (
          <div
            key={label}
            style={{ color: bitcoin ? (i ? "#ea2334" : "#009656") : undefined }}
          >
            <span>{label}</span>
          </div>
        ))}
      </div>
    </a>
  );
}

const combos = [
  {
    title: "NBA Combo",
    multiplier: "6.08x",
    teams: [
      ["Magic", "MagicLogo"],
      ["Mavericks", "MavericksLogo"],
      ["Suns", "SunsLogo"],
      ["Lakers", "LakersLogo"],
    ],
  },
  {
    title: "Sports Combo",
    multiplier: "4.28x",
    teams: [
      ["Texans", "HoustonTexans"],
      ["Warriors", "GoldenStateWarriors"],
      ["Thunder", "OklahomaCityThunder"],
    ],
  },
  {
    title: "Sports Combo",
    multiplier: "3.95x",
    teams: [
      ["Rangers", "NewYorkRangers"],
      ["Eagles", "PhiladelphiaEagles"],
    ],
  },
  {
    title: "NBA Combo",
    multiplier: "4.11x",
    teams: [
      ["Mavericks", "MavericksLogo"],
      ["Thunder", "OklahomaCityThunder"],
    ],
  },
];
export function Combo() {
  const [offset, setOffset] = useState(0);
  const [paused, setPaused] = useState(false);
  const colors = ["#1755f5", "#bdfa45", "#9e27e4", "#1755f5"];
  const { title, multiplier, teams } = combos[offset];
  const comboUrl = "https://www.worm.wtf/combos";
  return (
    <article className={s.combo} data-paused={paused}>
      <div
        className={s.deck}
        key={offset}
        onAnimationIteration={() => setOffset((offset + 1) % 4)}
      >
        {[3, 2, 1, 0].map((i) => (
          <div
            key={i}
            style={{
              background: colors[(offset + i) % 4],
              color: (offset + i) % 4 === 1 ? "#141414" : "white",
            }}
          >
            {i === 0 && (
              <>
                <a href={comboUrl} aria-label="View combo">
                  ↗
                </a>
                <h3>{title}</h3>
                <b>{multiplier}</b>
                {teams.map(([team, logo]) => {
                  return (
                    <p key={team}>
                      {icon(logo)}
                      {team} to win
                    </p>
                  );
                })}
                <a href={comboUrl}>
                  Add combo <span>→</span>
                </a>
              </>
            )}
          </div>
        ))}
      </div>
      <button
        aria-label="Next combo card"
        onClick={() => setOffset((offset + 1) % 4)}
      >
        <Chevron />
      </button>
      <button
        aria-label={paused ? "Play" : "Pause"}
        onClick={() => setPaused(!paused)}
      >
        {paused ? "▶" : <i />}
      </button>
    </article>
  );
}
