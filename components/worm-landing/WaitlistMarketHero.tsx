import { GlimmScope, type GlimmScopeHandle } from "glimm/react";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { deadlines, marketTitle } from "@/app/swift/market";
import { positionSuccessPalette, positionSuccessSweep } from "@/components/playground/projects/api/PositionSuccess";
import ExpandableEmailForm from "./ExpandableEmailForm";
import styles from "./WormWaitlist.module.css";

const marketPhoto = "/swift/taylor-swift-vmas.webp";

export default function WaitlistMarketHero({ completedDeadline, onDone }: {
  completedDeadline: string | null;
  onDone: (deadline: string) => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const oddsGroup = useRef<HTMLFieldSetElement>(null);
  const oddsCue = useRef<Animation[]>([]);
  const sweep = useRef<GlimmScopeHandle>(null);
  const confirmation = useRef<HTMLHeadingElement>(null);
  const submittedHere = useRef(false);
  const completed = deadlines.find(({ id }) => id === completedDeadline);

  useEffect(() => {
    if (completed && submittedHere.current) confirmation.current?.focus();
  }, [completed]);

  function highlightOdds() {
    const buttons = oddsGroup.current?.querySelectorAll("button");
    if (!buttons?.length) return;

    buttons[0].focus();
    oddsCue.current.forEach((animation) => animation.cancel());

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const highlight = { backgroundColor: "#e4dfff" };
    const peak = reduceMotion ? highlight : { ...highlight, transform: "translateY(-2px) scale(1.025)" };
    oddsCue.current = Array.from(buttons, (button, index) =>
      button.animate([{}, peak, {}], {
        duration: 540,
        delay: reduceMotion ? 0 : index * 95,
        easing: "cubic-bezier(0.35, 0, 0.25, 1)",
      }),
    );
  }

  function submitPrediction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || !picked) return;

    submittedHere.current = true;
    setSubmitting(true);
    const reveal = () => onDone(picked);
    if (sweep.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sweep.current.play({ change: reveal });
    } else {
      reveal();
    }
  }

  return (
    <div className={styles.marketHero}>
      <div className={styles.marketIntro}>
        <Image src="/worm-app-3/share-wordmark.png" alt="Worm" width={400} height={110} className={styles.marketWordmark} priority />
        <h1>Social prediction</h1>
        <ExpandableEmailForm
          label={completed ? "You're on the list" : "Make your call"}
          submitLabel="Save prediction"
          collapsedWidth={completed ? 200 : 172}
          formHeight={54}
          autoExpandKey={completed ? null : picked}
          focusOnAutoExpand
          submitting={submitting && !completed}
          triggerClassName={styles.marketCta}
          triggerDisabled={Boolean(completed)}
          submitClassName="grid size-9 place-items-center rounded-full bg-[#141416] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          maxLength={254}
          onTriggerClick={highlightOdds}
          onCollapse={() => setPicked(null)}
          onSubmit={submitPrediction}
        />
      </div>

      <div className={styles.marketPhone}>
        <GlimmScope ref={sweep} {...positionSuccessSweep} palette={positionSuccessPalette} brightness={1} pageEffect={false}>
          {completed ? (
            <section className={styles.marketConfirmation} aria-labelledby="waitlist-predicted-title">
              <span className={styles.marketConfirmationCheck} aria-hidden="true">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none">
                  <path d="m5 12 4.5 4.5L19 7" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <h2 id="waitlist-predicted-title" ref={confirmation} tabIndex={-1}>Predicted</h2>
              <p>{marketTitle}</p>
              <p className={styles.marketConfirmationDate}>{completed.label}</p>
            </section>
          ) : (
            <div className={styles.marketPhoneScreen}>
              <div className={styles.marketBackdrop} aria-hidden="true">
                <Image src={marketPhoto} alt="" fill sizes="380px" />
              </div>
              <section className={styles.marketSheet} aria-labelledby="waitlist-market-title" tabIndex={0}>
                <span className={styles.marketHandle} aria-hidden="true" />
                <div className={styles.marketArtwork}>
                  <Image src={marketPhoto} alt="" fill sizes="84px" />
                </div>
                <p className={styles.marketCategory}>Culture</p>
                <h2 id="waitlist-market-title">{marketTitle}</h2>

                <fieldset ref={oddsGroup} className={styles.marketOdds} disabled={submitting}>
                  <legend className="sr-only">Pick a date. Yes odds as of December 9.</legend>
                  {deadlines.map(({ id, label, odds, photo }) => (
                    <button
                      key={id}
                      type="button"
                      className={styles.marketOutcome}
                      aria-pressed={picked === id}
                      onClick={() => {
                        oddsCue.current.forEach((animation) => animation.cancel());
                        setPicked(id);
                      }}
                    >
                      <Image src={`/swift/${photo}`} alt="" width={32} height={32} className={styles.marketThumbnail} />
                      <span>{label}</span>
                      <span className={styles.marketPercent}>{odds}%</span>
                    </button>
                  ))}
                </fieldset>

                <div className={styles.marketContext}>
                  <h3>Context</h3>
                  <p>
                    Taylor Swift and Travis Kelce married in 2026. Pregnancy rumors circulated in early December and remained unconfirmed as of December 9. An outcome resolves to Yes if Swift publicly announces a pregnancy by that date.
                  </p>
                </div>
              </section>
            </div>
          )}
        </GlimmScope>
      </div>
    </div>
  );
}
