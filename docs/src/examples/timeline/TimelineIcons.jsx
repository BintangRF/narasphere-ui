import { Timeline } from "narasphere-ui";

const Check = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-3.5"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const items = [
  {
    title: "Account created",
    time: "Jan 12",
    dateTime: "2026-01-12",
    icon: <Check />,
    variant: "success",
  },
  {
    title: "Profile completed",
    time: "Jan 13",
    dateTime: "2026-01-13",
    icon: <Check />,
    variant: "success",
  },
  { title: "First project", time: "Soon", variant: "neutral" },
];

export default function TimelineIcons() {
  return (
    <div className="w-full max-w-md">
      <Timeline items={items} />
    </div>
  );
}
