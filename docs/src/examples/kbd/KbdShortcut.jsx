import { Kbd } from "narasphere-ui";

export default function KbdShortcut() {
  return (
    <p className="m-0 flex flex-wrap items-center gap-1.5 text-sm text-(--ui-fg-muted)">
      Press <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> to search, or <Kbd>Esc</Kbd> to
      close.
    </p>
  );
}
