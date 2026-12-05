import Image from "next/image";
import type { Market } from "./markets";

const CHART_WIDTH = 400;
const CHART_HEIGHT = 128;

function BreakingOddsChart({ previous, percent }: { previous: readonly number[]; percent: number }) {
  const series = [...(previous.length ? previous : [percent]), percent];
  const low = Math.min(...series) - 4;
  const high = Math.max(...series) + 4;
  const y = (value: number) => CHART_HEIGHT * (high - value) / (high - low);
  const line = series.map((value, index) => {
    const x = CHART_WIDTH * index / (series.length - 1);
    return `${index === 0 ? "M" : "L"} ${x} ${y(value)}`;
  }).join(" ");

  return (
    <figure className="-mx-5 flex flex-1 flex-col justify-center" aria-label={`Simulated odds chart, ending at ${percent}% chance`}>
      <svg aria-hidden="true" viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} preserveAspectRatio="none" className="block h-[128px] w-full">
        <path d={line} fill="none" stroke="#FF586D" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </figure>
  );
}

export default function BreakingMarketHeader({ market, signal, showChart }: {
  market: Market;
  signal: NonNullable<Market["breakingNews"]>;
  showChart: boolean;
}) {
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] bg-[#2D0F18]">
        <Image
          src={signal.image}
          alt=""
          fill
          sizes="(max-width: 430px) calc(100vw - 32px), 398px"
          className="object-cover object-[58%_center] grayscale"
          draggable={false}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#F74657]/50 via-transparent to-[#410612]/70 mix-blend-multiply" />
        <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent_0px,transparent_3px,rgba(44,0,9,0.28)_4px)]" />
        <div className="absolute inset-x-0 top-0 h-[44%] bg-gradient-to-b from-[#16060A]/85 via-[#16060A]/65 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-[#10090D]/85 via-[#18080E]/75 to-transparent" />
        <div className="absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-[#F74657]/45" />
      </div>

      <div className={`relative z-[2] mb-4 flex min-h-[320px] select-none flex-col ${showChart ? "flex-1" : ""}`}>
        <Image
          src="/worm-app-3/stickers/breaking-wordmark-metal.webp"
          alt="Breaking"
          width={640}
          height={208}
          sizes="160px"
          className="pointer-events-none mx-auto mb-2 h-auto w-40 max-w-full select-none"
          draggable={false}
        />

        <h2 className="mb-2 text-center text-[25px] font-semibold leading-[1.13] tracking-[-0.03em] text-white">{market.question}</h2>
        {showChart && <BreakingOddsChart previous={signal.simulatedHistory} percent={market.yesPercent} />}
      </div>
    </>
  );
}
