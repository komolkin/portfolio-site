import Image from "next/image";
import styles from "./WormLandingFooter.module.css";

const worm = "https://www.worm.wtf";

const socialLinks = [
  ["X", "https://x.com/wormwtf"],
  ["Instagram", "https://instagram.com/"],
  ["TikTok", "https://tiktok.com/"],
  ["Discord", "https://discord.gg/wormwtf"],
  ["Reddit", "https://reddit.com/"],
];

const linkGroups = [
  {
    label: "Product",
    links: [
      ["Markets", worm],
      ["Social", `${worm}/social`],
      ["Combos", `${worm}/combos`],
    ],
  },
  {
    label: "Learn",
    links: [
      ["What is a leveraged prediction market?", `${worm}/learn/leveraged-prediction-markets`],
      ["How liquidation works", `${worm}/learn/liquidation`],
      ["Docs", "https://docs.worm.wtf"],
    ],
  },
  {
    label: "Compare",
    links: [
      ["Worm vs Polymarket", `${worm}/compare/polymarket`],
      ["Worm vs Kalshi", `${worm}/compare/kalshi`],
    ],
  },
];

export default function WormLandingFooter({ theme = "light" }: { theme?: "light" | "dark" }) {
  return (
    <footer className={styles.footer} data-theme={theme}>
      <div className={styles.inner}>
        <Image
          className={styles.wordmark}
          src="/worm/footer-wordmark.png"
          alt="Worm"
          width={2170}
          height={645}
          unoptimized
        />
        <div className={styles.content}>
          <nav className={styles.socials} aria-label="Social links">
            {socialLinks.map(([label, href]) => (
              <a key={label} href={href} aria-label={label} />
            ))}
          </nav>
          <nav className={styles.groups} aria-label="Worm footer navigation">
            {linkGroups.map(({ label, links }) => (
              <div key={label}>
                <h2>{label}</h2>
                <ul>
                  {links.map(([name, href]) => (
                    <li key={name}><a href={href}>{name}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <p className={styles.risk}>
            Trading prediction markets carries risk. Leverage can magnify losses, and positions can be liquidated. Only trade what you can afford to lose.
          </p>
        </div>
        <p className={styles.copyright}>© 2026 Worm Inc.</p>
      </div>
    </footer>
  );
}
