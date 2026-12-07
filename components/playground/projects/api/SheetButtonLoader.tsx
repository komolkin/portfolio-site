import type { CSSProperties } from "react";

export const CONFIRM_LOADER_MS = 2000;

type LoaderOrigin = CSSProperties & {
  "--confirm-x": string;
  "--confirm-y": string;
  "--confirm-width": string;
};

export function getSheetButtonLoaderOrigin(
  container: HTMLElement | null,
  button: HTMLButtonElement | null,
): LoaderOrigin | null {
  if (!container || !button) return null;
  const sheet = container.getBoundingClientRect();
  const source = button.getBoundingClientRect();
  return {
    "--confirm-x": `${source.left - sheet.left + source.width / 2}px`,
    "--confirm-y": `${source.top - sheet.top + source.height / 2}px`,
    "--confirm-width": `${source.width}px`,
  };
}

export default function SheetButtonLoader({
  origin,
  label,
}: {
  origin: LoaderOrigin | null;
  label: string;
}) {
  return (
    <div
      role="status"
      aria-label={label}
      className="sheet-button-loader absolute z-10 flex h-[52px] -translate-x-1/2 -translate-y-1/2 items-center justify-center bg-black text-white"
      style={origin ?? { animation: "none" }}
    >
      <span aria-hidden className="sheet-button-spinner size-5 rounded-full border-2 border-white/30 border-t-white" />
      <style>{`
        .sheet-button-loader {
          left: 50%;
          top: 50%;
          width: 52px;
          border-radius: 26px;
          animation: sheet-button-morph 480ms cubic-bezier(0.32, 0.72, 0, 1) both;
        }
        @keyframes sheet-button-morph {
          from { left: var(--confirm-x); top: var(--confirm-y); width: var(--confirm-width); border-radius: 18px; }
          to { left: 50%; top: 50%; width: 52px; border-radius: 26px; }
        }
        .sheet-button-spinner { animation: sheet-button-spin 700ms linear infinite; }
        @keyframes sheet-button-spin { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) {
          .sheet-button-loader, .sheet-button-spinner { animation: none; }
        }
      `}</style>
    </div>
  );
}
