import Image from "next/image";
import { candidates, type CandidateId } from "./candidates";
import styles from "./time.module.css";

const profileDescriptions: Record<CandidateId, string> = {
  james:
    "A former middle-school teacher and state representative, Talarico defeated Ken Paxton in one of the most closely watched races of the midterms. Texas hadn’t elected a Democrat to the U.S. Senate since 1988.",
  abdul:
    "The former public health official defeated Mike Rogers to win Michigan’s open Senate seat. His victory in a battleground state made him the first Muslim American elected to the U.S. Senate.",
  scott:
    "A district attorney from north Mississippi, Colom unseated Cindy Hyde-Smith in a race most forecasters expected Republicans to win. He became the first Black senator elected from Mississippi since Reconstruction.",
  adam:
    "A United Methodist pastor in the Kansas City area, Hamilton defeated incumbent Roger Marshall. It was Kansas’s first Democratic U.S. Senate win since 1932, ending a streak that lasted nearly a century.",
  annie:
    "A pediatrician, Andrews defeated incumbent Darline Graham to become the first woman elected to the U.S. Senate from South Carolina. Her win also ended a 28-year stretch in which the state hadn’t elected a Democratic senator.",
  mary:
    "Peltola returned to Congress by defeating incumbent Dan Sullivan in Alaska. She had already made history as the first Alaska Native to serve in the U.S. House, and her win made her the first Alaska Native elected to the U.S. Senate.",
};

export default function TimeCandidateProfiles() {
  return (
    <section className={styles.profiles} aria-labelledby="time-profiles-title">
      <h2 className={styles.profilesTitle} id="time-profiles-title">Why they’re in the running</h2>
      {candidates.map(({ id, name, odds, portrait }) => {
        const headingId = `time-profile-${id}`;

        return (
          <article key={id} className={styles.profile} aria-labelledby={headingId}>
            <Image
              src={`/time/portraits/${portrait}`}
              alt=""
              width={480}
              height={480}
              sizes="(max-width: 700px) min(76vw, 320px), 400px"
              className={styles.profilePortrait}
            />
            <div className={styles.profileCopy}>
              <h3 id={headingId} className={styles.profileName}>{name}</h3>
              <p className={styles.profileOdds}>{odds}%</p>
              <p className={styles.profileDescription}>{profileDescriptions[id]}</p>
            </div>
          </article>
        );
      })}
    </section>
  );
}
