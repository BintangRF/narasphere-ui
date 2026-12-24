import { Button } from "narasphere-ui";

// Any icon works. Children are laid out with a small gap.
function PlusIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export default function ButtonWithIcon() {
  return (
    <>
      <Button>
        <PlusIcon /> New project
      </Button>
      <Button variant="outline" aria-label="Add item">
        <PlusIcon />
      </Button>
    </>
  );
}
