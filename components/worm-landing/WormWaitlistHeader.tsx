import Image from "next/image";
import type { MouseEventHandler } from "react";

const PRESS =
  "transition-transform duration-150 ease-out active:scale-[0.97]";

export default function WormWaitlistHeader({
  onLogoClick,
}: {
  onLogoClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <header className="sticky top-0 z-50 pt-3">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[calc(100%+2.75rem)]"
      >
        <div className="worm-header-blur">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-white via-white/80 to-transparent" />
      </div>
      <div className="relative mx-auto flex h-12 w-full max-w-[1440px] items-center justify-between px-5 py-4 sm:h-16 sm:px-8 sm:py-4">
        <a
          href="/waitlist"
          aria-label="Worm"
          onClick={onLogoClick}
          className={`relative z-10 flex shrink-0 items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141416] ${PRESS}`}
        >
          <Image
            src="/worm/logo-mark.png"
            alt=""
            width={56}
            height={56}
            unoptimized
            className="size-[52px] object-contain sm:size-14"
          />
        </a>
        <a
          href="https://x.com/wormwtf"
          target="_blank"
          rel="noreferrer"
          aria-label="Worm on X"
          className={`relative z-10 grid size-10 place-items-center rounded-full text-[#141416] hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141416] ${PRESS}`}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-[22px]">
            <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.933Zm-1.29 19.492h2.039L6.488 3.24H4.3Z" />
          </svg>
        </a>
      </div>
    </header>
  );
}
