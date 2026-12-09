import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import { Countdown, History, Trend } from "./interactions";
import { Footer, Header } from "./navigation";
import { categories, craft, dates, marketUrl, picture, type Contender } from "./data";
import styles from "./oscars.module.css";

export const metadata: Metadata = {
  title: "Oscars 2027 Odds & Prediction Markets | Worm",
  description: "Follow the race for the 99th Academy Awards, from nomination odds to Best Picture.",
};

const withoutPhotos = new Set(["Nathan Fielder & Lance Oppenheim", "Possible Love", "Lee Chang-dong"]);
const titlesWithPhotos = new Set([...picture.map(([name]) => name), "I Play Rocky", "All of a Sudden", "Elsinore", "The Debut"]);

function thumbnail(name: string) {
  const film = picture.find(([title]) => title === name);
  if (film?.[3]) return film[3];
  if (name === "Jeon Do-yeon") return "jeon-doyeon";
  if (name === "Javier Calvo and Javier Ambrossi") return "javier-calvo-or-javier-ambrossi";
  return name.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

const craftCredits: Record<string, string> = {
  "Original Screenplay": "Martin McDonagh",
  "Adapted Screenplay": "Javier Calvo, Javier Ambrossi",
  "Original Song": "Wildwood",
};

function Thumbnail({ name, size }: { name: string; size: number }) {
  return withoutPhotos.has(name) ? <span className={styles.emptyThumbnail} aria-hidden="true" /> :
    <Image src={`/oscars/${thumbnail(name)}.jpg`} width={size} height={size} alt="" unoptimized />;
}

function SectionHeading({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  return (
    <div className={styles.sectionHeading}>
      <p className={styles.kicker}>{label}</p>
      <h2>{title}</h2>
      {children && <p className={styles.sectionDescription}>{children}</p>}
    </div>
  );
}

function OddsRows({ contenders, mode }: { contenders: Contender[]; mode: "picture" | "winner" | "nomination" }) {
  const size = mode === "picture" ? 32 : mode === "winner" ? 28 : 20;
  return (
    <ol className={`${styles.oddsRows} ${styles[mode]}`}>
      {contenders.map(([name, chance, film]) => (
        <li key={name}>
          <Thumbnail name={name} size={size} />
          <div className={styles.oddsDetail}>
            <div className={styles.oddsLabel}>
              <span className={styles.oddsName}>
                <span className={titlesWithPhotos.has(name) || name === "Possible Love" ? styles.filmTitle : undefined}>{name}</span>
                {film && <small>{film}</small>}
              </span>
              <strong>{chance}%</strong>
            </div>
            {mode !== "nomination" && <div className={styles.meter} aria-hidden="true"><span style={{ width: `${chance}%` }} /></div>}
          </div>
        </li>
      ))}
    </ol>
  );
}

const questions = [
  ["Who is the Best Picture favorite for the 2027 Oscars?", "The Odyssey leads at 46%, with You Can See Everything at 34%. No other film is above 11%."],
  ["Which film leads the most Oscar categories?", "The Odyssey is the favorite in 8 of the 24 categories on Worm: Best Picture, Best Director, Best Cinematography, Best Original Score, Best Production Design, Best Costume Design, Best Makeup and Hairstyling, and Best Casting."],
  ["Who are the favorites in the acting categories?", "Best Actor: John Malkovich (Wild Horse Nine), 50%. Best Actress: Julianne Moore (The Debut), 83%. Best Supporting Actor: Andrew Garfield (Artificial), 35%. Best Supporting Actress: Amanda Seyfried (You Can See Everything), 40%."],
  ["What is the difference between the win and nomination markets?", "A win market asks who takes the Oscar on March 14, and only one contract in it settles Yes. A nomination market asks who makes the shortlist on January 21, so several settle Yes: ten for Best Picture, five elsewhere."],
  ["What happens to my position if my pick isn’t nominated?", "In the win market, a contender left off the January 21 list settles No that day: Yes shares pay nothing and No shares pay $1. You don’t have to wait for the ceremony."],
  ["Can I sell before the ceremony?", "Yes. Shares trade until the market closes, so you can sell at the current price at any point, for instance after the Golden Globes, the guild awards or the BAFTAs move the odds."],
  ["When are the 2027 Oscar nominations and ceremony?", "Nominations voting runs January 11–15, and the nominations are announced on January 21, 2027. The 99th Academy Awards air live on ABC on Sunday, March 14, 2027, at 7 p.m. ET / 4 p.m. PT."],
  ["Do Oscar favorites usually win?", "Mostly. Across the eight headline awards from 2022 to 2026, the contract Kalshi priced highest at noon ET on ceremony day won 37 of 40. The upsets: Mikey Madison over Demi Moore (Actress, 2025), Emma Stone over Lily Gladstone (Actress, 2024), and Belfast over Licorice Pizza (Original Screenplay, 2022)."],
];

const statistics = [
  ["Ceremony", "March 14, 2027", "7 PM ET on ABC"],
  ["Nominations", "January 21, 2027", "Announced live from the Academy"],
  ["24h volume", "$344", "On Best Picture"],
];

export default function OscarsPage() {
  const bestPicture = categories[0];
  return (
    <div className={styles.shell} id="oscars-scroll">
      <Header />
      <main className={styles.container}>
        <div className={styles.intro}>
          <section className={styles.hero} aria-label="Oscars 2027">
            <div className={styles.sunburst} aria-hidden="true" />
            <div className={styles.heroFrame} aria-hidden="true" />
            <div className={styles.heroContent}>
              <h1>
                <span>The 99th Academy Awards</span>
                <Image src="/oscars/oscars-gold.png" alt="99th Academy Awards, the Oscars" width={1360} height={279} priority unoptimized />
                <span>2027 Odds &amp; Predictions</span>
              </h1>
              <div className={styles.ornament} aria-hidden="true"><span /><i /><i /><i /><span /></div>
              <p className={styles.heroDate}><span>Sunday, March 14, 2027</span><span aria-hidden="true">·</span><span>7 PM ET · Live on ABC</span></p>
              <Countdown />
            </div>
          </section>

          <section className={styles.timeline} aria-labelledby="oscars-key-dates">
            <h2 className={styles.kicker} id="oscars-key-dates">Road to the Oscars</h2>
            <ol>
              {dates.map(([name, date], index) => (
                <li key={name}>
                  <span className={styles.kicker}>{index === 0 ? "Up next" : String(index + 1).padStart(2, "0")}</span>
                  <strong>{name}</strong><time>{date}</time>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section className={styles.section} id="race">
          <SectionHeading label="The race" title="Oscars Predictions 2027">
            The Odyssey leads the Best Picture market at 46%, with You Can See Everything next at 34%. Elsewhere in the big six:
            Christopher Nolan (Director) 63%, John Malkovich (Actor) 50%, Julianne Moore (Actress) 83%, Andrew Garfield
            (Supporting Actor) 35%, and Amanda Seyfried (Supporting Actress) 40%. Nominations are out January 21; the envelopes
            open March 14, 2027.
          </SectionHeading>
          <article className={styles.spotlight}>
            <div className={styles.leader}>
              <h3 className={styles.kicker}>Best Picture at the 99th Academy Awards</h3>
              <div className={styles.leaderMain}>
                <p><em>The Odyssey</em><strong>46% chance</strong></p>
                <a className={styles.pill} href={marketUrl(bestPicture.slug, bestPicture.winId)}>Trade Best Picture <span aria-hidden="true">→</span></a>
              </div>
            </div>
            <div className={styles.ranking}>
              <h4 className={styles.kicker}>Chance of winning Best Picture</h4>
              <OddsRows contenders={picture} mode="picture" />
            </div>
            <dl className={styles.stats}>
              {statistics.map(([label, value, note]) => (
                <div key={label}><dt className={styles.kicker}>{label}</dt><dd>{value}<small>{note}</small></dd></div>
              ))}
            </dl>
          </article>
        </section>

        <section className={styles.section} id="acting">
          <SectionHeading label="The big five" title="Director and acting odds">
            Every contender trades as its own Yes/No contract; the bar is the market’s chance of winning.
          </SectionHeading>
          <div className={styles.cards}>
            {categories.slice(1).map(({ title, slug, winId, count, winners }) => (
              <article className={styles.card} key={slug}>
                <div className={styles.cardHeading}><h3><a href={marketUrl(slug, winId)}>{title}</a></h3><span className={styles.kicker}>{count} in contention</span></div>
                <OddsRows contenders={winners} mode="winner" />
                <a className={styles.textLink} href={marketUrl(slug, winId)}>Trade {title} <span aria-hidden="true">→</span></a>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section} id="nominations">
          <SectionHeading label="Nominations" title="Nomination odds">
            Who makes the field on January 21. Everyone above the gold dashed line is in the projected field: ten for Best Picture, five everywhere else.
          </SectionHeading>
          <div className={styles.cards}>
            {categories.map(({ title, slug, nominationId, nominees }, index) => {
              const limit = index === 0 ? 10 : 5;
              const href = marketUrl(slug, nominationId, "nominations");
              return (
                <article className={styles.card} key={slug}>
                  <div className={styles.cardHeading}><h3><a href={href}>{title}</a></h3><span className={styles.kicker}>{limit} nominees</span></div>
                  <OddsRows contenders={nominees.slice(0, limit)} mode="nomination" />
                  <p className={styles.cut}>The cut</p>
                  <div className={styles.belowCut}><OddsRows contenders={nominees.slice(limit)} mode="nomination" /></div>
                  <a className={styles.textLink} href={href}>Trade the nominations <span aria-hidden="true">→</span></a>
                </article>
              );
            })}
          </div>
        </section>

        <section className={styles.section} id="trend">
          <SectionHeading label="Trend" title="Best Picture odds over time" />
          <Trend />
        </section>

        <section className={styles.section} id="craft">
          <SectionHeading label="Every category" title="Craft and specialty front-runners">
            The leading contender in each remaining category, with its chance of winning.
          </SectionHeading>
          <div className={styles.tableFrame}>
            <table className={`${styles.table} ${styles.craftTable}`}>
              <caption className={styles.srOnly}>The favorite to win every other Oscars category, with its chance</caption>
              <thead><tr><th scope="col">Category</th><th scope="col">Favorite</th><th scope="col">Chance</th></tr></thead>
              <tbody>
                {craft.map(([title, contender, chance, id = "1754500000000"]) => (
                  <tr key={title}>
                    <th scope="row"><a href={marketUrl(`best-${title.toLowerCase().replaceAll(" ", "-")}`, id)}>{title}</a>
                      <span className={styles.mobileFavorite}><em>{contender}</em>{craftCredits[title] && <small>{craftCredits[title]}</small>}</span>
                    </th>
                    <td><span className={styles.favorite}>
                      {titlesWithPhotos.has(contender) && <Thumbnail name={contender} size={24} />}
                      <em>{contender}</em>
                      {craftCredits[title] && <small>{craftCredits[title]}</small>}
                    </span></td>
                    <td>{chance}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={styles.section} id="history">
          <SectionHeading label="Track record" title="How past favorites fared">
            The eight headline awards from 2022 to 2026 beside the contract priced highest at noon ET on ceremony day (Kalshi prices). Favorites won 37 of 40.
          </SectionHeading>
          <History />
        </section>

        <section className={styles.section}>
          <SectionHeading label="Method" title="How settlement works" />
          <div className={styles.method}>
            <p>Every category runs two markets on Worm: one on who wins, one on who gets nominated. Each contender is a Yes/No contract.
              A Yes share pays $1 if it happens and nothing if it doesn’t, so a 46¢ price means the market sees a 46% chance.</p>
            <p>Win markets settle in two steps. Contenders missing from the January 21 nominations settle No that day; the rest settle as their envelope is opened on March 14.
              Nomination markets all settle on January 21, with ten Yes contracts for Best Picture and five in every other category.</p>
            <p>Worm’s Oscars markets start with the 2027 race, so the track-record table uses Kalshi’s prices at noon ET on each ceremony day from 2022 to 2026.</p>
          </div>
        </section>

        <div className={styles.faqGroup}>
          <section id="faq" className={styles.faq}>
            <h2>Frequently asked questions</h2>
            {questions.map(([question, answer]) => <details name="oscars-faq" key={question}><summary>{question}</summary><p>{answer}</p></details>)}
          </section>
          <section className={styles.faq}>
            <details><summary>About the Oscars 2027 markets</summary>
              <p>The 99th Academy Awards, presented by the Academy of Motion Picture Arts and Sciences, take place on Sunday,
                March 14, 2027, and air live on ABC at 7 p.m. ET / 4 p.m. PT. Shortlists are announced on December 15, 2026,
                nominations voting runs January 11–15, and the nominations are announced on January 21, 2027. Final voting
                runs February 25 to March 4. On Worm you trade Yes or No shares on who wins each category and on who earns
                a nomination. The Yes price is the market’s estimated chance, and the winning side pays $1 per share when
                the market resolves.</p>
            </details>
          </section>
        </div>
        <Footer />
      </main>
    </div>
  );
}
