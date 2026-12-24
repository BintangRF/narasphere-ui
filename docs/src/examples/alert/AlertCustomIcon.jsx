import { Alert } from "narasphere-ui";

const Star = (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className="size-5"
  >
    <path d="m12 2 3 6.9 7.5.7-5.7 5 1.7 7.4L12 18l-6.5 4 1.7-7.4-5.7-5 7.5-.7z" />
  </svg>
);

export default function AlertCustomIcon() {
  return (
    <div className="w-full max-w-xl">
      <Alert variant="info" title="Tip" icon={Star}>
        Press / anywhere to jump to the search box.
      </Alert>
    </div>
  );
}
