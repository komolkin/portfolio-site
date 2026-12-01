import Image from "next/image";
import type { ReactNode } from "react";
import type { Market } from "./markets";

export default function BreakingMarketHeader({ market, signal, children }: {
  market: Market;
  signal: NonNullable<Market["breakingNews"]>;
  children?: ReactNode;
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

      <div className={`relative z-[2] mb-4 flex flex-col select-none ${children ? "min-h-[320px]" : ""}`}>
        <p className="mb-1 text-center text-[15px] font-extrabold uppercase leading-tight tracking-[0.12em] text-[#F74657]">
          Breaking
        </p>

        <h2 className="mb-2 text-center text-[25px] font-semibold leading-[1.13] tracking-[-0.03em] text-white">{market.question}</h2>
        {children && <div className="flex flex-1 items-center justify-center">{children}</div>}
      </div>
    </>
  );
}
