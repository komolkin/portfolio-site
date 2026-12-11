import type { ReactNode } from "react";

type ReceiptRow = { label: string; value: ReactNode };

export function SuccessReceipt({
  light = true,
  rows,
  onAction,
  action,
  actionClassName = `w-[min(100%,220px)] ${light ? "bg-black text-white hover:bg-black/90" : "bg-white text-black hover:bg-white/90"}`,
  note,
}: {
  light?: boolean;
  rows: readonly ReceiptRow[];
  onAction: () => void;
  action: ReactNode;
  actionClassName?: string;
  note?: string;
}) {
  const muted = light ? "text-black/55" : "text-white/60";
  const surface = light ? "bg-black/[0.06]" : "bg-white/[0.08]";

  return (
    <div className="mx-auto w-full max-w-[300px] shrink-0">
      <dl className={`grid gap-1.5 rounded-2xl px-4 py-3 text-left text-[14px] ${surface}`}>
        {rows.map(({ label, value }) => (
          <div key={label} className="flex items-center justify-between gap-3">
            <dt className={muted}>{label}</dt>
            <dd className="min-w-0 text-right font-semibold tabular-nums [overflow-wrap:anywhere]">{value}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        onClick={onAction}
        className={`mx-auto mt-5 flex h-[52px] items-center justify-center gap-2 rounded-[18px] text-[16px] font-semibold transition-[transform,background-color] duration-150 ease-out active:scale-[0.94] ${actionClassName}`}
      >
        {action}
      </button>
      {note && (
        <p className={`mx-auto mt-3 max-w-[250px] text-center text-[14px] leading-snug ${muted}`}>{note}</p>
      )}
    </div>
  );
}
