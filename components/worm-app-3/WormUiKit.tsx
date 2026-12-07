"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import BookmarkIcon from "./BookmarkIcon";
import CashOutSheet, { cashOutAmounts, type CashOutQuote } from "./CashOutSheet";
import CloseIcon from "./CloseIcon";
import ComboFeedCard from "./ComboFeedCard";
import { ComboSheet, type ComboSheetPick } from "./ComboSheet";
import { BottomChrome, comboSpotlightCards, MarketCard, toComboPick, type FeedTab } from "./MainFeed";
import { MARKET_CARD_ACTION, MARKET_MEDIA_ACTION } from "./MarketCardPresentation";
import { MARKET_COLORS } from "./marketColors";
import { MARKETS, type Market } from "./markets";
import { OutcomeSticker, outcomeStickerStyleName, outcomeStickerStylesForLabel } from "./OutcomeSticker";
import { type ActivePosition } from "./PositionFooter";
import type { PositionResultAmounts } from "./PositionResultRow";
import PositionsSheet, { type PlacedCombo } from "./PositionsSheet";
import { BROWSE_CATEGORIES, marketBrowseCategory, SearchBar, SearchBrowse, SportLeagueTabs, type BrowseCategory } from "./SearchDiscovery";
import { matchesSportLeague, type SportLeague } from "./sports";
import ShareIcon from "./ShareIcon";
import TopToast, { useTopToast } from "./TopToast";

const sections = [
  ["foundations", "Foundations"],
  ["controls", "Buttons & icons"],
  ["stickers", "Outcome stickers"],
  ["cards", "Feed cards"],
  ["discovery", "Search & discovery"],
  ["navigation", "Navigation & sheets"],
] as const;

const swatches = [
  ["Canvas", "#E8E8E8"],
  ["Surface", "#FFFFFF"],
  ["Ink", "#000000"],
  ["Yes", MARKET_COLORS.gain.accent],
  ["No", MARKET_COLORS.loss.accent],
] as const;

const cardTypes = [
  { id: "btc-100k", label: "Standard market" },
  { id: "coventry-ipswich", label: "Match scoreboard" },
  { id: "margaret-qualley-bond", label: "Image market" },
  { id: "nvidia-ceo", label: "Video market" },
  { id: "next-general-secretary-of-the-chinese-communist-party", label: "Multiple outcomes" },
  { id: "anthropic-post-quantum-research", label: "Breaking" },
  { id: "btc-100k-2024", label: "Market resolved · Yes" },
  { id: "oscars-2020-1917", label: "Market resolved · No" },
] as const;

const sectionTitle = "text-[28px] font-semibold leading-tight tracking-[-0.045em]";
const sampleLabel = "text-sm font-semibold text-black/60";
const primaryAction = `${MARKET_CARD_ACTION} bg-black px-5 text-white disabled:bg-black/[0.06] disabled:text-black/35 disabled:active:scale-100`;
const secondaryAction = `${MARKET_CARD_ACTION} bg-black/[0.06] px-5`;
const iconAction = "grid size-11 place-items-center rounded-full bg-black/[0.06] transition-transform active:scale-95";

function KitSection({ section, children }: { section: (typeof sections)[number]; children: ReactNode }) {
  const [id, title] = section;
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24 border-t border-black/10 pt-7 sm:scroll-mt-8">
      <h2 id={`${id}-heading`} className={`${sectionTitle} mb-5`}>{title}</h2>
      {children}
    </section>
  );
}

