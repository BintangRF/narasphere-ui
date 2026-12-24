import { Tooltip } from "narasphere-ui";

// The icon button has its own aria-label. The tooltip shows the same words
// to people who use a pointer or the keyboard.
export default function TooltipIcon() {
  return (
    <Tooltip content="Add to favorites">
      <button
        type="button"
        aria-label="Add to favorites"
        className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-(--ui-border) bg-(--ui-bg) text-(--ui-fg-muted) transition-colors hover:text-(--ui-fg) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary)"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8Z" />
        </svg>
      </button>
    </Tooltip>
  );
}
