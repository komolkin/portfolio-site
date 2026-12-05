import Image from "next/image";
import type { Market } from "./markets";
import styles from "./BreakingMarketHeader.module.css";

export default function BreakingMarketHeader({ market, signal, hasPosition }: {
  market: Market;
  signal: NonNullable<Market["breakingNews"]>;
  hasPosition: boolean;
}) {
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] bg-black">
        <Image
          src={signal.image}
          alt=""
          fill
          sizes="(max-width: 430px) calc(100vw - 32px), 398px"
          className="object-cover object-[58%_center]"
          draggable={false}
        />
        <div className="absolute inset-x-0 top-0 h-[44%] bg-gradient-to-b from-black/75 via-black/60 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[32%] bg-gradient-to-t from-black/60 to-transparent" />
      </div>

      <div className={`relative z-[2] mb-4 flex min-h-[320px] select-none flex-col ${hasPosition ? "" : "flex-1"}`}>
        <Image
          src="/worm-app-3/stickers/breaking-wordmark-metal.webp"
          alt="Breaking"
          width={640}
          height={208}
          sizes="160px"
          className={`pointer-events-none mx-auto mb-2 h-auto w-40 max-w-full select-none ${styles.wordmark}`}
          draggable={false}
        />

        <h2 className="mb-2 text-center text-[25px] font-semibold leading-[1.13] tracking-[-0.03em] text-white">{market.question}</h2>
      </div>
    </>
  );
}