export default function WormUiKit() {
  const { message, showToast } = useTopToast();
  const [bookmarked, setBookmarked] = useState(false);
  const [activeCard, setActiveCard] = useState<string>(cardTypes[0].id);
  const [position, setPosition] = useState<ActivePosition | null>(null);
  const [cashOutQuote, setCashOutQuote] = useState<CashOutQuote | null>(null);
  const [cashOutResult, setCashOutResult] = useState<PositionResultAmounts>();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<BrowseCategory | null>(null);
  const [league, setLeague] = useState<SportLeague | null>(null);
  const [tab, setTab] = useState<FeedTab>("home");
  const [sheet, setSheet] = useState<"predictions" | "combo" | null>(null);
  const [picks, setPicks] = useState<ComboSheetPick[]>([]);
  const [balance, setBalance] = useState(100);
  const [placedCombos, setPlacedCombos] = useState<PlacedCombo[]>([]);
  const nextComboId = useRef(0);

  const activeMarket = MARKETS.find(({ id }) => id === activeCard)!;
  const resolvedOutcome = activeMarket.resolvedOutcome;
  const oppositeOutcome = resolvedOutcome === "Yes" ? "No" : "Yes";
  const previewPosition = (outcome: "Yes" | "No") => ({
    position: { marketId: activeMarket.id, outcome, stake: 25, entryPercent: 50 },
    currentPercent: activeMarket.yesPercent,
    stickerReady: true,
  });
  const [comboExample, setComboExample] = useState(0);
  const combo = comboSpotlightCards[comboExample];
  const comboAdded = picks.length === combo.picks.length && combo.picks.every(({ id }) => picks.some((pick) => pick.id === id));
  const positionMarket = position && MARKETS.find(({ id }) => id === position.position.marketId);
  const query = search.trim().toLowerCase();
  const searchResults = MARKETS.filter((market) => (
    (category === null || marketBrowseCategory(market) === category) &&
    matchesSportLeague(market, league) &&
    (!query || `${market.question} ${market.category}`.toLowerCase().includes(query))
  ));

  function showMarket(market: Market) {
    showToast(market.match?.title ?? market.question);
  }

  const searchMarketList = searchResults.length ? (
    <ul className="max-h-80 space-y-2 overflow-y-auto">
      {searchResults.map((market) => (
        <li key={market.id}><button type="button" className="w-full rounded-xl bg-white px-3 py-2 text-left text-sm font-semibold" onClick={() => showMarket(market)}>{market.match?.title ?? market.question}</button></li>
      ))}
    </ul>
  ) : <p className="rounded-xl bg-white p-4 text-sm text-black/60">No markets found</p>;

  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-20 sm:grid sm:grid-cols-[146px_minmax(0,1fr)] sm:gap-9 sm:px-8 lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-14 lg:px-12 [&_button:focus-visible]:outline [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2">
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[70]"><TopToast message={message} /></div>

      <aside className="sticky top-0 z-30 -mx-5 bg-[#F7F7F7]/95 px-5 backdrop-blur-md sm:mx-0 sm:self-start sm:px-0 sm:pt-10">
        <div className="hidden items-center gap-2.5 sm:flex">
          <Image src="/worm-app-3/w-favicon-32.png?v=6" alt="" width={28} height={28} className="rounded-lg" />
          <span className="text-xl font-semibold tracking-tight">Worm</span>
        </div>
        <nav aria-label="UI kit sections" className="flex items-center gap-1 overflow-x-auto py-3 sm:mt-8 sm:flex-col sm:items-stretch sm:overflow-visible sm:py-0">
          {sections.map(([id, title]) => (
            <a key={id} href={`#${id}`} className="shrink-0 rounded-lg px-2.5 py-2 text-sm font-medium hover:bg-black/[0.06] focus-visible:outline focus-visible:outline-2">
              {title}
            </a>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 space-y-12 pt-6 sm:pt-10">
        <header className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1 className="text-[48px] font-semibold leading-none tracking-[-0.06em] sm:text-[64px]">Worm UI kit</h1>
            <p className="mt-3 max-w-md text-base text-black/60">Interactive previews with sample markets and a demo balance.</p>
          </div>
          <Link href="/worm-app-3" className="rounded-full bg-black px-4 py-2.5 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
            Open Worm <span aria-hidden>↗</span>
          </Link>
        </header>

        <KitSection section={sections[0]}>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-[24px] bg-white p-5">
              <h3 className={sampleLabel}>Allo</h3>
              <p className="mt-4 text-[44px] font-semibold leading-none tracking-tight tabular-nums">$2,738.00</p>
              <p className="mt-3 text-[22px] font-semibold leading-tight tracking-tight">Will Coventry City win?</p>
              <p className="mt-2 text-base">Explore markets and place a prediction.</p>
              <p className="mt-1 text-[13px] text-black/55">English Premier League</p>
            </div>
            <div className="rounded-[24px] bg-white p-5">
              <h3 className={sampleLabel}>Color</h3>
              <ul className="mt-3 grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-5">
                {swatches.map(([name, color]) => (
                  <li key={name}>
                    <div className="h-10 rounded-xl ring-1 ring-inset ring-black/10" style={{ backgroundColor: color }} />
                    <p className="mt-1 text-sm font-semibold">{name}</p>
                    <p className="text-[11px] tabular-nums text-black/55">{color}</p>
                  </li>
                ))}
              </ul>
              <h3 className={`${sampleLabel} mt-5`}>Spacing · 2px base</h3>
              <ul className="mt-2 flex flex-wrap items-end gap-3">
                {[2, 4, 8, 12, 16, 20, 24, 28, 32].map((size) => (
                  <li key={size} className="flex min-w-4 flex-col items-center gap-1 text-xs tabular-nums">
                    <span className="block rounded-sm bg-black/15" style={{ width: size, height: size }} />
                    {size}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </KitSection>

        <KitSection section={sections[1]}>
          <div className="flex flex-wrap items-center gap-3 rounded-[24px] bg-white p-5">
            <button type="button" className={primaryAction} onClick={() => showToast("Primary action")}>Primary</button>
            <button type="button" className={secondaryAction} onClick={() => showToast("Secondary action")}>Secondary</button>
            <button type="button" className={primaryAction} disabled>Disabled</button>
            <div className="rounded-[22px] bg-[#262626] p-1">
              <button type="button" className={`${MARKET_CARD_ACTION} ${MARKET_MEDIA_ACTION} px-4`} onClick={() => showToast("Media action")}>Media action</button>
            </div>
            <div className="flex gap-2">
              <button type="button" className={iconAction} aria-label="Bookmark" aria-pressed={bookmarked} onClick={() => setBookmarked(!bookmarked)}>
                <BookmarkIcon filled={bookmarked} />
              </button>
              <button type="button" className={iconAction} aria-label="Preview share feedback" onClick={() => showToast("Share feedback preview")}><ShareIcon /></button>
              <button type="button" className={iconAction} aria-label="Preview close feedback" onClick={() => showToast("Closed")}><CloseIcon /></button>
            </div>
          </div>
        </KitSection>

        <KitSection section={sections[2]}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
            {outcomeStickerStylesForLabel("Yes").map((style) => (
              <div key={style} className="flex min-w-0 flex-col items-center gap-4 rounded-[22px] bg-white p-4">
                <h3 className={`${sampleLabel} text-center`}>{outcomeStickerStyleName("Yes", style)}</h3>
                <OutcomeSticker label="Yes" stickerStyle={style} size="lg" tilt={0} />
                <OutcomeSticker label="No" stickerStyle={style} size="lg" tilt={0} />
              </div>
            ))}
          </div>
        </KitSection>

        <KitSection section={sections[3]}>
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <div className="min-w-0 rounded-[24px] bg-[#E8E8E8] p-4">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <label className={sampleLabel}>Market type
                  <select value={activeCard} onChange={(event) => {
                    setActiveCard(event.currentTarget.value);
                    setPosition(null);
                    setCashOutResult(undefined);
                  }} className="ml-2 max-w-full rounded-lg bg-white px-2 py-2 text-sm text-black">
                    {cardTypes.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                  </select>
                </label>
                {resolvedOutcome ? (
                  <label className={sampleLabel}>Position
                    <select
                      value={position?.position.outcome ?? ""}
                      onChange={(event) => {
                        const outcome = event.currentTarget.value;
                        setPosition(outcome === "Yes" || outcome === "No" ? previewPosition(outcome) : null);
                      }}
                      className="ml-2 rounded-lg bg-white px-2 py-2 text-sm text-black"
                    >
                      <option value="">No position</option>
                      <option value={resolvedOutcome}>Winning position</option>
                      <option value={oppositeOutcome}>Losing position</option>
                    </select>
                  </label>
                ) : <button type="button" className="rounded-lg bg-white px-3 py-2 text-sm font-semibold" aria-pressed={Boolean(position)} onClick={() => setPosition(position ? null : {
                  position: { marketId: activeMarket.id, outcome: "Yes", outcomeLabel: activeMarket.match?.home.name ?? activeMarket.affirmativeLabel, stake: 25, entryPercent: Math.max(1, activeMarket.yesPercent - 5) },
                  currentPercent: activeMarket.yesPercent,
                  stickerReady: true,
                })}>Active position</button>}
              </div>
              <div className="mx-auto max-w-[398px]">
                <MarketCard
                  key={activeMarket.id}
                  market={activeMarket}
                  breakingNews={activeMarket.breakingNews}
                  comboOutcomes={new Set(picks.filter(({ groupId }) => groupId === activeMarket.id).map(({ id }) => id))}
                  activePositions={position ? [position] : []}
                  cashOutResult={cashOutResult}
                  onShareFeedback={showToast}
                  onOpenMarket={showMarket}
                  socialActions={{
                    onOpenProfile: ({ name }) => showToast(`${name}’s profile`),
                    onOpenPositions: () => showToast("Top predictors"),
                  }}
                  onCommitTrade={(market, outcome) => showToast(toComboPick(market, outcome).label)}
                  onToggleCombo={(market, outcome) => {
                    const pick = toComboPick(market, outcome);
                    setPicks((current) => current.some(({ id }) => id === pick.id)
                      ? current.filter(({ id }) => id !== pick.id)
                      : [...current.filter(({ groupId }) => groupId !== pick.groupId), pick].slice(-8));
                    showToast("Combo updated");
                  }}
                  onCashOut={() => {
                    if (position) setCashOutQuote({ position: position.position, currentPercent: position.currentPercent, title: activeMarket.question });
                  }}
                />
              </div>
            </div>
            <div className="min-w-0 rounded-[24px] bg-[#E8E8E8] p-4">
              <label className={`${sampleLabel} mb-4 block`}>Featured combo
                <select value={comboExample} onChange={(event) => setComboExample(Number(event.currentTarget.value))} className="ml-2 rounded-lg bg-white px-2 py-2 text-sm text-black">
                  {comboSpotlightCards.map(({ title }, index) => <option key={title} value={index}>{title}</option>)}
                </select>
              </label>
              <div className="relative mx-auto h-[344px] w-full max-w-[270px] rounded-[22px] [--csw-unit:1px] [container-type:inline-size]">
                <ComboFeedCard title={combo.title} backgroundColor={combo.backgroundColor} darkText={combo.darkText} picks={combo.picks} front added={comboAdded} onAdd={() => {
                  setPicks([...combo.picks]);
                  showToast("Combo added");
                }} />
              </div>
            </div>
          </div>
        </KitSection>

        <KitSection section={sections[4]}>
          <div className="max-w-[440px] overflow-hidden rounded-[24px] bg-[#E8E8E8] p-4">
            <div className="mb-5"><SearchBar value={search} onChange={setSearch} /></div>
            {category || query ? (
              <>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="text-lg font-semibold">{category ? BROWSE_CATEGORIES[category] : "Results"}</h3>
                  <button type="button" className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold" onClick={() => { setCategory(null); setLeague(null); setSearch(""); }}>Explore</button>
                </div>
                {category ? (
                  <div className="flex flex-col gap-3">
                    <SportLeagueTabs category={category} selected={league} onSelect={setLeague}>{searchMarketList}</SportLeagueTabs>
                  </div>
                ) : searchMarketList}
              </>
            ) : <SearchBrowse onCategory={setCategory} onBundle={(markets) => {
              setPicks(markets.map((market) => toComboPick(market, "Yes")));
              showToast("Bundle added to combo");
            }} />}
          </div>
        </KitSection>

        <KitSection section={sections[5]}>
          <div className="relative isolate h-[min(620px,78dvh)] max-w-[440px] overflow-hidden rounded-[28px] bg-[#E8E8E8]">
            <div className="p-5">
              <p className="text-[13px] font-medium text-black/55">Demo balance</p>
              <p className="mt-1 text-[44px] font-semibold leading-none tracking-tight tabular-nums">${balance.toFixed(2)}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <button type="button" className={secondaryAction} onClick={() => setSheet("predictions")}>Predictions</button>
                <button type="button" className={secondaryAction} onClick={() => {
                  if (!picks.length) setPicks([...combo.picks]);
                  setSheet("combo");
                }}>Combo</button>
              </div>
            </div>
            <div aria-hidden className="absolute inset-x-4 bottom-[-64px] rounded-[28px] bg-white p-5">
              <p className="text-sm text-black/55">English Premier League</p>
              <p className="mt-1 text-[22px] font-semibold leading-tight">Coventry City vs Ipswich Town</p>
              <div className="flex justify-around py-8">
                <Image src="/worm-app-3/logos/coventry-city.png" alt="" width={64} height={64} className="object-contain" />
                <Image src="/worm-app-3/logos/ipswich-town.png" alt="" width={64} height={64} className="object-contain" />
              </div>
            </div>
            <BottomChrome activeTab={tab} picks={picks} positionCount={position ? 1 : 0} onOpenCombo={() => setSheet("combo")} onOpenPositions={() => setSheet("predictions")} onSelectTab={setTab} />
            <PositionsSheet
              open={sheet === "predictions"}
              isSignedIn
              balance={balance}
              realizedProfit={0}
              positions={position && positionMarket ? [{ position: position.position, currentPercent: position.currentPercent, title: positionMarket.question, image: positionMarket.thumb }] : []}
              closedPositions={[]}
              combos={placedCombos}
              onClose={() => setSheet(null)}
              onOpenPosition={() => { setSheet(null); document.getElementById("cards")?.scrollIntoView(); }}
              onSignIn={() => showToast("Signed in")}
              onDepositComplete={(amount) => setBalance((current) => current + amount)}
            />
            <ComboSheet
              open={sheet === "combo"}
              picks={picks}
              balance={balance}
              sheetHeight="92%"
              onDepositComplete={(amount) => setBalance((current) => current + amount)}
              onPlace={(placedPicks, stake, payout) => {
                if (stake > balance) return false;
                const id = nextComboId.current++;
                setPlacedCombos((current) => [...current, { id, picks: placedPicks, stake, payout }]);
                setBalance((current) => current - stake);
                setPicks([]);
                return true;
              }}
              onOpenChange={(open) => setSheet(open ? "combo" : null)}
              onRemove={(id) => setPicks((current) => current.filter((pick) => pick.id !== id))}
              onClear={() => setPicks([])}
            />
          </div>
        </KitSection>
      </div>
      <CashOutSheet
        quote={cashOutQuote}
        onClose={() => setCashOutQuote(null)}
        onConfirm={(percent) => {
          if (!position || !cashOutQuote || position.position !== cashOutQuote.position) return false;
          const { soldStake, payout, remainingStake, valid } = cashOutAmounts(cashOutQuote, percent);
          if (!valid) return false;
          setPosition(remainingStake > 0 ? { ...position, position: { ...position.position, stake: remainingStake } } : null);
          setBalance((current) => current + payout);
          setCashOutResult((current) => ({
            stake: (current?.stake ?? 0) + soldStake,
            payout: (current?.payout ?? 0) + payout,
          }));
          setCashOutQuote(null);
          showToast("Cashed out");
          return true;
        }}
      />
    </div>
  );
}
