"use client";

import { useEffect, useRef, useState, type FormEventHandler, type ReactNode } from "react";
import AquaButton, { AquaChrome, aquaSurfaceStyle } from "@/components/worm-app/AquaButton";

const EASE_OUT = "cubic-bezier(0.22,1,0.36,1)";

function ChevronLeft() {
  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden>
      <path
        d="M12.5 5.5L8 10l4.5 4.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden>
      <path
        d="M3.5 8h9M8.5 4l4 4-4 4"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Spinner() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-4 w-4 animate-spin"
      fill="none"
      aria-hidden
    >
      <circle
        cx="8"
        cy="8"
        r="6"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="2"
      />
      <path
        d="M14 8a6 6 0 0 0-6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function ExpandableEmailForm({
  label,
  emailPlaceholder = "Enter your email",
  submitLabel = "Submit email",
  collapsedWidth = 180,
  expandedWidth,
  formHeight,
  backButtonSize,
  triggerClassName,
  triggerIcon,
  triggerDisabled = false,
  autoExpandKey = null,
  focusOnAutoExpand = false,
  submitClassName,
  inputClassName,
  onSubmit,
  onTriggerClick,
  onCollapse,
  defaultEmail,
  submitting = false,
  noValidate = false,
  maxLength,
  children,
}: {
  label: string;
  emailPlaceholder?: string;
  submitLabel?: string;
  collapsedWidth?: number | string;
  expandedWidth?: string;
  formHeight?: number | string;
  backButtonSize?: string;
  triggerClassName?: string;
  triggerIcon?: ReactNode;
  triggerDisabled?: boolean;
  autoExpandKey?: string | null;
  focusOnAutoExpand?: boolean;
  submitClassName?: string;
  inputClassName?: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onTriggerClick?: () => void;
  onCollapse?: () => void;
  defaultEmail?: string;
  submitting?: boolean;
  noValidate?: boolean;
  maxLength?: number;
  children?: ReactNode;
}) {
  const [expanded, setExpanded] = useState(() => autoExpandKey !== null && !triggerDisabled);
  const [previousAutoExpandKey, setPreviousAutoExpandKey] = useState(autoExpandKey);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const focusEmailOnExpand = useRef(false);
  const returnFocus = useRef(false);
  const useAquaTrigger = triggerClassName === undefined;
  const submitButtonProps = { type: "submit", disabled: submitting, "aria-label": submitLabel } as const;
  const submitButtonIcon = submitting ? <Spinner /> : <ArrowRight />;
  const backButtonSpace = backButtonSize ? `calc(${backButtonSize} + 10px)` : "50px";

  if (autoExpandKey !== previousAutoExpandKey) {
    setPreviousAutoExpandKey(autoExpandKey);
    setExpanded(autoExpandKey !== null && !triggerDisabled);
  } else if (triggerDisabled && expanded) {
    setExpanded(false);
  }

  useEffect(() => {
    if (expanded && (focusEmailOnExpand.current || focusOnAutoExpand)) {
      focusEmailOnExpand.current = false;
      inputRef.current?.focus();
    } else if (!expanded && returnFocus.current) {
      triggerRef.current?.focus();
      returnFocus.current = false;
    }
  }, [autoExpandKey, expanded, focusOnAutoExpand]);

  return (
    <>
      <div
        className="mx-auto flex w-full max-w-[420px] items-center justify-center"
        style={expandedWidth ? { maxWidth: `calc(${expandedWidth} + ${backButtonSpace})` } : undefined}
      >
        <div
          className={`relative flex shrink-0 items-center transition-[width,opacity] duration-500 motion-reduce:transition-none ${expanded ? "opacity-100" : "pointer-events-none opacity-0"}`}
          style={{ transitionTimingFunction: EASE_OUT, width: expanded ? backButtonSpace : 0 }}
        >
          <button
            type="button"
            disabled={!expanded || submitting}
            aria-hidden={!expanded}
            aria-label="Back"
            onClick={() => {
              returnFocus.current = true;
              setExpanded(false);
              onCollapse?.();
            }}
            className="absolute left-0 flex size-10 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#141416] hover:bg-[#efefef] active:scale-95 motion-reduce:active:scale-100"
            style={{ width: backButtonSize, height: backButtonSize }}
          >
            <ChevronLeft />
          </button>
        </div>

        <form
          noValidate={noValidate}
          onSubmit={onSubmit}
          aria-label={label}
          className={`relative isolate flex h-[52px] min-w-0 items-center overflow-hidden rounded-full pb-px transition-[width,background-color,border-color,box-shadow,transform] duration-700 motion-reduce:transition-none ${expanded ? "w-[min(320px,calc(100vw-6.5rem))] cursor-text border border-black/[0.08] bg-white shadow-[0_8px_28px_-12px_rgba(20,20,22,0.18)] focus-within:ring-1 focus-within:ring-black/25" : ""} ${!expanded && !triggerDisabled ? "hover:opacity-90 active:scale-[0.97] active:duration-150 motion-reduce:active:scale-100" : ""}`}
          style={{
            transitionTimingFunction: EASE_OUT,
            height: formHeight,
            width: expanded ? expandedWidth : collapsedWidth,
            ...(!expanded && useAquaTrigger ? aquaSurfaceStyle("secondary") : undefined),
          }}
        >
          {!expanded && useAquaTrigger ? <AquaChrome variant="secondary" /> : null}
          <button
            ref={triggerRef}
            type="button"
            disabled={expanded || triggerDisabled}
            aria-hidden={expanded}
            onClick={() => {
              if (onTriggerClick) {
                onTriggerClick();
                return;
              }
              focusEmailOnExpand.current = true;
              setExpanded(true);
            }}
            className={`absolute inset-0 z-[2] flex items-center justify-center rounded-full transition-opacity ease-out focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white ${triggerClassName ?? "text-[17px] font-medium tracking-[-0.015em]"} ${expanded ? "pointer-events-none opacity-0 duration-200" : "opacity-100 delay-300 duration-500"}`}
          >
            {triggerIcon}
            {label}
          </button>
          <input
            ref={inputRef}
            name="email"
            type="email"
            defaultValue={defaultEmail}
            autoComplete="email"
            required
            maxLength={maxLength}
            disabled={!expanded || submitting}
            placeholder={emailPlaceholder}
            aria-label="Email"
            aria-hidden={!expanded}
            className={`relative z-[2] h-full w-full min-w-0 appearance-none rounded-full bg-transparent text-[#141416] outline-none placeholder:text-[#8a8882] transition-opacity ease-out ${inputClassName ?? "pl-4 pr-12 text-[16px] sm:pl-5 sm:text-[15px]"} ${expanded ? "opacity-100 delay-200 duration-500" : "pointer-events-none opacity-0 duration-300"}`}
          />
          {expanded && (submitClassName ? (
            <button {...submitButtonProps} className={`absolute right-1.5 z-[2] ${submitClassName}`}>
              {submitButtonIcon}
            </button>
          ) : (
            <AquaButton {...submitButtonProps} variant="secondary" circle className="absolute right-1.5 z-[2]">
              {submitButtonIcon}
            </AquaButton>
          ))}
        </form>
      </div>
      {expanded ? children : null}
    </>
  );
}
