import type { ReactNode } from "react";
import AwardsBackground from "./AwardsBackground";
import { Countdown } from "./interactions";
import { Footer, Header, type MarketSearch } from "./navigation";
import { OddsRows } from "./OddsRows";
import styles from "./oscars.module.css";

type Ceremony = {
  startsAt: string;
  fullDate: string;
  shortDate: string;
  time: string;
};

export type AwardsMarket = {
  title: string;
  event: string;
  people?: boolean;
  contenders: [name: string, odds: string, image?: string][];
};

type AwardsHeroProps = {
  title: string;
  edition: string;
  ceremony: Ceremony;
  countdown?: { endsAt: string; label: string; expiredText?: string };
  wordmark?: ReactNode;
};

export function AwardsShell({ search, children }: { search?: MarketSearch; children: ReactNode }) {
  return (
    <div className={styles.shell} id="oscars-scroll">
      <AwardsBackground />
      <Header search={search} />
      <main className={styles.container}>
        {children}
        <Footer />
      </main>
    </div>
  );
}

export function AwardsHero({ title, edition, ceremony, countdown, wordmark }: AwardsHeroProps) {
  return (
    <section className={styles.hero} aria-label={title}>
      <div className={styles.heroContent}>
        <h1>
          <span>{edition}</span>
          {wordmark ?? <span className={styles.awardsWordmark}>{title}</span>}
        </h1>
        <p className={styles.heroDate}>
          <time dateTime={ceremony.startsAt}>
            <span className={styles.fullCeremonyDate}>{ceremony.fullDate}</span>
            <span className={styles.shortCeremonyDate}>{ceremony.shortDate}</span>
          </time>
          <span aria-hidden="true">·</span>
          <span>{ceremony.time}</span>
          {countdown && <Countdown {...countdown} />}
        </p>
      </div>
    </section>
  );
}

export default function AwardsPage({ title, edition, ceremony, markets, wordmark }: {
  title: string;
  edition: string;
  ceremony: Ceremony;
  markets: AwardsMarket[];
  wordmark?: ReactNode;
}) {
  const cards = markets.map((market) => ({
    ...market,
    href: `https://www.worm.wtf/event/${market.event}`,
  }));
  const search = {
    label: title,
    markets: cards.map(({ title, href, contenders }) => ({
      title,
      href,
      keywords: contenders.map(([name]) => name).join(" "),
    })),
  };

  return (
    <AwardsShell search={search}>
      <AwardsHero
        title={title}
        edition={edition}
        ceremony={ceremony}
        wordmark={wordmark}
        countdown={{ endsAt: ceremony.startsAt, label: "Time until the ceremony" }}
      />
      <section className={styles.cards} id="markets" aria-label={`${title} winner markets`}>
        {cards.map(({ title, href, people = false, contenders }) => {
          const [category, qualifier] = title.split(" – ");
          return (
            <a className={styles.card} key={href} href={href} aria-label={`Trade ${title}`}>
              <h2 className={styles.cardHeading}>
                {category}
                {qualifier && <> <span className={styles.cardHeadingSeparator}>/</span> {qualifier}</>}
              </h2>
              <OddsRows
                contenders={contenders.map(([name, odds, image]) => ({ name, odds, image }))}
                mode={people ? "winner" : "picture"}
                people={people}
              />
            </a>
          );
        })}
      </section>
    </AwardsShell>
  );
}
