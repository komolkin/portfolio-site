import type { ReactNode } from "react";

type ReceiptRow = { label: string; value: ReactNode };

export function SuccessReceipt({
  light = true,
  rows,
  onAction,
  action,
  note,
}: {
  light?: boolean;
  rows: readonly ReceiptRow[];
  onAction: () => void;
  action: ReactNode;
  note?: string;
}) {
  const muted = light ? "text-black/55" : "text-white/60";

  return (
    <div className="mx-auto w-full max-w-[300px] shrink-0">
      <dl className={`divide-y text-left text-[14px] ${light ? "divide-black/[0.08]" : "divide-white/[0.06]"}`}>
        {rows.map(({ label, value }) => (
          <div key={label} className="flex items-center justify-between gap-3 py-3">
            <dt className={muted}>{label}</dt>
            <dd className="min-w-0 text-right font-semibold tabular-nums [overflow-wrap:anywhere]">{value}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        onClick={onAction}
        className={`mx-auto mt-5 flex h-[52px] w-[min(100%,220px)] items-center justify-center gap-2 rounded-[18px] text-[16px] font-semibold transition-[transform,colors] duration-150 ease-out active:scale-[0.94] ${light ? "bg-black text-white hover:bg-black/90" : "bg-white text-black hover:bg-white/90"}`}
      >
        {action}
      </button>
      {note && (
        <p className={`mx-auto mt-3 max-w-[250px] text-center text-[14px] leading-snug ${muted}`}>{note}</p>
      )}
    </div>
  );
}
