import { Spinner } from "narasphere-ui";

// color takes any CSS color, such as a theme variable.
export default function SpinnerColor() {
  return (
    <div className="flex items-center gap-6">
      <Spinner color="var(--ui-success)" />
      <Spinner color="var(--ui-warning)" />
      <Spinner color="#8b5cf6" />
      <span className="inline-flex items-center gap-2 text-sm text-(--ui-fg-muted)">
        {/* The text says it, so the spinner is hidden from screen readers. */}
        <Spinner label={null} />
        Saving changes
      </span>
    </div>
  );
}
