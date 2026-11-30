export default function ShareIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10 12.5v-10M6.5 6l3.5-3.5L13.5 6" />
      <path d="M2.5 10.5v3.75a3 3 0 0 0 3 3h9a3 3 0 0 0 3-3V10.5" />
    </svg>
  );
}
