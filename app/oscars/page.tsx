import type { Metadata } from "next";
import Image from "next/image";
import AwardsBackground from "./AwardsBackground";
import { Countdown } from "./interactions";
import { Footer, Header } from "./navigation";
import { categories, marketUrl, picture, type Contender } from "./data";
import styles from "./oscars.module.css";

export const metadata: Metadata = {
  title: "Oscars 2027 Odds & Prediction Markets | Worm",
  description: "Follow the race for the 99th Academy Awards, from nomination odds to Best Picture.",
};

const withoutPhotos = new Set(["Nathan Fielder & Lance Oppenheim", "Possible Love", "Lee Chang-dong"]);

function thumbnail(name: string) {
  const film = picture.find(([title]) => title === name);
  if (film?.[3]) return film[3];
  if (name === "Jeon Do-yeon") return "jeon-doyeon";
  if (name === "Javier Calvo and Javier Ambrossi") return "javier-calvo-or-javier-ambrossi";
  return name.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function Thumbnail({ name, size }: { name: string; size: number }) {
  return withoutPhotos.has(name) ? <span className={styles.emptyThumbnail} aria-hidden="true" /> :
    <Image src={`/oscars/${thumbnail(name)}.jpg`} width={size} height={size} alt="" unoptimized />;
}

function OddsRows({ contenders, mode, featureFirst = true }: {
  contenders: Contender[];
  mode: "picture" | "winner" | "nomination";
  featureFirst?: boolean;
}) {
  const size = mode === "nomination" ? 20 : 28;
  return (
    <ol className={`${styles.oddsRows} ${styles[mode]}`}>
      {contenders.map(([name, chance, film], index) => {
        const featured = featureFirst && index === 0;
        const nameBreak = featured && film ? name.lastIndexOf(" ") : -1;
        return (
          <li key={name} className={featured ? styles.featuredOdds : undefined}>
            <Thumbnail name={name} size={featured ? 88 : size} />
            <div className={styles.oddsDetail}>
              <div className={styles.oddsLabel}>
                <span className={styles.oddsName}>
                  <span className={featured && !film ? styles.singleLineName : undefined}>
                    {nameBreak > 0 ? <>{name.slice(0, nameBreak)}<br />{name.slice(nameBreak + 1)}</> : name}
                  </span>
                  {film && <small>{film}</small>}
                </span>
                <strong>{chance}%</strong>
              </div>
            </div>
          </li>
        );
      })}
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

export default function OscarsPage() {
  return (
    <div className={styles.shell} id="oscars-scroll">
      <AwardsBackground />
      <Header />
      <main className={styles.container}>
        <section className={styles.hero} aria-label="Oscars 2027">
          <div className={styles.heroContent}>
            <h1>
              <span>The 99th Academy Awards</span>
              <Image src="/oscars/oscars-gold.png" alt="99th Academy Awards, the Oscars" width={1360} height={279} priority unoptimized />
            </h1>
            <p className={styles.heroDate}>
              <time dateTime="2027-03-14T19:00:00-04:00">
                <span className={styles.fullCeremonyDate}>Sunday, March 14, 2027</span>
                <span className={styles.shortCeremonyDate}>Mar 14, 2027</span>
              </time>
              <span aria-hidden="true">·</span>
              <span>7 pm ET</span>
              <span aria-hidden="true">·</span>
              <Countdown />
            </p>
          </div>
        </section>

        <section className={styles.cards} id="markets" aria-label="Oscars winner markets">
          {categories.map(({ title, slug, winId, winners }) => (
            <a className={styles.card} key={slug} href={marketUrl(slug, winId)} aria-label={`Trade ${title}`}>
              <h2 className={styles.cardHeading}>{title}</h2>
              <OddsRows contenders={winners.slice(0, 4)} mode={slug === "best-picture" ? "picture" : "winner"} />
            </a>
          ))}
        </section>

        <section className={styles.section} id="nominations">
          <h2 className={styles.sectionHeading}>Nomination odds</h2>
          <div className={styles.cards}>
            {categories.map(({ title, slug, nominationId, nominees }) => {
              const limit = slug === "best-picture" ? 10 : 5;
              const href = marketUrl(slug, nominationId, "nominations");
              return (
                <a className={styles.card} key={slug} href={href} aria-label={`Trade the nominations for ${title}`}>
                  <h3 className={styles.cardHeading}>{title}</h3>
                  <OddsRows contenders={nominees.slice(0, limit)} mode="nomination" />
                  <p className={styles.cut}>The cut</p>
                  <div className={styles.belowCut}><OddsRows contenders={nominees.slice(limit)} mode="nomination" featureFirst={false} /></div>
                </a>
              );
            })}
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionHeading}>How settlement works</h2>
          <div className={styles.method}>
            <p>Every category runs two markets on Worm: one on who wins, one on who gets nominated. Each contender is a Yes/No contract.
              A Yes share pays $1 if it happens and nothing if it doesn’t, so a 46¢ price means the market sees a 46% chance.</p>
            <p>Win markets settle in two steps. Contenders missing from the January 21 nominations settle No that day; the rest settle as their envelope is opened on March 14.
              Nomination markets all settle on January 21, with ten Yes contracts for Best Picture and five in every other category.</p>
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
