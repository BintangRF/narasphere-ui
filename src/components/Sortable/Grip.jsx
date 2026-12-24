export function Grip({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <circle cx="9" cy="6" r="1.6" />
      <circle cx="15" cy="6" r="1.6" />
      <circle cx="9" cy="12" r="1.6" />
      <circle cx="15" cy="12" r="1.6" />
      <circle cx="9" cy="18" r="1.6" />
      <circle cx="15" cy="18" r="1.6" />
    </svg>
  );
}

export const handleClass =
  "m-0 inline-flex shrink-0 cursor-grab touch-none items-center justify-center rounded-[0.25rem] border-0 bg-transparent p-1 text-(--ui-fg-muted) transition-colors hover:text-(--ui-fg) focus-visible:outline-2 focus-visible:outline-(--ui-primary) active:cursor-grabbing";
