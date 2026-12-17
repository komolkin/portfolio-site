import Image from "next/image";
import styles from "./oscars.module.css";

export type OddsContender = {
  name: string;
  odds: string;
  image?: string;
  credit?: string;
};

export function OddsRows({ contenders, mode, people, featureFirst = true }: {
  contenders: OddsContender[];
  mode: "picture" | "winner" | "nomination";
  people?: boolean;
  featureFirst?: boolean;
}) {
  const size = mode === "nomination" ? 20 : 28;
  return (
    <ol className={`${styles.oddsRows} ${styles[mode]}`}>
      {contenders.map(({ name, odds, image, credit }, index) => {
        const featured = featureFirst && index === 0;
        const splitName = featured && (people ?? Boolean(credit));
        const nameBreak = splitName ? name.lastIndexOf(" ") : -1;
        const imageSize = featured ? 88 : size;
        return (
          <li key={name} className={featured ? styles.featuredOdds : undefined}>
            {image
              ? <Image src={image} width={imageSize} height={imageSize} alt="" unoptimized />
              : <span className={styles.emptyThumbnail} aria-hidden="true" />}
            <div className={styles.oddsDetail}>
              <div className={styles.oddsLabel}>
                <span className={styles.oddsName}>
                  <span>
                    {nameBreak > 0 ? <>{name.slice(0, nameBreak)}<br />{name.slice(nameBreak + 1)}</> : name}
                  </span>
                  {credit && <small>{credit}</small>}
                </span>
                <strong>{odds}</strong>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
